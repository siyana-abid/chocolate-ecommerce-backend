import Product from "../models/Product.js";

// 1. Get All Products
export const getAllProductsService = async (query) => {

    const {
        category,
        search,
        sort,
        page = 1,
        limit = 100
    } = query;

    // FILTERING
    const filter = {
        isDeleted: false
    };

    if (category) {
        filter.category = category;
    }

    // SEARCHING
    if (search) {
        const escapedSearch = search.replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.$or = [
            { name: { $regex: escapedSearch, $options: "i" } },
            { description: { $regex: escapedSearch, $options: "i" } }
        ];
    }

    // SORTING
    const sortOptions = {
        createdAt: -1
    };

    if (sort === "price_asc") {
        sortOptions.price = 1;
        delete sortOptions.createdAt;
    }
    else if (sort === "price_desc") {
        sortOptions.price = -1;
        delete sortOptions.createdAt;
    }
    else if (sort === "name_asc") {
        sortOptions.name = 1;
        delete sortOptions.createdAt;
    }
    else if (sort === "name_desc") {
        sortOptions.name = -1;
        delete sortOptions.createdAt;
    }

    // PAGINATION
    const currentPage = Math.max(1, parseInt(page, 10) || 1);

    const itemsPerPage = Math.min(
        100,
        Math.max(1, parseInt(limit, 10) || 100)
    );

    const skip = (currentPage - 1) * itemsPerPage;

    const totalProducts = await Product.countDocuments(filter);

    const products = await Product.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(itemsPerPage);

    const totalPages = Math.ceil(totalProducts / itemsPerPage);

    return {
        statusCode: 200,
        message: "Products fetched successfully",
        pagination: {
            totalProducts,
            totalPages,
            currentPage,
            itemsPerPage
        },
        products
    };
};


// 2. Get Single Product
export const getProductByIdService = async (productId) => {

    const product = await Product.findOne({
        _id: productId,
        isDeleted: false
    });

    if (!product) {
        return {
            statusCode: 404,
            message: "Product not found"
        };
    }

    return {
        statusCode: 200,
        message: "Product fetched successfully",
        product
    };
};


// 3. Create Product
export const createProductService = async (productData) => {

    const { name } = productData;

    const existingProduct = await Product.findOne({
        name: {
            $regex: `^${name.trim()}$`,
            $options: "i"
        },
        isDeleted: false
    });

    if (existingProduct) {
        return {
            statusCode: 409,
            message: "Product already exists"
        };
    }

    const product = await Product.create(productData);

    return {
        statusCode: 201,
        message: "Product created successfully",
        product
    };
};


// 4. Update Product
export const updateProductService = async (productId, productData) => {

    const product = await Product.findOneAndUpdate(
        {
            _id: productId,
            isDeleted: false
        },
        productData,
        {
            new: true,
            runValidators: true
        }
    );

    if (!product) {
        return {
            statusCode: 404,
            message: "Product not found"
        };
    }

    return {
        statusCode: 200,
        message: "Product updated successfully",
        product
    };
};


// 5. Soft Delete Product
export const deleteProductService = async (productId) => {

    const product = await Product.findOneAndUpdate(
        {
            _id: productId,
            isDeleted: false
        },
        {
            isDeleted: true
        },
        {
            new: true
        }
    );

    if (!product) {
        return {
            statusCode: 404,
            message: "Product not found"
        };
    }

    return {
        statusCode: 200,
        message: "Product deleted successfully"
    };
};