const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const { seedCrawledVocab } = require('./seed_crawled_vocab');
const { seedCrawledToeic } = require('./seed_crawled_toeic');
const { DEFAULT_INTEGRATION_ITEMS } = require('../src/services/integrationConfig.service');
const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);
  const learnerPasswordHash = await bcrypt.hash('Learner@123456', 10);

  const adminRoles = [
    { role_code: 'SUPER_ADMIN', name: 'Super Admin', description: 'Toàn quyền hệ thống', is_system: true }
  ];

  let superAdminRole = null;
  for (const role of adminRoles) {
    superAdminRole = await prisma.admin_roles.upsert({
      where: { role_code: role.role_code },
      update: { name: role.name, description: role.description, is_system: role.is_system },
      create: role
    });
  }

  await prisma.admin_roles.deleteMany({
    where: {
      role_code: { in: ['ADMIN', 'CONTENT_CREATOR', 'FINANCE_ADMIN', 'CUSTOMER_SUPPORT'] },
      users: { none: {} }
    }
  });

  const systemConfigs = [
    { config_key: 'PRISMA_POOL_SIZE', config_value: '20', data_type: 'INTEGER', is_public: false, description: 'Số lượng kết nối tối đa trong Connection Pool của Prisma' },
    { config_key: 'DAILY_STUDY_TARGET_MINUTES', config_value: '15', data_type: 'INTEGER', is_public: true, description: 'Mục tiêu số phút học mỗi ngày mặc định' }
  ];

  await prisma.system_configurations.deleteMany({
    where: {
      config_key: { in: ['SRS_MAX_INTERVAL_DAYS', 'SM2_MASTERED_INTERVAL_DAYS', 'GEMINI_MODEL_DEFAULT'] }
    }
  });

  await prisma.integration_configs.createMany({
    data: DEFAULT_INTEGRATION_ITEMS,
    skipDuplicates: true
  });

  const { ALL_MENU_KEYS } = require('../src/services/subscriptionGuard.service');
  await prisma.plan_menu_configs.createMany({
    data: [
      { plan_code: 'FREE', enabled_menus: ALL_MENU_KEYS, ai_daily_limit: 5 },
      { plan_code: 'PRO_1M', enabled_menus: ALL_MENU_KEYS, ai_daily_limit: 50 },
      { plan_code: 'PRO_6M', enabled_menus: ALL_MENU_KEYS, ai_daily_limit: 100 },
      { plan_code: 'PRO_1Y', enabled_menus: ALL_MENU_KEYS, ai_daily_limit: null }
    ],
    skipDuplicates: true
  });

  for (const cfg of systemConfigs) {
    await prisma.system_configurations.upsert({
      where: { config_key: cfg.config_key },
      update: {
        config_value: cfg.config_value,
        data_type: cfg.data_type,
        is_public: cfg.is_public,
        ...(cfg.description !== undefined && { description: cfg.description })
      },
      create: cfg
    });
  }

  await prisma.users.upsert({
    where: { email: 'admin@memofit.vn' },
    update: {
      username: 'admin',
      role: 'SUPER_ADMIN',
      role_id: superAdminRole.id,
      status: 'ACTIVE'
    },
    create: {
      email: 'admin@memofit.vn',
      username: 'admin',
      password_hash: adminPasswordHash,
      role: 'SUPER_ADMIN',
      role_id: superAdminRole.id,
      status: 'ACTIVE',
      current_streak: 15,
      longest_streak: 20
    }
  });

  const learner = await prisma.users.upsert({
    where: { email: 'learner@memofit.vn' },
    update: {
      username: 'learner',
      role: 'USER',
      status: 'ACTIVE'
    },
    create: {
      email: 'learner@memofit.vn',
      username: 'learner',
      password_hash: learnerPasswordHash,
      role: 'USER',
      status: 'ACTIVE',
      current_streak: 5,
      longest_streak: 12
    }
  });

  await prisma.user_study_goals.upsert({
    where: { user_id: learner.id },
    update: {
      daily_target_minutes: 15,
      daily_words_target: 10,
      target_band: 'B1'
    },
    create: {
      user: { connect: { id: learner.id } },
      daily_target_minutes: 15,
      daily_words_target: 10,
      target_band: 'B1'
    }
  });

  const plans = [
    {
      plan_code: 'PRO_1M',
      name: 'Gói 1 Tháng',
      description: 'Trải nghiệm toàn diện các tính năng nâng cao',
      price: 79000,
      duration_days: 30,
      is_active: true,
      features: [
        'Mở khóa toàn bộ TOEIC Speaking & Writing chuyên sâu',
        'Không giới hạn AI chấm Rubric, sửa lỗi diff & Socratic Tutor',
        'Mở khóa toàn bộ chủ đề Nền tảng & Listening/Reading Part 3–7',
        'Lộ trình luyện lỗi sai cá nhân hóa (Adaptive Error Loop)'
      ]
    },
    {
      plan_code: 'PRO_6M',
      name: 'Gói 6 Tháng',
      description: 'Lựa chọn phổ biến nhất cho người học nghiêm túc',
      price: 399000,
      discount_price: 299000,
      duration_days: 180,
      is_active: true,
      features: [
        'Toàn bộ quyền lợi PRO + AI Credits không giới hạn',
        'AI Roleplay Speaking Part 1–5 & TOEIC Writing Part 1–3',
        'Ngân hàng đề đồng dạng chuẩn hóa theo lỗi sai cá nhân',
        'Tiết kiệm 25% so với gia hạn từng tháng'
      ]
    },
    {
      plan_code: 'PRO_1Y',
      name: 'Gói 1 Năm',
      description: 'Tiết kiệm tối đa và cam kết lộ trình dài hạn',
      price: 699000,
      discount_price: 499000,
      duration_days: 365,
      is_active: true
    }
  ];

  for (const p of plans) {
    await prisma.subscription_plans.upsert({
      where: { plan_code: p.plan_code },
      update: {
        name: p.name,
        description: p.description,
        price: p.price,
        discount_price: p.discount_price,
        duration_days: p.duration_days,
        is_active: p.is_active,
        ...(p.features !== undefined && { features: p.features })
      },
      create: p
    });
  }

  const proLearner = await prisma.users.upsert({
    where: { email: 'prolearner@memofit.vn' },
    update: {
      username: 'prolearner',
      role: 'PRO_USER',
      status: 'ACTIVE',
      ai_credits_remaining: 999
    },
    create: {
      email: 'prolearner@memofit.vn',
      username: 'prolearner',
      password_hash: learnerPasswordHash,
      role: 'PRO_USER',
      status: 'ACTIVE',
      current_streak: 8,
      longest_streak: 14,
      ai_credits_remaining: 999
    }
  });

  const proPlan = await prisma.subscription_plans.findUnique({ where: { plan_code: 'PRO_6M' } });
  if (proPlan) {
    const existingSub = await prisma.user_subscriptions.findFirst({
      where: { user_id: proLearner.id, status: 'ACTIVE' }
    });
    if (!existingSub) {
      await prisma.user_subscriptions.create({
        data: {
          user_id: proLearner.id,
          plan_id: proPlan.id,
          start_date: new Date(),
          end_date: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE',
          is_auto_renew: false
        }
      });
    }
  }

  await seedCrawledVocab(prisma);
  await seedCrawledToeic(prisma);
}

if (require.main === module) {
  main()
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { main, prisma };
