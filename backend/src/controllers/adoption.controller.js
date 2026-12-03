const { pool } = require('../config/database');

const getAdoptions = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, an.name AS animal_name, an.species
             FROM adoptions a
             JOIN animals an ON an.animal_id = a.animal_id
             WHERE a.organization_id = $1
             ORDER BY a.created_at DESC`,
            [req.user.organization_id]
        );

        res.json({
            success: true,
            total: result.rowCount,
            adoptions: result.rows
        });
    } catch (error) {
        console.error('Error al consultar adopciones:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al consultar adopciones'
        });
    }
};

const getAdoptionById = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.*, an.name AS animal_name, an.species
             FROM adoptions a
             JOIN animals an ON an.animal_id = a.animal_id
             WHERE a.adoption_id = $1 AND a.organization_id = $2`,
            [req.params.id, req.user.organization_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Solicitud de adopción no encontrada'
            });
        }

        res.json({
            success: true,
            adoption: result.rows[0]
        });
    } catch (error) {
        console.error('Error al consultar adopción:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al consultar adopción'
        });
    }
};

const createAdoption = async (req, res) => {
    try {
        const { animal_id, adopter_name, adopter_email } = req.body;

        if (!animal_id || !adopter_name) {
            return res.status(400).json({
                success: false,
                message: 'El animal y el nombre del adoptante son obligatorios'
            });
        }

        const animal = await pool.query(
            `SELECT animal_id, status
             FROM animals
             WHERE animal_id = $1
               AND organization_id = $2
               AND deleted_at IS NULL`,
            [animal_id, req.user.organization_id]
        );

        if (animal.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: 'Animal no encontrado en tu organización'
            });
        }

        if (animal.rows[0].status !== 'AVAILABLE') {
            return res.status(409).json({
                success: false,
                message: 'El animal no está disponible para adopción'
            });
        }

        const result = await pool.query(
            `INSERT INTO adoptions
             (organization_id, animal_id, adopter_name, adopter_email)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                req.user.organization_id,
                animal_id,
                adopter_name,
                adopter_email || null
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Solicitud de adopción registrada correctamente',
            adoption: result.rows[0]
        });
    } catch (error) {
        console.error('Error al registrar adopción:', error.message);
        res.status(500).json({
            success: false,
            message: 'Error al registrar adopción'
        });
    }
};

const updateAdoptionStatus = async (req, res) => {
    const client = await pool.connect();
    let transactionStarted = false;

    try {
        const { status } = req.body;

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'El estado debe ser APPROVED o REJECTED'
            });
        }

        await client.query('BEGIN');
        transactionStarted = true;

        // Bloquear la solicitud mientras se procesa
        const adoptionResult = await client.query(
            `SELECT *
             FROM adoptions
             WHERE adoption_id = $1 AND organization_id = $2
             FOR UPDATE`,
            [req.params.id, req.user.organization_id]
        );

        if (adoptionResult.rowCount === 0) {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(404).json({
                success: false,
                message: 'Solicitud de adopción no encontrada'
            });
        }

        const adoption = adoptionResult.rows[0];

        if (adoption.status !== 'PENDING') {
            await client.query('ROLLBACK');
            transactionStarted = false;

            return res.status(409).json({
                success: false,
                message: 'La solicitud ya fue procesada'
            });
        }

        if (status === 'APPROVED') {
            const animalResult = await client.query(
                `UPDATE animals
                 SET status = 'ADOPTED'
                 WHERE animal_id = $1
                   AND organization_id = $2
                   AND deleted_at IS NULL
                   AND status = 'AVAILABLE'
                 RETURNING animal_id`,
                [adoption.animal_id, req.user.organization_id]
            );

            if (animalResult.rowCount === 0) {
                await client.query('ROLLBACK');
                transactionStarted = false;

                return res.status(409).json({
                    success: false,
                    message: 'El animal ya no está disponible para adopción'
                });
            }
        }

        const updatedAdoption = await client.query(
            `UPDATE adoptions
             SET status = $1
             WHERE adoption_id = $2 AND organization_id = $3
             RETURNING *`,
            [status, req.params.id, req.user.organization_id]
        );

        await client.query('COMMIT');
        transactionStarted = false;

        return res.json({
            success: true,
            message: 'Estado de adopción actualizado correctamente',
            adoption: updatedAdoption.rows[0]
        });

    } catch (error) {
        if (transactionStarted) {
            await client.query('ROLLBACK');
        }

        console.error('Error al actualizar adopción:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Error al actualizar adopción'
        });

    } finally {
        client.release();
    }
};

module.exports = {
    getAdoptions,
    getAdoptionById,
    createAdoption,
    updateAdoptionStatus
};
