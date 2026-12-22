import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { connectDatabase } from "./config/database.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import { errorHandler, notFound } from "./middleware/error.js";

const app = express();
const port = Number(process.env.PORT || 3001);
const mongoUri = process.env.MONGODB_URI;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:4173,http://localhost:4173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    let isVercelOrigin = false;
    try {
      const originUrl = new URL(origin || "");
      isVercelOrigin = originUrl.protocol === "https:" && originUrl.hostname.endsWith(".vercel.app");
    } catch {
      isVercelOrigin = false;
    }

    if (!origin || allowedOrigins.includes(origin) || isVercelOrigin) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin is not allowed by CORS."));
  },
  credentials: true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "..", "public", "uploads")));

const lookupCache = new Map();
const cacheDurationMs = 5 * 60 * 1000;

app.get("/api/pincode/:pincode", async (request, response) => {
  const { pincode } = request.params;
  if (!/^\d{6}$/.test(pincode)) {
    response.status(400).json({ error: "PIN code must contain exactly 6 digits." });
    return;
  }

  const cachedResult = lookupCache.get(pincode);
  if (cachedResult && cachedResult.expiresAt > Date.now()) {
    response.json(cachedResult.data);
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  try {
    const upstreamResponse = await fetch(`https://api.postalpincode.in/pincode/${pincode}`, {
      signal: controller.signal,
    });
    if (!upstreamResponse.ok) throw new Error(`Postal lookup returned HTTP ${upstreamResponse.status}`);

    const result = await upstreamResponse.json();
    const postalRecord = result?.[0];
    if (postalRecord?.Status !== "Success" || !Array.isArray(postalRecord.PostOffice)) {
      response.status(404).json({ error: "No postal location was found for this PIN code." });
      return;
    }

    const data = {
      pincode,
      postOffices: postalRecord.PostOffice.map((office) => ({
        name: office.Name || "",
        district: office.District || "",
        state: office.State || "",
        block: office.Block || "",
        division: office.Division || "",
      })),
    };
    lookupCache.set(pincode, { data, expiresAt: Date.now() + cacheDurationMs });
    if (lookupCache.size > 256) lookupCache.delete(lookupCache.keys().next().value);
    response.json(data);
  } catch (error) {
    const message = error.name === "AbortError"
      ? "Postal lookup timed out. Please try again."
      : "Postal lookup is temporarily unavailable. Please try again.";
    response.status(502).json({ error: message });
  } finally {
    clearTimeout(timeoutId);
  }
});

app.get("/api/health", (request, response) => {
  response.json({ status: "ok", service: "Hanamkonda Tricity Services API" });
});

app.use("/api/admin", authRoutes);
app.use("/api", bookingRoutes);
app.use("/api", serviceRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  if (!mongoUri) throw new Error("MONGODB_URI is missing. Set it in the client/.env file.");

  await connectDatabase(mongoUri);
  app.listen(port, "0.0.0.0", () => {
    console.log(`API server listening on http://127.0.0.1:${port}`);
  });
}

start().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
