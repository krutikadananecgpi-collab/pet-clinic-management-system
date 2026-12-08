import { useEffect, useState } from 'react';
import { vaccinationApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { EmptyState, Loader, PageHeader, StatCard } from '../../components/ui';
import { addDays, fmtDate, today } from '../../utils/format';

export function vaccineStatus(v) {
  if (!v.nextDueDate) return <span className="status status-CANCELLED">No booster</span>;
  if (v.overdue) return <span className="status status-REJECTED">Overdue</span>;
  if (v.nextDueDate <= addDays(today(), 30)) return <span className="status status-PENDING">Due soon</span>;
  return <span className="status status-COMPLETED">Up to date</span>;
}

export default function Vaccinations() {
  const [rows, setRows] = useState(null);
  useEffect(() => { vaccinationApi.mine().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Loader />;

  const columns = [
    { key: 'petName', label: 'Pet' },
    { key: 'vaccineName', label: 'Vaccine', render: (r) => <span className="fw-semibold"><i className="bi bi-shield-check text-success me-1" />{r.vaccineName}</span> },
    { key: 'doseNumber', label: 'Dose' },
    { key: 'dateGiven', label: 'Given on', render: (r) => fmtDate(r.dateGiven) },
    { key: 'nextDueDate', label: 'Next due', render: (r) => fmtDate(r.nextDueDate) },
    { key: 'batchNumber', label: 'Batch' },
    { key: 'vetName', label: 'Given by' },
    { key: 'status', label: 'Status', sortable: false, render: vaccineStatus },
  ];

  return (
    <>
      <PageHeader title="Vaccination Records" subtitle="Doses given and upcoming boosters" />
      <div className="row g-3 mb-4">
        <div className="col-md-4"><StatCard icon="bi-shield-check" tone="green" label="Doses recorded" value={rows.length} /></div>
        <div className="col-md-4"><StatCard icon="bi-hourglass-split" tone="amber" label="Due in 30 days" value={rows.filter((r) => !r.overdue && r.nextDueDate && r.nextDueDate <= addDays(today(), 30)).length} /></div>
        <div className="col-md-4"><StatCard icon="bi-exclamation-octagon" tone="red" label="Overdue" value={rows.filter((r) => r.overdue).length} /></div>
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['petName', 'vaccineName']} empty={<EmptyState icon="bi-shield" title="No vaccinations recorded yet" />} />
    </>
  );
}
