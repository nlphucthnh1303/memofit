const { analyzeTextMetrics } = require('../utils/textMetrics');
const promptService = require('./writing/writingPrompt.service');
const submissionService = require('./writing/writingSubmission.service');

module.exports = {
  analyzeTextMetrics,
  ...promptService,
  ...submissionService
};
