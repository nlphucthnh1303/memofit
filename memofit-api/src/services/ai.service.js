const questionGen = require('./ai/questionGen.service');
const writingEval = require('./ai/writingEval.service');
const speakingEval = require('./ai/speakingEval.service');
const tutorAdaptive = require('./ai/tutorAdaptive.service');

module.exports = {
  ...questionGen,
  ...writingEval,
  ...speakingEval,
  ...tutorAdaptive
};
