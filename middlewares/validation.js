const { Joi, celebrate } = require("celebrate");
const validator = require("validator");

const validateClothingItem = celebrate({
  body: Joi.object({
    name: Joi.string().min(2).max(30).required(),
    imageUrl: Joi.string()
      .custom((value, helpers) => {
        if (!validator.isURL(value)) {
          return helpers.error("string.uri");
        }
        return value;
      })
      .required(),
  })
    .required(),
});

const validateCreateUser = celebrate({
    body: Joi.object({
        name: Joi.string().min(2).max(30).required(),
        avatar: Joi.string()
        .custom((value, helpers) => {
            if (!validator.isURL(value)) {
                return helpers.error("string.uri");
            }
            return value;
        })
        .required(),
        email: Joi.string().email().required(),
        password: Joi.string().required(),
    })
    .required(),
});

const validateLogin = celebrate({
    body: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
    })
    .required(),
});

const validateID = celebrate({
  params: Joi.object({
    itemId: Joi.string().hex().length(24).required(),
  }).required(),
});

module.exports = {
  validateClothingItem,
  validateCreateUser,
  validateLogin,
  validateID,
};