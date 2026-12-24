import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");
    } catch (error) {
    console.error("Database Connection Failed:", error.message);

    const servers = error.reason?.servers || error.cause?.servers;

    if (servers) {
        for (const [address, server] of servers) {
            console.error("Server:", address);
            console.error("Network Error:", server.error?.message);
            console.error("Cause:", server.error?.cause);
        }
    }

    process.exit(1);
}
};

export default connectDB;
