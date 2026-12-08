import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { petApi } from '../../api/services';
import { Field, Loader, PageHeader } from '../../components/ui';
import { errMsg, fieldErrors } from '../../utils/format';

const SPECIES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Hamster', 'Turtle', 'Fish', 'Other'];
const EMPTY = { name: '', species: 'Dog', breed: '', age: '', gender: 'MALE', weightKg: '', color: '', allergies: '' };

function validate(f) {
  const e = {};
  if (!f.name.trim()) e.name = 'Pet name is required';
  if (f.age === '' || Number(f.age) < 0 || Number(f.age) > 40) e.age = 'Enter age between 0 and 40';
  if (f.weightKg !== '' && (Number(f.weightKg) <= 0 || Number(f.weightKg) > 150)) e.weightKg = 'Weight must be 0.1 - 150 kg';
  return e;
}

/** Used for both "Add Pet" and "Edit Pet". */
export default function AddPet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(id ? null : EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (id) petApi.get(id).then((p) => setForm({
      name: p.name, species: p.species, breed: p.breed || '', age: p.age, gender: p.gender,
      weightKg: p.weightKg ?? '', color: p.color || '', allergies: p.allergies || '',
    })).catch((e) => { toast.error(errMsg(e)); navigate('/owner/pets'); });
  }, [id, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    const body = { ...form, age: Number(form.age), weightKg: form.weightKg === '' ? null : Number(form.weightKg) };
    setBusy(true);
    try {
      if (id) await petApi.update(id, body); else await petApi.create(body);
      toast.success(id ? 'Pet updated' : `${form.name} added to your pets!`);
      navigate('/owner/pets');
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  if (!form) return <Loader />;
  const cls = (k, base = 'form-control') => `${base} ${errors[k] ? 'is-invalid' : ''}`;

  return (
    <>
      <PageHeader title={id ? 'Edit Pet' : 'Add Pet'} subtitle="Breed, age and gender help the vet prepare for the visit" />
      <div className="pc-card" style={{ maxWidth: 820 }}>
        <form className="pc-card-body" onSubmit={submit} noValidate>
          <div className="row">
            <Field className="col-md-6 mb-3" label="Pet name *" error={errors.name}><input className={cls('name')} value={form.name} onChange={set('name')} /></Field>
            <Field className="col-md-6 mb-3" label="Species *">
              <select className="form-select" value={form.species} onChange={set('species')}>{SPECIES.map((s) => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field className="col-md-6 mb-3" label="Breed"><input className="form-control" value={form.breed} onChange={set('breed')} placeholder="e.g. Labrador Retriever" /></Field>
            <Field className="col-md-3 mb-3" label="Age (years) *" error={errors.age}><input type="number" min="0" max="40" className={cls('age')} value={form.age} onChange={set('age')} /></Field>
            <Field className="col-md-3 mb-3" label="Gender *">
              <div className="d-flex gap-3 pt-2">
                {['MALE', 'FEMALE'].map((g) => (
                  <label key={g} className="form-check">
                    <input type="radio" className="form-check-input" checked={form.gender === g} onChange={() => setForm({ ...form, gender: g })} />
                    <span className="form-check-label">{g === 'MALE' ? 'Male' : 'Female'}</span>
                  </label>
                ))}
              </div>
            </Field>
            <Field className="col-md-4 mb-3" label="Weight (kg)" error={errors.weightKg}><input type="number" step="0.1" className={cls('weightKg')} value={form.weightKg} onChange={set('weightKg')} /></Field>
            <Field className="col-md-4 mb-3" label="Colour"><input className="form-control" value={form.color} onChange={set('color')} /></Field>
            <Field className="col-md-4 mb-3" label="Known allergies"><input className="form-control" value={form.allergies} onChange={set('allergies')} placeholder="None" /></Field>
          </div>
          <div className="d-flex gap-2 justify-content-end">
            <button type="button" className="btn btn-light" onClick={() => navigate(-1)}>Cancel</button>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving...' : id ? 'Save changes' : 'Add pet'}</button>
          </div>
        </form>
      </div>
    </>
  );
}
