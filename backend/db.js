// db.js — JSON file-based store. Logs are APPEND-ONLY; no delete/overwrite path is exposed.
const fs   = require('fs');
const path = require('path');

const D = path.join(__dirname, 'data');
const F = {
  companies:   path.join(D, 'companies.json'),
  experiences: path.join(D, 'experiences.json'),
  logs:        path.join(D, 'logs.json'),
  users:       path.join(D, 'users.json'),
};

if (!fs.existsSync(D)) fs.mkdirSync(D, { recursive: true });

function read(file, def = []) {
  try { return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : def; }
  catch { return def; }
}
function write(file, data) { fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8'); }

// Seed users
(function seed() {
  if (read(F.users, []).length === 0) {
    write(F.users, [
      { id:'1', email:'admin@vnit.ac.in',   password:'admin123',   role:'admin',  name:'VNIT Admin' },
      { id:'2', email:'tnp@vnit.ac.in',     password:'tnp123',     role:'admin',  name:'T&P Cell'   },
      { id:'3', email:'student@vnit.ac.in', password:'student123', role:'viewer', name:'Student'    },
    ]);
  }
})();

module.exports = {
  getCompanies:   ()  => read(F.companies,   []),
  setCompanies:   (d) => write(F.companies,   d),
  getExperiences: ()  => read(F.experiences, []),
  setExperiences: (d) => write(F.experiences, d),
  getLogs:        ()  => read(F.logs,        []),
  pushLog:        (e) => { const l = read(F.logs, []); l.push(e); write(F.logs, l); },
  getUsers:       ()  => read(F.users,       []),
};
