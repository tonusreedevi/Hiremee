
import express from "express";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";

import { getDB } from "../config/db.js";
import {
  requireAuth,
  clearSessionCookie,
} from "../middleware/auth.js";

const router = express.Router();

const profileFields = [
  "name",
  "phone",
  "location",
  "university",
  "department",
  "about",
  "profileImage",
  "skills",
  "education",
  "experience",
  "resumeUrl",
];

const fieldLimits = {
  name: 80,
  phone: 30,
  location: 120,
  university: 150,
  department: 120,
  about: 1000,
  profileImage: 2048,
  resumeUrl: 2048,
};

const arrayFields = ["skills", "education", "experience"];

// ======================
// GET MY PROFILE
// ======================

router.get("/", requireAuth, async (req, res) => {
  try {
    const db = getDB();

    const user = await db.collection("users").findOne(
      { _id: req.user._id },
      { projection: { passwordHash: 0 } }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not load profile",
    });
  }
});

// ======================
// GET PUBLIC USER PROFILE
// ======================

router.get("/public/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const db = getDB();

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(id) },
      {
        projection: {
          _id: 1,
          name: 1,
          profileImage: 1,
          location: 1,
          university: 1,
          department: 1,
          about: 1,
          skills: 1,
          education: 1,
          experience: 1,
          resumeUrl: 1,
        },
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get public profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not load public profile",
    });
  }
});

// ======================
// UPDATE MY PROFILE
// ======================

router.put("/", requireAuth, async (req, res) => {
  try {
    const body = req.body || {};
    const updates = {};

    for (const field of profileFields) {
      if (body[field] === undefined) continue;

      if (arrayFields.includes(field)) {
        if (!Array.isArray(body[field])) {
          return res.status(400).json({
            success: false,
            message: `${field} must be an array`,
          });
        }

        if (body[field].length > 30) {
          return res.status(400).json({
            success: false,
            message: `${field} cannot contain more than 30 items`,
          });
        }

        if (
          body[field].some(
            (item) =>
              typeof item !== "object" ||
              item === null ||
              Array.isArray(item)
          )
        ) {
          return res.status(400).json({
            success: false,
            message: `${field} contains invalid data`,
          });
        }

        updates[field] = body[field];
        continue;
      }

      if (typeof body[field] !== "string") {
        return res.status(400).json({
          success: false,
          message: `${field} must be a string`,
        });
      }

      const value = body[field].trim();

      if (value.length > fieldLimits[field]) {
        return res.status(400).json({
          success: false,
          message: `${field} must be within ${fieldLimits[field]} characters`,
        });
      }

      updates[field] = value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No profile fields provided",
      });
    }

    if (updates.name !== undefined && !updates.name) {
      return res.status(400).json({
        success: false,
        message: "Name cannot be empty",
      });
    }

    if (updates.profileImage) {
      try {
        const imageUrl = new URL(updates.profileImage);

        if (!["http:", "https:"].includes(imageUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Profile image must be a valid HTTP or HTTPS URL",
        });
      }
    }

    if (updates.resumeUrl) {
      try {
        const resumeUrl = new URL(updates.resumeUrl);

        if (!["http:", "https:"].includes(resumeUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Resume must be a valid HTTP or HTTPS URL",
        });
      }
    }

    updates.updatedAt = new Date();

    const db = getDB();

    await db.collection("users").updateOne(
      { _id: req.user._id },
      { $set: updates }
    );

    const updatedUser = await db.collection("users").findOne(
      { _id: req.user._id },
      { projection: { passwordHash: 0 } }
    );

    return res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not update profile",
    });
  }
});

// ======================
// CHANGE PASSWORD
// ======================

router.put("/change-password", requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({
        success: false,
        message: "New password must be 8 to 128 characters",
      });
    }

    const db = getDB();

    const user = await db.collection("users").findOne({
      _id: req.user._id,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.passwordHash
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.passwordHash
    );

    if (isSamePassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password",
      });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await db.collection("users").updateOne(
      { _id: req.user._id },
      {
        $set: {
          passwordHash,
          updatedAt: new Date(),
        },
      }
    );

    await db.collection("sessions").deleteMany({
      userId: req.user._id,
    });

    clearSessionCookie(res);

    return res.json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    console.error("Password change error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not change password",
    });
  }
});

export default router;
