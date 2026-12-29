const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().trim().regex(/^[1-9]\d*$/, 'ID phải là số nguyên dương')
});

module.exports = {
  idParamSchema
};
