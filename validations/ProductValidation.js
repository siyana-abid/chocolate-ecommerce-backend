import Joi from "joi";

const productFields = {
    name: Joi.string().trim().min(2),
    description: Joi.string().trim().min(5),
    price: Joi.number().min(0),

    category: Joi.string().trim().lowercase(),

    weight: Joi.string().trim(),
    stock: Joi.number().integer().min(0),
    image: Joi.string().uri()
};

export const createProductSchema = Joi.object({
    name: productFields.name.required(),
    description: productFields.description.required(),
    price: productFields.price.required(),
    category: productFields.category.required(),
    weight: productFields.weight,
    stock: productFields.stock.required(),
    image: productFields.image.required()
});

export const updateProductSchema = Joi.object(
    productFields
).min(1);