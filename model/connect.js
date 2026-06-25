import dotenv from 'dotenv'
dotenv.config()

import { Sequelize } from 'sequelize'

const sequelize = new Sequelize(
  process.env.DB_NAME  || 'todoSql',
  process.env.DB_USER  || 'root',
  process.env.DB_PASS  || '123456',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
    dialectOptions: { charset: 'utf8mb4' },
    define: { charset: 'utf8mb4', collate: 'utf8mb4_unicode_ci' },
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 }
  }
)

export default sequelize
