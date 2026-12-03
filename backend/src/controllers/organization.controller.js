const { pool } = require('../config/database');

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const listOrganizations = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                organization_id,
                name,
                email,
                phone,
                address
            FROM organizations
            WHERE is_active = TRUE
            ORDER BY name, organization_id
        `);

        return res.status(200).json({
            success: true,
            organizations: result.rows
        });

    } catch (error) {
        console.error('Error al consultar organizaciones:', error);

        return res.status(500).json({
            success: false,
            message: 'Error al consultar las organizaciones'
        });
    }
};

const listOrganizationAnimals = async (req, res) => {
    try {
        const { id } = req.params;

        if (!UUID.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID de organización inválido'
            });
        }

        const result = await pool.query(`
            SELECT
                a.animal_id,
                a.name,
                a.species,
                a.breed,
                a.age,
                a.gender,
                a.status,
                a.description
            FROM animals a
            INNER JOIN organizations o
                ON a.organization_id = o.organization_id
            WHERE a.organization_id = $1
                AND a.status = 'AVAILABLE'
                AND a.deleted_at IS NULL
                AND o.is_active = TRUE
            ORDER BY a.name, a.animal_id
        `, [id]);

        return res.status(200).json({
            success: true,
            animals: result.rows
        });

    } catch (error) {
        console.error('Error al consultar animales:', error);

        return res.status(500).json({
            success: false,
            message: 'Error al consultar los animales'
        });
    }
};

module.exports = {
    listOrganizations,
    listOrganizationAnimals
};
