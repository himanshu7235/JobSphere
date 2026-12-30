import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Target, Users, ArrowRight } from 'lucide-react';
import { Button } from '../components/common/UI';

const About = () => (
  <div>
    <section className="bg-slate-900 text-white py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-300 mb-3">About JobSphere</p>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Your Career. Your Opportunity.</h1>
        <p className="mt-5 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          JobSphere is a modern full-stack career platform built to connect ambitious talent with forward-thinking companies — cleanly, transparently, and without clutter.
        </p>
      </div>
    </section>

    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {[
          { icon: ShieldCheck, title: 'Verified Roles', desc: 'Every job listing and company profile is curated through our admin review panel.' },
          { icon: Zap, title: 'Fast Applications', desc: 'Upload your resume once, apply in seconds, and prevent duplicate submissions.' },
          { icon: Target, title: 'Live Tracking', desc: 'Transparent application statuses from Pending to Selected right in your dashboard.' },
          { icon: Users, title: 'Built for Growth', desc: 'Interactive resume builder with multiple templates and instant PDF downloads.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">{title}</h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Ready to explore open roles?</h2>
          <p className="text-sm text-slate-500 mt-1">Discover curated positions or craft a standout resume today.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/jobs"><Button variant="accent">Browse Jobs <ArrowRight className="h-4 w-4" /></Button></Link>
          <Link to="/contact"><Button variant="outline">Contact Team</Button></Link>
        </div>
      </div>
    </section>
  </div>
);

export default About;
