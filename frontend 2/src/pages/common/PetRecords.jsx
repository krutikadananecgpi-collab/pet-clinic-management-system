import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { petApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Loader, PageHeader } from '../../components/ui';
import PetAvatar from '../../components/PetAvatar';
import { fmtDate } from '../../utils/format';

/** All pets (admin "Pet Records", vet "Patients"). */
export default function PetRecords() {
  const [rows, setRows] = useState(null);
  useEffect(() => { petApi.all().then(setRows); }, []);
  if (!rows) return <Loader />;
  const columns = [
    { key: 'name', label: 'Pet', render: (p) => <div className="d-flex align-items-center gap-2"><PetAvatar pet={p} size={36} /><Link to={`/pets/${p.id}`} className="fw-semibold">{p.name}</Link></div> },
    { key: 'species', label: 'Species / Breed', render: (p) => <>{p.species}<div className="text-muted small">{p.breed || '—'}</div></> },
    { key: 'age', label: 'Age', render: (p) => `${p.age} yrs` },
    { key: 'gender', label: 'Gender' },
    { key: 'ownerName', label: 'Owner', render: (p) => <>{p.ownerName}<div className="text-muted small">{p.ownerPhone}</div></> },
    { key: 'createdAt', label: 'Registered', render: (p) => fmtDate(p.createdAt) },
    { key: 'a', label: '', sortable: false, render: (p) => <Link to={`/pets/${p.id}`} className="btn btn-light btn-sm">Medical history</Link> },
  ];
  return (
    <>
      <PageHeader title="Pet Records" subtitle={`${rows.length} registered pets`} />
      <DataTable columns={columns} rows={rows} searchKeys={['name', 'species', 'breed', 'ownerName']} searchPlaceholder="Search pet, species, breed, owner" />
    </>
  );
}
