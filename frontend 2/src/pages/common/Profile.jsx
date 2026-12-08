import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { profileApi } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { Field, Loader, PageHeader } from '../../components/ui';
import { ROLE_LABEL, errMsg, fieldErrors, fmtDate } from '../../utils/format';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    profileApi.get().then((p) => {
      setMeta(p);
      setForm({
        fullName: p.user.fullName, phone: p.user.phone || '',
        address: p.owner?.address || '', city: p.owner?.city || '', emergencyContact: p.owner?.emergencyContact || '',
      });
    });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const p = await profileApi.update(form);
      updateUser(p.user);
      setErrors({});
      toast.success('Profile updated');
    } catch (err) { setErrors(fieldErrors(err)); toast.error(errMsg(err)); }
  };

  const changePwd = async (e) => {
    e.preventDefault();
    if (pwd.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (pwd.newPassword !== pwd.confirm) return toast.error('Passwords do not match');
    try {
      await profileApi.changePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      toast.success('Password changed');
      setPwd({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(errMsg(err)); }
  };

  if (!form) return <Loader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isOwner = user.role === 'OWNER';

  return (
    <>
      <PageHeader title="Profile & Settings" subtitle={`${ROLE_LABEL[user.role]} · member since ${fmtDate(meta.user.createdAt)}`} />
      <div className="row g-4">
        <div className="col-lg-7">
          <form className="pc-card" onSubmit={save}>
            <div className="pc-card-header"><h6>Personal details</h6></div>
            <div className="pc-card-body row">
              <Field className="col-md-6 mb-3" label="Full name" error={errors.fullName}><input className="form-control" value={form.fullName} onChange={set('fullName')} /></Field>
              <Field className="col-md-6 mb-3" label="Email"><input className="form-control" value={user.email} disabled /></Field>
              <Field className="col-md-6 mb-3" label="Phone" error={errors.phone}><input className="form-control" value={form.phone} onChange={set('phone')} /></Field>
              {isOwner && <>
                <Field className="col-md-6 mb-3" label="Emergency contact" error={errors.emergencyContact}><input className="form-control" value={form.emergencyContact} onChange={set('emergencyContact')} /></Field>
                <Field className="col-md-8 mb-3" label="Address"><input className="form-control" value={form.address} onChange={set('address')} /></Field>
                <Field className="col-md-4 mb-3" label="City"><input className="form-control" value={form.city} onChange={set('city')} /></Field>
                <div className="col-12 small text-muted mb-3">Registered pets: {meta.owner?.petCount ?? 0}</div>
              </>}
              <div className="col-12 text-end"><button className="btn btn-primary">Save changes</button></div>
            </div>
          </form>
        </div>
        <div className="col-lg-5">
          <form className="pc-card" onSubmit={changePwd}>
            <div className="pc-card-header"><h6>Change password</h6></div>
            <div className="pc-card-body">
              <Field label="Current password"><input type="password" className="form-control" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} /></Field>
              <Field label="New password"><input type="password" className="form-control" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} /></Field>
              <Field label="Confirm new password"><input type="password" className="form-control" value={pwd.confirm} onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })} /></Field>
              <button className="btn btn-outline-primary w-100">Update password</button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
