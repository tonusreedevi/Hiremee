
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { connectDB, getDB } from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationsRoutes.js";
import commentRoutes from "./routes/commentsRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";

const app = express();

const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// ======================
// SECURITY MIDDLEWARE
// ======================

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin (e.g. PowerShell/API clients).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

// Validate browser origins for state-changing requests.
app.use((req, res, next) => {
  const methods = ["POST", "PUT", "PATCH", "DELETE"];

  if (!methods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;

  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed",
    });
  }

  next();
});

app.use(express.json({ limit: "20kb" }));

// ======================
// BASIC ROUTES
// ======================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HireMe Backend is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "HireMe API is healthy",
  });
});

// ======================
// API ROUTES
// ======================

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/profile", profileRoutes);

// ======================
// DATABASE INDEXES
// ======================

const createIndexes = async () => {
  const db = getDB();

  // USERS
  await db.collection("users").createIndex(
    { email: 1 },
    { unique: true }
  );

  // SESSIONS
  await db.collection("sessions").createIndex(
    { tokenHash: 1 },
    { unique: true }
  );

  await db.collection("sessions").createIndex(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
  );

  await db.collection("sessions").createIndex({
    userId: 1,
  });

  // JOBS
  await db.collection("jobs").createIndex({
    recruiterId: 1,
    createdAt: -1,
  });

  await db.collection("jobs").createIndex({
    isActive: 1,
    createdAt: -1,
  });

  // COMMENTS
  await db.collection("comments").createIndex({
    jobId: 1,
    createdAt: -1,
  });

  await db.collection("comments").createIndex({
    userId: 1,
    createdAt: -1,
  });

  // APPLICATIONS
  const applications = db.collection("applications");

  // Remove active keys from already cancelled applications.
  await applications.updateMany(
    {
      status: "cancelled",
      activeKey: { $exists: true },
    },
    {
      $unset: {
        activeKey: "",
      },
    }
  );

  // Prepare active application keys for existing records.
  await applications.updateMany(
    {
      status: { $in: ["pending", "accepted", "rejected"] },
      activeKey: { $exists: false },
    },
    [
      {
        $set: {
          activeKey: {
            $concat: [
              { $toString: "$jobId" },
              ":",
              { $toString: "$applicantId" },
            ],
          },
        },
      },
    ]
  );

  // A user can have only one active application per job.
  await applications.createIndex(
    { activeKey: 1 },
    {
      unique: true,
      sparse: true,
    }
  );

  await applications.createIndex({
    applicantId: 1,
    createdAt: -1,
  });

  await applications.createIndex({
    recruiterId: 1,
    jobId: 1,
    createdAt: -1,
  });

  console.log("Database indexes created successfully");
};

// ======================
// START SERVER
// ======================

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI || !process.env.DB_NAME) {
      throw new Error("MONGODB_URI and DB_NAME must be configured");
    }

    if (allowedOrigins.length === 0) {
      throw new Error("FRONTEND_URL must be configured");
    }

    await connectDB();

    await createIndexes();

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("HireMe Backend Started");
      console.log(`Server: http://localhost:${PORT}`);
      console.log("--------------------------------");
      console.log("MongoDB: Connected");
      console.log("Auth API: Ready");
      console.log("Jobs API: Ready");
      console.log("Applications API: Ready");
      console.log("Comments API: Ready");
      console.log("Profile API: Ready");
      console.log("--------------------------------");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
