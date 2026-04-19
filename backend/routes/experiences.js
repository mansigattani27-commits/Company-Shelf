// routes/experiences.js
const express = require('express');
const router  = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getExperiences, setExperiences, getCompanies } = require('../db');
const { authMiddleware, adminOnly, optionalAuth } = require('../middleware/auth');
const { appendLog } = require('../utils/logger');

function enrich(exps) {
  const cos = getCompanies();
  return exps.map(e => ({ ...e, company: cos.find(c => c.id === e.companyId) || null }));
}

// GET all — public (website uses this too)
router.get('/', optionalAuth, (req, res) => {
  let exps = getExperiences();
  const { branch, companyId, domain, year, role } = req.query;
  if (branch)    exps = exps.filter(e => e.branch?.toLowerCase() === branch.toLowerCase());
  if (companyId) exps = exps.filter(e => e.companyId === companyId);
  if (role)      exps = exps.filter(e => e.role?.toLowerCase().includes(role.toLowerCase()));
  if (domain || year) {
    const cos = getCompanies();
    const ids = cos.filter(c =>
      (!domain || c.domain === domain) && (!year || String(c.passoutYear) === String(year))
    ).map(c => c.id);
    exps = exps.filter(e => ids.includes(e.companyId));
  }
  res.json(enrich(exps));
});

// GET single
router.get('/:id', optionalAuth, (req, res) => {
  const exp = getExperiences().find(e => e.id === req.params.id);
  if (!exp) return res.status(404).json({ error: 'Not found' });
  res.json(enrich([exp])[0]);
});

// POST create
router.post('/', authMiddleware, adminOnly, (req, res) => {
  const { companyId, candidateName, branch, enrollmentNumber, cgpa, role, overallReview, rounds } = req.body;
  if (!companyId || !candidateName || !branch || !role)
    return res.status(400).json({ error: 'companyId, candidateName, branch, role required' });
  if (!getCompanies().find(c => c.id === companyId))
    return res.status(404).json({ error: 'Company not found' });
  const exp = {
    id: uuidv4(), companyId, candidateName, branch,
    enrollmentNumber: enrollmentNumber || '', cgpa: cgpa || null,
    role, overallReview: overallReview || '',
    rounds: (rounds || []).map((r, i) => ({ id: r.id || uuidv4(), order: i + 1, ...r })),
    publishedBy: req.user.email, publishedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
  const list = getExperiences();
  list.push(exp);
  setExperiences(list);
  appendLog(req.user.email, 'PUBLISH_EXPERIENCE', exp);
  res.status(201).json(exp);
});

// PUT edit
router.put('/:id', authMiddleware, adminOnly, (req, res) => {
  const list = getExperiences();
  const idx  = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const before  = { ...list[idx] };
  const rounds  = (req.body.rounds || list[idx].rounds || []).map((r, i) => ({ id: r.id || uuidv4(), order: i + 1, ...r }));
  const updated = { ...list[idx], ...req.body, rounds, id: req.params.id, updatedAt: new Date().toISOString() };
  list[idx] = updated;
  setExperiences(list);
  appendLog(req.user.email, 'EDIT_EXPERIENCE', { before, after: updated });
  res.json(updated);
});

// DELETE
router.delete('/:id', authMiddleware, adminOnly, (req, res) => {
  const list = getExperiences();
  const exp  = list.find(e => e.id === req.params.id);
  if (!exp) return res.status(404).json({ error: 'Not found' });
  setExperiences(list.filter(e => e.id !== req.params.id));
  appendLog(req.user.email, 'DELETE_EXPERIENCE', exp);
  res.json({ message: 'Deleted' });
});

module.exports = router;
