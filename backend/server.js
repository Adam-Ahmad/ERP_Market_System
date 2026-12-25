require('dotenv').config();
const app = require('./src/app');

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log('================================================');
  console.log(`🚀  ERP Market System Backend`);
  console.log(`📡  Server running on port ${PORT}`);
  console.log(`🌍  Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗  API base URL: ${process.env.API_URL || `http://localhost:${PORT}/api`}`);
  console.log('================================================');
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

module.exports = server;
