import { useState, useEffect, useCallback } from 'react';
import { illnessService } from '../services/illnessService';

/**
 * Data hook for the illnesses resource.
 * @param {{ patient_id?: number|string, severity?: string, search?: string }} [params]
 */
export function useIllnesses(params = {}) {
  const [illnesses, setIllnesses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const fetchIllnesses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await illnessService.getAll(JSON.parse(paramsKey));
      setIllnesses(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load illness records');
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    fetchIllnesses();
  }, [fetchIllnesses]);

  const createIllness = async (formData) => {
    const { data } = await illnessService.create(formData);
    setIllnesses((prev) => [data.data, ...prev]);
    return data.data;
  };

  const updateIllness = async (id, formData) => {
    const { data } = await illnessService.update(id, formData);
    setIllnesses((prev) => prev.map((i) => (i.id === id ? data.data : i)));
    return data.data;
  };

  const deleteIllness = async (id) => {
    await illnessService.delete(id);
    setIllnesses((prev) => prev.filter((i) => i.id !== id));
  };

  return {
    illnesses,
    loading,
    error,
    createIllness,
    updateIllness,
    deleteIllness,
    refetch: fetchIllnesses,
  };
}
