import React, { useEffect, useState } from 'react';
import { Download, Plus, Save, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button, Input, Select, Textarea } from '../components/common/UI';

const emptyResume = {
  title: 'My Professional Resume',
  template: 'executive',
  personalInfo: { fullName: '', jobTitle: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '' },
  summary: '',
  skills: [],
  education: [],
  experience: [],
  projects: [],
  certifications: [],
  achievements: [],
};

const ResumeBuilder = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [resume, setResume] = useState(emptyResume);
  const [resumeId, setResumeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [skillsText, setSkillsText] = useState('');

  useEffect(() => {
    api.get('/resumes').then(({ data }) => {
      if (data.resumes.length) {
        const r = data.resumes[0];
        setResume(r);
        setResumeId(r._id);
        setSkillsText(r.skills?.join(', ') || '');
      } else {
        setResume((r) => ({
          ...r,
          personalInfo: {
            ...r.personalInfo,
            fullName: user?.name || '',
            email: user?.email || '',
            phone: user?.phone || '',
            location: user?.location || '',
            linkedin: user?.linkedin || '',
            github: user?.github || '',
          },
        }));
      }
    }).catch(() => toast.error('Could not load saved resume'));
  }, [user, toast]);

  const setPersonal = (key, value) => setResume((r) => ({ ...r, personalInfo: { ...r.personalInfo, [key]: value } }));

  const saveResume = async () => {
    setSaving(true);
    try {
      const payload = { ...resume, skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean) };
      const { data } = resumeId
        ? await api.put(`/resumes/${resumeId}`, payload)
        : await api.post('/resumes', payload);
      setResume(data.resume);
      setResumeId(data.resume._id);
      toast.success('Resume saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save resume');
    } finally {
      setSaving(false);
    }
  };

  const deleteResume = async () => {
    if (!resumeId || !window.confirm('Delete this resume?')) return;
    try {
      await api.delete(`/resumes/${resumeId}`);
      setResume(emptyResume);
      setResumeId(null);
      setSkillsText('');
      toast.success('Resume deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete resume');
    }
  };

  const updateSection = (section, index, key, value) => {
    setResume((r) => ({
      ...r,
      [section]: r[section].map((item, i) => i === index ? { ...item, [key]: value } : item),
    }));
  };
  const addSection = (section, item) => setResume((r) => ({ ...r, [section]: [...r[section], item] }));
  const removeSection = (section, index) => setResume((r) => ({ ...r, [section]: r[section].filter((_, i) => i !== index) }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Resume Studio</p><h1 className="text-3xl font-extrabold text-slate-900">ATS Resume Builder</h1></div>
        <div className="flex gap-2">
          {resumeId && <Button variant="outline" onClick={deleteResume}><Trash2 className="h-4 w-4" /> Delete</Button>}
          <Button onClick={() => window.print()} variant="outline"><Download className="h-4 w-4" /> Export PDF</Button>
          <Button variant="accent" onClick={saveResume} loading={saving}><Save className="h-4 w-4" /> Save</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-5 print:hidden">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h2 className="font-bold">Resume Details</h2>
            <div className="grid sm:grid-cols-2 gap-3"><Input label="Resume Title" value={resume.title} onChange={(e) => setResume({...resume,title:e.target.value})}/><Select label="Template" value={resume.template} onChange={(e) => setResume({...resume,template:e.target.value})}><option value="executive">Executive</option><option value="modern">Modern</option><option value="minimal">Minimal</option></Select></div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="font-bold">Personal Information</h2>
            <div className="grid sm:grid-cols-2 gap-3">{[
              ['fullName','Full Name'],['jobTitle','Job Title'],['email','Email'],['phone','Phone'],['location','Location'],['website','Website'],['linkedin','LinkedIn'],['github','GitHub']
            ].map(([key,label]) => <Input key={key} label={label} value={resume.personalInfo[key]||''} onChange={(e)=>setPersonal(key,e.target.value)}/>)}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"><h2 className="font-bold">Professional Summary</h2><Textarea rows={5} value={resume.summary} onChange={(e)=>setResume({...resume,summary:e.target.value})}/></div>
          <div className="bg-white border border-slate-200 rounded-xl p-5"><Input label="Skills (comma separated)" value={skillsText} onChange={(e)=>setSkillsText(e.target.value)} /></div>

          {[
            ['experience','Experience',{company:'',role:'',location:'',startDate:'',endDate:'',description:''}],
            ['education','Education',{institution:'',degree:'',fieldOfStudy:'',startDate:'',endDate:'',score:''}],
            ['projects','Projects',{name:'',technologies:'',link:'',description:''}],
          ].map(([section,label,empty]) => (
            <div key={section} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex justify-between"><h2 className="font-bold">{label}</h2><button type="button" onClick={()=>addSection(section,empty)} className="text-sm font-semibold text-blue-600 flex items-center gap-1"><Plus className="h-4 w-4"/> Add</button></div>
              {resume[section].map((item,index)=>(
                <div key={index} className="border-t border-slate-100 pt-3 space-y-2">
                  <button type="button" onClick={()=>removeSection(section,index)} className="float-right text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4"/></button>
                  <div className="grid sm:grid-cols-2 gap-2 pr-7">{Object.keys(empty).map((key)=><Input key={key} label={key.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())} value={item[key]||''} onChange={(e)=>updateSection(section,index,key,e.target.value)}/>)}</div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div id="resume-print-area" className="bg-white border border-slate-200 rounded-xl min-h-[850px] p-10 shadow-sm">
          <div className="border-b-2 border-slate-900 pb-5">
            <h2 className="text-3xl font-extrabold text-slate-900">{resume.personalInfo.fullName || 'Your Name'}</h2>
            <p className="text-blue-700 font-semibold mt-1">{resume.personalInfo.jobTitle || 'Professional Title'}</p>
            <p className="text-xs text-slate-600 mt-3 flex flex-wrap gap-x-3">{[resume.personalInfo.email,resume.personalInfo.phone,resume.personalInfo.location,resume.personalInfo.linkedin,resume.personalInfo.github].filter(Boolean).join('  ·  ')}</p>
          </div>
          {resume.summary && <section className="mt-6"><h3 className="text-xs font-bold uppercase tracking-widest border-b pb-1">Professional Summary</h3><p className="text-sm leading-relaxed mt-3 text-slate-700">{resume.summary}</p></section>}
          {skillsText && <section className="mt-6"><h3 className="text-xs font-bold uppercase tracking-widest border-b pb-1">Skills</h3><p className="text-sm mt-3 text-slate-700">{skillsText}</p></section>}
          {resume.experience.length>0 && <section className="mt-6"><h3 className="text-xs font-bold uppercase tracking-widest border-b pb-1">Experience</h3>{resume.experience.map((x,i)=><div key={i} className="mt-3"><div className="flex justify-between gap-3"><b className="text-sm">{x.role}</b><span className="text-xs text-slate-500">{x.startDate} - {x.endDate}</span></div><p className="text-xs text-slate-600">{x.company} · {x.location}</p><p className="text-sm mt-1 whitespace-pre-line text-slate-700">{x.description}</p></div>)}</section>}
          {resume.education.length>0 && <section className="mt-6"><h3 className="text-xs font-bold uppercase tracking-widest border-b pb-1">Education</h3>{resume.education.map((x,i)=><div key={i} className="mt-3"><div className="flex justify-between"><b className="text-sm">{x.degree} {x.fieldOfStudy}</b><span className="text-xs text-slate-500">{x.startDate} - {x.endDate}</span></div><p className="text-sm text-slate-600">{x.institution} {x.score && `· ${x.score}`}</p></div>)}</section>}
          {resume.projects.length>0 && <section className="mt-6"><h3 className="text-xs font-bold uppercase tracking-widest border-b pb-1">Projects</h3>{resume.projects.map((x,i)=><div key={i} className="mt-3"><b className="text-sm">{x.name}</b><p className="text-xs text-blue-700">{x.technologies}</p><p className="text-sm mt-1 text-slate-700">{x.description}</p></div>)}</section>}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
