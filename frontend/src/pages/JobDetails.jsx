import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  Bookmark,
  CheckCircle2,
  Upload,
  FileText,
  Users,
  Building2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, CompanyAvatar, Modal, Spinner, StatusBadge, Textarea } from '../components/common/UI';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [job, setJob] = useState(null);
  const [appCount, setAppCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [existingApp, setExistingApp] = useState(null);

  const [applyOpen, setApplyOpen] = useState(false);
  const [resumeFile, setResumeFile] = useState(null);
  const [selectedResumeUrl, setSelectedResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.job);
        setAppCount(data.applicationCount || 0);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Job not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (!user) return;
    api
      .get('/saved-jobs')
      .then(({ data }) => setIsSaved(data.savedJobs.some((s) => s.job._id === id)))
      .catch(() => {});
    api
      .get('/applications/mine')
      .then(({ data }) => {
        const match = data.applications.find((a) => a.job?._id === id);
        setExistingApp(match || null);
      })
      .catch(() => {});
    if (user.uploadedResumes?.length > 0 && !selectedResumeUrl) {
      setSelectedResumeUrl(user.uploadedResumes[0].fileUrl);
    }
  }, [user, id]);

  const handleToggleSave = async () => {
    if (!user) {
      toast.info('Please log in to save jobs');
      return navigate('/login');
    }
    try {
      const { data } = await api.post(`/saved-jobs/${id}`);
      setIsSaved(data.saved);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update bookmark');
    }
  };

  const openApplyModal = () => {
    if (!user) {
      toast.info('Please log in to apply for this job');
      return navigate('/login');
    }
    if (user.role === 'admin') {
      return toast.info('Administrators manage applications from the Admin Panel.');
    }
    setApplyOpen(true);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile && !selectedResumeUrl) {
      return toast.error('Please upload a resume file (PDF/DOC) or select a saved resume');
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('jobId', id);
      formData.append('coverLetter', coverLetter);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      } else {
        const picked = user.uploadedResumes?.find((r) => r.fileUrl === selectedResumeUrl);
        formData.append('existingResumeUrl', selectedResumeUrl);
        formData.append('existingResumeName', picked?.fileName || 'Saved Resume');
      }

      const { data } = await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setExistingApp(data.application);
      setAppCount((c) => c + 1);
      setApplyOpen(false);
      setResumeFile(null);
      setCoverLetter('');
      refreshUser();
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner text="Loading job details..." />;

  if (!job) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Job not found</h2>
        <p className="text-sm text-slate-500 mt-2">This listing may have been removed or closed.</p>
        <Link to="/jobs" className="inline-block mt-6">
          <Button>Back to Jobs</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Jobs
      </Link>

      {/* Header Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <CompanyAvatar name={job.companyName} logo={job.companyLogo} size="lg" />
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                  {job.category}
                </span>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {job.workMode}
                </span>
                {job.status !== 'active' && <StatusBadge status={job.status} />}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{job.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                {job.company?._id ? (
                  <Link to={`/companies/${job.company._id}`} className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
                    <Building2 className="h-4 w-4" /> {job.companyName}
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold">{job.companyName}</span>
                )}
                <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4 text-slate-400" /> {job.location}</span>
                <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4 text-slate-400" /> {job.type}</span>
                <span className="inline-flex items-center gap-1"><Users className="h-4 w-4 text-slate-400" /> {appCount} applicants</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button variant="outline" onClick={handleToggleSave}>
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-blue-600 text-blue-600' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </Button>
            {existingApp ? (
              <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Applied ({existingApp.status})
              </div>
            ) : (
              <Button variant="accent" size="lg" onClick={openApplyModal} disabled={job.status !== 'active'}>
                Apply Now
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-7">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-3">About the Role</h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{job.description}</p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-3">Key Responsibilities</h2>
                <ul className="space-y-2 text-sm text-slate-600 list-disc pl-5">
                  {job.responsibilities.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements?.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-3">Required Skills & Qualifications</h2>
                <div className="flex flex-wrap gap-2">
                  {job.requirements.map((req) => (
                    <span key={req} className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold">
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {job.benefits?.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-3">Benefits & Perks</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {job.benefits.map((b, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-slate-700 bg-emerald-50/70 border border-emerald-100 px-3 py-2 rounded-lg">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> {b}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar overview */}
        <aside className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Job Overview</h3>
            {[
              { icon: DollarSign, label: 'Salary', value: job.salary },
              { icon: Briefcase, label: 'Experience', value: job.experienceLevel },
              { icon: MapPin, label: 'Work Mode', value: `${job.workMode} · ${job.location}` },
              { icon: Clock, label: 'Posted On', value: new Date(job.createdAt).toLocaleDateString() },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">{label}</p>
                  <p className="text-sm font-semibold text-slate-900">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 text-white rounded-2xl p-6">
            <h3 className="font-bold text-base">Need a stronger resume?</h3>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              Use JobSphere Resume Builder to craft an ATS-friendly PDF tailored for this role.
            </p>
            <Link to="/resume-builder" className="block mt-4">
              <Button variant="outline" className="w-full">Open Resume Builder</Button>
            </Link>
          </div>
        </aside>
      </div>

      {/* Apply Modal */}
      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply for ${job.title}`}>
        <form onSubmit={handleApplySubmit} className="space-y-5">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <CompanyAvatar name={job.companyName} logo={job.companyLogo} size="sm" />
            <div>
              <p className="text-sm font-bold text-slate-900">{job.title}</p>
              <p className="text-xs text-slate-500">{job.companyName} · {job.location}</p>
            </div>
          </div>

          {/* Upload Resume */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Upload Resume (PDF, DOC, DOCX — max 5 MB)</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-5 cursor-pointer bg-slate-50 transition">
              <Upload className="h-6 w-6 text-slate-400 mb-1.5" />
              <span className="text-sm font-semibold text-slate-700">
                {resumeFile ? resumeFile.name : 'Click to upload a new resume'}
              </span>
              <span className="text-xs text-slate-400 mt-0.5">
                {resumeFile ? `${(resumeFile.size / 1024).toFixed(0)} KB selected` : 'PDF, DOC or DOCX'}
              </span>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) => setResumeFile(e.target.files[0] || null)}
              />
            </label>
          </div>

          {/* Or pick saved uploaded resume */}
          {!resumeFile && user?.uploadedResumes?.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Or select from your uploaded resumes</label>
              <div className="space-y-2">
                {user.uploadedResumes.map((r) => (
                  <label
                    key={r._id}
                    className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer text-sm ${
                      selectedResumeUrl === r.fileUrl ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="savedResume"
                      checked={selectedResumeUrl === r.fileUrl}
                      onChange={() => setSelectedResumeUrl(r.fileUrl)}
                    />
                    <FileText className="h-4 w-4 text-blue-600 shrink-0" />
                    <span className="truncate font-medium text-slate-800">{r.title}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <Textarea
            label="Cover Letter (Optional)"
            rows={4}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Briefly share why you are a strong fit for this position..."
          />

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button type="submit" variant="accent" loading={submitting}>Submit Application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default JobDetails;
