import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, RotateCcw, Briefcase } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import JobCard from '../components/common/JobCard';
import { Button, EmptyState, Spinner } from '../components/common/UI';

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship'];
const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];
const EXP_LEVELS = ['Fresher', '1-3 Years', '3-5 Years', '5-8 Years', '8+ Years'];
const SALARY_RANGES = [
  { label: 'Any Salary', min: '', max: '' },
  { label: 'Up to ₹10 LPA', min: '0', max: '1000000' },
  { label: '₹10 - ₹20 LPA', min: '1000000', max: '2000000' },
  { label: '₹20 - ₹30 LPA', min: '2000000', max: '3000000' },
  { label: '₹30+ LPA', min: '3000000', max: '' },
];

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedModes, setSelectedModes] = useState([]);
  const [selectedExp, setSelectedExp] = useState([]);
  const [salaryIdx, setSalaryIdx] = useState(0);
  const [sort, setSort] = useState('newest');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [jobs, setJobs] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort };
      if (search.trim()) params.search = search.trim();
      if (location.trim()) params.location = location.trim();
      if (category) params.category = category;
      if (selectedTypes.length) params.type = selectedTypes.join(',');
      if (selectedModes.length) params.workMode = selectedModes.join(',');
      if (selectedExp.length) params.experience = selectedExp.join(',');
      const sal = SALARY_RANGES[salaryIdx];
      if (sal.min) params.minSalary = sal.min;
      if (sal.max) params.maxSalary = sal.max;

      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [search, location, category, selectedTypes, selectedModes, selectedExp, salaryIdx, sort]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  useEffect(() => {
    if (!user) return setSavedIds(new Set());
    api
      .get('/saved-jobs')
      .then(({ data }) => setSavedIds(new Set(data.savedJobs.map((s) => s.job._id))))
      .catch(() => {});
  }, [user]);

  const toggleItem = (list, setter, item) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const resetFilters = () => {
    setSearch('');
    setLocation('');
    setCategory('');
    setSelectedTypes([]);
    setSelectedModes([]);
    setSelectedExp([]);
    setSalaryIdx(0);
    setSort('newest');
    setSearchParams({});
  };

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const FilterPanel = (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900">Filters</h3>
        <button
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-blue-600 focus:outline-none"
        >
          <option value="">All Categories</option>
          {['Engineering', 'Design', 'Product', 'Data & AI', 'Marketing', 'Sales', 'Finance', 'Operations', 'HR'].map(
            (c) => (
              <option key={c} value={c}>
                {c}
              </option>
            )
          )}
        </select>
      </div>

      {/* Job Type */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Job Type</p>
        <div className="space-y-2">
          {JOB_TYPES.map((type) => (
            <label key={type} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedTypes.includes(type)}
                onChange={() => toggleItem(selectedTypes, setSelectedTypes, type)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              {type}
            </label>
          ))}
        </div>
      </div>

      {/* Work Mode */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Work Mode</p>
        <div className="space-y-2">
          {WORK_MODES.map((mode) => (
            <label key={mode} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedModes.includes(mode)}
                onChange={() => toggleItem(selectedModes, setSelectedModes, mode)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              {mode}
            </label>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Experience</p>
        <div className="space-y-2">
          {EXP_LEVELS.map((lvl) => (
            <label key={lvl} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedExp.includes(lvl)}
                onChange={() => toggleItem(selectedExp, setSelectedExp, lvl)}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              {lvl}
            </label>
          ))}
        </div>
      </div>

      {/* Salary */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">Salary Range</p>
        <div className="space-y-2">
          {SALARY_RANGES.map((range, idx) => (
            <label key={range.label} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                name="salary"
                checked={salaryIdx === idx}
                onChange={() => setSalaryIdx(idx)}
                className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              {range.label}
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">Find Your Next Role</h1>
        <p className="text-sm text-slate-500 mt-1">Browse verified job listings across top companies and domains.</p>

        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-2"
        >
          <div className="flex-[1.5] flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-50">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by job title, skill, or company"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <div className="flex-1 flex items-center gap-2.5 px-4 py-2 rounded-xl bg-slate-50">
            <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Bengaluru, Remote)"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <Button type="submit" variant="accent" className="px-6">
            Search
          </Button>
        </form>
      </div>

      <div className="lg:hidden mb-4">
        <Button variant="outline" className="w-full" onClick={() => setShowMobileFilters((v) => !v)}>
          <SlidersHorizontal className="h-4 w-4" />
          {showMobileFilters ? 'Hide Filters' : 'Show Filters'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <aside className={`${showMobileFilters ? 'block' : 'hidden'} lg:block lg:col-span-1 lg:sticky lg:top-24`}>
          {FilterPanel}
        </aside>

        <div className="lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-sm text-slate-600">
              Showing <span className="font-bold text-slate-900">{jobs.length}</span>{' '}
              {jobs.length === 1 ? 'job' : 'jobs'}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-600"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="salary_desc">Salary: High to Low</option>
                <option value="salary_asc">Salary: Low to High</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <Spinner text="Fetching matching jobs..." />
          ) : jobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No matching jobs found"
              description="Try adjusting your keywords, location, or filter selections to discover more openings."
              action={<Button onClick={resetFilters}>Clear All Filters</Button>}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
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
      </div>
    </div>
  );
};

export default Jobs;
