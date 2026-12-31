import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Briefcase, FileText, UserRound, Upload, Trash2 } from 'lucide-react';
import api, { resolveAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, EmptyState, Input, Spinner, StatusBadge, Textarea } from '../components/common/UI';

const Dashboard = () => {
  const { user, updateUserLocal } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: user?.name || '', phone: user?.phone || '', location: user?.location || '',
    headline: user?.headline || '', bio: user?.bio || '', skills: user?.skills?.join(', ') || '',
  });

  useEffect(() => {
    Promise.all([
      api.get('/applications/mine'),
      api.get('/saved-jobs'),
      api.get('/resumes'),
    ]).then(([apps, saved, built]) => {
      setApplications(apps.data.applications);
      setSavedJobs(saved.data.savedJobs);
      setResumes(built.data.resumes);
    }).catch(() => toast.error('Could not load dashboard data'))
      .finally(() => setLoading(false));
  }, [toast]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...profile, skills: profile.skills.split(',').map((s) => s.trim()).filter(Boolean) };
      const { data } = await api.put('/users/profile', payload);
      updateUserLocal(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const uploadResume = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append('resume', file);
    try {
      const { data } = await api.post('/users/resumes', form);
      updateUserLocal(data.user);
      toast.success('Resume uploaded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    }
  };

  const removeUpload = async (resumeId) => {
    try {
      const { data } = await api.delete(`/users/resumes/${resumeId}`);
      updateUserLocal(data.user);
      toast.success('Resume removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove resume');
    }
  };

  if (loading) return <Spinner text="Loading your dashboard..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Candidate Hub</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Welcome, {user?.name}</h1>
        </div>
        <Link to="/jobs"><Button variant="accent"><Briefcase className="h-4 w-4" /> Find Jobs</Button></Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          ['Applications', applications.length, Briefcase],
          ['Saved Jobs', savedJobs.length, Bookmark],
          ['Resume Builder', resumes.length, FileText],
          ['Uploaded Resumes', user?.uploadedResumes?.length || 0, Upload],
        ].map(([label, value, Icon]) => (
          <div key={label} className="bg-white border border-slate-200 rounded-xl p-5">
            <Icon className="h-5 w-5 text-blue-600 mb-3" />
            <p className="text-2xl font-extrabold text-slate-900">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-1 border-b border-slate-200 mb-6 overflow-x-auto">
        {[
          ['applications', 'Applications', Briefcase],
          ['saved', 'Saved Jobs', Bookmark],
          ['resumes', 'Resumes', FileText],
          ['profile', 'Profile', UserRound],
        ].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)} className={`inline-flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold whitespace-nowrap ${tab === id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'applications' && (
        applications.length ? <div className="space-y-3">{applications.map((a) => (
          <div key={a._id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div><h3 className="font-bold text-slate-900">{a.job?.title}</h3><p className="text-sm text-slate-500 mt-1">{a.job?.companyName} · {a.job?.location}</p></div>
            <div className="flex items-center gap-3"><StatusBadge status={a.status} /><Link to={`/jobs/${a.job?._id}`} className="text-sm font-semibold text-blue-600">View job</Link></div>
          </div>
        ))}</div> : <EmptyState icon={Briefcase} title="No applications yet" description="Apply to a role and track its status here." action={<Link to="/jobs"><Button variant="accent">Browse Jobs</Button></Link>} />
      )}

      {tab === 'saved' && (
        savedJobs.length ? <div className="grid md:grid-cols-2 gap-4">{savedJobs.map((s) => s.job && (
          <div key={s._id} className="bg-white border border-slate-200 rounded-xl p-5 flex justify-between gap-4">
            <div><h3 className="font-bold text-slate-900">{s.job.title}</h3><p className="text-sm text-slate-500">{s.job.companyName}</p></div>
            <Link to={`/jobs/${s.job._id}`} className="text-sm font-semibold text-blue-600">View</Link>
          </div>
        ))}</div> : <EmptyState icon={Bookmark} title="No saved jobs" description="Save jobs while browsing to revisit them later." />
      )}

      {tab === 'resumes' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center"><h2 className="font-bold text-slate-900">Resume library</h2><Link to="/resume-builder"><Button variant="accent">Create Resume</Button></Link></div>
          {resumes.length ? <div className="grid md:grid-cols-2 gap-4">{resumes.map((r) => <div key={r._id} className="bg-white border border-slate-200 rounded-xl p-5"><h3 className="font-bold">{r.title}</h3><p className="text-xs text-slate-500 mt-1">Updated {new Date(r.updatedAt).toLocaleDateString()}</p><Link to="/resume-builder" className="inline-block mt-4 text-sm font-semibold text-blue-600">Open builder</Link></div>)}</div> : <EmptyState icon={FileText} title="No resume created" description="Build an ATS-ready resume in seconds." />}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4"><h3 className="font-bold">Uploaded files</h3><label className="cursor-pointer"><input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={uploadResume} /><span className="inline-flex items-center gap-2 px-3 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold"><Upload className="h-4 w-4"/> Upload</span></label></div>
            {(user?.uploadedResumes || []).map((r) => <div key={r._id} className="flex items-center justify-between py-3 border-t border-slate-100"><a href={resolveAssetUrl(r.fileUrl)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-blue-600">{r.fileName}</a><button onClick={() => removeUpload(r._id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4"/></button></div>)}
          </div>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl space-y-4">
          <div className="grid sm:grid-cols-2 gap-4"><Input label="Full Name" value={profile.name} onChange={(e) => setProfile({...profile, name:e.target.value})}/><Input label="Phone" value={profile.phone} onChange={(e) => setProfile({...profile, phone:e.target.value})}/><Input label="Location" value={profile.location} onChange={(e) => setProfile({...profile, location:e.target.value})}/><Input label="Headline" value={profile.headline} onChange={(e) => setProfile({...profile, headline:e.target.value})}/></div>
          <Textarea label="Bio" rows={4} value={profile.bio} onChange={(e) => setProfile({...profile, bio:e.target.value})}/>
          <Input label="Skills (comma separated)" value={profile.skills} onChange={(e) => setProfile({...profile, skills:e.target.value})}/>
          <Button type="submit" variant="accent" loading={saving}>Save Profile</Button>
        </form>
      )}
    </div>
  );
};

export default Dashboard;
