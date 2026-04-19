// utils/logger.js
// Blockchain-style SHA-256 chained audit log.
//
// Hash input (one field per line, joined with \n):
//   previousHash
//   adminMail
//   timestamp
//   action
//   <payload as compact JSON>
//
// First entry's previousHash = "0" * 64 (genesis block).
// The hash of entry N becomes the previousHash of entry N+1.
// This makes the log tamper-evident: editing any entry breaks all hashes after it.

const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');

const GENESIS = '0'.repeat(64);

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function buildRaw(entry) {
  return [
    entry.previousHash,
    entry.adminMail,
    entry.timestamp,
    entry.action,
    JSON.stringify(entry.payload),
  ].join('\n');
}

function appendLog(adminMail, action, payload) {
  const logs        = db.getLogs();
  const previousHash = logs.length > 0 ? logs[logs.length - 1].hash : GENESIS;

  const entry = {
    id: uuidv4(),
    previousHash,
    adminMail,
    timestamp: new Date().toISOString(),
    action,
    payload,
    hash: '',
  };
  entry.hash = sha256(buildRaw(entry));

  db.pushLog(entry);
  return entry;
}

function verifyChain() {
  const logs = db.getLogs();
  for (let i = 0; i < logs.length; i++) {
    const expectedPrev = i === 0 ? GENESIS : logs[i - 1].hash;
    if (logs[i].previousHash !== expectedPrev) return { valid: false, brokenAt: i, reason: 'previousHash mismatch' };
    if (logs[i].hash !== sha256(buildRaw(logs[i]))) return { valid: false, brokenAt: i, reason: 'hash mismatch' };
  }
  return { valid: true, total: logs.length };
}

module.exports = { appendLog, verifyChain, GENESIS };
