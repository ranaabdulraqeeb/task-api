import express from "express";
import authRoutes from "./routes/authRoute.js"
import adminRoute from "./routes/adminRoute.js"
import taskRoute from "./routes/taskRoute.js"
import helmet from "helmet";
import cors from "cors";

const app = express();

app.use(helmet());
app.use(cors({ origin: "http://localhost:5173" }));

app.use(express.json());
app.use("/auth", authRoutes);
app.use("/admin", adminRoute);

app.use("/tasks", taskRoute)
const port = 5001;
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);


})