const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const activeTokens = new Set();

router.post("/login", (req, res) => {
  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return res.status(500).json({ error: "Admin password not configured on server" });
  }

  if (password !== adminPassword) {
    return res.status(401).json({ error: "Incorrect password" });
  }

  const token = crypto.randomBytes(24).toString("hex");
  activeTokens.add(token);

  res.json({ success: true, token });
});

function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  if (!token || !activeTokens.has(token)) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  next();
}

module.exports = { router, requireAdmin };
