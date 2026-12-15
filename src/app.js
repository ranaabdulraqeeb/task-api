import express from "express";
import authRoutes from "./routes/authRoute.js"
import adminRoute from "./routes/adminRoute.js"
import taskRoute from "./routes/taskRoute.js"
import "dotenv/config";
import helmet from "helmet";
import cors from "cors";

const app = express();

app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);
app.get("/ip", (req, res) => res.send(req.ip));

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

//health check
app.get("/", (req, res) => {
  res.json({ message: "Task API is running" });
});

app.use("/auth", authRoutes);
app.use("/admin", adminRoute);

app.use("/tasks", taskRoute)
const port = process.env.PORT || 5001;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);


})