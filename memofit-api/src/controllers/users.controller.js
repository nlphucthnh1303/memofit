const userAdminService = require('../services/userAdmin.service');
const userProfileService = require('../services/userProfile.service');
const { sendSuccess } = require('../utils/apiResponse');
const { resolveUserId } = require('../utils/requestContext');

exports.getUsers = async (req, res) => {
  const { users, meta } = await userAdminService.getUsers(req.query);
  return sendSuccess(res, users, { meta });
};

exports.getUser = async (req, res) => {
  const user = await userAdminService.getUserById(req.params.id);
  return sendSuccess(res, user);
};

exports.createUser = async (req, res) => {
  const newUser = await userAdminService.createUser(req.user, req.body);
  return sendSuccess(res, newUser, { status: 201 });
};

exports.updateUser = async (req, res) => {
  const updated = await userAdminService.updateUser(req.user, req.params.id, req.body);
  return sendSuccess(res, updated);
};

exports.deleteUser = async (req, res) => {
  await userAdminService.deleteUser(req.user, req.params.id);
  return sendSuccess(res, { message: 'Vô hiệu hóa người dùng thành công' });
};

exports.sendUserPasswordReset = async (req, res) => {
  const result = await userAdminService.sendUserPasswordReset(req.user, req.params.id);
  return sendSuccess(res, result, { message: 'Đã gửi email đặt lại mật khẩu' });
};

exports.getProfile = async (req, res) => {
  const profile = await userProfileService.getProfile(resolveUserId(req));
  return sendSuccess(res, profile);
};

exports.updateProfile = async (req, res) => {
  const updated = await userProfileService.updateProfile(resolveUserId(req), req.body);
  return sendSuccess(res, updated);
};

exports.changePassword = async (req, res) => {
  await userProfileService.changePassword(resolveUserId(req), req.body);
  return sendSuccess(res, null, { message: 'Đổi mật khẩu thành công' });
};

exports.getStudyGoals = async (req, res) => {
  const goals = await userProfileService.getStudyGoals(resolveUserId(req));
  return sendSuccess(res, goals);
};

exports.updateStudyGoals = async (req, res) => {
  const upserted = await userProfileService.updateStudyGoals(resolveUserId(req), req.body);
  return sendSuccess(res, upserted);
};
