const { pool } = require('../config/database');

const getAnimals = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM animals
             WHERE organization_id = $1 AND deleted_at IS NULL
             ORDER BY created_at DESC`,
            [req.user.organization_id]
        );

        res.json({
            success: true,
            total: result.rowCount,
            animals: result.rows
        });
    } catch (error) {
        console.error('Error al consultar animales:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al consultar animales'
        });
    }
};

const getAnimalById = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM animals
             WHERE animal_id = $1
               AND organization_id = $2
               AND deleted_at IS NULL`,
            [req.params.id, req.user.organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Animal no encontrado'
            });
        }

        res.json({
            success: true,
            animal: result.rows[0]
        });
    } catch (error) {
        console.error('Error al consultar animal:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al consultar animal'
        });
    }
};

const createAnimal = async (req, res) => {
    try {
        const {
            name,
            species,
            breed,
            age,
            gender,
            description
        } = req.body;

        if (!name || !species) {
            return res.status(400).json({
                success: false,
                message: 'El nombre y la especie son obligatorios'
            });
        }

        if (age !== undefined && age !== null &&
            (!Number.isInteger(age) || age < 0)) {
            return res.status(400).json({
                success: false,
                message: 'La edad debe ser un entero mayor o igual a cero'
            });
        }

        const result = await pool.query(
            `INSERT INTO animals
             (organization_id, name, species, breed, age, gender, description)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [
                req.user.organization_id,
                name,
                species,
                breed || null,
                age ?? null,
                gender || null,
                description || null
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Animal registrado correctamente',
            animal: result.rows[0]
        });
    } catch (error) {
        console.error('Error al registrar animal:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al registrar animal'
        });
    }
};

const updateAnimal = async (req, res) => {
    try {
        const {
            name,
            species,
            breed,
            age,
            gender,
            description,
            status
        } = req.body;

        if (age !== undefined && age !== null &&
            (!Number.isInteger(age) || age < 0)) {
            return res.status(400).json({
                success: false,
                message: 'La edad debe ser un entero mayor o igual a cero'
            });
        }

        const result = await pool.query(
            `UPDATE animals
             SET name = COALESCE($1, name),
                 species = COALESCE($2, species),
                 breed = COALESCE($3, breed),
                 age = COALESCE($4, age),
                 gender = COALESCE($5, gender),
                 description = COALESCE($6, description),
                 status = COALESCE($7, status)
             WHERE animal_id = $8
               AND organization_id = $9
               AND deleted_at IS NULL
             RETURNING *`,
            [
                name ?? null,
                species ?? null,
                breed ?? null,
                age ?? null,
                gender ?? null,
                description ?? null,
                status ?? null,
                req.params.id,
                req.user.organization_id
            ]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Animal no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Animal actualizado correctamente',
            animal: result.rows[0]
        });
    } catch (error) {
        console.error('Error al actualizar animal:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar animal'
        });
    }
};

const deleteAnimal = async (req, res) => {
    try {
        const result = await pool.query(
            `UPDATE animals
             SET deleted_at = CURRENT_TIMESTAMP
             WHERE animal_id = $1
               AND organization_id = $2
               AND deleted_at IS NULL
             RETURNING animal_id`,
            [req.params.id, req.user.organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Animal no encontrado'
            });
        }

        res.json({
            success: true,
            message: 'Animal retirado del catálogo; su historial de adopciones se conserva'
        });
    } catch (error) {
        console.error('Error al eliminar animal:', error.message);
        res.status(500).json({
            success: false,
            message: 'No se pudo eliminar el animal'
        });
    }
};

module.exports = {
    getAnimals,
    getAnimalById,
    createAnimal,
    updateAnimal,
    deleteAnimal
};