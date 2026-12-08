import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationApi } from '../api/services';
import { ROLE_LABEL, fmtDateTime } from '../utils/format';

const MENU = {
  OWNER: [
    { section: 'Overview' },
    { to: '/owner', icon: 'bi-grid-1x2', label: 'Dashboard', end: true },
    { section: 'My Pets' },
    { to: '/owner/pets', icon: 'bi-heart', label: 'My Pets', end: true },
    { to: '/owner/pets/new', icon: 'bi-plus-circle', label: 'Add Pet' },
    { section: 'Appointments' },
    { to: '/owner/vets', icon: 'bi-person-badge', label: 'Veterinarians' },
    { to: '/owner/book', icon: 'bi-calendar-plus', label: 'Book Appointment' },
    { to: '/owner/appointments', icon: 'bi-calendar-check', label: 'My Appointments' },
    { section: 'Health Records' },
    { to: '/owner/history', icon: 'bi-journal-medical', label: 'Medical History' },
    { to: '/owner/prescriptions', icon: 'bi-capsule', label: 'Prescriptions' },
    { to: '/owner/vaccinations', icon: 'bi-shield-check', label: 'Vaccinations' },
    { to: '/owner/payments', icon: 'bi-receipt', label: 'Payments' },
  ],
  VETERINARIAN: [
    { section: 'Overview' },
    { to: '/vet', icon: 'bi-grid-1x2', label: 'Dashboard', end: true },
    { section: 'Clinical' },
    { to: '/vet/appointments', icon: 'bi-calendar-check', label: 'My Appointments' },
    { to: '/vet/records', icon: 'bi-journal-medical', label: 'Consultations' },
    { to: '/vet/patients', icon: 'bi-heart-pulse', label: 'Patients' },
    { to: '/vet/vaccinations', icon: 'bi-shield-check', label: 'Vaccines Due' },
  ],
  RECEPTIONIST: [
    { section: 'Overview' },
    { to: '/reception', icon: 'bi-grid-1x2', label: 'Dashboard', end: true },
    { section: 'Front Desk' },
    { to: '/reception/appointments', icon: 'bi-calendar-check', label: 'Appointments' },
    { to: '/reception/billing', icon: 'bi-receipt', label: 'Billing & Payments' },
    { to: '/reception/schedules', icon: 'bi-clock-history', label: 'Doctor Schedules' },
    { to: '/reception/vaccinations', icon: 'bi-shield-check', label: 'Vaccine Reminders' },
    { to: '/reception/reports', icon: 'bi-bar-chart', label: 'Billing Report' },
  ],
  ADMIN: [
    { section: 'Overview' },
    { to: '/admin', icon: 'bi-grid-1x2', label: 'Dashboard', end: true },
    { to: '/admin/reports', icon: 'bi-bar-chart-line', label: 'Reports & Analytics' },
    { section: 'Clinic' },
    { to: '/admin/vets', icon: 'bi-person-badge', label: 'Veterinarians' },
    { to: '/admin/specializations', icon: 'bi-tags', label: 'Specializations' },
    { to: '/admin/schedules', icon: 'bi-clock-history', label: 'Schedules' },
    { section: 'Operations' },
    { to: '/admin/appointments', icon: 'bi-calendar-check', label: 'Appointments' },
    { to: '/admin/pets', icon: 'bi-heart', label: 'Pet Records' },
    { to: '/admin/billing', icon: 'bi-receipt', label: 'Payments' },
    { to: '/admin/users', icon: 'bi-people', label: 'Users' },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const notifRef = useRef(null);

  const loadNotifs = () => {
    notificationApi.unread().then((r) => setUnread(r.count)).catch(() => {});
  };

  useEffect(() => {
    loadNotifs();
    const t = setInterval(loadNotifs, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => { setOpen(false); setNotifOpen(false); }, [location.pathname]);

  useEffect(() => {
    const close = (e) => notifRef.current && !notifRef.current.contains(e.target) && setNotifOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const toggleNotifs = async () => {
    if (!notifOpen) setNotifs(await notificationApi.list().catch(() => []));
    setNotifOpen(!notifOpen);
  };

  const markAll = async () => {
    await notificationApi.readAll();
    setNotifs((n) => n.map((x) => ({ ...x, read: true })));
    setUnread(0);
  };

  const readOne = async (n) => {
    if (!n.read) {
      await notificationApi.read(n.id);
      setNotifs((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
      setUnread((u) => Math.max(0, u - 1));
    }
  };

  const doLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user.fullName.replace(/^Dr\.?\s*/i, '').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <NavLink to="/" className="sidebar-brand">
          <span className="brand-logo"><i className="bi bi-heart-pulse-fill" /></span> PawCare
        </NavLink>
        <nav className="sidebar-nav">
          {MENU[user.role].map((m, i) =>
            m.section ? (
              <div key={i} className="nav-section">{m.section}</div>
            ) : (
              <NavLink key={m.to} to={m.to} end={m.end} className="side-link">
                <i className={`bi ${m.icon}`} /> {m.label}
              </NavLink>
            )
          )}
          <div className="nav-section">Account</div>
          <NavLink to="/profile" className="side-link"><i className="bi bi-gear" /> Profile & Settings</NavLink>
        </nav>
        <div className="sidebar-footer">
          <button className="btn btn-light w-100" onClick={doLogout}><i className="bi bi-box-arrow-left me-2" />Logout</button>
        </div>
      </aside>
      <div className={`backdrop ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />

      <div className="main-area">
        <header className="topbar">
          <button className="btn btn-light d-lg-none" onClick={() => setOpen(true)} aria-label="Menu"><i className="bi bi-list" /></button>
          <div className="text-muted small d-none d-md-block">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="position-relative" ref={notifRef}>
              <button className="btn btn-light position-relative" onClick={toggleNotifs} aria-label="Notifications">
                <i className="bi bi-bell" />
                {unread > 0 && <span className="badge-dot">{unread > 9 ? '9+' : unread}</span>}
              </button>
              {notifOpen && (
                <div className="pc-card notif-panel">
                  <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                    <strong>Notifications</strong>
                    <button className="btn btn-link btn-sm p-0" onClick={markAll}>Mark all read</button>
                  </div>
                  {notifs.length === 0 && <div className="p-4 text-center text-muted small">No notifications</div>}
                  {notifs.map((n) => (
                    <div key={n.id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => readOne(n)}>
                      <div className="fw-semibold">{n.title}</div>
                      <div className="text-muted">{n.message}</div>
                      <div className="text-muted" style={{ fontSize: 11 }}>{fmtDateTime(n.createdAt)}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="d-flex align-items-center gap-2">
              <div className="avatar">{initials}</div>
              <div className="d-none d-sm-block lh-sm">
                <div className="fw-semibold">{user.fullName}</div>
                <div className="text-muted" style={{ fontSize: 12 }}>{ROLE_LABEL[user.role]}</div>
              </div>
            </div>
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
