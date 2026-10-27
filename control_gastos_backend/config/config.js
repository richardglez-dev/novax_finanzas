const mysql = require("mysql2/promise");
module.exports = () => {
  if (!process.env.MYSQL_URL)
    throw new Error(
      "Configure MYSQL_URL para una base nueva de Control de Gastos.",
    );
  return mysql.createPool({
    uri: process.env.MYSQL_URL,
    connectionLimit: 10,
    dateStrings: true,
    decimalNumbers: false,
    supportBigNumbers: true,
    bigNumberStrings: true,
  });
};
