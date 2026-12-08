import { Link } from 'react-router-dom';

const FEATURES = [
  { icon: 'bi-calendar2-check', tone: 'teal', title: 'Real-time slot booking', text: 'Pick a vet, see live availability and book in seconds. Double booking is impossible.' },
  { icon: 'bi-journal-medical', tone: 'blue', title: 'Digital medical records', text: 'Diagnosis, treatment notes and prescriptions for every visit, available to owners anytime.' },
  { icon: 'bi-shield-check', tone: 'green', title: 'Vaccination tracking', text: 'Every dose with batch number and the next due date, so no booster is missed.' },
  { icon: 'bi-receipt', tone: 'amber', title: 'Billing & invoices', text: 'GST invoices generated at the front desk, PDF download and full payment history.' },
  { icon: 'bi-people', tone: 'violet', title: 'Four role-based panels', text: 'Pet owners, veterinarians, receptionists and admins each get a focused workspace.' },
  { icon: 'bi-bar-chart-line', tone: 'red', title: 'Reports & analytics', text: 'Revenue, appointment volume and doctor performance at a glance, exportable to CSV.' },
];

const STEPS = ['Register & add your pet', 'Choose a vet & time slot', 'Reception confirms', 'Vet examines & prescribes', 'Pay invoice & view records'];

export default function Landing() {
  return (
    <div className="bg-white">
      <nav className="landing-nav border-bottom">
        <div className="container d-flex align-items-center">
          <Link to="/" className="sidebar-brand p-0"><span className="brand-logo"><i className="bi bi-heart-pulse-fill" /></span> PawCare</Link>
          <div className="ms-auto d-flex gap-2">
            <Link to="/login" className="btn btn-light">Login</Link>
            <Link to="/register" className="btn btn-primary">Register</Link>
          </div>
        </div>
      </nav>

      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <span className="chip mb-3"><i className="bi bi-stars me-1" />Veterinary Clinic Management</span>
              <h1 className="mb-3">Better care for every <span className="gradient-text">paw, wing & whisker</span></h1>
              <p className="lead mb-4">
                PawCare connects pet owners, veterinarians and the front desk on one platform: appointments,
                consultations, prescriptions, vaccinations and billing.
              </p>
              <div className="d-flex gap-2 flex-wrap">
                <Link to="/register" className="btn btn-primary btn-lg px-4">Book an appointment</Link>
                <Link to="/login" className="btn btn-outline-primary btn-lg px-4">Staff login</Link>
              </div>
              <div className="d-flex gap-4 mt-4 text-muted small">
                <span><i className="bi bi-check2-circle text-success me-1" />JWT-secured</span>
                <span><i className="bi bi-check2-circle text-success me-1" />Role-based access</span>
                <span><i className="bi bi-check2-circle text-success me-1" />PDF invoices</span>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-panel">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <strong>Today at the clinic</strong><span className="chip">Live demo</span>
                </div>
                {[
                  ['🐕', 'Bruno · Labrador', 'Dr. Rohan Mehta', '10:30 AM', 'CONFIRMED'],
                  ['🐈', 'Misty · Persian', 'Dr. Imran Shaikh', '11:00 AM', 'CHECKED_IN'],
                  ['🐕', 'Coco · Beagle', 'Dr. Priya Kulkarni', '12:00 PM', 'COMPLETED'],
                ].map(([e, p, v, t, s]) => (
                  <div key={p} className="d-flex align-items-center gap-3 p-3 rounded-3 mb-2" style={{ background: '#f8fafc' }}>
                    <div className="pet-avatar" style={{ width: 44, height: 44, fontSize: 22 }}>{e}</div>
                    <div className="flex-grow-1"><div className="fw-semibold">{p}</div><div className="text-muted small">{v}</div></div>
                    <div className="text-end"><div className="fw-semibold small">{t}</div><span className={`status status-${s}`}>{s.replace('_', ' ')}</span></div>
                  </div>
                ))}
                <div className="row g-2 mt-1">
                  <div className="col-4"><div className="p-3 rounded-3 tone-teal text-center"><div className="fw-bold fs-5">24</div><div className="small">Visits</div></div></div>
                  <div className="col-4"><div className="p-3 rounded-3 tone-blue text-center"><div className="fw-bold fs-5">6</div><div className="small">Vets</div></div></div>
                  <div className="col-4"><div className="p-3 rounded-3 tone-green text-center"><div className="fw-bold fs-5">98%</div><div className="small">On time</div></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2>Everything a modern vet clinic needs</h2>
            <p className="text-muted">Built with React, Spring Boot and MySQL</p>
          </div>
          <div className="row g-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="col-md-6 col-lg-4">
                <div className="pc-card feature-card">
                  <div className={`stat-icon tone-${f.tone} mb-3`}><i className={`bi ${f.icon}`} /></div>
                  <h5>{f.title}</h5>
                  <p className="text-muted mb-0">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-5" style={{ background: 'var(--pc-bg)' }}>
        <div className="container">
          <h3 className="text-center mb-4">How it works</h3>
          <div className="row g-3 justify-content-center">
            {STEPS.map((s, i) => (
              <div key={s} className="col-6 col-md">
                <div className="pc-card p-3 text-center h-100">
                  <div className="avatar mx-auto mb-2">{i + 1}</div>
                  <div className="fw-semibold small">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-4 border-top">
        <div className="container d-flex flex-wrap justify-content-between text-muted small gap-2">
          <span>© {new Date().getFullYear()} PawCare Veterinary Clinic · Java Full Stack Industrial Project</span>
          <span>React · Spring Boot · MySQL · JWT</span>
        </div>
      </footer>
    </div>
  );
}
