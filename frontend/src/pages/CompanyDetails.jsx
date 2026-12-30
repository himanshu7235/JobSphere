import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Globe, Users, Calendar, CheckCircle2, Briefcase } from 'lucide-react';
import api from '../services/api';
import JobCard from '../components/common/JobCard';
import { Button, CompanyAvatar, EmptyState, Spinner } from '../components/common/UI';

const CompanyDetails = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/companies/${id}`)
      .then(({ data }) => {
        setCompany(data.company);
        setJobs(data.jobs);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading company profile..." />;
  if (!company) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Company not found</h2>
        <Link to="/companies" className="inline-block mt-6"><Button>Back to Companies</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/companies" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Companies
      </Link>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs mb-8">
        <div className="h-28 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900" />
        <div className="px-6 sm:px-8 pb-8 -mt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="p-1 bg-white rounded-2xl shadow-md">
                <CompanyAvatar name={company.name} logo={company.logo} size="lg" />
              </div>
              <div className="pb-1">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{company.name}</h1>
                <p className="text-sm font-medium text-blue-600">{company.industry}</p>
              </div>
            </div>
            {company.website && (
              <a
                href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Globe className="h-4 w-4" /> Visit Website
              </a>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-5 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4 text-slate-400" /> {company.location}</span>
            <span className="inline-flex items-center gap-1.5"><Users className="h-4 w-4 text-slate-400" /> {company.size}</span>
            {company.founded && (
              <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4 text-slate-400" /> Founded {company.founded}</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-3">About {company.name}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{company.description || 'No description provided yet.'}</p>
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-slate-900 mb-4">Open Positions ({jobs.length})</h2>
            {jobs.length === 0 ? (
              <EmptyState icon={Briefcase} title="No open positions right now" description="Check back soon for new roles at this company." />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((job) => (
                  <JobCard key={job._id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          {company.hiringSteps?.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Hiring Process</h3>
              <ol className="space-y-4">
                {company.hiringSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{step.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {company.benefits?.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Benefits</h3>
              <ul className="space-y-2.5">
                {company.benefits.map((b, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" /> {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default CompanyDetails;
