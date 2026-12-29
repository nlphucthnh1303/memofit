const crypto = require('crypto');
const prisma = require('../../lib/prisma');
const { notFound, badRequest } = require('../../utils/apiResponse');
const { activateUserPlanInTx } = require('./shared');

exports.listActivationCodes = async () => {
  return prisma.activation_codes.findMany({
    include: { plan: true },
    orderBy: { created_at: 'desc' }
  });
};

exports.createActivationCode = async ({ planId, durationDays, maxUses = 1, expiresAt = null, createdBy = null }) => {
  const pid = Number(planId);
  const plan = await prisma.subscription_plans.findUnique({ where: { id: pid } });
  if (!plan) throw notFound('Không tìm thấy gói cước');

  const rawCode = `MF-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  return prisma.activation_codes.create({
    data: {
      code: rawCode,
      plan_id: pid,
      duration_days: durationDays ? Number(durationDays) : plan.duration_days,
      max_uses: Number(maxUses || 1),
      expires_at: expiresAt ? new Date(expiresAt) : null,
      created_by: createdBy ? Number(createdBy) : null,
      status: 'ACTIVE'
    },
    include: { plan: true }
  });
};

exports.revokeActivationCode = async (codeId) => {
  const cid = Number(codeId);
  const existing = await prisma.activation_codes.findUnique({ where: { id: cid } });
  if (!existing) throw notFound('Không tìm thấy mã kích hoạt');
  return prisma.activation_codes.update({
    where: { id: cid },
    data: { status: 'REVOKED' },
    include: { plan: true }
  });
};

exports.redeemActivationCode = async (userId, rawCode) => {
  const uid = Number(userId);
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) throw badRequest('Mã kích hoạt không được để trống');

  return prisma.$transaction(async (tx) => {
    const record = await tx.activation_codes.findUnique({
      where: { code },
      include: { plan: true }
    });
    if (!record) throw notFound('Mã kích hoạt không tồn tại');
    if (record.status !== 'ACTIVE') throw badRequest('Mã kích hoạt đã bị thu hồi hoặc đã sử dụng hết');
    if (record.expires_at && record.expires_at <= new Date()) {
      throw badRequest('Mã kích hoạt đã hết hạn');
    }
    if (record.used_count >= record.max_uses) {
      throw badRequest('Mã kích hoạt đã hết lượt sử dụng');
    }

    const nextUsed = record.used_count + 1;
    await tx.activation_codes.update({
      where: { id: record.id },
      data: {
        used_count: nextUsed,
        status: nextUsed >= record.max_uses ? 'USED' : 'ACTIVE',
        redeemed_by: uid,
        redeemed_at: new Date()
      }
    });

    const days = record.duration_days || record.plan.duration_days;
    const subscription = await activateUserPlanInTx(tx, {
      userId: uid,
      planId: record.plan_id,
      durationDays: days
    });

    return { code: record.code, subscription };
  });
};
