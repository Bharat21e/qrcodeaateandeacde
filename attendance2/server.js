const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');
const path = require('path');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Serve images from the absolute path
const imageDir = path.join('C:/Users/BHARAT/OneDrive/ドキュメント/vscode coding/8 th sem project/userqr_genrate/uploads');
app.use('/uploads', express.static(imageDir));

// Serve the main HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/qr_codegenrater.html'));
});

// Database configurations
const employeDbConfig = {
    host: 'localhost',
    user: 'root',
    password: '23a9g25',
    database: 'employe'
};

const dynamicDbConfig = {
    host: 'localhost',
    user: 'root',
    password: '23a9g25',
    database: 'dynamicdb'
};

// Create database connections
const employeConnection = mysql.createConnection(employeDbConfig);
const dynamicConnection = mysql.createConnection(dynamicDbConfig);

employeConnection.connect(err => {
    if (err) {
        console.error('Error connecting to employe database:', err);
        process.exit(1);
    }
    console.log('Connected to employe database');
});

dynamicConnection.connect(err => {
    if (err) {
        console.error('Error connecting to dynamicdb database:', err);
        process.exit(1);
    }
    console.log('Connected to dynamicdb database');
});

// API Endpoint for scanning QR codes
app.post('/scan', async (req, res) => {
    const scannedData = req.body.data;
    console.log('Received scanned data:', scannedData);

    try {
        const employeResults = await new Promise((resolve, reject) => {
            employeConnection.query(
                'SELECT name, file_path FROM employe_data2 WHERE code = ?',
                [scannedData],
                (err, results) => {
                    if (err) return reject(err);
                    resolve(results);
                }
            );
        });

        if (employeResults.length > 0) {
            const name = employeResults[0].name;
            const filePath = employeResults[0].file_path;  
            const currentTime = new Date().toTimeString().slice(0, 8);
            console.log('name is', name);

            const dynamicResults = await new Promise((resolve, reject) => {
                dynamicConnection.query('SHOW TABLES', (err, results) => {
                    if (err) return reject(err);
                    resolve(results);
                });
            });

            let incomingTime = currentTime;
            let exitTime = null;

            for (const tableObj of dynamicResults) {
                const dynamicTableName = tableObj[`Tables_in_${dynamicDbConfig.database}`];

                const existingRecord = await new Promise((resolve, reject) => {
                    const query = `
                        SELECT * FROM ${mysql.escapeId(dynamicTableName)} 
                        WHERE name = ? AND incoming_time IS NOT NULL AND exit_time IS NULL
                    `;
                    dynamicConnection.query(query, [name], (err, results) => {
                        if (err) return reject(err);
                        resolve(results);
                    });
                });

                if (existingRecord.length > 0) {
                    // Update exit time
                    exitTime = currentTime;

                    await new Promise((resolve, reject) => {
                        const updateQuery = `
                            UPDATE ${mysql.escapeId(dynamicTableName)} 
                            SET exit_time = ? WHERE id = ?
                        `;
                        dynamicConnection.query(updateQuery, [exitTime, existingRecord[0].id], (err) => {
                            if (err) return reject(err);
                            console.log(`Exit time ${exitTime}, updated successfully.`);
                            resolve();
                        });
                    });
                } else {
                    // Insert new record with incoming time
                    await new Promise((resolve, reject) => {
                        const insertQuery = `
                            INSERT INTO ${mysql.escapeId(dynamicTableName)} 
                            (name, incoming_time, exit_time) VALUES (?, ?, NULL)
                        `;
                        dynamicConnection.query(insertQuery, [name, incomingTime], (err) => {
                            if (err) return reject(err);
                            console.log(`Data saved successfully.`);
                            console.log(`'Saved Incoming Time is  ${incomingTime} updated successfullly'`)
                            resolve();
                        });
                    });
                }
            }

            // Send the response with image path
            res.status(200).json({
                name,
                incoming_time: incomingTime,
                exit_time: exitTime || 'N/A',
                imagePath: filePath
            });

        } else {
            res.status(404).send('No matching data found.');
        }
    } catch (err) {
        console.error('Error processing request:', err);
        res.status(500).send('Internal Server Error');
    }
});

// Graceful shutdown: Close database connections when the server stops
function closeDatabaseConnections() {
    console.log('Closing database connections...');

    employeConnection.end(err => {
        if (err) console.error('Error closing employe database:', err);
        else console.log('Employe database connection closed.');
    });

    dynamicConnection.end(err => {
        if (err) console.error('Error closing dynamic database:', err);
        else console.log('Dynamic database connection closed.');
    });
}

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
