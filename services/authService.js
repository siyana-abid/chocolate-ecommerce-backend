import User from "../models/User.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";


// 1. Register User
export const registerUserService = async (userData) => {

    const { name, email, password } = userData;

    // Check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return {
            statusCode: 409,
            message: "User already exists"
        };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
        name,
        email,
        password: hashedPassword
    });

    return {
        statusCode: 201,
        message: "Registration successful",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status || "active"
        }
    };
};


// 2. Login User
export const loginUserService = async (userData) => {

    const { email, password } = userData;

    // Find user
    const user = await User.findOne({ email });

    if (!user) {
        return {
            statusCode: 401,
            message: "Invalid email or password"
        };
    }

    // Check blocked status
    if (user.status === "blocked") {
        return {
            statusCode: 403,
            message: "Your account has been blocked. Please contact support."
        };
    }

    // Compare password
    const isMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!isMatch) {
        return {
            statusCode: 401,
            message: "Invalid email or password"
        };
    }

    // Generate token
    const token = generateToken(user._id);

    return {
        statusCode: 200,
        message: "Login successful",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status || "active"
        }
    };
};