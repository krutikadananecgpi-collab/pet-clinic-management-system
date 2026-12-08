import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/DataTable';
import { Field, Loader, Modal, PageHeader } from '../../components/ui';
import { ROLE_LABEL, errMsg, fieldErrors, fmtDate } from '../../utils/format';

const ROLES = ['ALL', 'OWNER', 'VETERINARIAN', 'RECEPTIONIST', 'ADMIN'];
const EMPTY = { fullName: '', email: '', password: '', phone: '', role: 'RECEPTIONIST' };

export default function Users() {
  const { user: me } = useAuth();
  const [rows, setRows] = useState(null);
  const [role, setRole] = useState('ALL');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const load = () => userApi.list({ role: role === 'ALL' ? undefined : role }).then(setRows);
  useEffect(() => { load(); }, [role]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (u) => {
    if (!window.confirm(`${u.active ? 'Deactivate' : 'Activate'} ${u.fullName}?`)) return;
    try { await userApi.toggle(u.id); toast.success('Account updated'); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  const save = async () => {
    try {
      await userApi.createStaff(form);
      toast.success('Staff account created');
      setAdding(false);
      setForm(EMPTY);
      load();
    } catch (e) { setErrors(fieldErrors(e)); toast.error(errMsg(e)); }
  };

  if (!rows) return <Loader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const columns = [
    { key: 'fullName', label: 'Name', render: (u) => <><div className="fw-semibold">{u.fullName}</div><div className="text-muted small">{u.email}</div></> },
    { key: 'phone', label: 'Phone' },
    { key: 'role', label: 'Role', render: (u) => <span className="chip">{ROLE_LABEL[u.role]}</span> },
    { key: 'createdAt', label: 'Joined', render: (u) => fmtDate(u.createdAt) },
    { key: 'active', label: 'Status', render: (u) => <span className={`status ${u.active ? 'status-COMPLETED' : 'status-CANCELLED'}`}>{u.active ? 'Active' : 'Inactive'}</span> },
    { key: 'a', label: '', sortable: false, render: (u) => u.id !== me.id && (
      <button className={`btn btn-sm ${u.active ? 'btn-light text-danger' : 'btn-soft'}`} onClick={() => toggle(u)}>{u.active ? 'Deactivate' : 'Activate'}</button>
    ) },
  ];

  return (
    <>
      <PageHeader title="User Management" subtitle="All accounts across roles. Deactivated users cannot log in">
        <button className="btn btn-primary" onClick={() => { setErrors({}); setAdding(true); }}><i className="bi bi-person-plus me-2" />Add staff</button>
      </PageHeader>
      <DataTable columns={columns} rows={rows} searchKeys={['fullName', 'email', 'phone']}
                 toolbar={<select className="form-select form-select-sm" value={role} onChange={(e) => setRole(e.target.value)}>
                   {ROLES.map((r) => <option key={r} value={r}>{r === 'ALL' ? 'All roles' : ROLE_LABEL[r]}</option>)}
                 </select>} />
      {adding && (
        <Modal title="Add staff account" onClose={() => setAdding(false)}
               footer={<><button className="btn btn-light" onClick={() => setAdding(false)}>Cancel</button><button className="btn btn-primary" onClick={save}>Create</button></>}>
          <Field label="Full name *" error={errors.fullName}><input className="form-control" value={form.fullName} onChange={set('fullName')} /></Field>
          <Field label="Email *" error={errors.email}><input className="form-control" value={form.email} onChange={set('email')} /></Field>
          <Field label="Password *" error={errors.password}><input className="form-control" value={form.password} onChange={set('password')} /></Field>
          <Field label="Phone" error={errors.phone}><input className="form-control" value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Role" className="mb-0">
            <select className="form-select" value={form.role} onChange={set('role')}><option value="RECEPTIONIST">Receptionist</option><option value="ADMIN">Admin</option></select>
            <div className="form-text">Veterinarians are added from the Veterinarians page. Owners self-register.</div>
          </Field>
        </Modal>
      )}
    </>
  );
}
