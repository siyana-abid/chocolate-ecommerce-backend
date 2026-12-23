
import Joi from "joi";

const productFields = {
    name: Joi.string().trim().min(2),
    description: Joi.string().trim().min(5),
    price: Joi.number().min(0),
    category: Joi.string().valid("dark", "milk", "white", "gift box"),
    weight: Joi.string().trim(),
    stock: Joi.number().integer().min(0),
    image: Joi.string().uri()
};

// For creating a product - all fields required
export const createProductSchema = Joi.object({
    name: productFields.name.required(),
    description: productFields.description.required(),
    price: productFields.price.required(),
    category: productFields.category.required(),
    weight: productFields.weight.required(),
    stock: productFields.stock.required(),
    image: productFields.image.required()
});

// For updating - fields are optional
export const updateProductSchema = Joi.object(
    productFields
).min(1);
