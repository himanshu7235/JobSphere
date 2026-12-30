import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  Code2,
  Palette,
  BarChart3,
  Megaphone,
  Layers,
  Wallet,
  Users,
  Settings2,
  FileText,
  Send,
  CheckCircle2,
  Building2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import JobCard from '../components/common/JobCard';
import { CompanyAvatar, Spinner } from '../components/common/UI';

const categoryMeta = {
  Engineering: { icon: Code2, color: 'bg-blue-50 text-blue-600' },
  Design: { icon: Palette, color: 'bg-indigo-50 text-indigo-600' },
  'Data & AI': { icon: BarChart3, color: 'bg-sky-50 text-sky-600' },
  Product: { icon: Layers, color: 'bg-slate-100 text-slate-800' },
  Marketing: { icon: Megaphone, color: 'bg-amber-50 text-amber-600' },
  Finance: { icon: Wallet, color: 'bg-emerald-50 text-emerald-600' },
  HR: { icon: Users, color: 'bg-rose-50 text-rose-600' },
  Operations: { icon: Settings2, color: 'bg-teal-50 text-teal-600' },
};

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [jobsRes, compRes, catRes] = await Promise.all([
          api.get('/jobs', { params: { featured: 'true' } }),
          api.get('/companies', { params: { featured: 'true' } }),
          api.get('/jobs/categories/stats'),
        ]);
        setFeaturedJobs(jobsRes.data.jobs.slice(0, 6));
        setCompanies(compRes.data.companies.slice(0, 6));
        setCategories(catRes.data.categories);
      } catch {
        toast.error('Could not load home page data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    api
      .get('/saved-jobs')
      .then(({ data }) => setSavedIds(new Set(data.savedJobs.map((s) => s.job._id))))
      .catch(() => {});
  }, [user]);

  const handleToggleSave = async (jobId) => {
    if (!user) {
      toast.info('Please log in to bookmark jobs');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/saved-jobs/${jobId}`);
      setSavedIds((prev) => {
        const next = new Set(prev);
        data.saved ? next.add(jobId) : next.delete(jobId);
        return next;
      });
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update bookmark');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('search', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #2563eb 0%, transparent 45%), radial-gradient(circle at 80% 70%, #3b82f6 0%, transparent 40%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-blue-200 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Your Career. Your Opportunity.
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Discover roles at teams building the future.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Search verified job openings, build ATS-ready resumes with live PDF export, and track every application in one unified career platform.
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-10 max-w-4xl mx-auto bg-white p-2 rounded-2xl shadow-2xl border border-slate-200 flex flex-col md:flex-row gap-2"
          >
            <div className="flex-[1.5] flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-50">
              <Search className="h-5 w-5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Job title, skill, or company..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <div className="flex-1 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-50">
              <MapPin className="h-5 w-5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer shrink-0"
            >
              Search Jobs
            </button>
          </form>

          {/* Popular tags */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400 font-medium">Popular:</span>
            {['React', 'Node.js', 'Remote', 'Internship', 'Product Designer', 'Data'].map((tag) => (
              <button
                key={tag}
                onClick={() => navigate(`/jobs?search=${encodeURIComponent(tag)}`)}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 transition cursor-pointer"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Metrics strip */}
          <div className="mt-14 pt-10 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto text-center">
            {[
              { value: '12+', label: 'Active Listings' },
              { value: '6+', label: 'Verified Companies' },
              { value: '3', label: 'Resume Templates' },
              { value: '100%', label: 'Free for Candidates' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 font-medium mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Browse by Domain</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">Popular Categories</h2>
          </div>
          <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
            View all jobs <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {(categories.length > 0
            ? categories
            : Object.keys(categoryMeta).map((name) => ({ name, count: 0 }))
          ).map((cat) => {
            const meta = categoryMeta[cat.name] || { icon: Building2, color: 'bg-slate-100 text-slate-700' };
            const Icon = meta.icon;
            return (
              <Link
                key={cat.name}
                to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-md transition flex items-center gap-4"
              >
                <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition truncate">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {cat.count} open {cat.count === 1 ? 'role' : 'roles'}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="bg-slate-100/70 border-y border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Handpicked Roles</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">Featured Jobs</h2>
            </div>
            <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
              Explore all openings <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <Spinner text="Loading featured jobs..." />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  isSaved={savedIds.has(job._id)}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Top Hiring Companies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Verified Employers</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">Top Hiring Companies</h2>
          </div>
          <Link to="/companies" className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700">
            Browse all companies <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((company) => (
            <Link
              key={company._id}
              to={`/companies/${company._id}`}
              className="group bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <CompanyAvatar name={company.name} logo={company.logo} size="md" />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition truncate">
                      {company.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{company.industry}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold shrink-0">
                  {company.openJobs} jobs
                </span>
              </div>
              <p className="mt-4 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {company.description}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> {company.location}
                </span>
                <span className="font-semibold text-slate-900 group-hover:text-blue-600">View Profile →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* How JobSphere Works */}
      <section className="bg-white border-y border-slate-200 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Simple Workflow</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">How JobSphere Works</h2>
            <p className="mt-3 text-sm sm:text-base text-slate-500">
              From creating your profile to landing the offer — built to keep your job search organized and fast.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: FileText,
                title: 'Build Your Profile & Resume',
                desc: 'Create an account, showcase your skills and experience, and generate a crisp PDF resume using our live builder.',
              },
              {
                step: '02',
                icon: Send,
                title: 'Search & Apply in Minutes',
                desc: 'Filter openings by location, salary, job type, and experience. Apply directly with your uploaded resume.',
              },
              {
                step: '03',
                icon: CheckCircle2,
                title: 'Track Every Milestone',
                desc: 'Monitor real-time application statuses from Pending and Reviewed through Shortlisted and Selected.',
              },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative bg-slate-50 border border-slate-200 rounded-2xl p-7">
                <div className="flex items-center justify-between mb-5">
                  <div className="h-12 w-12 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-3xl font-extrabold text-slate-200">{step}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="bg-slate-900 rounded-3xl px-8 py-12 lg:px-14 lg:py-16 text-white flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-300 mb-3">
              <ShieldCheck className="h-4 w-4" /> Free Forever for Job Seekers
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to take the next step in your career?
            </h2>
            <p className="mt-3 text-slate-300 text-sm sm:text-base">
              Build your resume in minutes, bookmark your favorite roles, and apply directly to top hiring teams.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center shrink-0">
            <Link
              to="/resume-builder"
              className="px-6 py-3 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-sm font-bold transition"
            >
              Try Resume Builder
            </Link>
            <Link
              to="/register"
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
