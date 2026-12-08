import { Modal, StatusBadge } from './ui';
import { fmtDateTime, money } from '../utils/format';

/** Read-only popup: how, when, where and by whom an invoice was paid. */
export default function PaymentDetails({ payment: p, onClose }) {
  const paid = p.status === 'PAID';
  return (
    <Modal title={`Payment details · ${p.invoiceNumber}`} onClose={onClose}
           footer={<button className="btn btn-light" onClick={onClose}>Close</button>}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="fs-4 fw-bold">{money(p.totalAmount)}</div>
        <StatusBadge status={p.status} />
      </div>
      <dl className="kv">
        <dt>Owner / Pet</dt><dd>{p.ownerName} · {p.petName}</dd>
        <dt>Invoice generated</dt><dd>{fmtDateTime(p.createdAt)}{p.generatedBy ? ` by ${p.generatedBy}` : ''}</dd>
        {paid ? (<>
          <dt>Payment method</dt><dd>{(p.method || '-').replace('_', ' ')}</dd>
          <dt>Transaction ref</dt><dd>{p.transactionRef || '-'}</dd>
          <dt>Paid on</dt><dd>{fmtDateTime(p.paidAt)}</dd>
          <dt>Received by</dt><dd>{p.receivedBy ? `${p.receivedBy} (Reception desk)` : 'Reception desk'}</dd>
        </>) : (<>
          <dt>Payment</dt><dd className="text-danger">Not paid yet. Pay at the clinic reception.</dd>
        </>)}
      </dl>
    </Modal>
  );
}
