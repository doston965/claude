import Table from '../ui/Table';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

/**
 * Illness list table. The patient column can be hidden (e.g. on the patient
 * profile where every row belongs to the same patient).
 *
 * Edit is shown to admin + clinician (canEdit), Delete only to admin (canDelete).
 */
export default function IllnessTable({
  illnesses,
  loading,
  showPatient = true,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}) {
  const columns = [];

  if (showPatient) {
    columns.push({
      key: 'patient_name',
      header: 'Patient',
      render: (i) => <span className="font-medium text-slate-800">{i.patient_name}</span>,
    });
  }

  columns.push(
    { key: 'icd_code', header: 'ICD Code', render: (i) => <code>{i.icd_code}</code> },
    { key: 'description', header: 'Description' },
    {
      key: 'severity',
      header: 'Severity',
      render: (i) => <Badge severity={i.severity} />,
    },
    { key: 'diagnosis_date', header: 'Diagnosed' }
  );

  if (canEdit || canDelete) {
    columns.push({
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (i) => (
        <div className="flex justify-end gap-2">
          {canEdit && (
            <Button variant="ghost" onClick={() => onEdit(i)}>
              Edit
            </Button>
          )}
          {canDelete && (
            <Button variant="danger" onClick={() => onDelete(i)}>
              Delete
            </Button>
          )}
        </div>
      ),
    });
  }

  return (
    <Table
      columns={columns}
      rows={illnesses}
      loading={loading}
      emptyMessage="No illness records found."
    />
  );
}
