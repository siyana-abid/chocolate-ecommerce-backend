
import User from "../models/User.js";

// 1. Get all users
export const getAllUsersService = async () => {

    const users = await User.find().select("-password");

    return users;
};


// 2. Get single user by ID
export const getUserByIdService = async (userId) => {

    const user = await User.findById(userId).select("-password");

    if (!user) {
        return null;
    }

    return user;
};


// 3. Update user
export const updateUserService = async (userId, userData) => {

    const { name, email } = userData;

    const user = await User.findByIdAndUpdate(
        userId,
        { name, email },
        {
            new: true,
            runValidators: true
        }
    ).select("-password");

    return user;
};


// 4. Delete user
export const deleteUserService = async (userId) => {

    const user = await User.findByIdAndDelete(userId);

    return user;
};


// 5. Block / Unblock user
export const updateUserStatusService = async (userId, status) => {

    if (!["active", "blocked"].includes(status)) {
        return {
            statusCode: 400,
            message: "Invalid user status"
        };
    }

    const user = await User.findById(userId);

    if (!user) {
        return {
            statusCode: 404,
            message: "User not found"
        };
    }

    if (user.role === "admin") {
        return {
            statusCode: 403,
            message: "Admin account cannot be blocked"
        };
    }

    user.status = status;

    await user.save();

    return {
        statusCode: 200,
        message: `User ${status === "blocked" ? "blocked" : "unblocked"} successfully`,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status
        }
    };
};
