const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Registration = require("../models/Registration");
const { requireAdmin } = require("./adminAuth");

const router = express.Router();

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

router.post("/", upload.single("screenshot"), async (req, res) => {
  try {
    const { fullName, instituteName, contact, competitions, totalFee } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "Payment screenshot is required" });
    }

    let competitionsArr = competitions;
    if (typeof competitions === "string") {
      try {
        competitionsArr = JSON.parse(competitions);
      } catch {
        return res.status(400).json({ error: "Invalid competitions data" });
      }
    }

    if (!Array.isArray(competitionsArr) || competitionsArr.length === 0) {
      return res.status(400).json({ error: "Select at least one competition" });
    }

    const registration = await Registration.create({
      fullName,
      instituteName,
      contact,
      competitions: competitionsArr,
      totalFee,
      screenshotPath: req.file.filename,
    });

    res.status(201).json({ success: true, registration });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error, please try again" });
  }
});

router.get("/", requireAdmin, async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    await Registration.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
