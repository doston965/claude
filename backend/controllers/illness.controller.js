'use strict';

/**
 * Illness controller — CRUD over diagnoses.
 */

const IllnessModel = require('../models/Illness.model');
const PatientModel = require('../models/Patient.model');
const { ApiError, asyncHandler } = require('../utils/errorHandler');
const { validateIllness, parseId } = require('../utils/validators');

/** GET /illnesses?patient_id=&severity=&search= */
const getAll = asyncHandler(async (req, res) => {
  const { patient_id, severity, search } = req.query;
  const illnesses = await IllnessModel.findAll({ patient_id, severity, search });
  res.status(200).json({ success: true, data: illnesses });
});

/** GET /illnesses/:id */
const getById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const illness = await IllnessModel.findById(id);
  if (!illness) throw new ApiError(404, 'Illness record not found');
  res.status(200).json({ success: true, data: illness });
});

/** POST /illnesses  (admin + clinician) */
const create = asyncHandler(async (req, res) => {
  const data = validateIllness(req.body);

  const patient = await PatientModel.findById(data.patient_id);
  if (!patient) throw new ApiError(400, 'patient_id does not reference an existing patient');

  const illness = await IllnessModel.create(data);
  res.status(201).json({ success: true, message: 'Diagnosis added', data: illness });
});

/** PUT /illnesses/:id  (admin + clinician) */
const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await IllnessModel.findById(id);
  if (!existing) throw new ApiError(404, 'Illness record not found');

  const data = validateIllness(req.body);
  const patient = await PatientModel.findById(data.patient_id);
  if (!patient) throw new ApiError(400, 'patient_id does not reference an existing patient');

  const illness = await IllnessModel.update(id, data);
  res.status(200).json({ success: true, message: 'Diagnosis updated', data: illness });
});

/** DELETE /illnesses/:id  (admin) */
const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await IllnessModel.findById(id);
  if (!existing) throw new ApiError(404, 'Illness record not found');

  await IllnessModel.remove(id);
  res.status(204).send();
});

module.exports = { getAll, getById, create, update, remove };
