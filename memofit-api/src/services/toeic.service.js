const shared = require('./toeic/shared');
const foundation = require('./toeic/foundation.service');
const practice = require('./toeic/practice.service');
const speaking = require('./toeic/speaking.service');
const template = require('./toeic/template.service');

module.exports = {
  ...shared,
  ...foundation,
  ...practice,
  ...speaking,
  ...template
};
