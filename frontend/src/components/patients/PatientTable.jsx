import Table from '../ui/Table';
import Button from '../ui/Button';

/** Format an ISO date (YYYY-MM-DD) for display. */
function formatDate(value) {
  if (!value) return '—';
  return value;
}

/**
 * Patient list table. The name links to the profile page via `onView`.
 * Edit (admin + clinician) and Delete (admin) actions are conditionally shown.
 */
export default function PatientTable({
  patients,
  loading,
  canEdit,
  canDelete,
  onView,
  onEdit,
  onDelete,
}) {
  const columns = [
    {
      key: 'name',
      header: 'Patient',
      render: (p) => (
        <button
          type="button"
          onClick={() => onView(p)}
          className="font-medium text-brand-700 hover:underline"
        >
          {p.first_name} {p.last_name}
        </button>
      ),
    },
    { key: 'doctor_name', header: 'Doctor', render: (p) => p.doctor_name || '—' },
    { key: 'date_of_birth', header: 'Date of Birth', render: (p) => formatDate(p.date_of_birth) },
    { key: 'gender', header: 'Gender', className: 'capitalize' },
    { key: 'phone', header: 'Phone', render: (p) => p.phone || '—' },
  ];

  if (canEdit || canDelete) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (p) => (
        <div className="flex justify-end gap-2">
          {canEdit && (
            <Button variant="ghost" onClick={() => onEdit(p)}>
              Edit
            </Button>
          )}
          {canDelete && (
            <Button variant="danger" onClick={() => onDelete(p)}>
              Delete
            </Button>
          )}
        </div>
      ),
    });
  }

  return (
    <Table columns={columns} rows={patients} loading={loading} emptyMessage="No patients found." />
  );
}
