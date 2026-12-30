import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Github, Linkedin, Twitter, Mail } from 'lucide-react';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto print:hidden">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2.5 text-white">
            <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="text-lg font-extrabold tracking-tight">JobSphere</span>
          </Link>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            Your Career. Your Opportunity. Connect with verified hiring teams, build standout resumes, and track every application in one place.
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {[
              { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
              { icon: Twitter, href: 'https://x.com', label: 'Twitter' },
              { icon: Github, href: 'https://github.com', label: 'GitHub' },
              { icon: Mail, href: 'mailto:hello@jobsphere.com', label: 'Email' },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="h-9 w-9 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-300 hover:text-white flex items-center justify-center transition"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">For Candidates</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><Link to="/jobs" className="hover:text-white transition">Find Jobs</Link></li>
            <li><Link to="/companies" className="hover:text-white transition">Top Companies</Link></li>
            <li><Link to="/resume-builder" className="hover:text-white transition">Resume Builder</Link></li>
            <li><Link to="/dashboard" className="hover:text-white transition">Candidate Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Company</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li><Link to="/about" className="hover:text-white transition">About JobSphere</Link></li>
            <li><Link to="/contact" className="hover:text-white transition">Contact Us</Link></li>
            <li><Link to="/register" className="hover:text-white transition">Create Account</Link></li>
            <li><Link to="/admin/login" className="hover:text-white transition">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Contact</h4>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>Bengaluru, Karnataka, India</li>
            <li>hello@jobsphere.com</li>
            <li>+91 80 4123 9876</li>
          </ul>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} JobSphere. All rights reserved.</p>
        <p>Built with the MERN Stack · React, Node.js, Express & MongoDB</p>
      </div>
    </div>
  </footer>
);

export default Footer;
