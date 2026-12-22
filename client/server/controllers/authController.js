import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

function signSession(admin) {
  return jwt.sign(
    { adminId: admin._id.toString(), role: admin.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" },
  );
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 8 * 60 * 60 * 1000,
  };
}

export async function login(request, response, next) {
  try {
    const username = String(request.body.username || "").trim().toLowerCase();
    const password = String(request.body.password || "");
    if (!username || !password) {
      response.status(400).json({ error: "Username and password are required." });
      return;
    }

    const admin = await Admin.findOne({ username }).select("+passwordHash username name role");
    if (!admin || !(await admin.comparePassword(password))) {
      response.status(401).json({ error: "Invalid username or password." });
      return;
    }

    response.cookie("adminToken", signSession(admin), cookieOptions());
    response.json({ admin: { id: admin._id, username: admin.username, name: admin.name, role: admin.role } });
  } catch (error) {
    next(error);
  }
}

export async function me(request, response) {
  response.json({ admin: request.admin });
}

export function logout(request, response) {
  response.clearCookie("adminToken", {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });
  response.json({ message: "Logged out successfully." });
}

export async function updateProfile(request, response, next) {
  try {
    const name = String(request.body.name || "").trim();
    const currentPassword = String(request.body.currentPassword || "");
    const newPassword = String(request.body.newPassword || "");

    const admin = await Admin.findById(request.admin._id).select("+passwordHash");
    if (!admin) {
      response.status(404).json({ error: "Administrator account not found." });
      return;
    }

    if (name) admin.name = name;

    if (newPassword) {
      if (newPassword.length < 10) {
        response.status(400).json({ error: "New password must be at least 10 characters." });
        return;
      }
      if (!currentPassword || !(await admin.comparePassword(currentPassword))) {
        response.status(401).json({ error: "Current password is incorrect." });
        return;
      }
      await admin.setPassword(newPassword);
    }

    await admin.save();
    response.json({ admin: { id: admin._id, username: admin.username, name: admin.name, role: admin.role } });
  } catch (error) {
    next(error);
  }
}
