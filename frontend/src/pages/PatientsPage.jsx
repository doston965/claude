import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useDebounce from '../hooks/useDebounce';
import { usePatients } from '../hooks/usePatients';
import { useDoctors } from '../hooks/useDoctors';
import PatientTable from '../components/patients/PatientTable';
import PatientForm from '../components/patients/PatientForm';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

/**
 * Patients directory with name search + doctor filter.
 * RBAC: create = admin/receptionist, edit = admin/clinician, delete = admin.
 */
export default function PatientsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const canCreate = ['admin', 'receptionist'].includes(user?.role);
  const canEdit = ['admin', 'clinician'].includes(user?.role);
  const canDelete = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const [doctorFilter, setDoctorFilter] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  // Doctors for both the filter dropdown and the form's assignment select.
  const { doctors } = useDoctors();

  const params = {};
  if (debouncedSearch) params.search = debouncedSearch;
  if (doctorFilter) params.doctor_id = doctorFilter;

  const { patients, loading, error, createPatient, updatePatient, deletePatient } =
    usePatients(params);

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

  const openEdit = (patient) => {
    setEditing(patient);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setFormError('');
    try {
      if (editing) {
        await updatePatient(editing.id, values);
      } else {
        await createPatient(values);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save the patient.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletePatient(toDelete.id);
      setToDelete(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not delete the patient.');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800">Patients</h2>
        {canCreate && <Button onClick={openCreate}>+ Register Patient</Button>}
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="max-w-sm flex-1">
          <Input
            placeholder="Search by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-56">
          <Input as="select" value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}>
            <option value="">All doctors</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.first_name} {d.last_name}
              </option>
            ))}
          </Input>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

      <PatientTable
        patients={patients}
        loading={loading}
        canEdit={canEdit}
        canDelete={canDelete}
        onView={(p) => navigate(`/patients/${p.id}`)}
        onEdit={openEdit}
        onDelete={setToDelete}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Patient' : 'Register Patient'}
      >
        {formError && (
          <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</div>
        )}
        <PatientForm
          defaultValues={editing || undefined}
          doctors={doctors}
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
        title="Delete patient?"
        message={
          toDelete
            ? `Delete ${toDelete.first_name} ${toDelete.last_name} and all their illness records? This cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
