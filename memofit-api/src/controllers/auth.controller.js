const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/apiResponse');

const register = async (req, res) => {
  const { user, isNew } = await authService.register(req.body);
  return sendSuccess(res, { user }, { status: isNew ? 201 : 200 });
};

const login = async (req, res) => {
  const result = await authService.login(req.body);
  return sendSuccess(res, result);
};

const sendOtp = async (req, res) => {
  const result = await authService.sendOtp(req.body);
  return sendSuccess(res, result);
};

const verifyOtp = async (req, res) => {
  const result = await authService.verifyOtp(req.body);
  return sendSuccess(res, result);
};

const refreshToken = async (req, res) => {
  const tokens = await authService.refreshToken(req.body.refreshToken);
  return sendSuccess(res, tokens);
};

const getMe = async (req, res) => {
  const result = await authService.getMe(req.user.id);
  return sendSuccess(res, result);
};

const resetPassword = async (req, res) => {
  const result = await authService.resetPassword(req.body);
  return sendSuccess(res, result);
};

const logout = async (req, res) => {
  const result = await authService.logout(req.user.id);
  return sendSuccess(res, result);
};

module.exports = {
  register,
  login,
  logout,
  sendOtp,
  verifyOtp,
  refreshToken,
  getMe,
  resetPassword
};
