import Table from '../ui/Table';
import Button from '../ui/Button';

/**
 * Doctor list table. Edit/Delete actions are only rendered when `canManage`
 * is true (admin) — the page passes this based on the current user's role.
 */
export default function DoctorTable({ doctors, loading, canManage, onEdit, onDelete }) {
  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (d) => (
        <span className="font-medium text-slate-800">
          {d.first_name} {d.last_name}
        </span>
      ),
    },
    { key: 'specialization', header: 'Specialization' },
    { key: 'department', header: 'Department' },
    { key: 'phone', header: 'Phone', render: (d) => d.phone || '—' },
    { key: 'email', header: 'Email', render: (d) => d.email || '—' },
  ];

  if (canManage) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (d) => (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => onEdit(d)}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => onDelete(d)}>
            Delete
          </Button>
        </div>
      ),
    });
  }

  return (
    <Table
      columns={columns}
      rows={doctors}
      loading={loading}
      emptyMessage="No doctors found."
    />
  );
}
