import { useState } from 'react';
import { Modal } from './ui';

/** Small modal asking for a reason/remark (reject, cancel ...). */
export default function PromptModal({ title, label, required, confirmText = 'Submit', danger, onClose, onSubmit }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    setBusy(true);
    try { await onSubmit(text); } finally { setBusy(false); }
  };
  return (
    <Modal title={title} onClose={onClose}
           footer={<>
             <button className="btn btn-light" onClick={onClose}>Close</button>
             <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} disabled={busy || (required && !text.trim())} onClick={submit}>{confirmText}</button>
           </>}>
      <label className="form-label">{label}{required && ' *'}</label>
      <textarea className="form-control" rows={3} value={text} onChange={(e) => setText(e.target.value)} maxLength={255} />
    </Modal>
  );
}
