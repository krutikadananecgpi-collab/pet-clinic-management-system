import { fmtDate } from '../utils/format';

/** Read-only display of one consultation record with its prescriptions. */
export default function MedicalRecordCard({ record }) {
  return (
    <div className="pc-card mb-3">
      <div className="pc-card-header">
        <div>
          <h6>{record.diagnosis}</h6>
          <div className="text-muted small">
            {fmtDate(record.visitDate)} · {record.petName} · {record.vetName}
          </div>
        </div>
        {record.followUpDate && (
          <span className="chip chip-blue"><i className="bi bi-calendar-event me-1" />Follow-up {fmtDate(record.followUpDate)}</span>
        )}
      </div>
      <div className="pc-card-body">
        <div className="row g-3 mb-2">
          <div className="col-md-6"><div className="small-label">Symptoms</div><div>{record.symptoms || '—'}</div></div>
          <div className="col-md-6"><div className="small-label">Treatment notes</div><div>{record.treatmentNotes || '—'}</div></div>
          <div className="col-6 col-md-3"><div className="small-label">Weight</div><div>{record.weightKg ? `${record.weightKg} kg` : '—'}</div></div>
          <div className="col-6 col-md-3"><div className="small-label">Temperature</div><div>{record.temperatureC ? `${record.temperatureC} °C` : '—'}</div></div>
        </div>
        {record.prescriptions?.length > 0 && (
          <>
            <div className="small-label mt-3 mb-2">Prescription</div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead><tr className="text-muted small"><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Days</th><th>Instructions</th></tr></thead>
                <tbody>
                  {record.prescriptions.map((p) => (
                    <tr key={p.id}><td className="fw-semibold"><i className="bi bi-capsule text-primary me-1" />{p.medicineName}</td>
                      <td>{p.dosage}</td><td>{p.frequency}</td><td>{p.durationDays}</td><td className="text-muted">{p.instructions || '—'}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
