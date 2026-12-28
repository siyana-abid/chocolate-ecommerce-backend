
import {
    getAllUsersService,
    getUserByIdService,
    updateUserService,
    deleteUserService
} from "../services/userService.js";


// 1. Get all users
export const getAllUsers = async (req, res, next) => {
    try {

        const users = await getAllUsersService();

        res.status(200).json({
            message: "Users fetched successfully",
            users
        });

    } catch (error) {
        next(error);
    }
};


// 2. Get single user
export const getUserById = async (req, res, next) => {
    try {

        const user = await getUserByIdService(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User fetched successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


// 3. Update user
export const updateUser = async (req, res, next) => {
    try {

        const user = await updateUserService(
            req.params.id,
            req.body
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated successfully",
            user
        });

    } catch (error) {
        next(error);
    }
};


// 4. Delete user
export const deleteUser = async (req, res, next) => {
    try {

        const user = await deleteUserService(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};
