import { useState } from 'react';
import useAuth from '../hooks/useAuth';
import useDebounce from '../hooks/useDebounce';
import { useDoctors } from '../hooks/useDoctors';
import DoctorTable from '../components/doctors/DoctorTable';
import DoctorForm from '../components/doctors/DoctorForm';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

/**
 * Doctors directory. All roles can view; only admins can create/edit/delete
 * (buttons are hidden for everyone else, and the API enforces it regardless).
 */
export default function DoctorsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  const { doctors, loading, error, createDoctor, updateDoctor, deleteDoctor } = useDoctors(
    debouncedSearch ? { search: debouncedSearch } : {}
  );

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

  const openEdit = (doctor) => {
    setEditing(doctor);
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setFormError('');
    try {
      if (editing) {
        await updateDoctor(editing.id, values);
      } else {
        await createDoctor(values);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not save the doctor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDoctor(toDelete.id);
      setToDelete(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not delete the doctor.');
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-800">Doctors</h2>
        {isAdmin && <Button onClick={openCreate}>+ Add Doctor</Button>}
      </div>

      <div className="max-w-sm">
        <Input
          placeholder="Search by name, specialization or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && (
        <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

      <DoctorTable
        doctors={doctors}
        loading={loading}
        canManage={isAdmin}
        onEdit={openEdit}
        onDelete={setToDelete}
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Doctor' : 'Add Doctor'}
      >
        {formError && (
          <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</div>
        )}
        <DoctorForm
          defaultValues={editing || undefined}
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
        title="Delete doctor?"
        message={
          toDelete
            ? `Delete Dr. ${toDelete.first_name} ${toDelete.last_name}? This cannot be undone.`
            : ''
        }
      />
    </div>
  );
}
