import Joi from "joi";

// REGISTER VALIDATION
export const registerSchema = Joi.object({

    name: Joi.string()
        .trim()
        .min(3)
        .required(),

    email: Joi.string()
        .email()
        .lowercase()
        .required(),

    password: Joi.string()
        .min(6)
        .required()

});

// LOGIN VALIDATION
export const loginSchema = Joi.object({

    email: Joi.string()
        .email()
        .lowercase()
        .required(),

    password: Joi.string()
        .required()

});