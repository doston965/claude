import { useState, useEffect, useCallback } from 'react';
import { patientService } from '../services/patientService';

/**
 * Data hook for the patients resource.
 * @param {{ search?: string, doctor_id?: number|string }} [params]
 */
export function usePatients(params = {}) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await patientService.getAll(JSON.parse(paramsKey));
      setPatients(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const createPatient = async (formData) => {
    const { data } = await patientService.create(formData);
    setPatients((prev) => [...prev, data.data]);
    return data.data;
  };

  const updatePatient = async (id, formData) => {
    const { data } = await patientService.update(id, formData);
    setPatients((prev) => prev.map((p) => (p.id === id ? data.data : p)));
    return data.data;
  };

  const deletePatient = async (id) => {
    await patientService.delete(id);
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  return {
    patients,
    loading,
    error,
    createPatient,
    updatePatient,
    deletePatient,
    refetch: fetchPatients,
  };
}
