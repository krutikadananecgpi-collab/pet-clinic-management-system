import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { appointmentApi, petApi, recordApi } from '../../api/services';
import { Field, Loader, PageHeader, StatusBadge } from '../../components/ui';
import PetAvatar from '../../components/PetAvatar';
import SlotPicker from '../../components/SlotPicker';
import { addDays, errMsg, fieldErrors, fmtDate, fmtTime, today } from '../../utils/format';

const NEW_RX = { medicineName: '', dosage: '', frequency: 'Twice a day', durationDays: 5, instructions: '' };
const NEW_VAX = { vaccineName: '', doseNumber: 1, dateGiven: today(), nextDueDate: '', batchNumber: '', notes: '' };
const FREQ = ['Once a day', 'Twice a day', 'Thrice a day', 'Every 8 hours', 'Once a week', 'Twice a week', 'Once a month', 'As needed'];

/** Vet examines the pet: diagnosis + notes + prescription + vaccinations + optional follow-up, saved in one transaction. */
export default function Consultation() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const [appt, setAppt] = useState(null);
  const [history, setHistory] = useState(null);
  const [form, setForm] = useState({ symptoms: '', diagnosis: '', treatmentNotes: '', weightKg: '', temperatureC: '' });
  const [rx, setRx] = useState([]);
  const [vax, setVax] = useState([]);
  const [followUp, setFollowUp] = useState({ enabled: false, date: addDays(today(), 7), time: null, book: true });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    appointmentApi.get(appointmentId).then((d) => {
      setAppt(d.appointment);
      petApi.history(d.appointment.petId).then(setHistory);
    }).catch((e) => { toast.error(errMsg(e)); navigate('/vet/appointments'); });
  }, [appointmentId, navigate]);

  if (!appt) return <Loader />;
  if (!['CONFIRMED', 'CHECKED_IN'].includes(appt.status) || appt.hasMedicalRecord) {
    return (
      <div className="pc-card p-5 text-center">
        <h5>This appointment cannot be examined</h5>
        <p className="text-muted">Status: <StatusBadge status={appt.status} /> {appt.hasMedicalRecord && '· record already saved'}</p>
        <Link to={`/appointments/${appt.id}`} className="btn btn-primary">View appointment</Link>
      </div>
    );
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const updRx = (i, k, v) => setRx(rx.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));
  const updVax = (i, k, v) => setVax(vax.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));
  const pet = history?.pet;

  const submit = async () => {
    const e = {};
    if (!form.diagnosis.trim()) e.diagnosis = 'Diagnosis is required';
    rx.forEach((r, i) => { if (!r.medicineName.trim() || !r.dosage.trim()) e[`rx${i}`] = 'Medicine and dosage are required'; });
    vax.forEach((v, i) => {
      if (!v.vaccineName.trim()) e[`vax${i}`] = 'Vaccine name is required';
      else if (v.nextDueDate && v.nextDueDate <= v.dateGiven) e[`vax${i}`] = 'Next due date must be after date given';
    });
    if (followUp.enabled && followUp.book && !followUp.time) e.followUp = 'Pick a follow-up slot or untick "book appointment"';
    setErrors(e);
    if (Object.keys(e).length) return toast.error('Please fix the highlighted fields');

    const body = {
      appointmentId: appt.id,
      symptoms: form.symptoms || null,
      diagnosis: form.diagnosis,
      treatmentNotes: form.treatmentNotes || null,
      weightKg: form.weightKg === '' ? null : Number(form.weightKg),
      temperatureC: form.temperatureC === '' ? null : Number(form.temperatureC),
      followUpDate: followUp.enabled ? followUp.date : null,
      followUpTime: followUp.enabled && followUp.book ? followUp.time : null,
      prescriptions: rx.map((r) => ({ ...r, durationDays: Number(r.durationDays) })),
      vaccinations: vax.map((v) => ({ ...v, doseNumber: Number(v.doseNumber), nextDueDate: v.nextDueDate || null })),
    };
    setBusy(true);
    try {
      await recordApi.create(body);
      toast.success('Consultation saved. Appointment completed and owner notified.');
      navigate(`/appointments/${appt.id}`);
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Consultation" subtitle={`Appointment #${appt.id} · ${fmtDate(appt.appointmentDate)} ${fmtTime(appt.appointmentTime)}`}>
        <StatusBadge status={appt.status} />
      </PageHeader>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="pc-card mb-4">
            <div className="pc-card-header"><h6><i className="bi bi-clipboard2-pulse me-2 text-primary" />Examination</h6></div>
            <div className="pc-card-body row">
              <Field className="col-md-6 mb-3" label="Weight (kg)"><input type="number" step="0.1" className="form-control" value={form.weightKg} onChange={set('weightKg')} placeholder={pet?.weightKg ?? ''} /></Field>
              <Field className="col-md-6 mb-3" label="Temperature (°C)" error={errors.temperatureC}><input type="number" step="0.1" className="form-control" value={form.temperatureC} onChange={set('temperatureC')} placeholder="38.5" /></Field>
              <Field className="col-12 mb-3" label="Symptoms / owner complaint"><textarea className="form-control" rows={2} value={form.symptoms} onChange={set('symptoms')} placeholder={appt.reason} /></Field>
              <Field className="col-12 mb-3" label="Diagnosis *" error={errors.diagnosis}><input className={`form-control ${errors.diagnosis ? 'is-invalid' : ''}`} value={form.diagnosis} onChange={set('diagnosis')} /></Field>
              <Field className="col-12 mb-0" label="Consultation & treatment notes"><textarea className="form-control" rows={3} value={form.treatmentNotes} onChange={set('treatmentNotes')} /></Field>
            </div>
          </div>

          <div className="pc-card mb-4">
            <div className="pc-card-header">
              <h6><i className="bi bi-capsule me-2 text-primary" />Prescription</h6>
              <button className="btn btn-soft btn-sm" onClick={() => setRx([...rx, { ...NEW_RX }])}><i className="bi bi-plus" /> Add medicine</button>
            </div>
            <div className="pc-card-body">
              {rx.length === 0 && <div className="text-muted small">No medicines prescribed.</div>}
              {rx.map((r, i) => (
                <div key={i} className="rx-row">
                  <div className="row g-2">
                    <div className="col-md-4"><input className="form-control" placeholder="Medicine *" value={r.medicineName} onChange={(e) => updRx(i, 'medicineName', e.target.value)} /></div>
                    <div className="col-md-2"><input className="form-control" placeholder="Dosage *" value={r.dosage} onChange={(e) => updRx(i, 'dosage', e.target.value)} /></div>
                    <div className="col-md-3"><select className="form-select" value={r.frequency} onChange={(e) => updRx(i, 'frequency', e.target.value)}>{FREQ.map((f) => <option key={f}>{f}</option>)}</select></div>
                    <div className="col-md-2"><div className="input-group"><input type="number" min="1" className="form-control" value={r.durationDays} onChange={(e) => updRx(i, 'durationDays', e.target.value)} /><span className="input-group-text">d</span></div></div>
                    <div className="col-md-1 text-end"><button className="btn btn-light text-danger" onClick={() => setRx(rx.filter((_, idx) => idx !== i))}><i className="bi bi-trash" /></button></div>
                    <div className="col-12"><input className="form-control form-control-sm" placeholder="Instructions (e.g. after food)" value={r.instructions} onChange={(e) => updRx(i, 'instructions', e.target.value)} /></div>
                  </div>
                  {errors[`rx${i}`] && <div className="text-danger small mt-1">{errors[`rx${i}`]}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="pc-card mb-4">
            <div className="pc-card-header">
              <h6><i className="bi bi-shield-plus me-2 text-success" />Vaccination (if applicable)</h6>
              <button className="btn btn-soft btn-sm" onClick={() => setVax([...vax, { ...NEW_VAX }])}><i className="bi bi-plus" /> Add vaccine</button>
            </div>
            <div className="pc-card-body">
              {vax.length === 0 && <div className="text-muted small">No vaccine given in this visit.</div>}
              {vax.map((v, i) => (
                <div key={i} className="rx-row">
                  <div className="row g-2 align-items-end">
                    <div className="col-md-4"><label className="small-label">Vaccine *</label><input className="form-control" value={v.vaccineName} onChange={(e) => updVax(i, 'vaccineName', e.target.value)} placeholder="Anti-Rabies" /></div>
                    <div className="col-md-1"><label className="small-label">Dose</label><input type="number" min="1" className="form-control" value={v.doseNumber} onChange={(e) => updVax(i, 'doseNumber', e.target.value)} /></div>
                    <div className="col-md-3"><label className="small-label">Given on</label><input type="date" max={today()} className="form-control" value={v.dateGiven} onChange={(e) => updVax(i, 'dateGiven', e.target.value)} /></div>
                    <div className="col-md-3"><label className="small-label">Next due</label><input type="date" className="form-control" value={v.nextDueDate} onChange={(e) => updVax(i, 'nextDueDate', e.target.value)} /></div>
                    <div className="col-md-1 text-end"><button className="btn btn-light text-danger" onClick={() => setVax(vax.filter((_, idx) => idx !== i))}><i className="bi bi-trash" /></button></div>
                    <div className="col-md-4"><input className="form-control form-control-sm" placeholder="Batch no." value={v.batchNumber} onChange={(e) => updVax(i, 'batchNumber', e.target.value)} /></div>
                    <div className="col-md-8"><input className="form-control form-control-sm" placeholder="Notes" value={v.notes} onChange={(e) => updVax(i, 'notes', e.target.value)} /></div>
                  </div>
                  {errors[`vax${i}`] && <div className="text-danger small mt-1">{errors[`vax${i}`]}</div>}
                </div>
              ))}
            </div>
          </div>

          <div className="pc-card mb-4">
            <div className="pc-card-header">
              <h6><i className="bi bi-calendar-event me-2 text-primary" />Follow-up</h6>
              <div className="form-check form-switch mb-0">
                <input className="form-check-input" type="checkbox" checked={followUp.enabled} onChange={(e) => setFollowUp({ ...followUp, enabled: e.target.checked })} />
              </div>
            </div>
            {followUp.enabled && (
              <div className="pc-card-body">
                <div className="row align-items-end">
                  <Field className="col-md-5 mb-3" label="Follow-up date">
                    <input type="date" className="form-control" min={addDays(today(), 1)} value={followUp.date} onChange={(e) => setFollowUp({ ...followUp, date: e.target.value, time: null })} />
                  </Field>
                  <div className="col-md-7 mb-3">
                    <label className="form-check">
                      <input type="checkbox" className="form-check-input" checked={followUp.book} onChange={(e) => setFollowUp({ ...followUp, book: e.target.checked })} />
                      <span className="form-check-label">Also book the appointment now (confirmed automatically)</span>
                    </label>
                  </div>
                </div>
                {followUp.book && <SlotPicker vetId={appt.vetId} date={followUp.date} value={followUp.time} onChange={(t) => setFollowUp((f) => ({ ...f, time: t }))} />}
                {errors.followUp && <div className="text-danger small mt-2">{errors.followUp}</div>}
              </div>
            )}
          </div>

          <div className="d-flex justify-content-end gap-2 mb-4">
            <Link to="/vet/appointments" className="btn btn-light">Cancel</Link>
            <button className="btn btn-primary px-4" disabled={busy} onClick={submit}>
              {busy ? 'Saving...' : <><i className="bi bi-check2-circle me-2" />Save & complete consultation</>}
            </button>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="pc-card mb-4 position-sticky" style={{ top: 84 }}>
            <div className="pc-card-body">
              <div className="d-flex gap-3 align-items-center mb-3">
                <PetAvatar pet={pet || { species: appt.petSpecies }} size={64} />
                <div>
                  <h5 className="mb-0">{appt.petName}</h5>
                  <div className="text-muted small">{appt.petSpecies} · {appt.petBreed}</div>
                </div>
              </div>
              {pet && <dl className="kv mb-3">
                <dt>Age</dt><dd>{pet.age} yrs</dd>
                <dt>Gender</dt><dd>{pet.gender}</dd>
                <dt>Last weight</dt><dd>{pet.weightKg ? `${pet.weightKg} kg` : '—'}</dd>
                <dt>Allergies</dt><dd className={pet.allergies ? 'text-danger' : ''}>{pet.allergies || 'None known'}</dd>
                <dt>Owner</dt><dd>{appt.ownerName}<div className="text-muted small fw-normal">{appt.ownerPhone}</div></dd>
              </dl>}
              <div className="small-label mb-1">Reason for visit</div>
              <div className="mb-3">{appt.reason}</div>
              <div className="small-label mb-2">Previous visits</div>
              {!history ? <div className="small text-muted">Loading...</div> : history.medicalRecords.length === 0 ? <div className="small text-muted">First visit</div> :
                history.medicalRecords.slice(0, 4).map((r) => (
                  <div key={r.id} className="border rounded-3 p-2 mb-2 small">
                    <div className="fw-semibold">{r.diagnosis}</div>
                    <div className="text-muted">{fmtDate(r.visitDate)} · {r.vetName}</div>
                  </div>
                ))}
              {history?.vaccinations.length > 0 && <>
                <div className="small-label mt-3 mb-2">Vaccines</div>
                {history.vaccinations.slice(0, 4).map((v) => <div key={v.id} className="small mb-1"><i className="bi bi-shield-check text-success me-1" />{v.vaccineName} (dose {v.doseNumber}) · {fmtDate(v.dateGiven)}</div>)}
              </>}
              <Link to={`/pets/${appt.petId}`} className="btn btn-soft btn-sm w-100 mt-3">Open full history</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
