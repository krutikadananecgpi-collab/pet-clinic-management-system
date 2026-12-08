import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { appointmentApi } from '../../api/services';
import { downloadFile } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Loader, PageHeader, StatusBadge } from '../../components/ui';
import MedicalRecordCard from '../../components/MedicalRecordCard';
import { errMsg, fmtDate, fmtDateTime, fmtTime, money } from '../../utils/format';

const FLOW = ['PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED'];

export default function AppointmentDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    appointmentApi.get(id).then(setData).catch((e) => { toast.error(errMsg(e)); navigate(-1); });
  }, [id, navigate]);

  if (!data) return <Loader />;
  const { appointment: a, history, medicalRecord, payment } = data;
  const stepIdx = FLOW.indexOf(a.status);
  const closed = ['CANCELLED', 'REJECTED'].includes(a.status);

  return (
    <>
      <PageHeader title={`Appointment #${a.id}`} subtitle={`${a.petName} with ${a.vetName}`}>
        <StatusBadge status={a.status} />
        {user.role === 'VETERINARIAN' && ['CONFIRMED', 'CHECKED_IN'].includes(a.status) && !a.hasMedicalRecord &&
          <Link to={`/vet/consultation/${a.id}`} className="btn btn-primary btn-sm">Start consultation</Link>}
      </PageHeader>

      {!closed && (
        <div className="pc-card mb-4"><div className="pc-card-body d-flex justify-content-between flex-wrap gap-2">
          {FLOW.map((s, i) => (
            <div key={s} className="d-flex align-items-center gap-2 flex-grow-1">
              <div className={`avatar ${i <= stepIdx ? '' : 'bg-light text-muted'}`} style={i <= stepIdx ? {} : { background: '#e2e8f0' }}>
                {i < stepIdx || a.status === 'COMPLETED' ? <i className="bi bi-check-lg" /> : i + 1}
              </div>
              <div className={`fw-semibold small ${i <= stepIdx ? '' : 'text-muted'}`}>{s.replace('_', ' ')}</div>
              {i < FLOW.length - 1 && <div className="flex-grow-1 border-top mx-2 d-none d-md-block" />}
            </div>
          ))}
        </div></div>
      )}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="pc-card mb-4">
            <div className="pc-card-header"><h6>Details</h6></div>
            <div className="pc-card-body">
              <dl className="kv">
                <dt>Date & time</dt><dd>{fmtDate(a.appointmentDate)} at {fmtTime(a.appointmentTime)}</dd>
                <dt>Pet</dt><dd><Link to={`/pets/${a.petId}`}>{a.petName}</Link> <span className="text-muted fw-normal">({a.petSpecies}{a.petBreed ? `, ${a.petBreed}` : ''})</span></dd>
                <dt>Owner</dt><dd>{a.ownerName} <span className="text-muted fw-normal">{a.ownerPhone}</span></dd>
                <dt>Veterinarian</dt><dd>{a.vetName} <span className="text-muted fw-normal">· {a.specialization}</span></dd>
                <dt>Reason</dt><dd>{a.reason}</dd>
                <dt>Consultation fee</dt><dd>{money(a.fee)}</dd>
                {a.checkedInAt && <><dt>Checked in</dt><dd>{fmtDateTime(a.checkedInAt)}</dd></>}
                {a.remarks && <><dt>Remarks</dt><dd>{a.remarks}</dd></>}
              </dl>
            </div>
          </div>
          {medicalRecord ? <><h6 className="mb-2">Consultation record</h6><MedicalRecordCard record={medicalRecord} /></>
            : <div className="pc-card p-4 text-muted small mb-4"><i className="bi bi-journal me-1" />Consultation record will appear here after the vet examines the pet.</div>}
        </div>
        <div className="col-lg-4">
          {payment && (
            <div className="pc-card mb-4">
              <div className="pc-card-header"><h6>Invoice</h6><StatusBadge status={payment.status} /></div>
              <div className="pc-card-body">
                <div className="small text-muted mb-2">{payment.invoiceNumber}</div>
                <dl className="kv">
                  <dt>Consultation</dt><dd>{money(payment.consultationFee)}</dd>
                  {Number(payment.additionalCharges) > 0 && <><dt>Additional</dt><dd>{money(payment.additionalCharges)}</dd></>}
                  {Number(payment.discount) > 0 && <><dt>Discount</dt><dd>-{money(payment.discount)}</dd></>}
                  <dt>GST</dt><dd>{money(payment.taxAmount)}</dd>
                  <dt>Total</dt><dd className="text-primary fs-5">{money(payment.totalAmount)}</dd>
                </dl>
                {user.role !== 'VETERINARIAN' && <button className="btn btn-soft btn-sm w-100 mt-3"
                  onClick={() => downloadFile(`/payments/${payment.id}/pdf`, `${payment.invoiceNumber}.pdf`).catch((e) => toast.error(errMsg(e)))}>
                  <i className="bi bi-file-earmark-pdf me-1" />Download PDF</button>}
              </div>
            </div>
          )}
          <div className="pc-card">
            <div className="pc-card-header"><h6>Status history</h6></div>
            <div className="pc-card-body">
              <ul className="timeline">
                {history.map((h, i) => (
                  <li key={i}>
                    <div className="fw-semibold small">{h.fromStatus ? `${h.fromStatus.replace('_', ' ')} → ` : ''}{h.toStatus.replace('_', ' ')}</div>
                    <div className="small">{h.note}</div>
                    <div className="text-muted" style={{ fontSize: 11 }}>{h.changedBy} · {fmtDateTime(h.changedAt)}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
