import express from "express";
import cors from "cors";
import helmet from "helmet";
import webhookRoutes from "./routes/webhookRoutes.js";
import errorHandler from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RiseOps API is running",
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api/webhooks", webhookRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/incidents", incidentRoutes);

app.use("/api/services", serviceRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Not Found" });
});

app.use(errorHandler);

export default app;
