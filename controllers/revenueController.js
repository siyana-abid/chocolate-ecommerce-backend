
import { getRevenueDataService } from "../services/revenueService.js";

// Get revenue statistics (Admin)
export const getRevenueData = async (req, res, next) => {
    try {

        const revenueData = await getRevenueDataService();

        res.status(200).json({
            message: "Revenue data fetched successfully",
            ...revenueData
        });

    } catch (error) {
        next(error);
    }
};
