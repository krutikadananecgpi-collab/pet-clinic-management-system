import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentApi, petApi, reportApi, vaccinationApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { EmptyState, Loader, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import PetAvatar from '../../components/PetAvatar';
import { fmtDate, fmtTime, today, addDays } from '../../utils/format';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([reportApi.dashboard(), petApi.myPets(), appointmentApi.mine(), vaccinationApi.mine()])
      .then(([stats, pets, appts, vaccines]) => setData({ stats, pets, appts, vaccines }))
      .catch(() => setData({ stats: {}, pets: [], appts: [], vaccines: [] }));
  }, []);

  if (!data) return <Loader />;
  const { stats, pets, appts, vaccines } = data;
  const upcoming = appts.filter((a) => ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(a.status) && a.appointmentDate >= today())
    .sort((a, b) => (a.appointmentDate + a.appointmentTime).localeCompare(b.appointmentDate + b.appointmentTime)).slice(0, 5);
  const due = vaccines.filter((v) => v.nextDueDate && v.nextDueDate <= addDays(today(), 30));

  return (
    <>
      <PageHeader title={`Hello, ${user.fullName.split(' ')[0]} 👋`} subtitle="Here's how your pets are doing">
        <Link to="/owner/book" className="btn btn-primary"><i className="bi bi-calendar-plus me-2" />Book appointment</Link>
      </PageHeader>
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><StatCard icon="bi-heart" label="My pets" value={stats.myPets} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-calendar-check" tone="blue" label="Upcoming visits" value={stats.upcomingAppointments} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-shield-exclamation" tone="amber" label="Vaccines due (30d)" value={stats.vaccinationsDue} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-receipt" tone="red" label="Unpaid invoices" value={stats.unpaidInvoices} /></div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="pc-card h-100">
            <div className="pc-card-header"><h6>Upcoming appointments</h6><Link to="/owner/appointments" className="small">View all</Link></div>
            {upcoming.length === 0 ? (
              <EmptyState icon="bi-calendar" title="No upcoming visits"><Link to="/owner/book">Book one now</Link></EmptyState>
            ) : upcoming.map((a) => (
              <Link to={`/appointments/${a.id}`} key={a.id} className="d-flex align-items-center gap-3 px-3 py-3 border-bottom text-decoration-none text-dark">
                <div className="text-center" style={{ width: 54 }}>
                  <div className="small-label">{new Date(a.appointmentDate + 'T00:00').toLocaleDateString('en-IN', { month: 'short' })}</div>
                  <div className="fs-4 fw-bold lh-1">{a.appointmentDate.slice(8)}</div>
                </div>
                <div className="flex-grow-1">
                  <div className="fw-semibold">{a.petName} · {a.reason}</div>
                  <div className="text-muted small">{a.vetName} · {fmtTime(a.appointmentTime)}</div>
                </div>
                <StatusBadge status={a.status} />
              </Link>
            ))}
          </div>
        </div>
        <div className="col-lg-5">
          <div className="pc-card mb-4">
            <div className="pc-card-header"><h6>My pets</h6><Link to="/owner/pets/new" className="small">+ Add pet</Link></div>
            {pets.length === 0 ? <EmptyState icon="bi-heart" title="No pets yet"><Link to="/owner/pets/new">Add your first pet</Link></EmptyState> :
              pets.map((p) => (
                <Link to={`/pets/${p.id}`} key={p.id} className="d-flex align-items-center gap-3 px-3 py-2 border-bottom text-decoration-none text-dark">
                  <PetAvatar pet={p} size={42} />
                  <div className="flex-grow-1"><div className="fw-semibold">{p.name}</div><div className="text-muted small">{p.species} · {p.breed || 'Mixed'} · {p.age} yrs</div></div>
                  <i className="bi bi-chevron-right text-muted" />
                </Link>
              ))}
          </div>
          <div className="pc-card">
            <div className="pc-card-header"><h6>Vaccination reminders</h6><Link to="/owner/vaccinations" className="small">All records</Link></div>
            {due.length === 0 ? <EmptyState icon="bi-shield-check" title="All vaccinations up to date" /> :
              due.map((v) => (
                <div key={v.id} className="d-flex justify-content-between px-3 py-2 border-bottom">
                  <div><div className="fw-semibold">{v.vaccineName}</div><div className="text-muted small">{v.petName}</div></div>
                  <span className={`status ${v.overdue ? 'status-REJECTED' : 'status-PENDING'}`}>{v.overdue ? 'Overdue' : 'Due'} {fmtDate(v.nextDueDate)}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </>
  );
}
