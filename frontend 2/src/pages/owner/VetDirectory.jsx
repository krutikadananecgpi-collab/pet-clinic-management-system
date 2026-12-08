import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { specializationApi, vetApi } from '../../api/services';
import { EmptyState, Loader, PageHeader } from '../../components/ui';
import { fmtTime, money } from '../../utils/format';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

function scheduleSummary(schedules) {
  const days = DAYS.filter((d) => schedules.some((s) => s.dayOfWeek === d)).map((d) => d.slice(0, 3));
  const first = schedules[0];
  return days.length ? `${days.join(', ')}${first ? ` · from ${fmtTime(first.startTime)}` : ''}` : 'No schedule';
}

export default function VetDirectory() {
  const [vets, setVets] = useState(null);
  const [specs, setSpecs] = useState([]);
  const [spec, setSpec] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => { specializationApi.list().then(setSpecs); }, []);
  useEffect(() => {
    const t = setTimeout(() => vetApi.list({ specializationId: spec || undefined, q: q || undefined }).then(setVets), 250);
    return () => clearTimeout(t);
  }, [spec, q]);

  return (
    <>
      <PageHeader title="Veterinarian Directory" subtitle="Choose a doctor by specialization and book a slot" />
      <div className="pc-card mb-4">
        <div className="pc-card-body d-flex gap-3 flex-wrap">
          <input className="form-control" style={{ maxWidth: 320 }} placeholder="Search doctor or specialization" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="form-select" style={{ maxWidth: 260 }} value={spec} onChange={(e) => setSpec(e.target.value)}>
            <option value="">All specializations</option>
            {specs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
      {!vets ? <Loader /> : vets.length === 0 ? <div className="pc-card"><EmptyState icon="bi-person-badge" title="No veterinarians match" /></div> : (
        <div className="row g-4">
          {vets.map((v) => (
            <div key={v.id} className="col-md-6 col-xl-4">
              <div className="pc-card vet-card h-100 d-flex flex-column">
                <div className="pc-card-body flex-grow-1">
                  <div className="d-flex gap-3 align-items-center mb-3">
                    <div className="avatar" style={{ width: 56, height: 56, fontSize: 20 }}>
                      {v.fullName.replace(/^Dr\.?\s*/, '').split(' ').map((x) => x[0]).join('').slice(0, 2)}
                    </div>
                    <div>
                      <h6 className="mb-0">{v.fullName}</h6>
                      <span className="chip mt-1">{v.specializationName}</span>
                    </div>
                  </div>
                  <div className="small text-muted mb-2">{v.qualification} · {v.experienceYears} yrs experience</div>
                  <p className="small mb-3">{v.bio}</p>
                  <div className="small"><i className="bi bi-clock me-1 text-primary" />{scheduleSummary(v.schedules)}</div>
                </div>
                <div className="d-flex justify-content-between align-items-center px-3 py-3 border-top">
                  <div><div className="small-label">Consultation</div><div className="fw-bold">{money(v.consultationFee)}</div></div>
                  <Link to={`/owner/book?vet=${v.id}`} className="btn btn-primary btn-sm">Book appointment</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
