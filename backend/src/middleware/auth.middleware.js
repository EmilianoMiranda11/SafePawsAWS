
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// Verificar autenticación y permisos vigentes
const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Se requiere un token de autenticación'
        });
    }

    const token = authHeader.split(' ')[1];

    let decoded;

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token inválido o expirado'
        });
    }

    try {
        const result = await pool.query(`
            SELECT
                u.user_id,
                u.organization_id,
                r.name AS role
            FROM users u
            INNER JOIN roles r
                ON u.role_id = r.role_id
            INNER JOIN organizations o
                ON u.organization_id = o.organization_id
            WHERE u.user_id = $1
                AND u.organization_id = $2
                AND u.is_active = TRUE
                AND o.is_active = TRUE
        `, [
            decoded.user_id,
            decoded.organization_id
        ]);

        if (result.rowCount !== 1) {
            return res.status(401).json({
                success: false,
                message: 'Usuario u organización sin acceso'
            });
        }

        const user = result.rows[0];

        const validRoles = [
            'ADMIN',
            'CAPTURISTA',
            'LECTOR'
        ];

        if (!validRoles.includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Rol no autorizado'
            });
        }

        req.user = user;

        return next();

    } catch (error) {
        console.error('Error al verificar sesión:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// Verificar permisos según el rol
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (
            !req.user ||
            !allowedRoles.includes(req.user.role)
        ) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos para realizar esta acción'
            });
        }

        return next();
    };
};

module.exports = {
    authenticateToken,
    authorizeRoles
};
