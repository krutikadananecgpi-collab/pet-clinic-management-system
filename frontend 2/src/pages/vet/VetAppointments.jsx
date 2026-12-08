import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { appointmentApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Loader, PageHeader, StatusBadge } from '../../components/ui';
import { fmtDate, fmtTime, today } from '../../utils/format';

const VIEWS = { TODAY: 'Today', UPCOMING: 'Upcoming', COMPLETED: 'Completed', ALL: 'All' };

export default function VetAppointments() {
  const [rows, setRows] = useState(null);
  const [view, setView] = useState('TODAY');
  useEffect(() => { appointmentApi.vet().then(setRows); }, []);
  if (!rows) return <Loader />;

  const t = today();
  const visible = rows.filter((r) => {
    if (view === 'TODAY') return r.appointmentDate === t && !['CANCELLED', 'REJECTED'].includes(r.status);
    if (view === 'UPCOMING') return r.appointmentDate >= t && ['PENDING', 'CONFIRMED', 'CHECKED_IN'].includes(r.status);
    if (view === 'COMPLETED') return r.status === 'COMPLETED';
    return true;
  });

  const columns = [
    { key: 'appointmentDate', label: 'When', sortValue: (r) => r.appointmentDate + r.appointmentTime,
      render: (r) => <><div className="fw-semibold">{fmtTime(r.appointmentTime)}</div><div className="text-muted small">{fmtDate(r.appointmentDate)}</div></> },
    { key: 'petName', label: 'Patient', render: (r) => <><Link to={`/pets/${r.petId}`} className="fw-semibold">{r.petName}</Link><div className="text-muted small">{r.petSpecies} · {r.petBreed}</div></> },
    { key: 'ownerName', label: 'Owner', render: (r) => <><div>{r.ownerName}</div><div className="text-muted small">{r.ownerPhone}</div></> },
    { key: 'reason', label: 'Reason', render: (r) => <span className="text-muted">{r.followUp && <span className="chip chip-blue me-1">Follow-up</span>}{r.reason}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'a', label: '', sortable: false, render: (r) => (
      <div className="d-flex gap-1 justify-content-end">
        {['CONFIRMED', 'CHECKED_IN'].includes(r.status) && !r.hasMedicalRecord &&
          <Link to={`/vet/consultation/${r.id}`} className="btn btn-primary btn-sm"><i className="bi bi-clipboard2-pulse me-1" />Examine</Link>}
        {r.status === 'PENDING' && <span className="small text-muted">Awaiting reception</span>}
        <Link to={`/appointments/${r.id}`} className="btn btn-light btn-sm"><i className="bi bi-eye" /></Link>
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="My Appointments" subtitle="Only appointments assigned to you are shown" />
      <DataTable columns={columns} rows={visible} searchKeys={['petName', 'ownerName', 'reason']}
                 toolbar={<div className="btn-group">{Object.entries(VIEWS).map(([k, v]) => (
                   <button key={k} className={`btn btn-sm ${view === k ? 'btn-primary' : 'btn-light'}`} onClick={() => setView(k)}>{v}</button>
                 ))}</div>} />
    </>
  );
}
