import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { errMsg, fieldErrors } from '../../utils/format';
import { Field } from '../../components/ui';

const EMPTY = { fullName: '', email: '', phone: '', password: '', confirm: '', address: '', city: 'Pune' };

function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 2) e.fullName = 'Enter your full name';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email';
  if (!/^(\+91[\-\s]?)?[6-9]\d{9}$/.test(f.phone.replace(/\s/g, ''))) e.phone = 'Enter a valid 10-digit mobile number';
  if (f.password.length < 6) e.password = 'At least 6 characters';
  if (f.password !== f.confirm) e.confirm = 'Passwords do not match';
  return e;
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const v = validate(form);
    setErrors(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const { confirm, ...body } = form;
      await register(body);
      toast.success('Account created! Now add your first pet.');
      navigate('/owner/pets/new');
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errMsg(err, 'Registration failed'));
    } finally {
      setBusy(false);
    }
  };

  const cls = (k) => `form-control ${errors[k] ? 'is-invalid' : ''}`;

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <Link to="/" className="sidebar-brand p-0 text-white"><span className="brand-logo bg-white text-primary"><i className="bi bi-heart-pulse-fill" /></span> PawCare</Link>
        <div>
          <h2 className="display-6 fw-bold mb-3">Your pet's health, in one place.</h2>
          <ul className="list-unstyled opacity-75">
            <li className="mb-2"><i className="bi bi-check2 me-2" />Add all your pets</li>
            <li className="mb-2"><i className="bi bi-check2 me-2" />Book vets by live availability</li>
            <li className="mb-2"><i className="bi bi-check2 me-2" />Prescriptions & vaccination reminders</li>
          </ul>
        </div>
        <div className="small opacity-75">Staff accounts are created by the clinic admin.</div>
      </div>
      <div className="auth-form">
        <div>
          <h3 className="mb-1">Create owner account</h3>
          <p className="text-muted mb-4">Already registered? <Link to="/login">Sign in</Link></p>
          <form onSubmit={submit} noValidate>
            <Field label="Full name *" error={errors.fullName}><input className={cls('fullName')} value={form.fullName} onChange={set('fullName')} /></Field>
            <div className="row">
              <Field className="col-md-6 mb-3" label="Email *" error={errors.email}><input type="email" className={cls('email')} value={form.email} onChange={set('email')} /></Field>
              <Field className="col-md-6 mb-3" label="Mobile *" error={errors.phone}><input className={cls('phone')} value={form.phone} onChange={set('phone')} placeholder="9876543210" /></Field>
              <Field className="col-md-6 mb-3" label="Password *" error={errors.password}><input type="password" className={cls('password')} value={form.password} onChange={set('password')} /></Field>
              <Field className="col-md-6 mb-3" label="Confirm password *" error={errors.confirm}><input type="password" className={cls('confirm')} value={form.confirm} onChange={set('confirm')} /></Field>
              <Field className="col-md-8 mb-3" label="Address"><input className="form-control" value={form.address} onChange={set('address')} /></Field>
              <Field className="col-md-4 mb-3" label="City"><input className="form-control" value={form.city} onChange={set('city')} /></Field>
            </div>
            <button className="btn btn-primary w-100 py-2" disabled={busy}>
              {busy ? <span className="spinner-border spinner-border-sm" /> : 'Create account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
