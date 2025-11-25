const mysql = require("mysql2/promise");
const logger = require("./logger");

let pool;

function getMysqlPool(){
  if (pool) return pool;
  pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASS,
    database: process.env.MYSQL_DB,
    waitForConnections: true,
    connectionLimit: 10
  });
  logger.info("Connected to MySQL");
  return pool;
}

module.exports = { getMysqlPool };