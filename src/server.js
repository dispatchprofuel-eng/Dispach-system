const app = require('./app');
const initDB = require('./database/initDB');

const PORT = 3000;

// Initialize DB
initDB();

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
