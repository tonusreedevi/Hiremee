
import express from "express";
import { ObjectId } from "mongodb";

import { getDB } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// ======================
// GET MY COMMENTS
// ======================

router.get("/my", requireAuth, async (req, res) => {
  try {
    const db = getDB();

    const comments = await db.collection("comments")
      .aggregate([
        {
          $match: {
            userId: req.user._id,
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
      count: comments.length,
      comments,
    });
  } catch (error) {
    console.error("Get my comments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not fetch your comments",
    });
  }
});

// ======================
// GET COMMENTS FOR A JOB
// PUBLIC
// ======================

router.get("/:jobId", async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const db = getDB();

    const comments = await db.collection("comments")
      .aggregate([
        {
          $match: {
            jobId: new ObjectId(jobId),
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "author",
          },
        },
        {
          $unwind: "$author",
        },
        {
          $project: {
            content: 1,
            createdAt: 1,
            updatedAt: 1,
            userId: 1,
            "author.name": 1,
            "author.profileImage": 1,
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
      count: comments.length,
      comments,
    });
  } catch (error) {
    console.error("Get comments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not fetch comments",
    });
  }
});

// ======================
// ADD COMMENT
// ======================

router.post("/:jobId", requireAuth, async (req, res) => {
  try {
    const { jobId } = req.params;
    const { content } = req.body || {};

    if (!ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    const cleanedContent = content.trim();

    if (cleanedContent.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment must be within 2000 characters",
      });
    }

    const db = getDB();

    const job = await db.collection("jobs").findOne({
      _id: new ObjectId(jobId),
      isActive: true,
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found or inactive",
      });
    }

    const comment = {
      jobId: new ObjectId(jobId),
      userId: req.user._id,
      content: cleanedContent,
      createdAt: new Date(),
      updatedAt: null,
    };

    const result = await db.collection("comments").insertOne(comment);

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: {
        ...comment,
        _id: result.insertedId,
      },
    });
  } catch (error) {
    console.error("Add comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not add comment",
    });
  }
});

// ======================
// EDIT OWN COMMENT
// ======================

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body || {};

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    if (typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty",
      });
    }

    const cleanedContent = content.trim();

    if (cleanedContent.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Comment must be within 2000 characters",
      });
    }

    const db = getDB();

    const result = await db.collection("comments").updateOne(
      {
        _id: new ObjectId(id),
        userId: req.user._id,
      },
      {
        $set: {
          content: cleanedContent,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not the owner",
      });
    }

    return res.json({
      success: true,
      message: "Comment updated successfully",
    });
  } catch (error) {
    console.error("Edit comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not update comment",
    });
  }
});

// ======================
// DELETE OWN COMMENT
// ======================

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID",
      });
    }

    const db = getDB();

    const result = await db.collection("comments").deleteOne({
      _id: new ObjectId(id),
      userId: req.user._id,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not the owner",
      });
    }

    return res.json({
      success: true,
      message: "Comment deleted successfully",
    });
  } catch (error) {
    console.error("Delete comment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not delete comment",
    });
  }
});

export default router;
