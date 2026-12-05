
import crypto from "crypto";
import { getDB } from "../config/db.js";

const getCookie = (req, name) => {
  const cookies = req.headers.cookie || "";

  const cookie = cookies
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${name}=`));

  if (!cookie) return null;

  try {
    return decodeURIComponent(
      cookie.substring(name.length + 1)
    );
  } catch {
    return null;
  }
};

export const requireAuth = async (req, res, next) => {
  try {
    const token = getCookie(req, "hireme_session");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const db = getDB();

    const session = await db.collection("sessions").findOne({
      tokenHash,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again",
      });
    }

    const user = await db.collection("users").findOne(
      { _id: session.userId },
      { projection: { passwordHash: 0 } }
    );

    if (!user) {
      await db.collection("sessions").deleteOne({
        _id: session._id,
      });

      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    req.user = user;
    req.sessionId = session._id;

    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

export const createSession = async (userId, res) => {
  const db = getDB();

  const token = crypto.randomBytes(32).toString("hex");

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  await db.collection("sessions").insertOne({
    tokenHash,
    userId,
    expiresAt,
    createdAt: new Date(),
  });

  const isProduction = process.env.NODE_ENV === "production";

  const sameSite = isProduction ? "None" : "Lax";
  const secure = isProduction ? "; Secure" : "";

  res.setHeader(
    "Set-Cookie",
    `hireme_session=${token}; HttpOnly; Path=/; SameSite=${sameSite}; Max-Age=604800${secure}`
  );
};

export const clearSessionCookie = (res) => {
  const isProduction = process.env.NODE_ENV === "production";

  const sameSite = isProduction ? "None" : "Lax";
  const secure = isProduction ? "; Secure" : "";

  res.setHeader(
    "Set-Cookie",
    `hireme_session=; HttpOnly; Path=/; SameSite=${sameSite}; Max-Age=0${secure}`
  );
};

export { getCookie };
