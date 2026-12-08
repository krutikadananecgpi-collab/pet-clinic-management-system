import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { petApi, recordApi } from '../../api/services';
import { EmptyState, Loader, PageHeader } from '../../components/ui';
import MedicalRecordCard from '../../components/MedicalRecordCard';
import PetAvatar from '../../components/PetAvatar';

export default function MedicalHistory() {
  const [records, setRecords] = useState(null);
  const [pets, setPets] = useState([]);
  const [petId, setPetId] = useState('ALL');

  useEffect(() => {
    Promise.all([recordApi.mine(), petApi.myPets()]).then(([r, p]) => { setRecords(r); setPets(p); });
  }, []);

  if (!records) return <Loader />;
  const visible = petId === 'ALL' ? records : records.filter((r) => String(r.petId) === petId);

  return (
    <>
      <PageHeader title="Pet Medical History" subtitle="Consultation notes, diagnosis and follow-up dates from every visit" />
      <div className="d-flex gap-2 flex-wrap mb-4">
        <button className={`btn btn-sm ${petId === 'ALL' ? 'btn-primary' : 'btn-light'}`} onClick={() => setPetId('ALL')}>All pets</button>
        {pets.map((p) => (
          <button key={p.id} className={`btn btn-sm d-flex align-items-center gap-2 ${petId === String(p.id) ? 'btn-primary' : 'btn-light'}`} onClick={() => setPetId(String(p.id))}>
            <PetAvatar pet={p} size={22} />{p.name}
          </button>
        ))}
        {petId !== 'ALL' && <Link to={`/pets/${petId}`} className="btn btn-sm btn-soft ms-auto">Full pet profile <i className="bi bi-arrow-right" /></Link>}
      </div>
      {visible.length === 0 ? <div className="pc-card"><EmptyState icon="bi-journal-medical" title="No consultation records yet">Records appear here after the vet examines your pet.</EmptyState></div>
        : visible.map((r) => <MedicalRecordCard key={r.id} record={r} />)}
    </>
  );
}
