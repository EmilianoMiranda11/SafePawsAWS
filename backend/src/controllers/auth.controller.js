const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

// REGISTRO
const register = async (req, res) => {
    try {
        const {
            organization_id,
            full_name,
            email,
            password
        } = req.body;

        if (!organization_id || !full_name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        if (password.length < 10) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener al menos 10 caracteres'
            });
        }

        const organization = await pool.query(
            `SELECT organization_id
             FROM organizations
             WHERE organization_id = $1
             AND is_active = TRUE`,
            [organization_id]
        );

        if (organization.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Organización no encontrada'
            });
        }

        const emailNormalized = email.trim().toLowerCase();

        const existingUser = await pool.query(
            `SELECT user_id
             FROM users
             WHERE organization_id = $1
             AND LOWER(email) = $2`,
            [organization_id, emailNormalized]
        );

        if (existingUser.rowCount > 0) {
            return res.status(409).json({
                success: false,
                message: 'El correo ya está registrado'
            });
        }

        const role = await pool.query(
            `SELECT role_id FROM roles WHERE name = 'LECTOR'`
        );

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
            (organization_id, role_id, full_name, email, password_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_id, organization_id, role_id, full_name, email`,
            [
                organization_id,
                role.rows[0].role_id,
                full_name.trim(),
                emailNormalized,
                passwordHash
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente',
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Error en registro:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password, organization_id } = req.body;

        if (!email || !password || !organization_id) {
            return res.status(400).json({
                success: false,
                message: 'Correo, contraseña y organización son obligatorios'
            });
        }

        const result = await pool.query(
            `SELECT
                u.user_id,
                u.organization_id,
                u.full_name,
                u.email,
                u.password_hash,
                r.name AS role
             FROM users u
             INNER JOIN roles r ON u.role_id = r.role_id
             INNER JOIN organizations o
                ON u.organization_id = o.organization_id
             WHERE LOWER(u.email) = LOWER($1)
             AND u.organization_id = $2
             AND u.is_active = TRUE
             AND o.is_active = TRUE`,
            [email.trim(), organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        const user = result.rows[0];

        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas'
            });
        }

        const token = jwt.sign(
            {
                user_id: user.user_id,
                organization_id: user.organization_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1h'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Inicio de sesión exitoso',
            token,
            user: {
                user_id: user.user_id,
                organization_id: user.organization_id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Error en login:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    register,
    login
};