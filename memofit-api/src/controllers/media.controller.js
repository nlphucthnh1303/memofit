const { sendSuccess, badRequest } = require('../utils/apiResponse');
const { synthesizeText } = require('../services/tts.service');

exports.handleUpload = async (req, res) => {
  if (!req.file) {
    throw badRequest('Không tìm thấy file tải lên!');
  }
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  return sendSuccess(res, { url: fileUrl }, { message: 'Upload thành công' });
};

exports.synthesizeSpeech = async (req, res) => {
  const result = await synthesizeText(req.body.text);
  return sendSuccess(res, result, { message: 'Tạo âm thanh thành công' });
};
