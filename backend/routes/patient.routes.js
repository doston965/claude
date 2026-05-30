'use strict';

/**
 * Patient routes (all protected).
 *
 * RBAC:
 *   GET    /patients            all roles
 *   GET    /patients/:id        all roles
 *   GET    /patients/:id/profile all roles
 *   POST   /patients            admin + receptionist
 *   PUT    /patients/:id        admin + clinician
 *   DELETE /patients/:id        admin
 */

const express = require('express');
const patientController = require('../controllers/patient.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', patientController.getAll);
router.get('/:id', patientController.getById);
router.get('/:id/profile', patientController.getProfile);
router.post('/', roleMiddleware('admin', 'receptionist'), patientController.create);
router.put('/:id', roleMiddleware('admin', 'clinician'), patientController.update);
router.delete('/:id', roleMiddleware('admin'), patientController.remove);

module.exports = router;
