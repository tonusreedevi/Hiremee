
import express from "express";
import { ObjectId } from "mongodb";

import { getDB } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const validId = (id) => ObjectId.isValid(id);

const allowedFields = [
  "jobTitle",
  "jobDescription",
  "area",
  "phone",
  "payment",
  "time",
  "day",
];

const validateJobFields = (data, required = false) => {
  const values = {};

  for (const field of allowedFields) {
    const value = data[field];

    if (value === undefined) {
      if (required) {
        return { error: `${field} is required` };
      }
      continue;
    }

    if (typeof value !== "string" || !value.trim()) {
      return { error: `${field} must be a non-empty string` };
    }

    const cleaned = value.trim();
    const maxLength = field === "jobDescription" ? 5000 : 200;

    if (cleaned.length > maxLength) {
      return {
        error: `${field} must be within ${maxLength} characters`,
      };
    }

    values[field] = cleaned;
  }

  return { values };
};

// Safe recruiter information for public job responses
const recruiterPipeline = [
  {
    $lookup: {
      from: "users",
      localField: "recruiterId",
      foreignField: "_id",
      as: "recruiter",
    },
  },
  {
    $unwind: {
      path: "$recruiter",
      preserveNullAndEmptyArrays: true,
    },
  },
  {
    $set: {
      recruiter: {
        $cond: [
          { $ne: ["$recruiter._id", null] },
          {
            _id: "$recruiter._id",
            name: "$recruiter.name",
            profileImage: "$recruiter.profileImage",
          },
          null,
        ],
      },
    },
  },
];

// ======================
// GET ALL ACTIVE JOBS
// ======================

router.get("/", async (req, res) => {
  try {
    const db = getDB();

    const jobs = await db.collection("jobs")
      .aggregate([
        { $match: { isActive: true } },
        { $sort: { createdAt: -1 } },
        ...recruiterPipeline,
      ])
      .toArray();

    return res.json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
});

// ======================
// GET MY JOBS
// ======================

router.get("/my", requireAuth, async (req, res) => {
  try {
    const db = getDB();

    const jobs = await db.collection("jobs")
      .find({ recruiterId: req.user._id })
      .sort({ createdAt: -1 })
      .toArray();

    return res.json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("Get my jobs error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your jobs",
    });
  }
});

// ======================
// GET SINGLE ACTIVE JOB
// ======================

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const db = getDB();

    const job = await db.collection("jobs")
      .aggregate([
        {
          $match: {
            _id: new ObjectId(id),
            isActive: true,
          },
        },
        ...recruiterPipeline,
      ])
      .next();

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch job",
    });
  }
});

// ======================
// CREATE JOB
// ======================

router.post("/", requireAuth, async (req, res) => {
  try {
    const { values, error } = validateJobFields(
      req.body || {},
      true
    );

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    const db = getDB();

    const newJob = {
      ...values,
      recruiterId: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
    };

    const result = await db.collection("jobs").insertOne(newJob);

    return res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job: {
        ...newJob,
        _id: result.insertedId,
      },
    });
  } catch (error) {
    console.error("Create job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create job",
    });
  }
});

// ======================
// UPDATE OWN JOB
// ======================

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const { values, error } = validateJobFields(req.body || {});

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      });
    }

    if (Object.keys(values).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    values.updatedAt = new Date();

    const db = getDB();

    const result = await db.collection("jobs").updateOne(
      {
        _id: new ObjectId(id),
        recruiterId: req.user._id,
        isActive: true,
      },
      { $set: values }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not the owner",
      });
    }

    return res.json({
      success: true,
      message: "Job updated successfully",
    });
  } catch (error) {
    console.error("Update job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update job",
    });
  }
});

// ======================
// SOFT DELETE OWN JOB
// ======================

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!validId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const db = getDB();

    const result = await db.collection("jobs").updateOne(
      {
        _id: new ObjectId(id),
        recruiterId: req.user._id,
        isActive: true,
      },
      {
        $set: {
          isActive: false,
          deletedAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not the owner",
      });
    }

    return res.json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error("Delete job error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete job",
    });
  }
});

export default router;
