import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { vetApi } from '../../api/services';
import { Loader, PageHeader } from '../../components/ui';
import { errMsg } from '../../utils/format';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
const hhmm = (t) => (t ? t.slice(0, 5) : '');

/** Admin / receptionist edits a vet's weekly working blocks (used to generate bookable slots). */
export default function Schedules() {
  const [vets, setVets] = useState(null);
  const [vetId, setVetId] = useState('');
  const [blocks, setBlocks] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    vetApi.list({ includeUnavailable: true }).then((v) => { setVets(v); if (v[0]) setVetId(String(v[0].id)); });
  }, []);
  useEffect(() => {
    if (vetId) vetApi.schedules(vetId).then((s) => setBlocks(s.map((b) => ({ ...b, startTime: hhmm(b.startTime), endTime: hhmm(b.endTime) }))));
  }, [vetId]);

  const upd = (i, k, v) => setBlocks(blocks.map((b, idx) => (idx === i ? { ...b, [k]: v } : b)));
  const add = (day) => setBlocks([...blocks, { dayOfWeek: day, startTime: '10:00', endTime: '13:00', slotMinutes: 30 }]);

  const save = async () => {
    for (const b of blocks) if (b.startTime >= b.endTime) return toast.error(`${b.dayOfWeek}: start must be before end`);
    setBusy(true);
    try {
      await vetApi.saveSchedules(vetId, blocks.map((b) => ({ dayOfWeek: b.dayOfWeek, startTime: b.startTime, endTime: b.endTime, slotMinutes: Number(b.slotMinutes) })));
      toast.success('Schedule saved');
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  if (!vets) return <Loader />;
  return (
    <>
      <PageHeader title="Doctor Schedules" subtitle="Weekly working hours. Owners can only book inside these blocks">
        <select className="form-select" style={{ width: 260 }} value={vetId} onChange={(e) => setVetId(e.target.value)}>
          {vets.map((v) => <option key={v.id} value={v.id}>{v.fullName}</option>)}
        </select>
        <button className="btn btn-primary" disabled={busy} onClick={save}><i className="bi bi-save me-2" />Save schedule</button>
      </PageHeader>
      <div className="pc-card">
        {DAYS.map((day) => {
          const list = blocks.map((b, i) => ({ ...b, i })).filter((b) => b.dayOfWeek === day);
          return (
            <div key={day} className="d-flex flex-wrap gap-3 align-items-center px-3 py-3 border-bottom">
              <div style={{ width: 120 }} className="fw-semibold">{day.charAt(0) + day.slice(1).toLowerCase()}</div>
              <div className="flex-grow-1 d-flex flex-column gap-2">
                {list.length === 0 && <span className="text-muted small">Day off</span>}
                {list.map((b) => (
                  <div key={b.i} className="d-flex gap-2 align-items-center flex-wrap">
                    <input type="time" className="form-control form-control-sm" style={{ width: 120 }} value={b.startTime} onChange={(e) => upd(b.i, 'startTime', e.target.value)} />
                    <span className="text-muted">to</span>
                    <input type="time" className="form-control form-control-sm" style={{ width: 120 }} value={b.endTime} onChange={(e) => upd(b.i, 'endTime', e.target.value)} />
                    <select className="form-select form-select-sm" style={{ width: 120 }} value={b.slotMinutes} onChange={(e) => upd(b.i, 'slotMinutes', e.target.value)}>
                      {[15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min slots</option>)}
                    </select>
                    <button className="btn btn-light btn-sm text-danger" onClick={() => setBlocks(blocks.filter((_, idx) => idx !== b.i))}><i className="bi bi-trash" /></button>
                  </div>
                ))}
              </div>
              <button className="btn btn-soft btn-sm" onClick={() => add(day)}><i className="bi bi-plus" /> Block</button>
            </div>
          );
        })}
      </div>
    </>
  );
}
