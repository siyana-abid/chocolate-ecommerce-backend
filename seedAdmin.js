import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./models/User.js";

const createAdmin = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await User.findOne({
            email: "admin@example.com"
        });

        if (existingAdmin) {

            console.log("Admin already exists");

            return;

        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await User.create({

            name: "Chocolate Admin",

            email: "admin@example.com",

            password: hashedPassword,

            role: "admin"

        });

        console.log("Admin created successfully");

    } catch (error) {

        console.log(error.message);

    } finally {

        await mongoose.disconnect();

    }

};

createAdmin();