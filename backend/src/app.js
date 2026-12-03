const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const animalRoutes = require('./routes/animal.routes');
const adoptionRoutes = require('./routes/adoption.routes');
const userRoutes = require('./routes/user.routes');
const organizationRoutes = require('./routes/organization.routes');

const app = express();

// Seguridad HTTP
app.use(helmet());

// Configuración CORS
const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL
        .split(',')
        .map(origin => origin.trim())
    : [
        'http://localhost:5173',
        'http://localhost:3001'
    ];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error('Origen no permitido por CORS')
        );
    },
    methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE'
    ],
    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ]
}));

// Interpretar JSON
app.use(express.json());

// Límite general de solicitudes
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Demasiadas solicitudes. Intenta más tarde.'
    }
});

app.use(limiter);

// Consultas públicas para LECTOR sin sesión
app.use('/api/organizations', organizationRoutes);

// Registro e inicio de sesión
app.use('/api/auth', authRoutes);

// Rutas protegidas por autenticación y roles
app.use('/api/animals', animalRoutes);
app.use('/api/adoptions', adoptionRoutes);
app.use('/api/users', userRoutes);

// Comprobar estado de la API
app.get('/api/health', (req, res) => {
    return res.status(200).json({
        success: true,
        message: 'SafePaws API funcionando correctamente',
        version: '1.0.0'
    });
});

// Ruta inexistente
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: 'Ruta no encontrada'
    });
});

module.exports = app;
