'use strict';

/**
 * Doctor routes (all protected).
 *
 * RBAC:
 *   GET    /doctors        all roles
 *   GET    /doctors/:id    all roles
 *   POST   /doctors        admin
 *   PUT    /doctors/:id    admin
 *   DELETE /doctors/:id    admin
 */

const express = require('express');
const doctorController = require('../controllers/doctor.controller');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// Every doctor route requires authentication.
router.use(authMiddleware);

router.get('/', doctorController.getAll);
router.get('/:id', doctorController.getById);
router.post('/', roleMiddleware('admin'), doctorController.create);
router.put('/:id', roleMiddleware('admin'), doctorController.update);
router.delete('/:id', roleMiddleware('admin'), doctorController.remove);

module.exports = router;
