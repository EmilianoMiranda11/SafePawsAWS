const express = require('express');
const router = express.Router();

const {
    getUsers,
    getUserById,
    updateUserRole,
    toggleUserStatus
} = require('../controllers/user.controller');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/auth.middleware');

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Todas las operaciones de administración requieren ADMIN
router.use(authorizeRoles('ADMIN'));

router.get('/', getUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', updateUserRole);
router.patch('/:id/status', toggleUserStatus);

module.exports = router;