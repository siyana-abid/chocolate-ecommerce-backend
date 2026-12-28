import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Chocolate E-commerce API",
            version: "1.0.0",
            description: "API documentation for Chocolate E-commerce Backend"
        },

      servers: [
    {
        url: "http://127.0.0.1:5000",
        description: "Local Development Server"
    },
    {
        url: "https://chocolate-ecommerce-backend.onrender.com",
        description: "Production Server"
    }
],

        components: {
            securitySchemes: {
                BearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },

    apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;