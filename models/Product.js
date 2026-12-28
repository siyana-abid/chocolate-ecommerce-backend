    import mongoose from "mongoose";

    const productSchema = new mongoose.Schema(
        {
            name: {
                type: String,
                required: true,
                trim: true
            },

            description: {
                type: String,
                required: true
            },

            price: {
                type: Number,
                required: true,
                min: 0
            },

            category: {
                type: String,
                required: true,
                enum: ["dark", "milk", "white", "gift box"]
            },

            weight: {
                type: String,
                required: true
            },

            stock: {
                type: Number,
                required: true,
                min: 0,
                default: 0
            },

            image: {
                type: String,
                required: true
            },

            isDeleted: {
                type: Boolean,
                default: false
            }
        },
        {
            timestamps: true
        }
    );
    productSchema.index(
        { name: 1 },
        {
            unique: true,
            collation: { locale: "en", strength: 2 }
        }
    );

    const Product = mongoose.model("Product", productSchema);

    export default Product;