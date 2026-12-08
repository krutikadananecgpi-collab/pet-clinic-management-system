import { useEffect, useState } from 'react';
import { vetApi } from '../api/services';
import { fmtTime } from '../utils/format';

/** Loads a vet's slots for a date and lets the user pick a free one. */
export default function SlotPicker({ vetId, date, value, onChange }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!vetId || !date) { setSlots([]); return; }
    setLoading(true);
    onChange(null);
    vetApi.slots(vetId, date).then(setSlots).catch(() => setSlots([])).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vetId, date]);

  if (!vetId || !date) return <div className="text-muted small">Select a veterinarian and date to see available slots.</div>;
  if (loading) return <div className="text-muted small"><span className="spinner-border spinner-border-sm me-2" />Checking availability...</div>;
  if (slots.length === 0) return <div className="alert alert-light border small mb-0"><i className="bi bi-calendar-x me-1" />The doctor does not work on this day. Try another date.</div>;

  const free = slots.filter((s) => s.available).length;
  return (
    <>
      <div className="small text-muted mb-2">{free} of {slots.length} slots available</div>
      <div className="slot-grid">
        {slots.map((s) => (
          <button type="button" key={s.time} disabled={!s.available}
                  className={`slot ${value === s.time ? 'selected' : ''}`} onClick={() => onChange(s.time)}>
            {fmtTime(s.time)}
          </button>
        ))}
      </div>
    </>
  );
}
