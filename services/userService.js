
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
