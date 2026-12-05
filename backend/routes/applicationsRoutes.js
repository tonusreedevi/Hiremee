
import express from "express";
import { ObjectId } from "mongodb";

import { getDB } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// ======================
// APPLY FOR A JOB
// ======================

router.post("/:jobId", requireAuth, async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const db = getDB();
    const jobs = db.collection("jobs");
    const applications = db.collection("applications");

    const jobObjectId = new ObjectId(jobId);

    const job = await jobs.findOne({
      _id: jobObjectId,
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or inactive",
      });
    }

    if (job.recruiterId.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot apply for your own job",
      });
    }

    const activeKey = `${jobObjectId}:${req.user._id}`;

    const existingApplication = await applications.findOne({
      activeKey,
    });

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    const application = {
      jobId: jobObjectId,
      applicantId: req.user._id,
      recruiterId: job.recruiterId,
      activeKey,
      status: "pending",
      createdAt: new Date(),
      cancelledAt: null,
    };

    const result = await applications.insertOne(application);

    return res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application: {
        ...application,
        _id: result.insertedId,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    console.error("Apply error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Application failed",
    });
  }
});

// ======================
// GET MY APPLICATIONS
// ======================

router.get("/my", requireAuth, async (req, res) => {
  try {
    const db = getDB();

    const applications = await db.collection("applications")
      .aggregate([
        {
          $match: {
            applicantId: req.user._id,
          },
        },
        {
          $lookup: {
            from: "jobs",
            localField: "jobId",
            foreignField: "_id",
            as: "job",
          },
        },
        {
          $unwind: {
            path: "$job",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
      ])
      .toArray();

    return res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("My applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not fetch applications",
    });
  }
});

// ======================
// GET APPLICATIONS FOR MY JOB
// RECRUITER ONLY
// ======================

router.get("/job/:jobId", requireAuth, async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const db = getDB();

    const job = await db.collection("jobs").findOne({
      _id: new ObjectId(jobId),
      recruiterId: req.user._id,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or you are not the owner",
      });
    }

    const applications = await db.collection("applications")
      .aggregate([
        {
          $match: {
            jobId: new ObjectId(jobId),
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "applicantId",
            foreignField: "_id",
            as: "applicant",
          },
        },
        {
          $unwind: {
            path: "$applicant",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 1,
            jobId: 1,
            applicantId: 1,
            recruiterId: 1,
            status: 1,
            createdAt: 1,
            cancelledAt: 1,
            updatedAt: 1,

            "applicant._id": 1,
            "applicant.name": 1,
            "applicant.email": 1,
            "applicant.profileImage": 1,
            "applicant.university": 1,
            "applicant.department": 1,
            "applicant.location": 1,
            "applicant.about": 1,
            "applicant.skills": 1,
            "applicant.education": 1,
            "applicant.experience": 1,
            "applicant.resumeUrl": 1,
          },
        },
        {
          $sort: {
            createdAt: -1,
          },
        },
      ])
      .toArray();

    return res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    console.error("Job applications error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not fetch job applications",
    });
  }
});

// ======================
// CANCEL MY APPLICATION
// ======================

router.delete("/:jobId", requireAuth, async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const db = getDB();

    const result = await db.collection("applications").updateOne(
      {
        jobId: new ObjectId(jobId),
        applicantId: req.user._id,
        status: { $ne: "cancelled" },
      },
      {
        $set: {
          status: "cancelled",
          cancelledAt: new Date(),
        },
        $unset: {
          activeKey: "",
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Active application not found",
      });
    }

    return res.json({
      success: true,
      message: "Application cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not cancel application",
    });
  }
});

// ======================
// RECRUITER UPDATES STATUS
// ======================

router.patch("/:id/status", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID",
      });
    }

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const db = getDB();

    const result = await db.collection("applications").updateOne(
      {
        _id: new ObjectId(id),
        recruiterId: req.user._id,
        status: { $ne: "cancelled" },
      },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      const application = await db.collection("applications").findOne({
        _id: new ObjectId(id),
      });

      if (!application) {
        return res.status(404).json({
          success: false,
          message: "Application not found",
        });
      }

      if (application.recruiterId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: "Only the job owner can update application status",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Cancelled applications cannot be updated",
      });
    }

    return res.json({
      success: true,
      message: "Application status updated successfully",
    });
  } catch (error) {
    console.error("Update application status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not update application status",
    });
  }
});

export default router;
