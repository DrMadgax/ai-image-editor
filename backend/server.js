const express = require("express");
const cors = require("cors");
const { spawn, exec } = require("child_process");
const fs = require("fs");

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "minor-project-2026";
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/roomai";
const PORT = process.env.PORT || 3000;

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));


// Connect to MongoDB
mongoose.connect(MONGO_URI);

// User schema
const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
}));


const HistoryItem = mongoose.model("HistoryItem", new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  mode: String,
  prompt: String,
  image: String, 
  analysis: Object,
  time: String,
  createdAt: { type: Date, default: Date.now },
}));

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
};

// Save a history item
app.post("/history", authMiddleware, async (req, res) => {
  try {
    console.log("saving history for user:", req.user.userId);
    const item = await HistoryItem.create({
      userId: req.user.userId,
      mode: req.body.mode,
      prompt: req.body.prompt,
      image: req.body.image,
      analysis: req.body.analysis,
      time: req.body.time,
    });
    res.json({ success: true, id: item._id });
  } catch (err) {
    console.log("history save error:", err.message); // ← tells you exactly what's wrong
    res.status(500).json({ error: "Failed to save" });
  }
});

// Get all history for logged-in user
app.get("/history", authMiddleware, async (req, res) => {
  try {
    const items = await HistoryItem.find({ userId: req.user.userId })
      .sort({ createdAt: -1 }).limit(50);
    res.json(items);
  } catch {
    res.status(500).json({ error: "Failed to fetch" });
  }
});

// Delete a history item
app.delete("/history/:id", authMiddleware, async (req, res) => {
  try {
    await HistoryItem.deleteOne({ _id: req.params.id, userId: req.user.userId });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to delete" });
  }
});


// Register route
app.post("/register", async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashed });
    res.json({ success: true });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: "Username already taken" });
    res.status(500).json({ error: "Server error" });
  }
});

// Login route
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ error: "Invalid username or password" });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ error: "Invalid username or password" });
  const token = jwt.sign({ userId: user._id, username }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ success: true, token, username });
});

// Serve images with NO cache so the browser always fetches fresh
app.use("/images", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
}, express.static(__dirname));

// ── GENERATE ──────────────────────────────────────────────────────────────────
app.post("/generate", (req, res) => {
  console.log("🔥 Generate request received");
  const prompt = req.body.prompt || "";

  const py = spawn("python", ["generate.py", "generate", prompt]);

  py.stderr.on("data", (data) => console.error("Python:", data.toString()));

  py.on("close", (code) => {
    if (code !== 0) return res.status(500).json({ error: "Generation failed" });
    res.json({ image: "http://localhost:3000/images/generated.png" });
  });
});

// ── EDIT ──────────────────────────────────────────────────────────────────────
app.post("/edit", (req, res) => {
  console.log("🔥 Edit request received");
  const { prompt, mask, image } = req.body;

  const maskData = mask.replace(/^data:image\/png;base64,/, "");
  fs.writeFileSync("mask.png", maskData, "base64");

  const imgData = image.replace(/^data:image\/\w+;base64,/, "");
  fs.writeFileSync("input.png", imgData, "base64");

  exec(`python generate.py edit "${prompt}"`, (err, stdout, stderr) => {
    console.log("STDOUT:", stdout);
    if (stderr) console.error("STDERR:", stderr);
    if (err) return res.status(500).json({ error: "Edit failed" });
    res.json({ image: "http://localhost:3000/images/final.png" });
  });
});

// ── ANALYZE ───────────────────────────────────────────────────────────────────
app.post("/analyze", (req, res) => {
  console.log("🔥 Analyze request received");
  const { image } = req.body;

  // Save uploaded image for Python to read
  const imgData = image.replace(/^data:image\/\w+;base64,/, "");
  fs.writeFileSync("input.png", imgData, "base64");

  const py = spawn("python", ["generate.py", "analyze"]);
  let output = "";

  py.stdout.on("data", (data) => (output += data.toString()));
  py.stderr.on("data", (data) => console.error("Python:", data.toString()));

  py.on("close", () => {
    try {
      res.json(JSON.parse(output));
    } catch {
      console.error("Parse failed:", output);
      res.status(500).json({ error: "Parse failed" });
    }
  });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT} 🚀`));