import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME, errMsg } from '../../utils/format';

const DEMO = [
  { role: 'Pet Owner', email: 'owner@petclinic.com', password: 'Owner@123' },
  { role: 'Veterinarian', email: 'dr.mehta@petclinic.com', password: 'Vet@123' },
  { role: 'Receptionist', email: 'reception@petclinic.com', password: 'Reception@123' },
  { role: 'Admin', email: 'admin@petclinic.com', password: 'Admin@123' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Please enter email and password');
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);
      navigate(ROLE_HOME[user.role]);
    } catch (err) {
      setError(errMsg(err, 'Login failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <Link to="/" className="sidebar-brand p-0 text-white"><span className="brand-logo bg-white text-primary"><i className="bi bi-heart-pulse-fill" /></span> PawCare</Link>
        <div>
          <h2 className="display-6 fw-bold mb-3">Welcome back.</h2>
          <p className="opacity-75 mb-0">One login for owners, vets, reception and admin. You'll land on the dashboard for your role.</p>
        </div>
        <div className="small opacity-75">Secured with JWT · Passwords hashed with BCrypt</div>
      </div>
      <div className="auth-form">
        <div>
          <h3 className="mb-1">Sign in</h3>
          <p className="text-muted mb-4">New pet owner? <Link to="/register">Create an account</Link></p>
          {params.get('expired') && <div className="alert alert-warning py-2 small">Your session expired. Please log in again.</div>}
          {error && <div className="alert alert-danger py-2 small"><i className="bi bi-exclamation-circle me-1" />{error}</div>}
          <form onSubmit={submit} noValidate>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email} autoComplete="username"
                     onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="mb-4">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" value={form.password} autoComplete="current-password"
                     onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <button className="btn btn-primary w-100 py-2" disabled={busy}>
              {busy ? <span className="spinner-border spinner-border-sm" /> : 'Sign in'}
            </button>
          </form>
          <div className="mt-4">
            <div className="small-label mb-2">Demo accounts (sample data) - click to fill</div>
            <div className="row g-2">
              {DEMO.map((d) => (
                <div key={d.email} className="col-6">
                  <div className="demo-cred" onClick={() => setForm({ email: d.email, password: d.password })}>
                    <div className="fw-semibold">{d.role}</div>
                    <div className="text-muted text-truncate">{d.email}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
