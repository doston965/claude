import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { patientService } from '../services/patientService';
import { illnessService } from '../services/illnessService';
import IllnessTable from '../components/illnesses/IllnessTable';
import IllnessForm from '../components/illnesses/IllnessForm';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

/** Small labeled field used inside the info cards. */
function Field({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="text-sm text-slate-700">{value || '—'}</dd>
    </div>
  );
}

/**
 * Full patient profile: patient card + assigned doctor card + illness history.
 * Loads everything from GET /patients/:id/profile in a single call.
 */
export default function PatientProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canDiagnose = ['admin', 'clinician'].includes(user?.role);

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await patientService.getProfile(id);
      setProfile(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load the patient profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleAddDiagnosis = async (values) => {
    setSubmitting(true);
    setFormError('');
    try {
      await illnessService.create(values);
      setModalOpen(false);
      await loadProfile();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Could not add the diagnosis.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-slate-400">Loading patient profile…</p>;
  }

  if (error) {
    return (
      <div className="space-y-3">
        <div className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
        <Button variant="secondary" onClick={() => navigate('/patients')}>
          ← Back to Patients
        </Button>
      </div>
    );
  }

  const { patient, doctor, illnesses } = profile;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/patients')}
          className="text-sm text-brand-700 hover:underline"
        >
          ← Back to Patients
        </button>
        {canDiagnose && <Button onClick={() => setModalOpen(true)}>+ Add Diagnosis</Button>}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Patient card */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">
            {patient.first_name} {patient.last_name}
          </h3>
          <dl className="grid grid-cols-2 gap-4">
            <Field label="Date of Birth" value={patient.date_of_birth} />
            <Field label="Gender" value={patient.gender} />
            <Field label="Phone" value={patient.phone} />
            <Field label="Address" value={patient.address} />
          </dl>
        </div>

        {/* Doctor card */}
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Assigned Doctor</h3>
          {doctor ? (
            <dl className="grid grid-cols-2 gap-4">
              <Field label="Name" value={`Dr. ${doctor.first_name} ${doctor.last_name}`} />
              <Field label="Specialization" value={doctor.specialization} />
              <Field label="Department" value={doctor.department} />
              <Field label="Phone" value={doctor.phone} />
              <Field label="Email" value={doctor.email} />
            </dl>
          ) : (
            <p className="text-sm text-slate-400">No doctor assigned.</p>
          )}
        </div>
      </div>

      {/* Illness history */}
      <div>
        <div className="mb-3 flex items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Illness History
          </h3>
          <Badge color="blue">{illnesses.length} records</Badge>
        </div>
        <IllnessTable illnesses={illnesses} loading={false} showPatient={false} />
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Diagnosis">
        {formError && (
          <div className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</div>
        )}
        <IllnessForm
          lockPatient
          defaultValues={{ patient_id: patient.id }}
          onSubmit={handleAddDiagnosis}
          onCancel={() => setModalOpen(false)}
          isLoading={submitting}
        />
      </Modal>
    </div>
  );
}
