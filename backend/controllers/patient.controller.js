'use strict';

/**
 * Patient controller — CRUD + full profile.
 */

const PatientModel = require('../models/Patient.model');
const DoctorModel = require('../models/Doctor.model');
const { ApiError, asyncHandler } = require('../utils/errorHandler');
const { validatePatient, parseId } = require('../utils/validators');

/** GET /patients?search=&doctor_id= */
const getAll = asyncHandler(async (req, res) => {
  const { search, doctor_id } = req.query;
  const patients = await PatientModel.findAll({ search, doctor_id });
  res.status(200).json({ success: true, data: patients });
});

/** GET /patients/:id */
const getById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const patient = await PatientModel.findById(id);
  if (!patient) throw new ApiError(404, 'Patient not found');
  res.status(200).json({ success: true, data: patient });
});

/** GET /patients/:id/profile — patient + doctor + illness history */
const getProfile = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const profile = await PatientModel.findProfile(id);
  if (!profile) throw new ApiError(404, 'Patient not found');
  res.status(200).json({ success: true, data: profile });
});

/** POST /patients  (admin + receptionist) */
const create = asyncHandler(async (req, res) => {
  const data = validatePatient(req.body);

  // Ensure the referenced doctor exists -> clear 400 instead of a raw FK error.
  const doctor = await DoctorModel.findById(data.doctor_id);
  if (!doctor) throw new ApiError(400, 'doctor_id does not reference an existing doctor');

  const patient = await PatientModel.create(data);
  res.status(201).json({ success: true, message: 'Patient registered', data: patient });
});

/** PUT /patients/:id  (admin + clinician) */
const update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await PatientModel.findById(id);
  if (!existing) throw new ApiError(404, 'Patient not found');

  const data = validatePatient(req.body);
  const doctor = await DoctorModel.findById(data.doctor_id);
  if (!doctor) throw new ApiError(400, 'doctor_id does not reference an existing doctor');

  const patient = await PatientModel.update(id, data);
  res.status(200).json({ success: true, message: 'Patient updated', data: patient });
});

/** DELETE /patients/:id  (admin) */
const remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const existing = await PatientModel.findById(id);
  if (!existing) throw new ApiError(404, 'Patient not found');

  // illnesses FK is ON DELETE CASCADE, so related diagnoses are removed too.
  await PatientModel.remove(id);
  res.status(204).send();
});

module.exports = { getAll, getById, getProfile, create, update, remove };
