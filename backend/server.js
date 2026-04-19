// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// Routes
const authRoutes = require('./routes/auth');
const companiesRoutes = require('./routes/companies');
const experiencesRoutes = require('./routes/experiences');
const logsRoutes = require('./routes/logs');

app.use('/api/auth', authRoutes);
app.use('/api/companies', companiesRoutes);
app.use('/api/experiences', experiencesRoutes);
app.use('/api/logs', logsRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.listen(PORT, () => {
  console.log(`\n🚀 Company Shelf Backend running on http://localhost:${PORT}`);
  console.log(`📋 Test credentials:`);
  console.log(`   Admin:   admin@vnit.ac.in / admin123`);
  console.log(`   Admin:   tnp@vnit.ac.in / tnp123`);
  console.log(`   Viewer:  student@vnit.ac.in / student123\n`);
});
