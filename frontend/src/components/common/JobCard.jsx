import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Clock, Bookmark, ArrowUpRight } from 'lucide-react';
import { CompanyAvatar } from './UI';

const JobCard = ({ job, isSaved = false, onToggleSave }) => {
  const daysAgo = Math.max(
    0,
    Math.floor((Date.now() - new Date(job.createdAt).getTime()) / (1000 * 60 * 60 * 24))
  );
  const postedLabel = daysAgo === 0 ? 'Today' : daysAgo === 1 ? '1d ago' : `${daysAgo}d ago`;

  return (
    <div className="group bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <CompanyAvatar name={job.companyName} logo={job.companyLogo} size="md" />
            <div className="min-w-0">
              <Link
                to={`/jobs/${job._id}`}
                className="block text-base font-bold text-slate-900 group-hover:text-blue-600 transition truncate"
              >
                {job.title}
              </Link>
              <p className="text-sm text-slate-500 font-medium truncate">{job.companyName}</p>
            </div>
          </div>
          {onToggleSave && (
            <button
              onClick={() => onToggleSave(job._id)}
              title={isSaved ? 'Remove bookmark' : 'Save job'}
              className={`p-2 rounded-lg border transition cursor-pointer shrink-0 ${
                isSaved
                  ? 'bg-blue-50 border-blue-200 text-blue-600'
                  : 'border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 font-medium">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 font-medium">
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
            {job.type}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-semibold">
            {job.workMode}
          </span>
          {job.experienceLevel && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-600 font-medium">
              {job.experienceLevel}
            </span>
          )}
        </div>

        {job.requirements?.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {job.requirements.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md border border-slate-200 text-slate-600"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-slate-900">{job.salary}</p>
          <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
            <Clock className="h-3 w-3" /> {postedLabel}
          </p>
        </div>
        <Link
          to={`/jobs/${job._id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-2 rounded-lg bg-slate-900 text-white hover:bg-blue-600 transition"
        >
          View Details
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
