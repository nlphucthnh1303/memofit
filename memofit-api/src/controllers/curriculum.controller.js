const curriculumService = require('../services/curriculum.service');
const { sendSuccess, notFound } = require('../utils/apiResponse');

exports.getPaths = async (req, res, next) => {
  try {
    const { targetBand } = req.query;
    const paths = await curriculumService.getPaths(targetBand, req.user?.id || req.user?.userId);
    return sendSuccess(res, paths);
  } catch (error) {
    return next(error);
  }
};

exports.getPath = async (req, res, next) => {
  try {
    const { id } = req.params;
    const path = await curriculumService.getPathById(id, req.user?.id);
    if (!path) {
      throw notFound('Không tìm thấy lộ trình học');
    }
    return sendSuccess(res, path);
  } catch (error) {
    return next(error);
  }
};

exports.createPath = async (req, res, next) => {
  try {
    const path = await curriculumService.createPath(req.body);
    return sendSuccess(res, path, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updatePath = async (req, res, next) => {
  try {
    const { id } = req.params;
    const path = await curriculumService.updatePath(id, req.body);
    return sendSuccess(res, path);
  } catch (error) {
    return next(error);
  }
};

exports.deletePath = async (req, res, next) => {
  try {
    const { id } = req.params;
    await curriculumService.deletePath(id);
    return sendSuccess(res, { message: 'Learning path deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

exports.getStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const stage = await curriculumService.getStageById(id, req.user?.id);
    if (!stage) {
      throw notFound('Không tìm thấy ải học');
    }
    return sendSuccess(res, stage);
  } catch (error) {
    return next(error);
  }
};

exports.createStage = async (req, res, next) => {
  try {
    const stage = await curriculumService.createStage(req.body);
    return sendSuccess(res, stage, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const stage = await curriculumService.updateStage(id, req.body);
    return sendSuccess(res, stage);
  } catch (error) {
    return next(error);
  }
};

exports.deleteStage = async (req, res, next) => {
  try {
    const { id } = req.params;
    await curriculumService.deleteStage(id);
    return sendSuccess(res, { message: 'Path stage deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

exports.getReadingPassages = async (req, res, next) => {
  try {
    const { passages, meta } = await curriculumService.getReadingPassages(req.query);
    return sendSuccess(res, passages, { meta });
  } catch (error) {
    return next(error);
  }
};

exports.createReadingPassage = async (req, res, next) => {
  try {
    const passage = await curriculumService.createReadingPassage(req.body);
    return sendSuccess(res, passage, { status: 201 });
  } catch (error) {
    return next(error);
  }
};

exports.updateReadingPassage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const passage = await curriculumService.updateReadingPassage(id, req.body);
    return sendSuccess(res, passage);
  } catch (error) {
    return next(error);
  }
};

exports.startSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await curriculumService.startStageSession(id, req.user?.id);
    if (!session) {
      throw notFound('Không tìm thấy ải học');
    }
    return sendSuccess(res, session);
  } catch (error) {
    return next(error);
  }
};

exports.completeSession = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { score, studyTimeSeconds = 0 } = req.body;
    const progress = await curriculumService.completeStageSession(id, req.user.id, score, studyTimeSeconds);
    return sendSuccess(res, progress);
  } catch (error) {
    return next(error);
  }
};
