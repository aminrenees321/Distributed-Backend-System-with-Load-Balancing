const mysql = require("mysql2");

module.exports = mysql.createPool({
  host: "mysql",
  user: "root",
  password: "root",
  database: "devops",
  waitForConnections: true
});
