import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { petApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, Loader, PageHeader, StatusBadge } from '../../components/ui';
import PetAvatar from '../../components/PetAvatar';
import MedicalRecordCard from '../../components/MedicalRecordCard';
import { vaccineStatus } from '../owner/Vaccinations';
import { errMsg, fmtDate, fmtTime } from '../../utils/format';

/** Pet profile + complete medical history. Owners only see their own pets (enforced by the API). */
export default function PetProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('records');

  useEffect(() => {
    petApi.history(id).then(setData).catch((e) => { toast.error(errMsg(e)); navigate(-1); });
  }, [id, navigate]);

  if (!data) return <Loader />;
  const { pet, appointments, medicalRecords, vaccinations } = data;
  const prescriptions = medicalRecords.flatMap((r) => r.prescriptions.map((p) => ({ ...p, visitDate: r.visitDate })));
  const nextFollowUp = medicalRecords.map((r) => r.followUpDate).filter(Boolean).sort().reverse()[0];

  return (
    <>
      <PageHeader title={pet.name} subtitle="Pet profile & medical history">
        {user.role === 'OWNER' && <>
          <Link to={`/owner/pets/${pet.id}/edit`} className="btn btn-light"><i className="bi bi-pencil me-1" />Edit</Link>
          <Link to={`/owner/book?pet=${pet.id}`} className="btn btn-primary"><i className="bi bi-calendar-plus me-1" />Book visit</Link>
        </>}
      </PageHeader>
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="pc-card">
            <div className="pc-card-body text-center">
              <div className="d-flex justify-content-center mb-3"><PetAvatar pet={pet} size={110} /></div>
              <h4 className="mb-0">{pet.name}</h4>
              <div className="text-muted mb-3">{pet.species} · {pet.breed || 'Mixed'}</div>
              <dl className="kv text-start">
                <dt>Age</dt><dd>{pet.age} years</dd>
                <dt>Gender</dt><dd>{pet.gender}</dd>
                <dt>Weight</dt><dd>{pet.weightKg ? `${pet.weightKg} kg` : '—'}</dd>
                <dt>Colour</dt><dd>{pet.color || '—'}</dd>
                <dt>Allergies</dt><dd className={pet.allergies ? 'text-danger' : ''}>{pet.allergies || 'None known'}</dd>
                <dt>Owner</dt><dd>{pet.ownerName}<div className="small text-muted fw-normal">{pet.ownerPhone}</div></dd>
                <dt>Next follow-up</dt><dd>{nextFollowUp ? fmtDate(nextFollowUp) : '—'}</dd>
              </dl>
            </div>
          </div>
        </div>
        <div className="col-lg-8">
          <ul className="nav nav-pills mb-3 gap-2">
            {[['records', `Consultations (${medicalRecords.length})`], ['rx', `Prescriptions (${prescriptions.length})`],
              ['vax', `Vaccinations (${vaccinations.length})`], ['visits', `Visits (${appointments.length})`]].map(([k, l]) => (
              <li key={k} className="nav-item"><button className={`nav-link ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button></li>
            ))}
          </ul>
          {tab === 'records' && (medicalRecords.length === 0 ? <div className="pc-card"><EmptyState icon="bi-journal-medical" title="No consultations yet" /></div>
            : medicalRecords.map((r) => <MedicalRecordCard key={r.id} record={r} />))}
          {tab === 'rx' && (
            <div className="pc-card table-responsive">
              {prescriptions.length === 0 ? <EmptyState icon="bi-capsule" title="No prescriptions" /> : (
                <table className="table pc-table">
                  <thead><tr><th>Date</th><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Days</th><th>By</th></tr></thead>
                  <tbody>{prescriptions.map((p) => <tr key={p.id}><td>{fmtDate(p.visitDate)}</td><td className="fw-semibold">{p.medicineName}</td><td>{p.dosage}</td><td>{p.frequency}</td><td>{p.durationDays}</td><td>{p.vetName}</td></tr>)}</tbody>
                </table>
              )}
            </div>
          )}
          {tab === 'vax' && (
            <div className="pc-card table-responsive">
              {vaccinations.length === 0 ? <EmptyState icon="bi-shield" title="No vaccinations" /> : (
                <table className="table pc-table">
                  <thead><tr><th>Vaccine</th><th>Dose</th><th>Given</th><th>Next due</th><th>Batch</th><th>Status</th></tr></thead>
                  <tbody>{vaccinations.map((v) => <tr key={v.id}><td className="fw-semibold">{v.vaccineName}</td><td>{v.doseNumber}</td><td>{fmtDate(v.dateGiven)}</td><td>{fmtDate(v.nextDueDate)}</td><td>{v.batchNumber || '—'}</td><td>{vaccineStatus(v)}</td></tr>)}</tbody>
                </table>
              )}
            </div>
          )}
          {tab === 'visits' && (
            <div className="pc-card table-responsive">
              {appointments.length === 0 ? <EmptyState icon="bi-calendar" title="No visits" /> : (
                <table className="table pc-table">
                  <thead><tr><th>#</th><th>Date</th><th>Doctor</th><th>Reason</th><th>Status</th></tr></thead>
                  <tbody>{appointments.map((a) => <tr key={a.id}><td><Link to={`/appointments/${a.id}`}>#{a.id}</Link></td><td>{fmtDate(a.appointmentDate)} {fmtTime(a.appointmentTime)}</td><td>{a.vetName}</td><td className="text-muted small">{a.reason}</td><td><StatusBadge status={a.status} /></td></tr>)}</tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
