import React from 'react';
import { Loader2, X } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  type = 'button',
  ...props
}) => {
  const variants = {
    primary: 'bg-slate-900 text-white hover:bg-slate-800 border border-slate-900 shadow-xs',
    accent: 'bg-blue-600 text-white hover:bg-blue-700 border border-blue-600 shadow-xs',
    outline: 'bg-white text-slate-800 hover:bg-slate-50 border border-slate-300',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100 border border-transparent',
    danger: 'bg-red-600 text-white hover:bg-red-700 border border-red-600',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-lg',
    lg: 'px-6 py-3 text-sm rounded-xl',
  };

  return (
    <button
      type={type}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
};

export const Input = ({ label, error, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>}
    <input
      className={`w-full rounded-lg border ${
        error ? 'border-red-400 focus:ring-red-200' : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
      } bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-3 transition ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

export const Textarea = ({ label, error, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>}
    <textarea
      className={`w-full rounded-lg border ${
        error ? 'border-red-400 focus:ring-red-200' : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
      } bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-3 transition ${className}`}
      {...props}
    />
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
);

export const Select = ({ label, children, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>}
    <select
      className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-3 focus:ring-blue-100 transition ${className}`}
      {...props}
    >
      {children}
    </select>
  </div>
);

export const StatusBadge = ({ status }) => {
  const styles = {
    Pending: 'bg-amber-50 text-amber-800 border-amber-200',
    Reviewed: 'bg-blue-50 text-blue-800 border-blue-200',
    Shortlisted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Selected: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    closed: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[status] || 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status}
    </span>
  );
};

export const CompanyAvatar = ({ name = 'C', logo, size = 'md' }) => {
  const dims = {
    sm: 'h-9 w-9 text-xs rounded-lg',
    md: 'h-12 w-12 text-base rounded-xl',
    lg: 'h-16 w-16 text-xl rounded-2xl',
  };
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  if (logo) {
    return (
      <img
        src={resolveAssetUrl(logo)}
        alt={name}
        className={`${dims[size]} object-cover border border-slate-200 bg-white shrink-0`}
      />
    );
  }
  return (
    <div
      className={`${dims[size]} bg-slate-900 text-white font-bold flex items-center justify-center shrink-0 tracking-tight`}
    >
      {initials || 'JS'}
    </div>
  );
};

export const Spinner = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-500">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
    <p className="text-sm font-medium">{text}</p>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="bg-white border border-dashed border-slate-300 rounded-2xl px-6 py-14 text-center">
    {Icon && (
      <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center">
        <Icon className="h-6 w-6" />
      </div>
    )}
    <h3 className="text-base font-bold text-slate-900">{title}</h3>
    {description && <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Modal = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`bg-white rounded-2xl shadow-2xl border border-slate-200 w-full ${maxWidth} my-8 overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
