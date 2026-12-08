import { useEffect, useState } from 'react';
import { recordApi } from '../../api/services';
import { EmptyState, Loader, PageHeader } from '../../components/ui';
import MedicalRecordCard from '../../components/MedicalRecordCard';

export default function VetRecords() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  useEffect(() => { recordApi.vet().then(setRows); }, []);
  if (!rows) return <Loader />;
  const t = q.toLowerCase();
  const visible = rows.filter((r) => !t || r.petName.toLowerCase().includes(t) || r.diagnosis.toLowerCase().includes(t));
  return (
    <>
      <PageHeader title="My Consultations" subtitle="Records you have written">
        <input className="form-control" style={{ width: 260 }} placeholder="Search pet or diagnosis" value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHeader>
      {visible.length === 0 ? <div className="pc-card"><EmptyState icon="bi-journal" title="No consultation records" /></div>
        : visible.map((r) => <MedicalRecordCard key={r.id} record={r} />)}
    </>
  );
}
