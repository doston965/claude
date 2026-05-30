import { useState, useEffect, useCallback } from 'react';
import { doctorService } from '../services/doctorService';

/**
 * Data hook for the doctors resource. Fetches on mount and whenever `params`
 * change, and exposes optimistic CRUD helpers that keep local state in sync.
 *
 * @param {{ search?: string, dept?: string }} [params]
 */
export function useDoctors(params = {}) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Serialize params so the callback identity only changes on real changes.
  const paramsKey = JSON.stringify(params);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await doctorService.getAll(JSON.parse(paramsKey));
      setDoctors(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load doctors');
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const createDoctor = async (formData) => {
    const { data } = await doctorService.create(formData);
    setDoctors((prev) => [...prev, data.data]);
    return data.data;
  };

  const updateDoctor = async (id, formData) => {
    const { data } = await doctorService.update(id, formData);
    setDoctors((prev) => prev.map((d) => (d.id === id ? data.data : d)));
    return data.data;
  };

  const deleteDoctor = async (id) => {
    await doctorService.delete(id);
    setDoctors((prev) => prev.filter((d) => d.id !== id));
  };

  return {
    doctors,
    loading,
    error,
    createDoctor,
    updateDoctor,
    deleteDoctor,
    refetch: fetchDoctors,
  };
}
