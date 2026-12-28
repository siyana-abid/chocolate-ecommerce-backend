
import {
    registerUserService,
    loginUserService
} from "../services/authService.js";


// USER REGISTER
export const registerUser = async (req, res, next) => {
    try {

        const result = await registerUserService(req.body);

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.user && { user: result.user })
        });

    } catch (error) {
        next(error);
    }
};


// USER LOGIN
export const loginUser = async (req, res, next) => {
    try {

        const result = await loginUserService(req.body);

        res.status(result.statusCode).json({
            message: result.message,
            ...(result.token && { token: result.token }),
            ...(result.user && { user: result.user })
        });

    } catch (error) {
        next(error);
    }
};
