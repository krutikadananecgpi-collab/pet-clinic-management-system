import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { vaccinationApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Loader, PageHeader } from '../../components/ui';
import { vaccineStatus } from '../owner/Vaccinations';
import { fmtDate } from '../../utils/format';

export default function VaccinesDue() {
  const [days, setDays] = useState(30);
  const [rows, setRows] = useState(null);
  useEffect(() => { setRows(null); vaccinationApi.due(days).then(setRows); }, [days]);
  return (
    <>
      <PageHeader title="Vaccination Reminders" subtitle="Overdue boosters and those due soon. Call owners to schedule">
        <select className="form-select" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>Next 7 days</option><option value={30}>Next 30 days</option><option value={90}>Next 90 days</option>
        </select>
      </PageHeader>
      {!rows ? <Loader /> : <DataTable rows={rows} searchKeys={['petName', 'vaccineName']} columns={[
        { key: 'petName', label: 'Pet', render: (v) => <Link to={`/pets/${v.petId}`} className="fw-semibold">{v.petName}</Link> },
        { key: 'petSpecies', label: 'Species' },
        { key: 'vaccineName', label: 'Vaccine' },
        { key: 'doseNumber', label: 'Last dose' },
        { key: 'dateGiven', label: 'Given', render: (v) => fmtDate(v.dateGiven) },
        { key: 'nextDueDate', label: 'Due', render: (v) => fmtDate(v.nextDueDate) },
        { key: 's', label: 'Status', sortable: false, render: vaccineStatus },
      ]} />}
    </>
  );
}
