'use strict';

/**
 * Doctor controller — CRUD over the doctors resource.
 * Authorization is enforced by route-level middleware; this layer focuses on
 * validation, orchestration, and correct HTTP status codes.
 */

const DoctorModel = require('../models/Doctor.model');
const { ApiError, asyncHandler } = require('../utils/errorHandler');
const { validateDoctor, parseId } = require('../utils/validators');

/** GET /doctors?search=&dept= */
const getAll = asyncHandler(async (req, res) => {
  const { search, dept } = req.query;
  const doctors = await DoctorModel.findAll({ search, dept });
  res.status(200).json({ success: true, data: doctors });
});

/** GET /doctors/:id */
const getById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const doctor = await DoctorModel.findById(id);
  if (!doctor) throw new ApiError(404, 'Doctor not found');
  res.status(200).json({ success: true, data: doctor });
});

/** POST /doctors  (admin) */
const create = asyncHandler(async (req, res) => {
  const data = validateDoctor(req.body);
  const doctor = await DoctorModel.create(data);
  res.status(201).json({ success: true, message: 'Doctor created', data: doctor });
});

/** PUT /doctors/:id  (admin) */
const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await DoctorModel.findById(id);
  if (!existing) throw new ApiError(404, 'Doctor not found');

  const data = validateDoctor(req.body);
  const doctor = await DoctorModel.update(id, data);
  res.status(200).json({ success: true, message: 'Doctor updated', data: doctor });
});

/** DELETE /doctors/:id  (admin) */
const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await DoctorModel.findById(id);
  if (!existing) throw new ApiError(404, 'Doctor not found');

  // FK is ON DELETE RESTRICT — if patients reference this doctor, the DB raises
  // ER_ROW_IS_REFERENCED_2, mapped to 409 by the error handler.
  await DoctorModel.remove(id);
  res.status(204).send();
});

module.exports = { getAll, getById, create, update, remove };
