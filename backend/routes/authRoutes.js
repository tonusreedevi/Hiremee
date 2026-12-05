
import express from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";

import { getDB } from "../config/db.js";

import {
  requireAuth,
  createSession,
  clearSessionCookie,
  getCookie,
} from "../middleware/auth.js";

const router = express.Router();

// ======================
// SIGNUP
// ======================

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!cleanName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must be within 80 characters",
      });
    }

    if (normalizedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email",
      });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        success: false,
        message: "Password must be 8 to 128 characters",
      });
    }

    const db = getDB();

    const passwordHash = await bcrypt.hash(password, 12);

    const user = {
      name: cleanName,
      email: normalizedEmail,
      passwordHash,
      profileImage: "",
      phone: "",
      location: "",
      university: "",
      department: "",
      about: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("users").insertOne(user);

    await createSession(result.insertedId, res);

    const { passwordHash: removed, ...safeUser } = user;

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: {
        ...safeUser,
        _id: result.insertedId,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    console.error("Signup error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Signup failed",
    });
  }
});

// ======================
// LOGIN
// ======================

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const db = getDB();

    const user = await db.collection("users").findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    await createSession(user._id, res);

    const { passwordHash: removed, ...safeUser } = user;

    return res.json({
      success: true,
      message: "Login successful",
      user: safeUser,
    });
  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});

// ======================
// LOGOUT
// ======================

router.post("/logout", async (req, res) => {
  try {
    const token = getCookie(req, "hireme_session");

    if (token) {
      const tokenHash = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

      await getDB().collection("sessions").deleteOne({
        tokenHash,
      });
    }

    clearSessionCookie(res);

    return res.json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    console.error("Logout error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
});

// ======================
// CURRENT USER
// ======================

router.get("/me", requireAuth, (req, res) => {
  return res.json({
    success: true,
    user: req.user,
  });
});

export default router;
