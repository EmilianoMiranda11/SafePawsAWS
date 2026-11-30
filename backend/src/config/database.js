const { Pool } = require('pg');

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000
});

// Comprobar conexión
const testConnection = async () => {
    try {
        const result = await pool.query('SELECT NOW()');

        console.log('PostgreSQL conectado correctamente');
        console.log('Hora del servidor:', result.rows[0].now);

    } catch (error) {
        console.error('Error al conectar con PostgreSQL:', error.message);
        throw error;
    }
};

module.exports = {
    pool,
    testConnection
};