require('dotenv').config();

const app = require('./app');
const { pool, testConnection } = require('./config/database');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await testConnection();
        await pool.query(
            'ALTER TABLE animals ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP'
        );

        const server = app.listen(PORT, '0.0.0.0', () => {
            console.log(`
====================================
       SAFEPAWS API SERVER
====================================
Servidor: http://localhost:${PORT}
Base de datos: ${process.env.DB_NAME}
Entorno: ${process.env.NODE_ENV}
Estado: En ejecución
====================================
            `);
        });

        const shutdown = async (signal) => {
            console.log(`\n${signal}: cerrando SafePaws...`);

            server.close(async () => {
                try {
                    await pool.end();
                    console.log('Conexiones PostgreSQL cerradas');
                    process.exit(0);
                } catch (error) {
                    console.error('Error al cerrar PostgreSQL:', error.message);
                    process.exit(1);
                }
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

    } catch (error) {
        console.error('No se pudo iniciar SafePaws:', error.message);
        await pool.end();
        process.exit(1);
    }
};

startServer();