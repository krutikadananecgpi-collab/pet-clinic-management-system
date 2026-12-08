import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { appointmentApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Loader, PageHeader, StatusBadge } from '../../components/ui';
import RescheduleModal from '../../components/RescheduleModal';
import PromptModal from '../../components/PromptModal';
import { errMsg, fmtDate, fmtTime, money } from '../../utils/format';

const FILTERS = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED'];

export default function MyAppointments() {
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [resched, setResched] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const load = () => appointmentApi.mine().then(setRows).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { load(); }, []);

  const cancel = async (remarks) => {
    try {
      await appointmentApi.cancel(cancelling.id, remarks);
      toast.success('Appointment cancelled');
      setCancelling(null);
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (!rows) return <Loader />;
  const visible = filter === 'ALL' ? rows : rows.filter((r) => r.status === filter);

  const columns = [
    { key: 'id', label: '#', render: (r) => <Link to={`/appointments/${r.id}`}>#{r.id}</Link> },
    { key: 'appointmentDate', label: 'Date & time', sortValue: (r) => r.appointmentDate + r.appointmentTime,
      render: (r) => <><div className="fw-semibold">{fmtDate(r.appointmentDate)}</div><div className="text-muted small">{fmtTime(r.appointmentTime)}</div></> },
    { key: 'petName', label: 'Pet' },
    { key: 'vetName', label: 'Doctor', render: (r) => <><div>{r.vetName}</div><div className="text-muted small">{r.specialization}</div></> },
    { key: 'reason', label: 'Reason', render: (r) => <span className="text-muted">{r.followUp && <span className="chip chip-blue me-1">Follow-up</span>}{r.reason}</span> },
    { key: 'fee', label: 'Fee', render: (r) => money(r.fee), sortValue: (r) => Number(r.fee) },
    { key: 'status', label: 'Status', render: (r) => <><StatusBadge status={r.status} />{r.remarks && ['REJECTED', 'CANCELLED'].includes(r.status) && <div className="small text-muted mt-1">{r.remarks}</div>}</> },
    { key: 'actions', label: '', sortable: false, render: (r) => (
      <div className="d-flex gap-1 justify-content-end">
        <Link to={`/appointments/${r.id}`} className="btn btn-light btn-sm" title="Details"><i className="bi bi-eye" /></Link>
        {['PENDING', 'CONFIRMED'].includes(r.status) && <>
          <button className="btn btn-light btn-sm" title="Reschedule" onClick={() => setResched(r)}><i className="bi bi-calendar2-week" /></button>
          <button className="btn btn-light btn-sm text-danger" title="Cancel" onClick={() => setCancelling(r)}><i className="bi bi-x-circle" /></button>
        </>}
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="My Appointments" subtitle="Track the status of every visit">
        <Link to="/owner/book" className="btn btn-primary"><i className="bi bi-calendar-plus me-2" />New booking</Link>
      </PageHeader>
      <DataTable columns={columns} rows={visible} searchKeys={['petName', 'vetName', 'reason']}
                 toolbar={<div className="btn-group flex-wrap">{FILTERS.map((f) => (
                   <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-light'}`} onClick={() => setFilter(f)}>{f.replace('_', ' ')}</button>
                 ))}</div>} />
      {resched && <RescheduleModal appointment={resched} onClose={() => setResched(null)} onDone={() => { setResched(null); load(); }} />}
      {cancelling && <PromptModal title={`Cancel appointment #${cancelling.id}?`} label="Reason (optional)" danger confirmText="Cancel appointment"
                                  onClose={() => setCancelling(null)} onSubmit={cancel} />}
    </>
  );
}
