import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentApi, reportApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, Loader, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { fmtDate, fmtTime, money, today } from '../../utils/format';

export default function VetDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [appts, setAppts] = useState([]);

  useEffect(() => {
    reportApi.dashboard().then(setStats);
    appointmentApi.vet().then(setAppts);
  }, []);

  if (!stats) return <Loader />;
  const todays = appts.filter((a) => a.appointmentDate === today() && ['CONFIRMED', 'CHECKED_IN', 'COMPLETED'].includes(a.status))
    .sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime));
  const upcoming = appts.filter((a) => a.appointmentDate > today() && a.status === 'CONFIRMED')
    .sort((a, b) => (a.appointmentDate + a.appointmentTime).localeCompare(b.appointmentDate + b.appointmentTime)).slice(0, 6);

  const Row = ({ a, showDate }) => (
    <div className="d-flex align-items-center gap-3 px-3 py-3 border-bottom">
      <div style={{ width: 80 }} className="fw-semibold">{showDate ? fmtDate(a.appointmentDate) : fmtTime(a.appointmentTime)}{showDate && <div className="text-muted small">{fmtTime(a.appointmentTime)}</div>}</div>
      <div className="flex-grow-1">
        <Link to={`/pets/${a.petId}`} className="fw-semibold text-dark">{a.petName}</Link>
        <span className="text-muted small"> · {a.petSpecies} {a.petBreed && `(${a.petBreed})`}</span>
        <div className="text-muted small">{a.reason} · Owner: {a.ownerName}</div>
      </div>
      <StatusBadge status={a.status} />
      {['CONFIRMED', 'CHECKED_IN'].includes(a.status) && !a.hasMedicalRecord &&
        <Link to={`/vet/consultation/${a.id}`} className="btn btn-primary btn-sm">Examine</Link>}
    </div>
  );

  return (
    <>
      <PageHeader title={`Good day, ${user.fullName}`} subtitle="Your clinical overview">
        <Link to="/vet/appointments" className="btn btn-primary"><i className="bi bi-calendar-check me-2" />All appointments</Link>
      </PageHeader>
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><StatCard icon="bi-calendar-day" label="Today's appointments" value={stats.todayAppointments} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-hourglass-split" tone="violet" label="Waiting today" value={stats.waitingToday} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-calendar-week" tone="blue" label="Upcoming confirmed" value={stats.upcomingConfirmed} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-clipboard2-check" tone="green" label="Consultations done" value={stats.completedConsultations} hint={`Fee ${money(stats.consultationFee)}`} /></div>
      </div>
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="pc-card">
            <div className="pc-card-header"><h6>Today's schedule</h6></div>
            {todays.length === 0 ? <EmptyState icon="bi-cup-hot" title="No appointments today" /> : todays.map((a) => <Row key={a.id} a={a} />)}
          </div>
        </div>
        <div className="col-lg-5">
          <div className="pc-card">
            <div className="pc-card-header"><h6>Next confirmed visits</h6></div>
            {upcoming.length === 0 ? <EmptyState icon="bi-calendar" title="Nothing scheduled" /> : upcoming.map((a) => <Row key={a.id} a={a} showDate />)}
          </div>
        </div>
      </div>
    </>
  );
}
