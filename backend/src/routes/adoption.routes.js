const express = require('express');
const router = express.Router();

const {
    getAdoptions,
    getAdoptionById,
    createAdoption,
    updateAdoptionStatus
} = require('../controllers/adoption.controller');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Consultas: todos los roles
router.get('/', getAdoptions);
router.get('/:id', getAdoptionById);

// Registro: ADMIN y CAPTURISTA
router.post(
    '/',
    authorizeRoles('ADMIN', 'CAPTURISTA'),
    createAdoption
);

// Aprobar o rechazar: solamente ADMIN
router.patch(
    '/:id/status',
    authorizeRoles('ADMIN'),
    updateAdoptionStatus
);

module.exports = router;