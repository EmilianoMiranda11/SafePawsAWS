const { pool } = require('../config/database');

// Listar usuarios de la organización
const getUsers = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT u.user_id, u.organization_id, u.full_name,
                    u.email, u.is_active, u.created_at,
                    r.name AS role
             FROM users u
             JOIN roles r ON r.role_id = u.role_id
             WHERE u.organization_id = $1
             ORDER BY u.created_at DESC`,
            [req.user.organization_id]
        );

        res.json({
            success: true,
            total: result.rowCount,
            users: result.rows
        });
    } catch (error) {
        console.error('Error al consultar usuarios:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al consultar usuarios'
        });
    }
};

// Consultar un usuario por ID
const getUserById = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT u.user_id, u.organization_id, u.full_name,
                    u.email, u.is_active, u.created_at,
                    r.name AS role
             FROM users u
             JOIN roles r ON r.role_id = u.role_id
             WHERE u.user_id = $1 AND u.organization_id = $2`,
            [req.params.id, req.user.organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Error al consultar usuario:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al consultar usuario'
        });
    }
};

// Cambiar rol de un usuario
const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;

        const validRoles = ['ADMIN', 'CAPTURISTA', 'LECTOR'];

        if (!validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'El rol indicado no es válido'
            });
        }

        if (req.params.id === req.user.user_id) {
            return res.status(400).json({
                success: false,
                message: 'No puedes modificar tu propio rol'
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET role_id = (
                 SELECT role_id FROM roles WHERE name = $1
             )
             WHERE user_id = $2 AND organization_id = $3
             RETURNING user_id, organization_id, full_name, email, role_id`,
            [role, req.params.id, req.user.organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Rol actualizado correctamente',
            user: {
                ...result.rows[0],
                role
            }
        });
    } catch (error) {
        console.error('Error al cambiar rol:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al cambiar el rol'
        });
    }
};

// Activar o desactivar usuario
const toggleUserStatus = async (req, res) => {
    try {
        const { is_active } = req.body;

        if (typeof is_active !== 'boolean') {
            return res.status(400).json({
                success: false,
                message: 'is_active debe ser true o false'
            });
        }

        if (req.params.id === req.user.user_id && !is_active) {
            return res.status(400).json({
                success: false,
                message: 'No puedes desactivar tu propia cuenta'
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET is_active = $1
             WHERE user_id = $2 AND organization_id = $3
             RETURNING user_id, organization_id, full_name, email, is_active`,
            [is_active, req.params.id, req.user.organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            message: is_active
                ? 'Usuario activado correctamente'
                : 'Usuario desactivado correctamente',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Error al cambiar estado:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al cambiar estado del usuario'
        });
    }
};

module.exports = {
    getUsers,
    getUserById,
    updateUserRole,
    toggleUserStatus
};