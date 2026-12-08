import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { paymentApi } from '../../api/services';
import { downloadFile } from '../../api/client';
import DataTable from '../../components/DataTable';
import PaymentDetails from '../../components/PaymentDetails';
import { Field, Loader, Modal, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { errMsg, fmtDate, fmtDateTime, money } from '../../utils/format';

const TAX = 0.18;
const METHODS = ['CASH', 'UPI', 'CARD', 'NET_BANKING'];

export default function Billing() {
  const [tab, setTab] = useState('pending');
  const [pending, setPending] = useState(null);
  const [payments, setPayments] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [invoiceFor, setInvoiceFor] = useState(null);
  const [inv, setInv] = useState({ additionalCharges: 0, chargesDescription: '', discount: 0 });
  const [payFor, setPayFor] = useState(null);
  const [viewPay, setViewPay] = useState(null);
  const [pay, setPay] = useState({ method: 'UPI', transactionRef: '' });

  const load = () => {
    paymentApi.pendingBilling().then(setPending);
    paymentApi.all().then(setPayments);
  };
  useEffect(() => { load(); }, []);

  const generate = async () => {
    try {
      const p = await paymentApi.invoice({ appointmentId: invoiceFor.id, ...inv, additionalCharges: Number(inv.additionalCharges || 0), discount: Number(inv.discount || 0) });
      toast.success(`Invoice ${p.invoiceNumber} generated`);
      setInvoiceFor(null);
      setTab('invoices');
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const recordPay = async () => {
    try {
      await paymentApi.pay(payFor.id, pay);
      toast.success('Payment recorded');
      setPayFor(null);
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };

  const pdf = (p) => downloadFile(`/payments/${p.id}/pdf`, `${p.invoiceNumber}.pdf`).catch((e) => toast.error(errMsg(e)));

  if (!pending || !payments) return <Loader />;
  const sub = invoiceFor ? Number(invoiceFor.fee) + Number(inv.additionalCharges || 0) - Number(inv.discount || 0) : 0;
  const shown = statusFilter ? payments.filter((p) => p.status === statusFilter) : payments;
  const total = (f) => payments.filter(f).reduce((s, p) => s + Number(p.totalAmount), 0);

  const pendingCols = [
    { key: 'id', label: 'Appt', render: (r) => `#${r.id}` },
    { key: 'appointmentDate', label: 'Visit', render: (r) => fmtDate(r.appointmentDate) },
    { key: 'petName', label: 'Pet / Owner', render: (r) => <><div className="fw-semibold">{r.petName}</div><div className="text-muted small">{r.ownerName}</div></> },
    { key: 'vetName', label: 'Doctor' },
    { key: 'fee', label: 'Consultation fee', render: (r) => money(r.fee) },
    { key: 'a', label: '', sortable: false, render: (r) => <button className="btn btn-primary btn-sm" onClick={() => { setInv({ additionalCharges: 0, chargesDescription: '', discount: 0 }); setInvoiceFor(r); }}><i className="bi bi-receipt me-1" />Generate invoice</button> },
  ];
  const invoiceCols = [
    { key: 'invoiceNumber', label: 'Invoice', render: (p) => <span className="fw-semibold">{p.invoiceNumber}</span> },
    { key: 'createdAt', label: 'Date', render: (p) => fmtDate(p.createdAt) },
    { key: 'ownerName', label: 'Owner / Pet', render: (p) => <><div>{p.ownerName}</div><div className="text-muted small">{p.petName}</div></> },
    { key: 'vetName', label: 'Doctor' },
    { key: 'totalAmount', label: 'Total', render: (p) => <b>{money(p.totalAmount)}</b>, sortValue: (p) => Number(p.totalAmount) },
    { key: 'status', label: 'Status', render: (p) => <><StatusBadge status={p.status} />{p.status === 'PAID' && <div className="small text-muted">{p.method?.replace('_', ' ')} · {fmtDateTime(p.paidAt)}<br />by {p.receivedBy || 'reception'}</div>}</> },
    { key: 'a', label: '', sortable: false, render: (p) => (
      <div className="d-flex gap-1 justify-content-end">
        {p.status === 'UNPAID' && <button className="btn btn-primary btn-sm" onClick={() => { setPay({ method: 'UPI', transactionRef: '' }); setPayFor(p); }}>Record payment</button>}
        <button className="btn btn-light btn-sm" title="Payment details" onClick={() => setViewPay(p)}><i className="bi bi-info-circle" /></button>
        <button className="btn btn-light btn-sm" onClick={() => pdf(p)}><i className="bi bi-file-earmark-pdf" /></button>
      </div>
    ) },
  ];

  return (
    <>
      <PageHeader title="Billing & Payments" subtitle="Payments are recorded manually at the desk (no online payment gateway in this version)" />
      <div className="row g-3 mb-4">
        <div className="col-md-3"><StatCard icon="bi-receipt-cutoff" tone="blue" label="Awaiting invoice" value={pending.length} /></div>
        <div className="col-md-3"><StatCard icon="bi-files" label="Invoices" value={payments.length} /></div>
        <div className="col-md-3"><StatCard icon="bi-check2-circle" tone="green" label="Collected" value={money(total((p) => p.status === 'PAID'))} /></div>
        <div className="col-md-3"><StatCard icon="bi-hourglass" tone="red" label="Outstanding" value={money(total((p) => p.status === 'UNPAID'))} /></div>
      </div>
      <ul className="nav nav-pills mb-3 gap-2">
        <li className="nav-item"><button className={`nav-link ${tab === 'pending' ? 'active' : ''}`} onClick={() => setTab('pending')}>Awaiting invoice ({pending.length})</button></li>
        <li className="nav-item"><button className={`nav-link ${tab === 'invoices' ? 'active' : ''}`} onClick={() => setTab('invoices')}>Invoices & payments</button></li>
      </ul>
      {tab === 'pending'
        ? <DataTable columns={pendingCols} rows={pending} searchKeys={['petName', 'ownerName', 'vetName']} />
        : <DataTable columns={invoiceCols} rows={shown} searchKeys={['invoiceNumber', 'ownerName', 'petName']}
                     toolbar={<select className="form-select form-select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                       <option value="">All</option><option value="UNPAID">Unpaid</option><option value="PAID">Paid</option></select>} />}

      {invoiceFor && (
        <Modal title={`Invoice for appointment #${invoiceFor.id}`} onClose={() => setInvoiceFor(null)}
               footer={<><button className="btn btn-light" onClick={() => setInvoiceFor(null)}>Cancel</button><button className="btn btn-primary" disabled={sub < 0} onClick={generate}>Generate invoice</button></>}>
          <div className="mb-3 small text-muted">{invoiceFor.petName} · {invoiceFor.ownerName} · {invoiceFor.vetName}</div>
          <div className="row">
            <Field className="col-md-6 mb-3" label="Additional charges (₹)"><input type="number" min="0" className="form-control" value={inv.additionalCharges} onChange={(e) => setInv({ ...inv, additionalCharges: e.target.value })} /></Field>
            <Field className="col-md-6 mb-3" label="Discount (₹)"><input type="number" min="0" className="form-control" value={inv.discount} onChange={(e) => setInv({ ...inv, discount: e.target.value })} /></Field>
            <Field className="col-12 mb-3" label="Charges description"><input className="form-control" placeholder="Medicines, lab test, injection..." value={inv.chargesDescription} onChange={(e) => setInv({ ...inv, chargesDescription: e.target.value })} /></Field>
          </div>
          <dl className="kv border-top pt-3">
            <dt>Consultation</dt><dd>{money(invoiceFor.fee)}</dd>
            <dt>Subtotal</dt><dd>{money(sub)}</dd>
            <dt>GST (18%)</dt><dd>{money(sub * TAX)}</dd>
            <dt>Total</dt><dd className="fs-5 text-primary">{money(sub * (1 + TAX))}</dd>
          </dl>
          {sub < 0 && <div className="text-danger small">Discount cannot exceed the bill amount.</div>}
        </Modal>
      )}
      {viewPay && <PaymentDetails payment={viewPay} onClose={() => setViewPay(null)} />}
      {payFor && (
        <Modal title={`Record payment · ${payFor.invoiceNumber}`} onClose={() => setPayFor(null)}
               footer={<><button className="btn btn-light" onClick={() => setPayFor(null)}>Cancel</button><button className="btn btn-primary" onClick={recordPay}>Mark as paid</button></>}>
          <div className="fs-4 fw-bold mb-3">{money(payFor.totalAmount)}</div>
          <Field label="Payment method">
            <div className="d-flex gap-2 flex-wrap">{METHODS.map((m) => (
              <button key={m} type="button" className={`btn btn-sm ${pay.method === m ? 'btn-primary' : 'btn-light'}`} onClick={() => setPay({ ...pay, method: m })}>{m.replace('_', ' ')}</button>
            ))}</div>
          </Field>
          <Field label="Transaction reference (optional)" className="mb-0"><input className="form-control" value={pay.transactionRef} onChange={(e) => setPay({ ...pay, transactionRef: e.target.value })} placeholder="UPI ref / card slip no." /></Field>
        </Modal>
      )}
    </>
  );
}
