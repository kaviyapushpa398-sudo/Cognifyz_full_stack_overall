// routes/notes.js
const express = require("express");
const Note    = require("../models/Note");
const protect = require("../middleware/auth");

const router = express.Router();

// All routes below are protected — token required
router.use(protect);

// ─── GET /api/notes — get all notes for logged-in user ─
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id })
      .sort({ createdAt: -1 }); // newest first

    res.json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (err) {
    console.error("Get notes error:", err);
    res.status(500).json({ success: false, message: "Failed to fetch notes." });
  }
});

// ─── POST /api/notes — create a new note ───────────────
router.post("/", async (req, res) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    const note = await Note.create({
      user:     req.user.id,
      title,
      content,
      category: category || "personal",
    });

    res.status(201).json({
      success: true,
      message: "Note saved successfully!",
      note,
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages[0] });
    }
    console.error("Create note error:", err);
    res.status(500).json({ success: false, message: "Failed to save note." });
  }
});

// ─── DELETE /api/notes/:id — delete a note ─────────────
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found." });
    }

    // Only owner can delete
    if (note.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this note.",
      });
    }

    await note.deleteOne();
    res.json({ success: true, message: "Note deleted." });
  } catch (err) {
    console.error("Delete note error:", err);
    res.status(500).json({ success: false, message: "Failed to delete note." });
  }
});

// ─── PUT /api/notes/:id — update a note ────────────────
router.put("/:id", async (req, res) => {
  try {
    const { title, content, category } = req.body;
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found." });
    }

    if (note.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this note.",
      });
    }

    note.title    = title    || note.title;
    note.content  = content  || note.content;
    note.category = category || note.category;

    await note.save();
    res.json({ success: true, message: "Note updated.", note });
  } catch (err) {
    console.error("Update note error:", err);
    res.status(500).json({ success: false, message: "Failed to update note." });
  }
});

module.exports = router;