const express = require('express');
const mysql = require('mysql2');
const app = express();
const PORT = 3000;

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // Replace with your MySQL username
  password: '23a9g25', // Replace with your MySQL password
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL');
});

// Serve static files
app.use(express.static('public'));

// Create database and table with formatted table name
app.post('/create', (req, res) => {
  const dbName = 'dynamicdb';
  const tableName = new Date().toISOString().split('T')[0].replace(/-/g, '_'); // Generate table name as YYYY_MM_DD

  // Create database if it doesn't exist
  const createDatabaseQuery = `CREATE DATABASE IF NOT EXISTS \`${dbName}\``;
  db.query(createDatabaseQuery, (err) => {
    if (err) {
      return res.json({ success: false, message: 'Failed to create database', error: err });
    }

    // Use the created database
    const useDatabaseQuery = `USE \`${dbName}\``;
    db.query(useDatabaseQuery, (err) => {
      if (err) {
        return res.json({ success: false, message: 'Failed to select database', error: err });
      }

      // Create table with formatted name
      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS \`${tableName}\` (
          \`id\` INT NOT NULL AUTO_INCREMENT,
          \`name\` VARCHAR(45) NOT NULL,
          \`incoming_time\` VARCHAR(45) NOT NULL,
          \`exit_time\` VARCHAR(45),
          PRIMARY KEY (\`id\`)
        )
      `;

      db.query(createTableQuery, (err) => {
        if (err) {
          return res.json({ success: false, message: 'Failed to create table', error: err });
        }

        res.json({ success: true, message: `Table '${tableName}' created successfully in database '${dbName}'` });
      });
    });
  });
});


// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
