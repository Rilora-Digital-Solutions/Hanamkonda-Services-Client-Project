import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export async function requireAdmin(request, response, next) {
  try {
    const token = request.cookies?.adminToken;
    if (!token) {
      response.status(401).json({ error: "Authentication required." });
      return;
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== "admin") {
      response.status(403).json({ error: "Administrator access required." });
      return;
    }

    const admin = await Admin.findById(payload.adminId).select("_id username name role");
    if (!admin) {
      response.status(401).json({ error: "Administrator account no longer exists." });
      return;
    }

    request.admin = admin;
    next();
  } catch {
    response.status(401).json({ error: "Invalid or expired session." });
  }
}
