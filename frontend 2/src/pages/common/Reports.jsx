import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { reportApi } from '../../api/services';
import { downloadFile } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import DataTable from '../../components/DataTable';
import { Loader, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { addDays, errMsg, fmtDate, money, today } from '../../utils/format';

/** Billing report (admin + reception) and operational analytics (admin only). */
export default function Reports() {
  const { user } = useAuth();
  const isAdmin = user.role === 'ADMIN';
  const [range, setRange] = useState({ from: addDays(today(), -29), to: today() });
  const [billing, setBilling] = useState(null);
  const [ops, setOps] = useState(null);

  const load = () => {
    setBilling(null);
    reportApi.billing(range.from, range.to).then(setBilling).catch((e) => toast.error(errMsg(e)));
    if (isAdmin) reportApi.operations(range.from, range.to).then(setOps).catch(() => {});
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const csv = () => downloadFile(`/reports/billing/csv?from=${range.from}&to=${range.to}`, `billing-${range.from}-to-${range.to}.csv`)
    .catch((e) => toast.error(errMsg(e)));

  const preset = (days) => setRange({ from: addDays(today(), -days + 1), to: today() });

  return (
    <>
      <PageHeader title={isAdmin ? 'Reports & Analytics' : 'Billing Report'} subtitle="Choose a date range and export to CSV">
        <input type="date" className="form-control" style={{ width: 160 }} value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
        <input type="date" className="form-control" style={{ width: 160 }} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
        <button className="btn btn-primary" onClick={load}>Apply</button>
        <button className="btn btn-outline-primary" onClick={csv}><i className="bi bi-download me-1" />CSV</button>
      </PageHeader>
      <div className="d-flex gap-2 mb-3">
        {[7, 30, 90].map((d) => <button key={d} className="btn btn-sm btn-light" onClick={() => preset(d)}>Last {d} days</button>)}
      </div>
      {!billing ? <Loader /> : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3"><StatCard icon="bi-files" label="Invoices" value={billing.invoiceCount} hint={`${billing.paidCount} paid · ${billing.unpaidCount} unpaid`} /></div>
            <div className="col-6 col-xl-3"><StatCard icon="bi-cash-stack" tone="blue" label="Total billed" value={money(billing.totalBilled)} /></div>
            <div className="col-6 col-xl-3"><StatCard icon="bi-check2-circle" tone="green" label="Collected" value={money(billing.totalCollected)} /></div>
            <div className="col-6 col-xl-3"><StatCard icon="bi-hourglass" tone="red" label="Pending" value={money(billing.totalPending)} /></div>
          </div>
          <div className="row g-4 mb-4">
            <div className="col-lg-8">
              <div className="pc-card h-100">
                <div className="pc-card-header"><h6>Daily collection</h6></div>
                <div className="pc-card-body" style={{ height: 280 }}>
                  <ResponsiveContainer>
                    <LineChart data={billing.dailyRevenue.map((d) => ({ label: d.date.slice(5), amount: Number(d.amount) }))}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                      <XAxis dataKey="label" fontSize={11} minTickGap={20} /><YAxis fontSize={11} />
                      <Tooltip formatter={(v) => money(v)} />
                      <Line type="monotone" dataKey="amount" stroke="#0d9488" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="pc-card h-100">
                <div className="pc-card-header"><h6>By doctor</h6></div>
                <div className="table-responsive">
                  <table className="table pc-table">
                    <thead><tr><th>Doctor</th><th>Inv.</th><th>Collected</th></tr></thead>
                    <tbody>{billing.revenueByVet.map((v) => <tr key={v.vetName}><td>{v.vetName}</td><td>{v.invoices}</td><td>{money(v.collected)}</td></tr>)}</tbody>
                  </table>
                </div>
                {billing.revenueByMethod.length > 0 && <div className="px-3 pb-3 small text-muted">
                  {billing.revenueByMethod.map((m) => <span key={m.method} className="chip me-1">{m.method}: {money(m.collected)}</span>)}
                </div>}
              </div>
            </div>
          </div>

          {isAdmin && ops && (
            <div className="row g-4 mb-4">
              <div className="col-12"><h5 className="mb-0">Operations</h5></div>
              <div className="col-md-4"><StatCard icon="bi-calendar3" label="Appointments in range" value={ops.totalAppointments} /></div>
              <div className="col-md-4"><StatCard icon="bi-graph-up-arrow" tone="green" label="Completion rate" value={`${ops.completionRatePercent}%`} hint="Completed vs closed" /></div>
              <div className="col-md-4"><StatCard icon="bi-x-octagon" tone="red" label="Cancelled / rejected" value={(ops.byStatus.CANCELLED || 0) + (ops.byStatus.REJECTED || 0)} /></div>
              <div className="col-lg-6">
                <div className="pc-card h-100">
                  <div className="pc-card-header"><h6>Appointments by doctor</h6></div>
                  <div className="pc-card-body" style={{ height: 260 }}>
                    <ResponsiveContainer>
                      <BarChart data={Object.entries(ops.byVet).map(([name, count]) => ({ name, count }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" /><XAxis dataKey="name" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} />
                        <Tooltip /><Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="pc-card h-100">
                  <div className="pc-card-header"><h6>Appointments by status & species</h6></div>
                  <div className="pc-card-body" style={{ height: 260 }}>
                    <ResponsiveContainer>
                      <BarChart data={[...Object.entries(ops.byStatus).map(([k, v]) => ({ name: k.replace('_', ' '), status: v })),
                        ...Object.entries(ops.bySpecies).map(([k, v]) => ({ name: k, species: v }))]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" /><XAxis dataKey="name" fontSize={10} /><YAxis allowDecimals={false} fontSize={11} />
                        <Tooltip /><Legend /><Bar dataKey="status" fill="#0d9488" radius={[6, 6, 0, 0]} /><Bar dataKey="species" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          <h5 className="mb-3">Invoices in range</h5>
          <DataTable rows={billing.payments} searchKeys={['invoiceNumber', 'ownerName', 'petName', 'vetName']} columns={[
            { key: 'invoiceNumber', label: 'Invoice' },
            { key: 'createdAt', label: 'Date', render: (p) => fmtDate(p.createdAt) },
            { key: 'ownerName', label: 'Owner' },
            { key: 'petName', label: 'Pet' },
            { key: 'vetName', label: 'Doctor' },
            { key: 'totalAmount', label: 'Total', render: (p) => money(p.totalAmount), sortValue: (p) => Number(p.totalAmount) },
            { key: 'status', label: 'Status', render: (p) => <StatusBadge status={p.status} /> },
          ]} />
        </>
      )}
    </>
  );
}
