import { useState } from 'react';
import toast from 'react-hot-toast';
import { appointmentApi } from '../api/services';
import { errMsg, today } from '../utils/format';
import { Modal } from './ui';
import SlotPicker from './SlotPicker';

export default function RescheduleModal({ appointment, onClose, onDone }) {
  const [date, setDate] = useState(appointment.appointmentDate >= today() ? appointment.appointmentDate : today());
  const [time, setTime] = useState(null);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await appointmentApi.reschedule(appointment.id, { appointmentDate: date, appointmentTime: time });
      toast.success('Appointment rescheduled');
      onDone();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={`Reschedule #${appointment.id} · ${appointment.petName}`} onClose={onClose}
           footer={<>
             <button className="btn btn-light" onClick={onClose}>Close</button>
             <button className="btn btn-primary" disabled={!time || busy} onClick={save}>Save new time</button>
           </>}>
      <div className="mb-3">
        <label className="form-label">New date</label>
        <input type="date" className="form-control" min={today()} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <SlotPicker vetId={appointment.vetId} date={date} value={time} onChange={setTime} />
    </Modal>
  );
}
