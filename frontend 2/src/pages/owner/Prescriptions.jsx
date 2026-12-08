import { useEffect, useState } from 'react';
import { prescriptionApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { EmptyState, Loader, PageHeader } from '../../components/ui';
import { fmtDate } from '../../utils/format';

export default function Prescriptions() {
  const [rows, setRows] = useState(null);
  useEffect(() => { prescriptionApi.mine().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Loader />;

  const active = (r) => {
    const end = new Date(r.prescribedOn);
    end.setDate(end.getDate() + r.durationDays);
    return end >= new Date();
  };

  const columns = [
    { key: 'prescribedOn', label: 'Date', render: (r) => fmtDate(r.prescribedOn) },
    { key: 'petName', label: 'Pet' },
    { key: 'medicineName', label: 'Medicine', render: (r) => <span className="fw-semibold"><i className="bi bi-capsule text-primary me-1" />{r.medicineName}</span> },
    { key: 'dosage', label: 'Dosage' },
    { key: 'frequency', label: 'Frequency' },
    { key: 'durationDays', label: 'Duration', render: (r) => `${r.durationDays} days` },
    { key: 'instructions', label: 'Instructions', render: (r) => <span className="text-muted">{r.instructions || '—'}</span> },
    { key: 'vetName', label: 'Prescribed by' },
    { key: 'active', label: 'Course', sortable: false, render: (r) => active(r) ? <span className="status status-CONFIRMED">Ongoing</span> : <span className="status status-CANCELLED">Finished</span> },
  ];

  return (
    <>
      <PageHeader title="Prescriptions" subtitle="All medicines prescribed for your pets" />
      <DataTable columns={columns} rows={rows} searchKeys={['petName', 'medicineName', 'vetName']}
                 empty={<EmptyState icon="bi-capsule" title="No prescriptions yet" />} />
    </>
  );
}
