
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

const registerOrganization = async (req, res) => {
    let client;

    try {
        const {
            organization_name = req.body.organizationName,
            organization_email = req.body.organizationEmail,
            phone = req.body.organizationPhone,
            address = req.body.organizationAddress,
            full_name = req.body.name,
            email,
            password
        } = req.body;

        const requiredFields = [
            organization_name,
            organization_email,
            full_name,
            email,
            password
        ];

        if (requiredFields.some(
            value => typeof value !== 'string' || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: 'Completa todos los campos obligatorios'
            });
        }

        if (password.length < 10 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener mínimo 10 caracteres y máximo 72 bytes'
            });
        }

        if (
            organization_name.trim().length > 100 ||
            organization_email.trim().length > 150 ||
            full_name.trim().length > 120 ||
            email.trim().length > 150 ||
            (
                phone != null &&
                (
                    typeof phone !== 'string' ||
                    phone.trim().length > 20
                )
            ) ||
            (
                address != null &&
                typeof address !== 'string'
            )
        ) {
            return res.status(400).json({
                success: false,
                message: 'Datos inválidos o demasiado largos'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        client = await pool.connect();

        await client.query('BEGIN');

        const role = await client.query(
            `SELECT role_id
             FROM roles
             WHERE name = 'ADMIN'`
        );

        if (role.rowCount === 0) {
            throw new Error('El rol ADMIN no existe');
        }

        const organization = await client.query(
            `INSERT INTO organizations
            (name, email, phone, address)
            VALUES ($1, $2, $3, $4)
            RETURNING organization_id, name, email, phone, address`,
            [
                organization_name.trim(),
                organization_email.trim().toLowerCase(),
                phone?.trim() || null,
                address?.trim() || null
            ]
        );

        const organizationId =
            organization.rows[0].organization_id;

        // Registrar administrador
        const user = await client.query(
            `INSERT INTO users
            (organization_id, role_id, full_name, email, password_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_id, organization_id, role_id,
                      full_name, email`,
            [
                organizationId,
                role.rows[0].role_id,
                full_name.trim(),
                email.trim().toLowerCase(),
                passwordHash
            ]
        );

        await client.query('COMMIT');

        return res.status(201).json({
            success: true,
            message: 'Organización registrada correctamente',
            organization: organization.rows[0],
            user: {
                ...user.rows[0],
                role: 'ADMIN'
            }
        });

    } catch (error) {
        if (client) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                console.error('Rollback:', rollbackError);
            }
        }

        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'La organización o el correo ya está registrado'
            });
        }

        console.error('Error al registrar organización:', error);

        return res.status(500).json({
            success: false,
            message: 'Error al registrar la organización'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
};

// REGISTRO DE USUARIO EN ORGANIZACIÓN EXISTENTE
const register = async (req, res) => {
    try {
        const {
            full_name = req.body.name,
            email,
            password,
            role: requestedRole = 'LECTOR'
        } = req.body;

        const organization_id = req.user.organization_id;
        const validCollaboratorRoles = ['CAPTURISTA', 'LECTOR'];

        if (!validCollaboratorRoles.includes(requestedRole)) {
            return res.status(400).json({
                success: false,
                message: 'El rol indicado no es válido para un colaborador'
            });
        }

        if (
            req.body.organization_id &&
            req.body.organization_id !== organization_id
        ) {
            return res.status(403).json({
                success: false,
                message: 'No puedes registrar usuarios en otra organización'
            });
        }

        const requiredFields = [
            organization_id,
            full_name,
            email,
            password
        ];

        if (requiredFields.some(
            value => typeof value !== 'string' || !value.trim()
        )) {
            return res.status(400).json({
                success: false,
                message: 'Todos los campos son obligatorios'
            });
        }

        if (password.length < 10 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                success: false,
                message: 'La contraseña debe tener mínimo 10 caracteres y máximo 72 bytes'
            });
        }

        if (
            full_name.trim().length > 120 ||
            email.trim().length > 150
        ) {
            return res.status(400).json({
                success: false,
                message: 'El nombre o correo excede la longitud permitida'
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

        const roleResult = await pool.query(
            `SELECT role_id
             FROM roles
             WHERE name = $1`,
            [requestedRole]
        );

        if (roleResult.rowCount === 0) {
            throw new Error(`El rol ${requestedRole} no existe`);
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await pool.query(
            `INSERT INTO users
            (organization_id, role_id, full_name, email, password_hash)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING user_id, organization_id, role_id,
                      full_name, email`,
            [
                organization_id,
                roleResult.rows[0].role_id,
                full_name.trim(),
                emailNormalized,
                passwordHash
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente',
            user: {
                ...result.rows[0],
                role: requestedRole
            }
        });

    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({
                success: false,
                message: 'El correo ya está registrado'
            });
        }

        if (error.code === '22P02') {
            return res.status(400).json({
                success: false,
                message: 'ID de organización inválido'
            });
        }

        console.error('Error en registro:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

// INICIO DE SESIÓN
const login = async (req, res) => {
    try {
        const {
            email,
            password,
            organization_id,
            organization_email
        } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            (
                !organization_id &&
                !organization_email
            )
        ) {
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
             INNER JOIN roles r
                ON u.role_id = r.role_id
             INNER JOIN organizations o
                ON u.organization_id = o.organization_id
             WHERE LOWER(u.email) = LOWER($1)
             AND (
                (
                    $2::uuid IS NOT NULL
                    AND u.organization_id = $2::uuid
                )
                OR
                (
                    $2::uuid IS NULL
                    AND LOWER(o.email) = LOWER($3)
                )
             )
             AND u.is_active = TRUE
             AND o.is_active = TRUE`,
            [
                email.trim(),
                organization_id || null,
                organization_email || null
            ]
        );

        if (result.rowCount !== 1) {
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
        if (error.code === '22P02') {
            return res.status(400).json({
                success: false,
                message: 'ID de organización inválido'
            });
        }

        console.error('Error en login:', error);

        return res.status(500).json({
            success: false,
            message: 'Error interno del servidor'
        });
    }
};

module.exports = {
    register,
    login,
    registerOrganization
};
