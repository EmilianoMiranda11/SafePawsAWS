const express = require('express');
const router = express.Router();

const {
    listOrganizations,
    listOrganizationAnimals
} = require('../controllers/organization.controller');

router.get('/', listOrganizations);

router.get('/:id/animals', listOrganizationAnimals);

module.exports = router;
