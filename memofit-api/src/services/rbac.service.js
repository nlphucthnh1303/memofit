const prisma = require('../lib/prisma');
const { notFound, badRequest, conflict, forbidden } = require('../utils/apiResponse');
const { LEARNER_MENU_ITEMS, ALL_MENU_KEYS } = require('./subscriptionGuard.service');

const CATALOG_ACTIONS = [
  { code: 'READ', label: 'Xem' },
  { code: 'CREATE', label: 'Tạo' },
  { code: 'UPDATE', label: 'Sửa' },
  { code: 'DELETE', label: 'Xóa' },
  { code: 'APPROVE', label: 'Duyệt' },
  { code: 'EXPORT', label: 'Xuất dữ liệu' }
];

const CATALOG_MODULE_GROUPS = [
  {
    code: 'CONTENT',
    label: 'Nội dung học',
    modules: [
      { code: 'TOEIC_STUDIO', label: 'TOEIC 4 kỹ năng', description: 'Unit Nền tảng, template chuẩn, đề Speaking và Writing', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE'] },
      { code: 'VOCABULARY', label: 'Kho từ vựng', description: 'Bộ sưu tập, từ vựng và nhập từ tệp Excel', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE', 'EXPORT'] },
      { code: 'QUESTIONS', label: 'Ngân hàng câu hỏi', description: 'Câu hỏi luyện tập và duyệt câu hỏi do AI sinh', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE', 'APPROVE'] },
      { code: 'EXAMS', label: 'Đề thi', description: 'Đề TOEIC theo Part và Đề thi thử', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE'] }
    ]
  },
  {
    code: 'AI',
    label: 'Công cụ AI',
    modules: [
      { code: 'AI_STUDIO', label: 'Soạn bài đọc và sinh câu hỏi', description: 'Gọi AI tạo bài đọc, câu hỏi và lưu bản nháp', actions: ['READ', 'CREATE', 'APPROVE'] },
      { code: 'AI_PROMPTS', label: 'Mẫu prompt', description: 'Nội dung prompt và tham số model', actions: ['READ', 'UPDATE'] }
    ]
  },
  {
    code: 'BUSINESS',
    label: 'Học viên & doanh thu',
    modules: [
      { code: 'USERS', label: 'Học viên & nhân viên', description: 'Danh sách, hồ sơ, tạo và khóa tài khoản', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE', 'EXPORT'] },
      { code: 'BILLING', label: 'Gói cước & thuê bao', description: 'Gói PRO, giá, mã kích hoạt và thuê bao', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE'] },
      { code: 'ORDERS', label: 'Đơn hàng', description: 'Đơn hàng Stripe và đối soát thanh toán', actions: ['READ', 'UPDATE', 'EXPORT'] },
      { code: 'ANALYTICS', label: 'Báo cáo', description: 'Tổng quan và báo cáo điều hành', actions: ['READ', 'EXPORT'] }
    ]
  },
  {
    code: 'SYSTEM',
    label: 'Hệ thống',
    modules: [
      { code: 'RBAC', label: 'Phân quyền', description: 'Vai trò, nhân viên và quyền theo tài khoản/gói', actions: ['READ', 'CREATE', 'UPDATE', 'DELETE'] },
      { code: 'SYSTEM', label: 'Cấu hình hệ thống', description: 'Tham số vận hành và tích hợp dịch vụ', actions: ['READ', 'UPDATE'] }
    ]
  }
];

const menuFeatureCode = (menuKey) => `MENU_${menuKey.toUpperCase()}`;

const FEATURE_STATES_CONFIG_KEY = 'FEATURE_STATES';

const readFeatureStates = async () => {
  const row = await prisma.system_configurations.findUnique({
    where: { config_key: FEATURE_STATES_CONFIG_KEY }
  });
  if (!row || !row.config_value) {
    return {};
  }
  try {
    const parsed = JSON.parse(row.config_value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
};

exports.getCatalog = async () => {
  const [plans, planMenuConfigs, userOverrides, featureStates] = await Promise.all([
    prisma.subscription_plans.findMany({ orderBy: { price: 'asc' } }),
    prisma.plan_menu_configs.findMany(),
    prisma.user_menu_overrides.findMany({
      include: { user: { select: { id: true, username: true } } }
    }),
    readFeatureStates()
  ]);

  const configByPlan = new Map(planMenuConfigs.map((cfg) => [cfg.plan_code, cfg]));
  const allPlanCodes = ['FREE', ...plans.map((p) => p.plan_code)];
  const planEntitlements = {};

  for (const planCode of allPlanCodes) {
    const cfg = configByPlan.get(planCode);
    const enabledSet = new Set(Array.isArray(cfg?.enabled_menus) ? cfg.enabled_menus : ALL_MENU_KEYS);
    const row = {};
    for (const item of LEARNER_MENU_ITEMS) {
      row[menuFeatureCode(item.key)] = enabledSet.has(item.key);
    }
    if (cfg) {
      row.AI_GRADING_DAILY = cfg.ai_daily_limit;
    } else {
      row.AI_GRADING_DAILY = planCode === 'FREE' ? 5 : null;
    }
    planEntitlements[planCode] = row;
  }

  const accountOverrides = [];
  for (const ov of userOverrides) {
    const username = ov.user?.username || `user_${ov.user_id}`;
    if (ov.ai_daily_limit_override !== null && ov.ai_daily_limit_override !== undefined) {
      accountOverrides.push({
        id: `ai:${ov.user_id}`,
        username,
        scope: 'LEARNER',
        target: 'AI_GRADING_DAILY',
        effect: ov.ai_daily_limit_override === 0 ? 'DENY' : 'GRANT',
        value: ov.ai_daily_limit_override < 0 ? 'Không giới hạn' : String(ov.ai_daily_limit_override),
        reason: 'Ghi đè hạn mức AI riêng cho tài khoản',
        expiresAt: null,
        grantedBy: 'admin'
      });
    }
    if (ov.menu_overrides && typeof ov.menu_overrides === 'object' && !Array.isArray(ov.menu_overrides)) {
      for (const [menuKey, enabled] of Object.entries(ov.menu_overrides)) {
        accountOverrides.push({
          id: `menu:${ov.user_id}:${menuKey}`,
          username,
          scope: 'LEARNER',
          target: menuFeatureCode(menuKey),
          effect: enabled ? 'GRANT' : 'DENY',
          value: enabled ? 'Bật' : 'Tắt',
          reason: 'Ghi đè menu riêng cho tài khoản',
          expiresAt: null,
          grantedBy: 'admin'
        });
      }
    }
  }

  return {
    actions: CATALOG_ACTIONS,
    moduleGroups: CATALOG_MODULE_GROUPS,
    accountTypes: [
      { code: 'STAFF', label: 'Nhân sự', roles: ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'] },
      { code: 'LEARNER', label: 'Học viên', roles: ['USER', 'PRO_USER'] }
    ],
    freeTier: { code: 'FREE', label: 'Miễn phí' },
    learnerFeatureGroups: [
      {
        code: 'MENUS',
        label: 'Menu và tính năng học viên',
        features: LEARNER_MENU_ITEMS.map((item) => ({
          code: menuFeatureCode(item.key),
          label: item.label,
          description: item.description,
          kind: 'BOOLEAN'
        }))
      },
      {
        code: 'AI',
        label: 'Hạn mức AI hằng ngày',
        features: [
          {
            code: 'AI_GRADING_DAILY',
            label: 'Lượt AI mỗi ngày',
            description: 'Số lượt AI mỗi ngày cho gói/tài khoản này. Để trống là không giới hạn.',
            kind: 'LIMIT',
            unit: 'lượt/ngày'
          }
        ]
      }
    ],
    planEntitlements,
    featureStates,
    overrideEffects: [
      { code: 'GRANT', label: 'Cấp thêm / Bật' },
      { code: 'DENY', label: 'Chặn / Tắt' }
    ],
    overrideDurations: [
      { days: null, label: 'Áp dụng lâu dài' }
    ],
    accountOverrides
  };
};

exports.updatePlanEntitlements = async (planCode, entitlements = {}) => {
  const normalizedCode = String(planCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    throw badRequest('Mã gói không hợp lệ');
  }
  if (normalizedCode !== 'FREE') {
    const plan = await prisma.subscription_plans.findUnique({ where: { plan_code: normalizedCode } });
    if (!plan) {
      throw notFound('Không tìm thấy gói đăng ký');
    }
  }

  const enabledMenus = [];
  for (const item of LEARNER_MENU_ITEMS) {
    const code = menuFeatureCode(item.key);
    const val = entitlements[code];
    if (val === undefined ? true : Boolean(val)) {
      enabledMenus.push(item.key);
    }
  }

  const rawLimit = entitlements.AI_GRADING_DAILY;
  const aiDailyLimit =
    rawLimit === null || rawLimit === undefined || rawLimit === ''
      ? null
      : Math.max(0, Number.parseInt(String(rawLimit), 10) || 0);

  await prisma.plan_menu_configs.upsert({
    where: { plan_code: normalizedCode },
    update: {
      enabled_menus: enabledMenus,
      ai_daily_limit: aiDailyLimit
    },
    create: {
      plan_code: normalizedCode,
      enabled_menus: enabledMenus,
      ai_daily_limit: aiDailyLimit
    }
  });

  if (normalizedCode !== 'FREE') {
    await prisma.subscription_plans.updateMany({
      where: { plan_code: normalizedCode },
      data: {
        allowed_menus: enabledMenus,
        ai_daily_limit: aiDailyLimit
      }
    });
  }

  return entitlements;
};

exports.updateFeatureState = async (featureCode, enabled, note) => {
  const normalizedCode = String(featureCode || '').trim().toUpperCase();
  if (!normalizedCode) {
    throw badRequest('Mã chức năng không hợp lệ');
  }
  const current = await readFeatureStates();
  const nextEntry = {
    enabled: Boolean(enabled),
    ...(note !== undefined && note !== null && String(note).trim() ? { note: String(note).trim() } : {})
  };
  const nextStates = {
    ...current,
    [normalizedCode]: nextEntry
  };
  await prisma.system_configurations.upsert({
    where: { config_key: FEATURE_STATES_CONFIG_KEY },
    update: {
      config_value: JSON.stringify(nextStates),
      data_type: 'JSON'
    },
    create: {
      config_key: FEATURE_STATES_CONFIG_KEY,
      config_value: JSON.stringify(nextStates),
      data_type: 'JSON',
      description: 'Trạng thái bật/tắt theo mã chức năng trong màn Phân quyền',
      is_public: false
    }
  });
  return nextEntry;
};

exports.createAccountOverride = async (userId, payload) => {
  const uid = Number(userId);
  const user = await prisma.users.findFirst({ where: { id: uid, is_delete: '0' } });
  if (!user) {
    throw notFound('Không tìm thấy tài khoản');
  }

  const existing = await prisma.user_menu_overrides.findUnique({ where: { user_id: uid } });
  const currentMenuOverrides =
    existing?.menu_overrides && typeof existing.menu_overrides === 'object' && !Array.isArray(existing.menu_overrides)
      ? { ...existing.menu_overrides }
      : {};
  let nextAiOverride = existing?.ai_daily_limit_override ?? null;

  const target = String(payload.target || '').trim();
  const effect = String(payload.effect || 'GRANT').trim().toUpperCase();

  if (target === 'AI_GRADING_DAILY') {
    if (effect === 'DENY') {
      nextAiOverride = 0;
    } else if (payload.value === null || payload.value === undefined || String(payload.value).trim() === '') {
      nextAiOverride = -1;
    } else {
      const parsed = Number.parseInt(String(payload.value), 10);
      if (!Number.isInteger(parsed) || parsed < 0) {
        throw badRequest('Hạn mức AI phải là số nguyên không âm');
      }
      nextAiOverride = parsed;
    }
  } else if (target.startsWith('MENU_')) {
    const menuKey = target.slice(5).toLowerCase();
    if (!ALL_MENU_KEYS.includes(menuKey)) {
      throw badRequest('Mục menu không hợp lệ');
    }
    currentMenuOverrides[menuKey] = effect !== 'DENY';
  } else {
    throw badRequest('Mục ghi đè không hợp lệ');
  }

  await prisma.user_menu_overrides.upsert({
    where: { user_id: uid },
    update: {
      menu_overrides: currentMenuOverrides,
      ai_daily_limit_override: nextAiOverride
    },
    create: {
      user_id: uid,
      menu_overrides: currentMenuOverrides,
      ai_daily_limit_override: nextAiOverride
    }
  });

  return {
    id: target === 'AI_GRADING_DAILY' ? `ai:${uid}` : `menu:${uid}:${target.slice(5).toLowerCase()}`,
    username: user.username,
    scope: 'LEARNER',
    target,
    effect,
    value: payload.value ?? null,
    reason: payload.reason || '',
    expiresAt: null,
    grantedBy: 'admin'
  };
};

exports.deleteAccountOverride = async (userId, overrideId) => {
  const uid = Number(userId);
  const existing = await prisma.user_menu_overrides.findUnique({ where: { user_id: uid } });
  if (!existing) {
    return { message: 'Đã gỡ ngoại lệ' };
  }

  const parts = String(overrideId || '').split(':');
  const nextMenuOverrides =
    existing.menu_overrides && typeof existing.menu_overrides === 'object' && !Array.isArray(existing.menu_overrides)
      ? { ...existing.menu_overrides }
      : {};
  let nextAiOverride = existing.ai_daily_limit_override;

  if (parts[0] === 'ai') {
    nextAiOverride = null;
  } else if (parts[0] === 'menu' && parts[2]) {
    delete nextMenuOverrides[parts[2]];
  }

  await prisma.user_menu_overrides.update({
    where: { user_id: uid },
    data: {
      menu_overrides: nextMenuOverrides,
      ai_daily_limit_override: nextAiOverride
    }
  });

  return { message: 'Đã gỡ ngoại lệ' };
};

exports.getAllRoles = async () => {
  return await prisma.admin_roles.findMany({
    include: {
      admin_permissions: true
    },
    orderBy: { id: 'asc' }
  });
};

exports.getRoleById = async (id) => {
  return await prisma.admin_roles.findUnique({
    where: { id: Number(id) },
    include: {
      admin_permissions: true
    }
  });
};

exports.createRole = async (data) => {
  const roleCode = data.role_code.trim().toUpperCase();
  if (roleCode === 'USER' || roleCode === 'PRO_USER') {
    throw badRequest('Mã vai trò này dành riêng cho học viên');
  }
  const existing = await prisma.admin_roles.findUnique({
    where: { role_code: roleCode }
  });
  if (existing) {
    throw conflict('Mã vai trò đã tồn tại');
  }
  return await prisma.admin_roles.create({
    data: {
      role_code: roleCode,
      name: data.name.trim(),
      description: data.description !== undefined ? data.description : null,
      is_system: false
    },
    include: {
      admin_permissions: true
    }
  });
};

exports.updateRole = async (id, data) => {
  const parsedId = Number(id);
  const existing = await prisma.admin_roles.findUnique({
    where: { id: parsedId }
  });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }
  if (existing.role_code === 'SUPER_ADMIN' || existing.is_system) {
    throw forbidden('Không thể chỉnh sửa vai trò hệ thống mặc định');
  }
  return await prisma.admin_roles.update({
    where: { id: parsedId },
    data: {
      ...(data.name !== undefined && { name: data.name.trim() }),
      ...(data.description !== undefined && { description: data.description })
    },
    include: {
      admin_permissions: true
    }
  });
};

exports.deleteRole = async (id) => {
  const parsedId = Number(id);
  const existing = await prisma.admin_roles.findUnique({
    where: { id: parsedId },
    include: {
      _count: { select: { users: true } }
    }
  });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }
  if (existing.role_code === 'SUPER_ADMIN' || existing.is_system) {
    throw forbidden('Không thể xóa vai trò hệ thống mặc định');
  }
  if (existing._count.users > 0) {
    throw conflict('Vai trò đang được gán cho nhân viên, vui lòng chuyển vai trò trước khi xóa');
  }
  await prisma.admin_roles.delete({
    where: { id: parsedId }
  });
  return { deleted: true };
};

exports.updateRolePermissions = async (roleId, permissions) => {
  const parsedRoleId = Number(roleId);
  const existing = await prisma.admin_roles.findUnique({
    where: { id: parsedRoleId }
  });
  if (!existing) {
    throw notFound('Không tìm thấy vai trò');
  }
  if (existing.role_code === 'SUPER_ADMIN') {
    throw forbidden('Vai trò Super Admin luôn có toàn quyền và không thể chỉnh sửa');
  }

  await prisma.$transaction(async (tx) => {
    await tx.admin_permissions.deleteMany({
      where: { role_id: parsedRoleId }
    });

    if (permissions && permissions.length > 0) {
      const seen = new Set();
      const data = [];
      for (const p of permissions) {
        const key = `${p.module}.${p.action}`;
        if (!seen.has(key)) {
          seen.add(key);
          data.push({
            role_id: parsedRoleId,
            module: p.module,
            action: p.action
          });
        }
      }
      if (data.length > 0) {
        await tx.admin_permissions.createMany({ data });
      }
    }
  });

  return await this.getRoleById(parsedRoleId);
};

exports.hasPermission = async (userId, module, action) => {
  const user = await prisma.users.findUnique({
    where: { id: Number(userId) },
    include: {
      admin_role: {
        include: {
          admin_permissions: true
        }
      }
    }
  });

  if (!user || user.is_delete !== '0' || user.status !== 'ACTIVE') {
    return false;
  }

  if (user.role === 'SUPER_ADMIN' || (user.admin_role && user.admin_role.role_code === 'SUPER_ADMIN')) {
    return true;
  }

  if (!user.admin_role) {
    return false;
  }

  return user.admin_role.admin_permissions.some(
    (p) => p.module === module && (p.action === action || p.action === 'ALL')
  );
};
