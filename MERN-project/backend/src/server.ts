import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import noteRoutes from "./routes/noteRoutes";

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.use("/api/notes", noteRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));