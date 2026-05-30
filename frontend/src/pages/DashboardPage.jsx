import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { doctorService } from '../services/doctorService';
import { patientService } from '../services/patientService';
import { illnessService } from '../services/illnessService';
import StatCard from '../components/ui/StatCard';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';

/**
 * Dashboard: 3 stat tiles (parallel fetches), recent patients, and role-aware
 * quick actions. The illnesses stat is only fetched for roles allowed to read
 * illnesses (admin + clinician); receptionist sees "n/a".
 */
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const canSeeIllnesses = ['admin', 'clinician'].includes(user?.role);

  const [stats, setStats] = useState({ doctors: 0, patients: 0, illnesses: null });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const requests = [doctorService.getAll(), patientService.getAll()];
        if (canSeeIllnesses) requests.push(illnessService.getAll());

        const results = await Promise.all(requests);
        if (!active) return;

        const doctors = results[0].data.data;
        const patients = results[1].data.data;
        const illnesses = canSeeIllnesses ? results[2].data.data : null;

        setStats({
          doctors: doctors.length,
          patients: patients.length,
          illnesses: illnesses ? illnesses.length : null,
        });

        // Approximate "recent" by highest id first, then take 5.
        const recentPatients = [...patients].sort((a, b) => b.id - a.id).slice(0, 5);
        setRecent(recentPatients);
      } catch {
        if (active) {
          setStats({ doctors: 0, patients: 0, illnesses: null });
          setRecent([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [canSeeIllnesses]);

  const recentColumns = [
    {
      key: 'name',
      header: 'Patient',
      render: (p) => (
        <button
          type="button"
          onClick={() => navigate(`/patients/${p.id}`)}
          className="font-medium text-brand-700 hover:underline"
        >
          {p.first_name} {p.last_name}
        </button>
      ),
    },
    { key: 'doctor_name', header: 'Doctor', render: (p) => p.doctor_name || '—' },
    { key: 'gender', header: 'Gender', className: 'capitalize' },
    { key: 'date_of_birth', header: 'Date of Birth' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Welcome back, {user?.username}
        </h2>
        <p className="text-sm text-slate-500">Here is an overview of CareTrack Clinic.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total Doctors" value={stats.doctors} icon="🩺" accent="blue" loading={loading} />
        <StatCard
          label="Total Patients"
          value={stats.patients}
          icon="🧑‍🤝‍🧑"
          accent="green"
          loading={loading}
        />
        <StatCard
          label="Illness Records"
          value={canSeeIllnesses ? stats.illnesses : 'n/a'}
          icon="📋"
          accent="amber"
          loading={loading && canSeeIllnesses}
        />
      </div>

      {/* Role-aware quick actions */}
      <div className="flex flex-wrap gap-2">
        {['admin', 'receptionist'].includes(user?.role) && (
          <Button onClick={() => navigate('/patients')}>+ Register Patient</Button>
        )}
        {user?.role === 'admin' && (
          <Button variant="secondary" onClick={() => navigate('/doctors')}>
            + Add Doctor
          </Button>
        )}
        {canSeeIllnesses && (
          <Button variant="secondary" onClick={() => navigate('/illnesses')}>
            + Add Diagnosis
          </Button>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Recent Patients
        </h3>
        <Table
          columns={recentColumns}
          rows={recent}
          loading={loading}
          emptyMessage="No patients yet."
        />
      </div>
    </div>
  );
}
