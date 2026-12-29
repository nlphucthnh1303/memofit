const readingPassageService = require('../services/readingPassage.service');
const { sendSuccess } = require('../utils/apiResponse');

exports.getReadingPassages = async (req, res) => {
  const { passages, meta } = await readingPassageService.getReadingPassages(req.query);
  return sendSuccess(res, passages, { meta });
};

exports.createReadingPassage = async (req, res) => {
  const passage = await readingPassageService.createReadingPassage(req.body);
  return sendSuccess(res, passage, { status: 201 });
};

exports.updateReadingPassage = async (req, res) => {
  const passage = await readingPassageService.updateReadingPassage(req.params.id, req.body);
  return sendSuccess(res, passage);
};

exports.deleteReadingPassage = async (req, res) => {
  await readingPassageService.deleteReadingPassage(req.params.id);
  return sendSuccess(res, { deleted: true });
};
