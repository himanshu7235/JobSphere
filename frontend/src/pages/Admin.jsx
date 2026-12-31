import React, { useEffect, useState } from 'react';
import { Briefcase, Building2, FileText, Mail, Trash2, Users } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { Button, EmptyState, Spinner, StatusBadge } from '../components/common/UI';

const Admin = () => {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/applications'),
      api.get('/admin/users'),
      api.get('/admin/messages'),
    ]).then(([s,a,u,m]) => {
      setStats(s.data.stats);
      setApplications(a.data.applications);
      setUsers(u.data.users);
      setMessages(m.data.messages);
    }).catch(() => toast.error('Could not load admin data'))
      .finally(() => setLoading(false));
  }, [toast]);

  const updateStatus = async (id, status) => {
    try {
      const { data } = await api.put(`/applications/${id}/status`, { status });
      setApplications((items) => items.map((a) => a._id === id ? data.application : a));
      toast.success(`Application marked ${status}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update application');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user and their applications?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((items) => items.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete user');
    }
  };

  if (loading) return <Spinner text="Loading admin panel..." />;

  const cards = [
    ['Users', stats?.totalUsers, Users],
    ['Jobs', stats?.totalJobs, Briefcase],
    ['Companies', stats?.totalCompanies, Building2],
    ['Applications', stats?.totalApplications, FileText],
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Administration</p><h1 className="text-3xl font-extrabold text-slate-900">JobSphere Admin</h1></div>
      <div className="flex gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
        {[['overview','Overview'],['applications','Applications'],['users','Users'],['messages','Messages']].map(([id,label]) => (
          <button key={id} onClick={()=>setTab(id)} className={`px-4 py-3 border-b-2 text-sm font-semibold ${tab===id?'border-blue-600 text-blue-600':'border-transparent text-slate-500'}`}>{label}</button>
        ))}
      </div>

      {tab==='overview' && <>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([label,value,Icon])=><div key={label} className="bg-white border border-slate-200 rounded-xl p-5"><Icon className="h-5 w-5 text-blue-600 mb-3"/><p className="text-2xl font-extrabold">{value||0}</p><p className="text-xs text-slate-500 mt-1">{label}</p></div>)}</div>
        <div className="grid lg:grid-cols-2 gap-6 mt-6"><div className="bg-white border border-slate-200 rounded-xl p-5"><h2 className="font-bold mb-4">Application Status</h2>{Object.entries(stats?.statusBreakdown||{}).map(([status,count])=><div key={status} className="flex justify-between py-2 border-t border-slate-100"><span>{status}</span><b>{count}</b></div>)}</div><div className="bg-white border border-slate-200 rounded-xl p-5"><h2 className="font-bold mb-4">Jobs by Category</h2>{(stats?.categoryBreakdown||[]).map((c)=><div key={c.name} className="flex justify-between py-2 border-t border-slate-100"><span>{c.name}</span><b>{c.count}</b></div>)}</div></div>
      </>}

      {tab==='applications' && (applications.length?<div className="space-y-3">{applications.map((a)=><div key={a._id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"><div><h3 className="font-bold">{a.applicant?.name} → {a.job?.title}</h3><p className="text-sm text-slate-500">{a.applicant?.email} · {a.job?.companyName}</p></div><div className="flex items-center gap-3"><StatusBadge status={a.status}/><select value={a.status} onChange={(e)=>updateStatus(a._id,e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm"><option>Pending</option><option>Reviewed</option><option>Shortlisted</option><option>Rejected</option><option>Selected</option></select></div></div>)}</div>:<EmptyState icon={FileText} title="No applications"/>)}

      {tab==='users' && (users.length?<div className="bg-white border border-slate-200 rounded-xl overflow-hidden">{users.map((u)=><div key={u._id} className="px-5 py-4 flex items-center justify-between border-b border-slate-100 last:border-0"><div><p className="font-bold text-slate-900">{u.name}</p><p className="text-sm text-slate-500">{u.email}</p></div><button onClick={()=>deleteUser(u._id)} className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4"/></button></div>)}</div>:<EmptyState icon={Users} title="No users"/>)}

      {tab==='messages' && (messages.length?<div className="space-y-3">{messages.map((m)=><div key={m._id} className="bg-white border border-slate-200 rounded-xl p-5"><div className="flex justify-between gap-3"><h3 className="font-bold">{m.subject}</h3><span className="text-xs text-slate-400">{new Date(m.createdAt).toLocaleDateString()}</span></div><p className="text-sm text-slate-500 mt-1">{m.name} · {m.email}</p><p className="text-sm mt-3 text-slate-700">{m.message}</p></div>)}</div>:<EmptyState icon={Mail} title="No contact messages"/>)}
    </div>
  );
};

export default Admin;
