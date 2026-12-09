import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import connectDB from "../config/db.js";
import authRoutes from "../routes/authRoutes.js";
import employeeRoutes from "../routes/employeeRoutes.js";
import departmentRoutes from "../routes/departmentRoutes.js";
import attendanceRoutes from "../routes/attendanceRoutes.js";
import leaveRoutes from "../routes/leaveRoutes.js";
import { errorHandler, notFound } from "../middleware/errors.js";

await connectDB();

const app = express();
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json({ limit: "1mb" }));
 
app.get("/", (req, res) => {
  res.send("Api is running...");
} )

app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/leaves", leaveRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
