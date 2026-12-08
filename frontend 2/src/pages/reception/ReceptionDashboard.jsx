import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { appointmentApi, reportApi } from '../../api/services';
import { EmptyState, Loader, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { errMsg, fmtDate, fmtTime, today } from '../../utils/format';

export default function ReceptionDashboard() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [todays, setTodays] = useState([]);

  const load = () => {
    reportApi.dashboard().then(setStats);
    appointmentApi.search({ status: 'PENDING' }).then(setPending);
    appointmentApi.search({ date: today() }).then((r) => setTodays(r.sort((a, b) => a.appointmentTime.localeCompare(b.appointmentTime))));
  };
  useEffect(() => { load(); }, []);

  const act = async (fn, msg) => {
    try { await fn(); toast.success(msg); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  if (!stats) return <Loader />;
  return (
    <>
      <PageHeader title="Front Desk" subtitle="Confirm requests, check patients in and bill completed visits">
        <Link to="/reception/billing" className="btn btn-primary"><i className="bi bi-receipt me-2" />Billing</Link>
      </PageHeader>
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-2"><StatCard icon="bi-calendar-day" label="Today" value={stats.todayAppointments} /></div>
        <div className="col-6 col-xl-2"><StatCard icon="bi-hourglass-split" tone="amber" label="To confirm" value={stats.pendingAppointments} /></div>
        <div className="col-6 col-xl-2"><StatCard icon="bi-door-open" tone="violet" label="Checked in" value={stats.checkedIn} /></div>
        <div className="col-6 col-xl-2"><StatCard icon="bi-receipt-cutoff" tone="blue" label="To invoice" value={stats.awaitingInvoice} /></div>
        <div className="col-6 col-xl-2"><StatCard icon="bi-cash-coin" tone="red" label="Unpaid" value={stats.unpaidInvoices} /></div>
        <div className="col-6 col-xl-2"><StatCard icon="bi-person-check" tone="green" label="Vets available" value={stats.availableVets} /></div>
      </div>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="pc-card">
            <div className="pc-card-header"><h6>Appointment requests</h6><Link to="/reception/appointments" className="small">Manage all</Link></div>
            {pending.length === 0 ? <EmptyState icon="bi-check2-all" title="No pending requests" /> : pending.slice(0, 8).map((a) => (
              <div key={a.id} className="d-flex align-items-center gap-3 px-3 py-3 border-bottom">
                <div className="flex-grow-1">
                  <div className="fw-semibold">{a.petName} <span className="text-muted fw-normal">· {a.ownerName}</span></div>
                  <div className="text-muted small">{fmtDate(a.appointmentDate)} {fmtTime(a.appointmentTime)} · {a.vetName}</div>
                </div>
                <button className="btn btn-sm btn-primary" onClick={() => act(() => appointmentApi.confirm(a.id), 'Confirmed')}>Confirm</button>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-6">
          <div className="pc-card">
            <div className="pc-card-header"><h6>Today's appointments</h6></div>
            {todays.length === 0 ? <EmptyState icon="bi-calendar" title="No appointments today" /> : todays.map((a) => (
              <div key={a.id} className="d-flex align-items-center gap-3 px-3 py-3 border-bottom">
                <div style={{ width: 70 }} className="fw-semibold">{fmtTime(a.appointmentTime)}</div>
                <div className="flex-grow-1"><div className="fw-semibold">{a.petName}</div><div className="text-muted small">{a.vetName}</div></div>
                <StatusBadge status={a.status} />
                {a.status === 'CONFIRMED' && <button className="btn btn-sm btn-soft" onClick={() => act(() => appointmentApi.checkIn(a.id), 'Checked in')}>Check in</button>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
