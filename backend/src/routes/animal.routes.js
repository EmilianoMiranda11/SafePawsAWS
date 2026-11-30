const express = require('express');
const router = express.Router();

const {
    getAnimals,
    getAnimalById,
    createAnimal,
    updateAnimal,
    deleteAnimal
} = require('../controllers/animal.controller');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Consulta: todos los roles
router.get('/', getAnimals);
router.get('/:id', getAnimalById);

// Registro: ADMIN y CAPTURISTA
router.post(
    '/',
    authorizeRoles('ADMIN', 'CAPTURISTA'),
    createAnimal
);

// Actualización: ADMIN y CAPTURISTA
router.put(
    '/:id',
    authorizeRoles('ADMIN', 'CAPTURISTA'),
    updateAnimal
);

// Eliminación: solamente ADMIN
router.delete(
    '/:id',
    authorizeRoles('ADMIN'),
    deleteAnimal
);

module.exports = router;