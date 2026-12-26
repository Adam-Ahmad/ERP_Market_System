require('dotenv').config();

const defaults = {
  dialect: 'postgres',
  logging: false,
  pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
};
const ssl = process.env.DB_SSL === 'true'
  ? { dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } }
  : {};

const config = (fallbacks) => process.env.DATABASE_URL
  ? { ...defaults, ...ssl, use_env_variable: 'DATABASE_URL' }
  : {
      ...defaults,
      ...ssl,
      username: process.env.DB_USER || fallbacks.username,
      password: process.env.DB_PASSWORD || fallbacks.password,
      database: process.env.DB_NAME || fallbacks.database,
      host: process.env.DB_HOST || fallbacks.host,
      port: Number(process.env.DB_PORT) || 5432,
    };

module.exports = {
  development: config({ username: 'postgres', password: 'postgres', database: 'erp_market', host: 'localhost' }),
  test: config({ username: 'postgres', password: 'postgres', database: 'erp_market_test', host: 'localhost' }),
  production: config({ username: 'postgres', password: 'postgres', database: 'erp_market', host: 'localhost' }),
};
