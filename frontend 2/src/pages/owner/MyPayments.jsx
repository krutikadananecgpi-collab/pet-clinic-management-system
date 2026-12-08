import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { paymentApi } from '../../api/services';
import { downloadFile } from '../../api/client';
import DataTable from '../../components/DataTable';
import PaymentDetails from '../../components/PaymentDetails';
import { EmptyState, Loader, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { errMsg, fmtDate, money } from '../../utils/format';

export default function MyPayments() {
  const [rows, setRows] = useState(null);
  const [viewPay, setViewPay] = useState(null);
  useEffect(() => { paymentApi.mine().then(setRows).catch(() => setRows([])); }, []);
  if (!rows) return <Loader />;

  const pdf = (r) => downloadFile(`/payments/${r.id}/pdf`, `${r.invoiceNumber}.pdf`).catch((e) => toast.error(errMsg(e)));
  const sum = (f) => rows.filter(f).reduce((s, r) => s + Number(r.totalAmount), 0);

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice', render: (r) => <span className="fw-semibold">{r.invoiceNumber}</span> },
    { key: 'createdAt', label: 'Date', render: (r) => fmtDate(r.createdAt) },
    { key: 'petName', label: 'Pet' },
    { key: 'vetName', label: 'Doctor' },
    { key: 'totalAmount', label: 'Amount', render: (r) => <b>{money(r.totalAmount)}</b>, sortValue: (r) => Number(r.totalAmount) },
    { key: 'status', label: 'Status', render: (r) => <><StatusBadge status={r.status} />{r.status === 'PAID' && <div className="small text-muted">{r.method?.replace('_', ' ')} · {fmtDate(r.paidAt)}<br />Received by {r.receivedBy || 'reception'}</div>}</> },
    { key: 'pdf', label: '', sortable: false, render: (r) => <div className="d-flex gap-1 justify-content-end"><button className="btn btn-light btn-sm" title="Payment details" onClick={() => setViewPay(r)}><i className="bi bi-info-circle" /></button><button className="btn btn-light btn-sm" onClick={() => pdf(r)}><i className="bi bi-file-earmark-pdf me-1" />PDF</button></div> },
  ];

  return (
    <>
      <PageHeader title="Payments & Invoices" subtitle="Your billing history" />
      <div className="row g-3 mb-4">
        <div className="col-md-4"><StatCard icon="bi-receipt" label="Invoices" value={rows.length} /></div>
        <div className="col-md-4"><StatCard icon="bi-check2-circle" tone="green" label="Paid" value={money(sum((r) => r.status === 'PAID'))} /></div>
        <div className="col-md-4"><StatCard icon="bi-hourglass" tone="red" label="Outstanding" value={money(sum((r) => r.status === 'UNPAID'))} hint="Pay at the clinic reception" /></div>
      </div>
      <DataTable columns={columns} rows={rows} searchKeys={['invoiceNumber', 'petName']} empty={<EmptyState icon="bi-receipt" title="No invoices yet" />} />
      {viewPay && <PaymentDetails payment={viewPay} onClose={() => setViewPay(null)} />}
    </>
  );
}
