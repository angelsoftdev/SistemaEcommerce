const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "pro_orders",
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;