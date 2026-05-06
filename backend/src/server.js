import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import apiRoutes from "./routes/api.js";

const app = express();

const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "1mb" }));

// HEALTH CHECK
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "TASUR API V5 Fullstack",
    database: "connected",
    envLoaded: !!process.env.DATABASE_URL,
  });
});

// API ROUTES
app.use("/api", apiRoutes);

// GLOBAL ERROR HANDLER
app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

const PORT = process.env.PORT || 4100;

app.listen(PORT, () => {
  console.log(`TASUR API running on http://localhost:${PORT}`);
});
