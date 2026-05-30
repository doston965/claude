'use strict';

/**
 * Illness routes (all protected).
 *
 * RBAC:
 *   GET    /illnesses        admin + clinician
 *   GET    /illnesses/:id    admin + clinician
 *   POST   /illnesses        admin + clinician
 *   PUT    /illnesses/:id    admin + clinician
 *   DELETE /illnesses/:id    admin
 */

const express = require('express');
const illnessController = require('../controllers/illness.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authMiddleware);

// The whole illnesses resource is restricted to admin + clinician (receptionist
// has no access at all per the RBAC matrix).
router.use(roleMiddleware('admin', 'clinician'));

router.get('/', illnessController.getAll);
router.get('/:id', illnessController.getById);
router.post('/', illnessController.create);
router.put('/:id', illnessController.update);
router.delete('/:id', roleMiddleware('admin'), illnessController.remove);

module.exports = router;
