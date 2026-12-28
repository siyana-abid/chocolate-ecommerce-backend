
import {
    getAllProductsService,
    getProductByIdService,
    createProductService,
    updateProductService,
    deleteProductService
} from "../services/productService.js";


// 1. Get All Products
export const getAllProducts = async (req, res, next) => {
    try {

        const result = await getAllProductsService(req.query);

        res.status(result.statusCode).json({
            message: result.message,
            pagination: result.pagination,
            products: result.products
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get Single Product
export const getProductById = async (req, res, next) => {
    try {

        const result = await getProductByIdService(req.params.id);

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.product && { product: result.product })
        });

    } catch (error) {
        next(error);
    }
};


// 3. Create Product
export const createProduct = async (req, res, next) => {
    try {

        const result = await createProductService(req.body);

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.product && { product: result.product })
        });

    } catch (error) {
        next(error);
    }
};


// 4. Update Product
export const updateProduct = async (req, res, next) => {
    try {

        const result = await updateProductService(
            req.params.id,
            req.body
        );

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.product && { product: result.product })
        });

    } catch (error) {
        next(error);
    }
};


// 5. Delete Product
export const deleteProduct = async (req, res, next) => {
    try {

        const result = await deleteProductService(req.params.id);

        res.status(result.statusCode).json({
            message: result.message
        });

    } catch (error) {
        next(error);
    }
};
