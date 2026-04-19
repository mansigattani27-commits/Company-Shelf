// backend/routes/auth.js
// Supports two login formats:
//   1. Email login  → admin@vnit.ac.in  (admins stored in users.json)
//   2. Student ID   → bt24cse066        (pattern: bt/mt/ph + 2-digit year + dept + 3-digit roll)
//                     valid depts: cse, ece, cme, min, civ, eee, mec, mme, it, bio, met
//
// Student IDs are NOT stored in users.json — they are validated by regex.
// All valid student IDs get role = 'viewer'.

const express = require('express');
const router  = express.Router();
const { getUsers } = require('../db');

// Regex: (bt|mt|ph)(2-digit year)(dept)(3-digit roll)
const STUDENT_REGEX = /^(bt|mt|ph)\d{2}(CSE|ECE|CME|MIN|CIV|EEE|MEC|MME)\d{3}$/i;

// Dept code → full branch name (used for display)
const DEPT_MAP = {
  CSE:'CSE', ECE:'ECE', CME:'CME', MIN:'MINING', CIV:'CIVIL',
  EEE:'EEE', MEC:'MECH', MME:'MME',
};

function parseStudentId(id) {
  const m = id.toLowerCase().match(/^(bt)(\d{2})(CSE|ECE|CME|MIN|CIV|EEE|MEC|MME)(\d{3})$/);
  if (!m) return null;
  return {
    program:    m[1].toUpperCase(),          // BT / MT / PH
    yearOfAdm:  '20' + m[2],                 // 2024
    dept:       DEPT_MAP[m[3]] || m[3].toUpperCase(),
    roll:       m[4],
    displayName: id.toUpperCase(),
  };
}

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email/Student-ID and password required' });
  }

  const identifier = email.trim();

  // ── Check if it looks like a student ID (no @ sign) ──────────────────
  if (!identifier.includes('@')) {
    const parsed = parseStudentId(identifier);
    if (!parsed) {
      return res.status(401).json({
        error: 'Invalid Student ID format. Expected: BTxxCSExxx (program + year + dept + roll)',
      });
    }
    // For demo/MVP, any valid student ID with password "vnit" or their roll number logs in.
    // In production replace this with a real student DB lookup.
    const roll = parsed.roll;
    if (password !== 'vnit' && password !== roll) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = Buffer.from(`${identifier.toLowerCase()}:viewer`).toString('base64');
    return res.json({
      token,
      user: {
        id:    identifier.toLowerCase(),
        email: identifier.toLowerCase(),
        name:  parsed.displayName,
        role:  'viewer',
        dept:  parsed.dept,
        year:  parsed.yearOfAdm,
      },
    });
  }

  // ── Email login (admins) ──────────────────────────────────────────────
  const user = getUsers().find(u => u.email.toLowerCase() === identifier.toLowerCase() && u.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = Buffer.from(`${user.email}:${user.role}`).toString('base64');
  return res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

module.exports = router;
