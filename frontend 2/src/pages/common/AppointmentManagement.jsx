import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { appointmentApi, vetApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Loader, PageHeader, StatusBadge } from '../../components/ui';
import RescheduleModal from '../../components/RescheduleModal';
import PromptModal from '../../components/PromptModal';
import { errMsg, fmtDate, fmtTime, money, today } from '../../utils/format';

const STATUSES = ['', 'PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'REJECTED'];

/** Receptionist / Admin: confirm, reject, check-in, cancel and reschedule appointments. */
export default function AppointmentManagement() {
  const [rows, setRows] = useState(null);
  const [vets, setVets] = useState([]);
  const [filters, setFilters] = useState({ status: 'PENDING', date: '', vetId: '' });
  const [resched, setResched] = useState(null);
  const [prompt, setPrompt] = useState(null); // { type: 'reject'|'cancel', appt }

  const load = () => appointmentApi.search({
    status: filters.status || undefined, date: filters.date || undefined, vetId: filters.vetId || undefined,
  }).then(setRows).catch((e) => toast.error(errMsg(e)));

  useEffect(() => { vetApi.list({ includeUnavailable: true }).then(setVets); }, []);
  useEffect(() => { load(); }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  const act = async (fn, msg) => {
    try { await fn(); toast.success(msg); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const submitPrompt = async (text) => {
    const { type, appt } = prompt;
    await act(() => (type === 'reject' ? appointmentApi.reject(appt.id, text) : appointmentApi.cancel(appt.id, text)),
      type === 'reject' ? 'Appointment rejected' : 'Appointment cancelled');
    setPrompt(null);
  };

  const columns = [
    { key: 'id', label: '#', render: (r) => <Link to={`/appointments/${r.id}`}>#{r.id}</Link> },
    { key: 'appointmentDate', label: 'Date & time', sortValue: (r) => r.appointmentDate + r.appointmentTime,
      render: (r) => <><div className="fw-semibold">{fmtDate(r.appointmentDate)}</div><div className="text-muted small">{fmtTime(r.appointmentTime)}</div></> },
    { key: 'petName', label: 'Pet / Owner', render: (r) => <><Link to={`/pets/${r.petId}`} className="fw-semibold">{r.petName}</Link> <span className="text-muted small">({r.petSpecies})</span><div className="text-muted small">{r.ownerName} · {r.ownerPhone}</div></> },
    { key: 'vetName', label: 'Doctor' },
    { key: 'reason', label: 'Reason', render: (r) => <span className="small text-muted">{r.reason}</span> },
    { key: 'fee', label: 'Fee', render: (r) => money(r.fee), sortValue: (r) => Number(r.fee) },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'a', label: 'Actions', sortable: false, render: (r) => (
      <div className="d-flex gap-1 flex-wrap justify-content-end">
        {r.status === 'PENDING' && <>
          <button className="btn btn-primary btn-sm" onClick={() => act(() => appointmentApi.confirm(r.id), 'Appointment confirmed')}>Confirm</button>
          <button className="btn btn-light btn-sm text-danger" onClick={() => setPrompt({ type: 'reject', appt: r })}>Reject</button>
        </>}
        {r.status === 'CONFIRMED' && r.appointmentDate === today() &&
          <button className="btn btn-soft btn-sm" onClick={() => act(() => appointmentApi.checkIn(r.id), 'Owner checked in')}><i className="bi bi-door-open me-1" />Check in</button>}
        {['PENDING', 'CONFIRMED'].includes(r.status) &&
          <button className="btn btn-light btn-sm" title="Reschedule" onClick={() => setResched(r)}><i className="bi bi-calendar2-week" /></button>}
        {['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(r.status) &&
          <button className="btn btn-light btn-sm" title="Cancel" onClick={() => setPrompt({ type: 'cancel', appt: r })}><i className="bi bi-x-circle" /></button>}
        {r.status === 'COMPLETED' && !r.hasInvoice && <span className="chip chip-blue">Needs invoice</span>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Appointment Management" subtitle="Confirm or reject requests, check owners in and manage the schedule" />
      <div className="pc-card mb-3">
        <div className="pc-card-body d-flex flex-wrap gap-2 align-items-end">
          <div><label className="small-label">Status</label>
            <select className="form-select" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s ? s.replace('_', ' ') : 'All statuses'}</option>)}
            </select></div>
          <div><label className="small-label">Date</label>
            <input type="date" className="form-control" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} /></div>
          <div><label className="small-label">Doctor</label>
            <select className="form-select" value={filters.vetId} onChange={(e) => setFilters({ ...filters, vetId: e.target.value })}>
              <option value="">All doctors</option>{vets.map((v) => <option key={v.id} value={v.id}>{v.fullName}</option>)}
            </select></div>
          <button className="btn btn-light" onClick={() => setFilters({ ...filters, date: today() })}>Today</button>
          <button className="btn btn-light" onClick={() => setFilters({ status: '', date: '', vetId: '' })}>Clear</button>
        </div>
      </div>
      {!rows ? <Loader /> : <DataTable columns={columns} rows={rows} searchKeys={['petName', 'ownerName', 'vetName', (r) => r.id]} searchPlaceholder="Search pet, owner, doctor, #id" />}
      {resched && <RescheduleModal appointment={resched} onClose={() => setResched(null)} onDone={() => { setResched(null); load(); }} />}
      {prompt && <PromptModal title={`${prompt.type === 'reject' ? 'Reject' : 'Cancel'} appointment #${prompt.appt.id}`}
                              label={prompt.type === 'reject' ? 'Reason for rejection (sent to owner)' : 'Reason (optional)'}
                              required={prompt.type === 'reject'} danger confirmText={prompt.type === 'reject' ? 'Reject' : 'Cancel appointment'}
                              onClose={() => setPrompt(null)} onSubmit={submitPrompt} />}
    </>
  );
}
