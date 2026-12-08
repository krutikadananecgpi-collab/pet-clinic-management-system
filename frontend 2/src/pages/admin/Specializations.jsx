import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { specializationApi } from '../../api/services';
import DataTable from '../../components/DataTable';
import { Field, Loader, Modal, PageHeader } from '../../components/ui';
import { errMsg } from '../../utils/format';

export default function Specializations() {
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });

  const load = () => specializationApi.list().then(setRows);
  useEffect(() => { load(); }, []);

  const open = (s) => { setForm(s === 'new' ? { name: '', description: '' } : { name: s.name, description: s.description || '' }); setEditing(s); };
  const save = async () => {
    if (!form.name.trim()) return toast.error('Name is required');
    try {
      if (editing === 'new') await specializationApi.create(form); else await specializationApi.update(editing.id, form);
      toast.success('Saved');
      setEditing(null);
      load();
    } catch (e) { toast.error(errMsg(e)); }
  };
  const remove = async (s) => {
    if (!window.confirm(`Delete "${s.name}"?`)) return;
    try { await specializationApi.remove(s.id); toast.success('Deleted'); load(); } catch (e) { toast.error(errMsg(e)); }
  };

  if (!rows) return <Loader />;
  const columns = [
    { key: 'name', label: 'Specialization', render: (s) => <span className="fw-semibold">{s.name}</span> },
    { key: 'description', label: 'Description', render: (s) => <span className="text-muted">{s.description}</span> },
    { key: 'a', label: '', sortable: false, render: (s) => (
      <div className="d-flex gap-1 justify-content-end">
        <button className="btn btn-light btn-sm" onClick={() => open(s)}><i className="bi bi-pencil" /></button>
        <button className="btn btn-light btn-sm text-danger" onClick={() => remove(s)}><i className="bi bi-trash" /></button>
      </div>
    ) },
  ];
  return (
    <>
      <PageHeader title="Specializations" subtitle="Departments that veterinarians belong to">
        <button className="btn btn-primary" onClick={() => open('new')}><i className="bi bi-plus-lg me-2" />Add specialization</button>
      </PageHeader>
      <DataTable columns={columns} rows={rows} searchKeys={['name', 'description']} />
      {editing && (
        <Modal title={editing === 'new' ? 'New specialization' : 'Edit specialization'} onClose={() => setEditing(null)}
               footer={<><button className="btn btn-light" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-primary" onClick={save}>Save</button></>}>
          <Field label="Name *"><input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description" className="mb-0"><textarea className="form-control" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        </Modal>
      )}
    </>
  );
}
