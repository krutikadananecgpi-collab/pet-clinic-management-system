import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { petApi } from '../../api/services';
import { EmptyState, Loader, PageHeader } from '../../components/ui';
import PetAvatar from '../../components/PetAvatar';
import { errMsg } from '../../utils/format';

export default function MyPets() {
  const [pets, setPets] = useState(null);
  const fileRef = useRef(null);
  const [uploadFor, setUploadFor] = useState(null);

  const load = () => petApi.myPets().then(setPets).catch((e) => { toast.error(errMsg(e)); setPets([]); });
  useEffect(() => { load(); }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name}? This cannot be undone.`)) return;
    try {
      await petApi.remove(p.id);
      toast.success(`${p.name} removed`);
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  const pickPhoto = (p) => { setUploadFor(p); fileRef.current.click(); };
  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || !uploadFor) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Image must be under 2 MB');
    try {
      await petApi.uploadPhoto(uploadFor.id, file);
      toast.success('Photo updated');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  if (!pets) return <Loader />;
  return (
    <>
      <PageHeader title="My Pets" subtitle="Profiles of all your pets">
        <Link to="/owner/pets/new" className="btn btn-primary"><i className="bi bi-plus-lg me-2" />Add pet</Link>
      </PageHeader>
      <input type="file" accept="image/png,image/jpeg,image/webp" ref={fileRef} hidden onChange={upload} />
      {pets.length === 0 ? (
        <div className="pc-card"><EmptyState icon="bi-heart" title="You haven't added any pets yet"><Link to="/owner/pets/new">Add your first pet</Link></EmptyState></div>
      ) : (
        <div className="row g-4">
          {pets.map((p) => (
            <div key={p.id} className="col-md-6 col-xl-4">
              <div className="pc-card vet-card h-100">
                <div className="pc-card-body">
                  <div className="d-flex gap-3 align-items-center mb-3">
                    <div className="position-relative">
                      <PetAvatar pet={p} size={72} />
                      <button className="btn btn-sm btn-light border position-absolute" style={{ right: -8, bottom: -8, padding: '2px 6px' }}
                              title="Upload photo" onClick={() => pickPhoto(p)}><i className="bi bi-camera" /></button>
                    </div>
                    <div>
                      <h5 className="mb-0">{p.name}</h5>
                      <div className="text-muted">{p.species} · {p.breed || 'Mixed breed'}</div>
                    </div>
                  </div>
                  <div className="d-flex gap-2 flex-wrap mb-3">
                    <span className="chip">{p.age} yrs</span>
                    <span className="chip chip-blue">{p.gender === 'MALE' ? '♂ Male' : '♀ Female'}</span>
                    {p.weightKg && <span className="chip">{p.weightKg} kg</span>}
                    {p.color && <span className="chip">{p.color}</span>}
                  </div>
                  {p.allergies && <div className="small text-danger mb-3"><i className="bi bi-exclamation-triangle me-1" />Allergies: {p.allergies}</div>}
                  <div className="d-flex gap-2">
                    <Link to={`/pets/${p.id}`} className="btn btn-soft btn-sm flex-grow-1"><i className="bi bi-journal-medical me-1" />History</Link>
                    <Link to={`/owner/book?pet=${p.id}`} className="btn btn-primary btn-sm flex-grow-1"><i className="bi bi-calendar-plus me-1" />Book</Link>
                    <Link to={`/owner/pets/${p.id}/edit`} className="btn btn-light btn-sm" title="Edit"><i className="bi bi-pencil" /></Link>
                    <button className="btn btn-light btn-sm text-danger" title="Delete" onClick={() => remove(p)}><i className="bi bi-trash" /></button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
