import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Building2, Users } from 'lucide-react';
import api from '../services/api';
import { CompanyAvatar, EmptyState, Spinner } from '../components/common/UI';

const Companies = () => {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/companies', { params: search ? { search } : {} });
        setCompanies(data.companies);
      } finally {
        setLoading(false);
      }
    };
    const timer = setTimeout(load, 200);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Top Hiring Companies</h1>
          <p className="text-sm text-slate-500 mt-1">Explore verified teams, culture, hiring process, and open roles.</p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies or industries..."
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {loading ? (
        <Spinner text="Loading companies..." />
      ) : companies.length === 0 ? (
        <EmptyState icon={Building2} title="No companies found" description="Try a different search query." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((c) => (
            <Link
              key={c._id}
              to={`/companies/${c._id}`}
              className="group bg-white border border-slate-200 rounded-2xl p-6 hover:border-blue-300 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CompanyAvatar name={c.name} logo={c.logo} size="md" />
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition truncate">
                        {c.name}
                      </h2>
                      <p className="text-xs font-medium text-slate-500">{c.industry}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold shrink-0">
                    {c.openJobs} open
                  </span>
                </div>
                <p className="mt-4 text-sm text-slate-600 line-clamp-3 leading-relaxed">{c.description}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {c.location}</span>
                <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {c.size}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Companies;
