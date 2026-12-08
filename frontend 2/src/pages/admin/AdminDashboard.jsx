import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, LineChart } from 'recharts';
import { reportApi } from '../../api/services';
import { Loader, PageHeader, SampleDataBanner, StatCard } from '../../components/ui';
import { addDays, money, today } from '../../utils/format';

const STATUS_COLORS = { PENDING: '#d97706', CONFIRMED: '#2563eb', CHECKED_IN: '#7c3aed', COMPLETED: '#16a34a', CANCELLED: '#94a3b8', REJECTED: '#dc2626' };

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [billing, setBilling] = useState(null);

  useEffect(() => {
    reportApi.dashboard().then(setStats);
    reportApi.billing(addDays(today(), -29), today()).then(setBilling).catch(() => {});
  }, []);

  if (!stats) return <Loader />;
  const statusData = Object.entries(stats.appointmentsByStatus || {}).map(([k, v]) => ({ name: k.replace('_', ' '), key: k, value: v })).filter((d) => d.value > 0);

  return (
    <>
      <PageHeader title="Admin Dashboard" subtitle="Clinic-wide overview">
        <Link to="/admin/reports" className="btn btn-primary"><i className="bi bi-bar-chart-line me-2" />Reports</Link>
      </PageHeader>
      <SampleDataBanner />
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3"><StatCard icon="bi-people" label="Pet owners" value={stats.totalOwners} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-heart" tone="red" label="Registered pets" value={stats.totalPets} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-calendar-day" tone="blue" label="Today's appointments" value={stats.todayAppointments} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-hourglass-split" tone="amber" label="Pending appointments" value={stats.pendingAppointments} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-clipboard2-check" tone="green" label="Completed consultations" value={stats.completedConsultations} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-person-badge" tone="violet" label="Available vets" value={`${stats.availableVets} / ${stats.totalVets}`} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-currency-rupee" tone="teal" label="Revenue collected" value={money(stats.totalRevenue)} /></div>
        <div className="col-6 col-xl-3"><StatCard icon="bi-receipt" tone="red" label="Unpaid invoices" value={stats.unpaidInvoices} /></div>
      </div>
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="pc-card h-100">
            <div className="pc-card-header"><h6>Revenue (last 30 days)</h6></div>
            <div className="pc-card-body" style={{ height: 300 }}>
              {billing && (
                <ResponsiveContainer>
                  <LineChart data={billing.dailyRevenue.map((d) => ({ ...d, label: d.date.slice(5), amount: Number(d.amount) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                    <XAxis dataKey="label" fontSize={11} interval={4} />
                    <YAxis fontSize={11} />
                    <Tooltip formatter={(v) => money(v)} />
                    <Line type="monotone" dataKey="amount" stroke="#0d9488" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="pc-card h-100">
            <div className="pc-card-header"><h6>Appointments by status</h6></div>
            <div className="pc-card-body" style={{ height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={3} label>
                    {statusData.map((d) => <Cell key={d.key} fill={STATUS_COLORS[d.key]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        {billing?.revenueByVet?.length > 0 && (
          <div className="col-12">
            <div className="pc-card">
              <div className="pc-card-header"><h6>Billing by veterinarian (30 days)</h6></div>
              <div className="pc-card-body" style={{ height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={billing.revenueByVet.map((v) => ({ ...v, billed: Number(v.billed), collected: Number(v.collected) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                    <XAxis dataKey="vetName" fontSize={12} />
                    <YAxis fontSize={11} />
                    <Tooltip formatter={(v) => money(v)} />
                    <Bar dataKey="billed" fill="#93c5fd" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="collected" fill="#0d9488" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
