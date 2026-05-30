import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import useDebounce from '../hooks/useDebounce';
import { useIllnesses } from '../hooks/useIllnesses';
import { usePatients } from '../hooks/usePatients';
import IllnessTable from '../components/illnesses/IllnessTable';
import IllnessForm from '../components/illnesses/IllnessForm';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

/**
 * Illness records (admin + clinician only — the route is role-guarded).
 * Filter by severity + patient-name search. Delete is admin-only.
 */
export default function IllnessesPage() {
  const { user } = useAuth();
  const canEdit = ['admin', 'clinician'].includes(user?.role);
  const canDelete = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const { patients } = usePatients();

  const params = {};
  if (debouncedSearch) params.search = debouncedSearch;
  if (severity) params.severity = severity;

  const { illnesses, loading, error, createIllness, updateIllness, deleteIllness } =
    useIllnesses(params);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (illness) => {
    setEditing(illness);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setFormError('');
    try {
      if (editing) {
        await updateIllness(editing.id, values);
      } else {
        await createIllness(values);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save the diagnosis.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteIllness(toDelete.id);
      setToDelete(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not delete the record.');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800">Illness Records</h2>
        {canEdit && <Button onClick={openCreate}>+ Add Diagnosis</Button>}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="max-w-sm flex-1">
          <Input
            placeholder="Search by patient or ICD code…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-48">
          <Input as="select" value={severity} onChange={(e) => setSeverity(e.target.value)}>
            <option value="">All severities</option>
            <option value="mild">Mild</option>
            <option value="moderate">Moderate</option>
            <option value="severe">Severe</option>
          </Input>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

      <IllnessTable
        illnesses={illnesses}
        loading={loading}
        canEdit={canEdit}
        canDelete={canDelete}
        onEdit={openEdit}
        onDelete={setToDelete}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Diagnosis' : 'Add Diagnosis'}
      >
        {formError && (
          <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</div>
        )}
        <IllnessForm
          defaultValues={editing || undefined}
          patients={patients}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          isLoading={submitting}
        />
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        isLoading={deleting}
        title="Delete record?"
        message={
          toDelete ? `Delete diagnosis "${toDelete.icd_code}" for ${toDelete.patient_name}?` : ''
        }
      />
    </div>
  );
}
