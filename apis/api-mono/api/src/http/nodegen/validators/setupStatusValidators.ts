import { Joi } from 'celebrate';

export default {
  setupAdminStatusGet: {
    headers: Joi.object({
      'x-setup-key': Joi.string().min(16).max(200).required(),
    }).unknown(true),
  },
};
