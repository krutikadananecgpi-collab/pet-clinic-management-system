import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { specializationApi, vetApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Field, Loader, Modal, PageHeader } from '../../components/ui';
import { errMsg, fieldErrors, money } from '../../utils/format';

const EMPTY = { fullName: '', email: '', password: '', phone: '', specializationId: '', qualification: '', experienceYears: 1, consultationFee: 500, bio: '', available: true };

export default function ManageVets() {
  const [vets, setVets] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | vet
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const load = () => vetApi.list({ includeUnavailable: true }).then(setVets);
  useEffect(() => { load(); specializationApi.list().then(setSpecs); }, []);

  const open = (v) => {
    setErrors({});
    if (v === 'new') setForm({ ...EMPTY, specializationId: specs[0]?.id || '' });
    else setForm({ ...EMPTY, ...v, specializationId: v.specializationId, phone: v.phone || '', bio: v.bio || '', qualification: v.qualification || '' });
    setEditing(v);
  };

  const save = async () => {
    const isNew = editing === 'new';
    const body = { ...form, specializationId: Number(form.specializationId), experienceYears: Number(form.experienceYears), consultationFee: Number(form.consultationFee) };
    try {
      if (isNew) await vetApi.create(body);
      else await vetApi.update(editing.id, body);
      toast.success(isNew ? 'Veterinarian registered with default schedule (Mon-Sat 10-2)' : 'Veterinarian updated');
      setEditing(null);
      load();
    } catch (e) {
      setErrors(fieldErrors(e));
      toast.error(errMsg(e));
    }
  };

  const toggleAvail = async (v) => {
    try {
      await vetApi.update(v.id, { ...v, specializationId: v.specializationId, available: !v.available });
      toast.success(`${v.fullName} is now ${v.available ? 'unavailable' : 'available'} for booking`);
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  if (!vets) return <Loader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const cls = (k) => `form-control ${errors[k] ? 'is-invalid' : ''}`;

  const columns = [
    { key: 'fullName', label: 'Veterinarian', render: (v) => <><div className="fw-semibold">{v.fullName}</div><div className="text-muted small">{v.email}</div></> },
    { key: 'specializationName', label: 'Specialization', render: (v) => <span className="chip">{v.specializationName}</span> },
    { key: 'qualification', label: 'Qualification', render: (v) => <span className="small">{v.qualification}<div className="text-muted">{v.experienceYears} yrs</div></span> },
    { key: 'consultationFee', label: 'Fee', render: (v) => <b>{money(v.consultationFee)}</b>, sortValue: (v) => Number(v.consultationFee) },
    { key: 'schedules', label: 'Schedule', sortable: false, render: (v) => <span className="small text-muted">{v.schedules.length} blocks / week</span> },
    { key: 'available', label: 'Booking', render: (v) => (
      <div className="form-check form-switch mb-0">
        <input className="form-check-input" type="checkbox" checked={v.available} onChange={() => toggleAvail(v)} />
        <span className="small">{v.available ? 'Available' : 'Unavailable'}</span>
      </div>
    ) },
    { key: 'a', label: '', sortable: false, render: (v) => <button className="btn btn-light btn-sm" onClick={() => open(v)}><i className="bi bi-pencil me-1" />Edit</button> },
  ];

  return (
    <>
      <PageHeader title="Veterinarians" subtitle="Register doctors, set consultation fees and availability">
        <button className="btn btn-primary" onClick={() => open('new')}><i className="bi bi-person-plus me-2" />Register veterinarian</button>
      </PageHeader>
      <DataTable columns={columns} rows={vets} searchKeys={['fullName', 'specializationName', 'email']} />

      {editing && (
        <Modal size="lg" title={editing === 'new' ? 'Register veterinarian' : `Edit ${editing.fullName}`} onClose={() => setEditing(null)}
               footer={<><button className="btn btn-light" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}>
          <div className="row">
            <Field className="col-md-6 mb-3" label="Full name *" error={errors.fullName}><input className={cls('fullName')} value={form.fullName} onChange={set('fullName')} placeholder="Dr. ..." /></Field>
            <Field className="col-md-6 mb-3" label="Phone" error={errors.phone}><input className={cls('phone')} value={form.phone} onChange={set('phone')} /></Field>
            {editing === 'new' && <>
              <Field className="col-md-6 mb-3" label="Login email *" error={errors.email}><input className={cls('email')} value={form.email} onChange={set('email')} /></Field>
              <Field className="col-md-6 mb-3" label="Temporary password *" error={errors.password}><input className={cls('password')} value={form.password} onChange={set('password')} /></Field>
            </>}
            <Field className="col-md-6 mb-3" label="Specialization *">
              <select className="form-select" value={form.specializationId} onChange={set('specializationId')}>{specs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
            </Field>
            <Field className="col-md-6 mb-3" label="Qualification"><input className="form-control" value={form.qualification} onChange={set('qualification')} /></Field>
            <Field className="col-md-4 mb-3" label="Experience (yrs)"><input type="number" className="form-control" value={form.experienceYears} onChange={set('experienceYears')} /></Field>
            <Field className="col-md-4 mb-3" label="Consultation fee (₹) *" error={errors.consultationFee}><input type="number" className={cls('consultationFee')} value={form.consultationFee} onChange={set('consultationFee')} /></Field>
            {editing !== 'new' && <Field className="col-md-4 mb-3" label="Available for booking">
              <select className="form-select" value={String(form.available)} onChange={(e) => setForm({ ...form, available: e.target.value === 'true' })}>
                <option value="true">Yes</option><option value="false">No (on leave)</option>
              </select>
            </Field>}
            <Field className="col-12 mb-0" label="Bio"><textarea className="form-control" rows={2} value={form.bio} onChange={set('bio')} /></Field>
          </div>
        </Modal>
      )}
    </>
  );
}
