// server.js — Main Entry Point
require("dotenv").config();

const express   = require("express");
const mongoose  = require("mongoose");
const cors      = require("cors");
const path      = require("path");

const authRoutes  = require("./routes/auth");
const noteRoutes  = require("./routes/notes");

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, "public")));

// ─── API Routes ────────────────────────────────────────
app.use("/api/auth",  authRoutes);
app.use("/api/notes", noteRoutes);

// ─── Health Check ──────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
    time: new Date().toISOString(),
  });
});

app.get("/", (req, res) => {
  res.send("🚀 Backend is running successfully");
});
// ─── Serve frontend for all other routes ───────────────
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// ─── Global Error Handler ──────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Something went wrong!" });
});

// ─── Connect to MongoDB & Start Server ─────────────────
const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`📋 API endpoints:`);
      console.log(`   POST   /api/auth/register`);
      console.log(`   POST   /api/auth/login`);
      console.log(`   GET    /api/auth/profile   [protected]`);
      console.log(`   GET    /api/notes           [protected]`);
      console.log(`   POST   /api/notes           [protected]`);
      console.log(`   PUT    /api/notes/:id       [protected]`);
      console.log(`   DELETE /api/notes/:id       [protected]`);
    });
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    console.error("👉 Make sure MongoDB is running and MONGO_URI in .env is correct.");
    process.exit(1);
  }
};

startServer();

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});