import { useEffect, useState } from 'react';
import API from '../../utils/api';
import Loader from '../../components/Loader';

export default function ManagePayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = () => {
    const params = {};
    if (from) params.from = from;
    if (to) params.to = to;
    API.get('/admin/payments', { params }).then(r => setPayments(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + (p.totalAmount || 0), 0);

  if (loading) return <Loader />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="page-title mb-6">Payments</h1>

      <div className="card flex gap-3 items-end mb-6 flex-wrap">
        <div>
          <label className="text-xs text-gray-500 font-medium block mb-1">From</label>
          <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-gray-500 font-medium block mb-1">To</label>
          <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <button onClick={load} className="btn-primary px-6">Filter</button>
        <button onClick={() => { setFrom(''); setTo(''); setTimeout(load, 0); }} className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-sm font-medium">Clear</button>
        <div className="ml-auto text-right">
          <p className="text-xs text-gray-400">Total Revenue</p>
          <p className="text-2xl font-bold text-green-600">₹{totalRevenue.toLocaleString()}</p>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-3 font-medium">Student</th>
              <th className="pb-3 font-medium">College</th>
              <th className="pb-3 font-medium">Service</th>
              <th className="pb-3 font-medium">Amount</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="py-3">
                  <p className="font-semibold">{p.user?.name || '—'}</p>
                  <p className="text-xs text-gray-400">{p.user?.email}</p>
                </td>
                <td className="py-3 text-gray-500">{p.user?.college?.name || '—'}</td>
                <td className="py-3 text-gray-500 capitalize">{p.service?.name || '—'}</td>
                <td className="py-3 font-semibold text-green-700">₹{p.totalAmount}</td>
                <td className="py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium
                    ${p.status === 'completed' ? 'bg-green-100 text-green-700' :
                      p.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="py-3 text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && <p className="text-center py-8 text-gray-400">No payments found</p>}
      </div>
    </div>
  );
}
