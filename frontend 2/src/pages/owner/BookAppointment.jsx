import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { appointmentApi, petApi, vetApi } from '../../api/services';
import { Field, Loader, PageHeader } from '../../components/ui';
import SlotPicker from '../../components/SlotPicker';
import PetAvatar from '../../components/PetAvatar';
import { errMsg, fmtDate, fmtTime, money, today, addDays } from '../../utils/format';

export default function BookAppointment() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [pets, setPets] = useState(null);
  const [vets, setVets] = useState([]);
  const [petId, setPetId] = useState(params.get('pet') || '');
  const [vetId, setVetId] = useState(params.get('vet') || '');
  const [date, setDate] = useState(addDays(today(), 1));
  const [time, setTime] = useState(null);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([petApi.myPets(), vetApi.list()]).then(([p, v]) => {
      setPets(p);
      setVets(v);
      if (!params.get('pet') && p.length === 1) setPetId(String(p[0].id));
    });
  }, [params]);

  const vet = vets.find((v) => String(v.id) === String(vetId));
  const pet = pets?.find((p) => String(p.id) === String(petId));

  const submit = async () => {
    if (!petId || !vetId || !date || !time || !reason.trim()) return toast.error('Please complete all steps');
    setBusy(true);
    try {
      const a = await appointmentApi.book({ petId: Number(petId), veterinarianId: Number(vetId), appointmentDate: date, appointmentTime: time, reason });
      toast.success('Appointment requested! Reception will confirm it shortly.');
      navigate(`/appointments/${a.id}`);
    } catch (err) {
      toast.error(errMsg(err));
      if (err.response?.status === 409) setTime(null); // slot taken meanwhile -> refresh choice
    } finally {
      setBusy(false);
    }
  };

  if (!pets) return <Loader />;
  if (pets.length === 0) return (
    <div className="pc-card p-5 text-center">
      <h5>Add a pet first</h5><p className="text-muted">You need at least one pet profile to book.</p>
      <Link to="/owner/pets/new" className="btn btn-primary">Add pet</Link>
    </div>
  );

  return (
    <>
      <PageHeader title="Book Appointment" subtitle="Availability is checked live. Booked slots are disabled" />
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="pc-card mb-4">
            <div className="pc-card-header"><h6>1. Select pet</h6></div>
            <div className="pc-card-body d-flex gap-2 flex-wrap">
              {pets.map((p) => (
                <button type="button" key={p.id} onClick={() => setPetId(String(p.id))}
                        className={`btn d-flex align-items-center gap-2 ${String(p.id) === String(petId) ? 'btn-soft border-primary' : 'btn-light'}`}>
                  <PetAvatar pet={p} size={32} /> {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="pc-card mb-4">
            <div className="pc-card-header"><h6>2. Choose veterinarian & date</h6></div>
            <div className="pc-card-body row">
              <Field className="col-md-7 mb-3" label="Veterinarian">
                <select className="form-select" value={vetId} onChange={(e) => setVetId(e.target.value)}>
                  <option value="">Select a doctor</option>
                  {vets.map((v) => <option key={v.id} value={v.id}>{v.fullName} · {v.specializationName} · {money(v.consultationFee)}</option>)}
                </select>
              </Field>
              <Field className="col-md-5 mb-3" label="Date">
                <input type="date" className="form-control" min={today()} max={addDays(today(), 60)} value={date} onChange={(e) => setDate(e.target.value)} />
              </Field>
            </div>
          </div>
          <div className="pc-card mb-4">
            <div className="pc-card-header"><h6>3. Pick a time slot</h6></div>
            <div className="pc-card-body"><SlotPicker vetId={vetId} date={date} value={time} onChange={setTime} /></div>
          </div>
          <div className="pc-card">
            <div className="pc-card-header"><h6>4. Reason for visit</h6></div>
            <div className="pc-card-body">
              <textarea className="form-control" rows={3} maxLength={255} value={reason} onChange={(e) => setReason(e.target.value)}
                        placeholder="e.g. Annual vaccination, skin rash, not eating since 2 days..." />
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="pc-card position-sticky" style={{ top: 84 }}>
            <div className="pc-card-header"><h6>Summary</h6></div>
            <div className="pc-card-body">
              <dl className="kv mb-3">
                <dt>Pet</dt><dd>{pet?.name || '—'}</dd>
                <dt>Doctor</dt><dd>{vet?.fullName || '—'}</dd>
                <dt>Date</dt><dd>{fmtDate(date)}</dd>
                <dt>Time</dt><dd>{time ? fmtTime(time) : '—'}</dd>
                <dt>Fee</dt><dd>{vet ? money(vet.consultationFee) : '—'}</dd>
              </dl>
              <div className="small text-muted mb-3"><i className="bi bi-info-circle me-1" />Your request stays <b>PENDING</b> until reception confirms it. GST is added on the final invoice.</div>
              <button className="btn btn-primary w-100" disabled={busy || !time || !petId || !reason.trim()} onClick={submit}>
                {busy ? 'Booking...' : 'Request appointment'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
