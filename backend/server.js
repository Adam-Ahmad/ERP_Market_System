require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await sequelize.authenticate();
  const server = app.listen(PORT, () => {
    console.log(`ERP Market API listening on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });

  process.on('SIGTERM', () => {
    server.close(async () => {
      await sequelize.close();
      process.exit(0);
    });
  });

  return server;
};

if (require.main === module) {
  start().catch((error) => {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  });
}

module.exports = start;
