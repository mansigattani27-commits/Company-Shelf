// routes/logs.js — READ-ONLY. No POST/PUT/DELETE. Logs are written only by logger.js internally.
const express = require('express');
const router  = express.Router();
const { getLogs } = require('../db');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { verifyChain } = require('../utils/logger');

// GET all logs — admin only, newest first
router.get('/', authMiddleware, adminOnly, (req, res) => {
  let logs = getLogs();
  const { action, email } = req.query;
  if (action) logs = logs.filter(l => l.action === action);
  if (email)  logs = logs.filter(l => l.adminMail === email);
  res.json([...logs].reverse());
});

// GET chain integrity check — admin only
router.get('/verify', authMiddleware, adminOnly, (req, res) => {
  res.json(verifyChain());
});

module.exports = router;
