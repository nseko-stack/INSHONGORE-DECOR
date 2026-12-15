import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { apiRateLimit } from "./middleware/rate-limit";
import {
  getTrustedOrigins,
} from "./config/security";
import serviceRoutes from "./routes/service.routes";
import bookingRoutes from "./routes/booking.routes";
import galleryRoutes from "./routes/gallery.routes";
import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import contactRoutes from "./routes/contact.routes";

const app = express();

app.set("trust proxy", 1);

const configuredOrigins = getTrustedOrigins();

const corsOptions = {
  origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
    if (!origin || configuredOrigins.has(origin)) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options(/^(.*)$/, cors(corsOptions));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use("/api", apiRateLimit);

app.get("/", (_req, res) => {
  res.json({
    message: "INSHONGORE DECOR API is running",
  });
});

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "inshongore-decor-api",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/contact", contactRoutes);

export default app;

export function listen(port: number, arg1: string, arg2: () => void) {
  throw new Error("Function not implemented.");
}
