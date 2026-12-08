// PawCare payment fix: ya ekach file chalva, baki sagla aapoaap hoil.
// Vaapar:  pet-clinic folder madhe he file thev, mag terminal madhe:  node apply-payment-fix.js
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const B = 'backend/src/main/java/com/petclinic/';
let ok = 0, skipped = 0, failed = 0;

function read(rel) {
  const p = path.join(ROOT, rel);
  if (!fs.existsSync(p)) return null;
  const raw = fs.readFileSync(p, 'utf8');
  return { p, crlf: raw.includes('\r\n'), text: raw.replace(/\r\n/g, '\n') };
}
function write(f, text) {
  fs.writeFileSync(f.p, f.crlf ? text.replace(/\n/g, '\r\n') : text, 'utf8');
}
// edits = [[oldText, newText, alreadyDoneMarker]]
function patch(rel, edits) {
  const f = read(rel);
  if (!f) { console.log('  FAIL  ' + rel + ' (file sapadli nahi. node he pet-clinic folder madhun chalva)'); failed++; return; }
  let t = f.text, changed = false;
  for (const [oldS, newS, marker] of edits) {
    if (t.includes(marker)) { continue; }
    if (!t.includes(oldS)) { console.log('  FAIL  ' + rel + '  (anchor sapadla nahi: ' + oldS.slice(0, 40).trim() + '...)'); failed++; return; }
    t = t.replace(oldS, newS);
    changed = true;
  }
  if (changed) { write(f, t); console.log('  OK    ' + rel); ok++; }
  else { console.log('  SKIP  ' + rel + ' (aadhich kele aahe)'); skipped++; }
}

console.log('PawCare payment fix lagu karat aahe...\n');

// ---------- BACKEND ----------
patch(B + 'entity/Payment.java', [[
  '    @Column(name = "paid_at")',
  '    /** Staff member who recorded/received the payment at the desk. */\n    @Column(name = "received_by", length = 120)\n    private String receivedBy;\n\n    @Column(name = "paid_at")',
  'received_by']]);

patch(B + 'dto/response/PaymentResponse.java', [
  ['String generatedBy, LocalDateTime createdAt, LocalDateTime paidAt)',
   'String generatedBy, String receivedBy, LocalDateTime createdAt, LocalDateTime paidAt)', 'String receivedBy'],
  ['p.getGeneratedBy(), p.getCreatedAt()', 'p.getGeneratedBy(), p.getReceivedBy(), p.getCreatedAt()', 'p.getReceivedBy()']]);

patch(B + 'service/PaymentService.java', [[
  '        p.setPaidAt(LocalDateTime.now());',
  '        p.setReceivedBy(currentUser.getUser().getFullName());\n        p.setPaidAt(LocalDateTime.now());',
  'p.setReceivedBy(']]);

patch(B + 'config/DataSeeder.java', [[
  '.generatedBy("Sneha Patil")',
  '.generatedBy("Sneha Patil").receivedBy(paid ? "Sneha Patil" : null)', '.receivedBy(']]);

patch(B + 'service/InvoicePdfService.java', [[
  '"\\nPaid: " + p.getPaidAt().format(DT) + " (" + p.getMethod() + ")" : "")',
  '"\\nPaid: " + p.getPaidAt().format(DT) + " via " + p.getMethod()\n                + (p.getTransactionRef() != null && !p.getTransactionRef().isBlank() ? "\\nRef: " + p.getTransactionRef() : "")\n                + (p.getReceivedBy() != null ? "\\nReceived by: " + p.getReceivedBy() : "") : "")',
  'Received by: ']]);

patch('database/schema.sql', [[
  '    generated_by        VARCHAR(120),\n',
  '    generated_by        VARCHAR(120),\n    received_by         VARCHAR(120),\n', 'received_by']]);

// ---------- FRONTEND ----------
const detailsPath = 'frontend/src/components/PaymentDetails.jsx';
const detailsCode = `import { Modal, StatusBadge } from './ui';
import { fmtDateTime, money } from '../utils/format';

/** Read-only popup: how, when, where and by whom an invoice was paid. */
export default function PaymentDetails({ payment: p, onClose }) {
  const paid = p.status === 'PAID';
  return (
    <Modal title={\`Payment details · \${p.invoiceNumber}\`} onClose={onClose}
           footer={<button className="btn btn-light" onClick={onClose}>Close</button>}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="fs-4 fw-bold">{money(p.totalAmount)}</div>
        <StatusBadge status={p.status} />
      </div>
      <dl className="kv">
        <dt>Owner / Pet</dt><dd>{p.ownerName} · {p.petName}</dd>
        <dt>Invoice generated</dt><dd>{fmtDateTime(p.createdAt)}{p.generatedBy ? \` by \${p.generatedBy}\` : ''}</dd>
        {paid ? (<>
          <dt>Payment method</dt><dd>{(p.method || '-').replace('_', ' ')}</dd>
          <dt>Transaction ref</dt><dd>{p.transactionRef || '-'}</dd>
          <dt>Paid on</dt><dd>{fmtDateTime(p.paidAt)}</dd>
          <dt>Received by</dt><dd>{p.receivedBy ? \`\${p.receivedBy} (Reception desk)\` : 'Reception desk'}</dd>
        </>) : (<>
          <dt>Payment</dt><dd className="text-danger">Not paid yet. Pay at the clinic reception.</dd>
        </>)}
      </dl>
    </Modal>
  );
}
`;
const dp = path.join(ROOT, detailsPath);
if (!fs.existsSync(path.dirname(dp))) { console.log('  FAIL  ' + detailsPath + ' (frontend folder sapadla nahi)'); failed++; }
else if (fs.existsSync(dp)) { console.log('  SKIP  ' + detailsPath + ' (aadhich aahe)'); skipped++; }
else { fs.writeFileSync(dp, detailsCode, 'utf8'); console.log('  OK    ' + detailsPath + ' (navin file banavli)'); ok++; }

patch('frontend/src/pages/common/Billing.jsx', [
  ["import { Field, Loader,", "import PaymentDetails from '../../components/PaymentDetails';\nimport { Field, Loader,", "import PaymentDetails"],
  ["import { errMsg, fmtDate, money }", "import { errMsg, fmtDate, fmtDateTime, money }", "fmtDateTime, money }"],
  ["  const [pay, setPay] =", "  const [viewPay, setViewPay] = useState(null);\n  const [pay, setPay] =", "setViewPay] = useState"],
  ["{p.method && <div className=\"small text-muted\">{p.method}</div>}",
   "{p.status === 'PAID' && <div className=\"small text-muted\">{p.method?.replace('_', ' ')} · {fmtDateTime(p.paidAt)}<br />by {p.receivedBy || 'reception'}</div>}", "by {p.receivedBy"],
  ["        <button className=\"btn btn-light btn-sm\" onClick={() => pdf(p)}>",
   "        <button className=\"btn btn-light btn-sm\" title=\"Payment details\" onClick={() => setViewPay(p)}><i className=\"bi bi-info-circle\" /></button>\n        <button className=\"btn btn-light btn-sm\" onClick={() => pdf(p)}>", "setViewPay(p)"],
  ["      {payFor && (", "      {viewPay && <PaymentDetails payment={viewPay} onClose={() => setViewPay(null)} />}\n      {payFor && (", "<PaymentDetails payment"]]);

patch('frontend/src/pages/owner/MyPayments.jsx', [
  ["import { EmptyState,", "import PaymentDetails from '../../components/PaymentDetails';\nimport { EmptyState,", "import PaymentDetails"],
  ["  const [rows, setRows] = useState(null);", "  const [rows, setRows] = useState(null);\n  const [viewPay, setViewPay] = useState(null);", "setViewPay] = useState"],
  ["{r.method && <div className=\"small text-muted\">{r.method} · {fmtDate(r.paidAt)}</div>}",
   "{r.status === 'PAID' && <div className=\"small text-muted\">{r.method?.replace('_', ' ')} · {fmtDate(r.paidAt)}<br />Received by {r.receivedBy || 'reception'}</div>}", "Received by {r.receivedBy"],
  ["render: (r) => <button className=\"btn btn-light btn-sm\" onClick={() => pdf(r)}><i className=\"bi bi-file-earmark-pdf me-1\" />PDF</button> },",
   "render: (r) => <div className=\"d-flex gap-1 justify-content-end\"><button className=\"btn btn-light btn-sm\" title=\"Payment details\" onClick={() => setViewPay(r)}><i className=\"bi bi-info-circle\" /></button><button className=\"btn btn-light btn-sm\" onClick={() => pdf(r)}><i className=\"bi bi-file-earmark-pdf me-1\" />PDF</button></div> },", "setViewPay(r)"],
  ["    </>\n  );\n}", "      {viewPay && <PaymentDetails payment={viewPay} onClose={() => setViewPay(null)} />}\n    </>\n  );\n}", "<PaymentDetails payment"]]);

console.log('\nZala: ' + ok + ' badalle, ' + skipped + ' skip, ' + failed + ' fail.');
if (failed) console.log('Kahi FAIL aale tar script pet-clinic (root) folder madhun chalvali ka te tapas.');
else console.log('Aata backend (mvn spring-boot:run) aani frontend (npm run dev) restart kara.');