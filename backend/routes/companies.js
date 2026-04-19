// routes/companies.js
const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getCompanies, setCompanies } = require('../db');
const { authMiddleware, adminOnly, optionalAuth } = require('../middleware/auth');
const { appendLog } = require('../utils/logger');

// GET all — public (used by website too)
router.get('/', optionalAuth, (req, res) => res.json(getCompanies()));

// GET single
router.get('/:id', optionalAuth, (req, res) => {
  const c = getCompanies().find(c => c.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json(c);
});

// POST create
router.post('/', authMiddleware, adminOnly, (req, res) => {
  const { name, cgpaCriteria, cgpaValue, type, branches, dateOfHiring, passoutYear, domain } = req.body;
  if (!name || !type || !domain) return res.status(400).json({ error: 'name, type, domain required' });
  const list = getCompanies();
  const dup  = list.find(c => c.name.toLowerCase() === name.toLowerCase() && c.type === type && String(c.passoutYear) === String(passoutYear));
  if (dup) return res.status(409).json({ error: 'Company already exists for this type & year', existing: dup });
  const company = {
    id: uuidv4(), name, cgpaCriteria: cgpaCriteria || 'no_backlogs',
    cgpaValue: cgpaCriteria === 'cgpa' ? cgpaValue : null,
    type, branches: branches || [], dateOfHiring: dateOfHiring || null,
    passoutYear: passoutYear || null, domain,
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  list.push(company);
  setCompanies(list);
  appendLog(req.user.email, 'ADD_COMPANY', company);
  res.status(201).json(company);
});

// PUT edit
router.put('/:id', authMiddleware, adminOnly, (req, res) => {
  const list = getCompanies();
  const idx  = list.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const before  = { ...list[idx] };
  const updated = { ...list[idx], ...req.body, id: req.params.id, updatedAt: new Date().toISOString() };
  list[idx] = updated;
  setCompanies(list);
  appendLog(req.user.email, 'EDIT_COMPANY', { before, after: updated });
  res.json(updated);
});

// DELETE
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  const list    = getCompanies();
  const company = list.find(c => c.id === req.params.id);
  if (!company) return res.status(404).json({ error: 'Not found' });
  setCompanies(list.filter(c => c.id !== req.params.id));
  appendLog(req.user.email, 'DELETE_COMPANY', company);
  res.json({ message: 'Deleted' });
});

module.exports = router;
