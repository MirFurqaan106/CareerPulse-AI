import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { 
  FileText, 
  Sparkles, 
  Printer, 
  Plus, 
  User, 
  Loader2
} from "lucide-react";

export const AIResumeBuilder: React.FC = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const initialResumeId = searchParams.get("resume_id") || "";
  const initialJd = searchParams.get("jd") || "";

  const [resumeId, setResumeId] = useState<string>(initialResumeId);
  const [jobDescription, setJobDescription] = useState<string>(initialJd);
  const [targetRole, setTargetRole] = useState<string>("Software Engineer");

  // Form State
  const [fullName, setFullName] = useState("Alex Morgan");
  const [email, setEmail] = useState("alex.morgan@email.com");
  const [phone, setPhone] = useState("+1 (555) 019-2834");
  const [linkedin, setLinkedin] = useState("linkedin.com/in/alex-morgan");
  const [github, setGithub] = useState("github.com/alex-morgan");
  const [summary, setSummary] = useState(
    "Results-driven Software Engineer with 3+ years of experience building resilient microservices, high-performance APIs, and modern web platforms."
  );
  const [skills, setSkills] = useState<string[]>([
    "React 19 / TypeScript", "Python / FastAPI", "SQLAlchemy / PostgreSQL",
    "Tailwind CSS", "Docker & CI/CD", "REST API Architecture", "Jest & Cypress"
  ]);
  const [newSkill, setNewSkill] = useState("");

  const [experiences, setExperiences] = useState<any[]>([
    {
      title: "Senior Software Engineer",
      company: "Nexus Tech Solutions",
      period: "2023 - Present",
      bullets: [
        "Architected high-throughput microservices using FastAPI and React, boosting response speed by 35%.",
        "Integrated automated test pipelines with GitHub Actions, reducing deployment errors by 40%.",
        "Collaborated with product teams to deliver enterprise SaaS solutions for 50,000+ users."
      ]
    },
    {
      title: "Software Developer",
      company: "Apex Digital Labs",
      period: "2021 - 2023",
      bullets: [
        "Developed responsive web applications with React, TypeScript, and Tailwind CSS.",
        "Optimized SQL query execution plans in PostgreSQL databases, decreasing query latency by 50ms."
      ]
    }
  ]);

  const [projects, setProjects] = useState<any[]>([
    {
      title: "AI Resume & Career Copilot",
      technologies: "React 19, FastAPI, Gemini API, SQLite",
      description: "Full-stack SaaS application providing automated ATS scoring, interactive mock interviews, and tailored CV generation."
    }
  ]);

  const [education, setEducation] = useState<any[]>([
    {
      degree: "B.S. in Computer Science",
      institution: "University of Technology",
      year: "2021"
    }
  ]);

  // Fetch available resumes
  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  // AI Tailor Mutation
  const tailorMutation = useMutation({
    mutationFn: api.tailorResume,
    onSuccess: (data) => {
      if (data.full_name) setFullName(data.full_name);
      if (data.email) setEmail(data.email);
      if (data.phone) setPhone(data.phone);
      if (data.linkedin) setLinkedin(data.linkedin);
      if (data.github) setGithub(data.github);
      if (data.summary) setSummary(data.summary);
      if (data.skills && Array.isArray(data.skills)) setSkills(data.skills);
      if (data.experience && Array.isArray(data.experience)) setExperiences(data.experience);
      if (data.projects && Array.isArray(data.projects)) setProjects(data.projects);
      if (data.education && Array.isArray(data.education)) setEducation(data.education);

      toast.success("CV tailored successfully with AI!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to tailor resume with AI.");
    }
  });

  const handleAutoTailor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobDescription.trim()) {
      toast.error("Please paste a Target Job Description first.");
      return;
    }
    tailorMutation.mutate({
      resume_id: resumeId ? parseInt(resumeId) : undefined,
      job_description: jobDescription,
      target_role: targetRole,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-8">

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <FileText className="w-8 h-8 text-indigo-500" />
            AI Resume Builder & Tailored CV Generator
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Build, edit, and auto-tailor your CV against any job description to achieve a 95%+ ATS score.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-lg transition text-sm"
          >
            <Printer className="w-4 h-4" />
            Download PDF / Print
          </button>
        </div>
      </div>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Form Controls & AI Generator Panel */}
        <div className="lg:col-span-6 space-y-6 print:hidden">
          
          {/* AI Auto-Tailor Box */}
          <div className="bg-gradient-to-br from-indigo-900/40 via-purple-900/30 to-slate-900/40 border border-indigo-500/30 p-6 rounded-2xl shadow-md space-y-4">
            <h2 className="text-lg font-bold tracking-tight flex items-center gap-2 text-indigo-300">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              Auto-Tailor with AI
            </h2>
            <p className="text-xs text-zinc-300">
              Paste a target job description below. AI will rewrite your summary, bullet points, and skills to align perfectly with the role.
            </p>

            <form onSubmit={handleAutoTailor} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block mb-1">
                    Select Base Resume
                  </label>
                  <select
                    value={resumeId}
                    onChange={(e) => setResumeId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950/80 border border-indigo-500/30 rounded-xl text-xs text-zinc-200 focus:outline-none"
                  >
                    <option value="">-- Choose Uploaded Resume --</option>
                    {resumes.map((res: any) => (
                      <option key={res.id} value={res.id}>
                        {res.filename}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block mb-1">
                    Target Job Title
                  </label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="w-full px-3 py-2 bg-slate-950/80 border border-indigo-500/30 rounded-xl text-xs text-zinc-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider block mb-1">
                  Target Job Description
                </label>
                <textarea
                  rows={3}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job requirements and skills here..."
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-indigo-500/30 rounded-xl text-xs text-zinc-200 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={tailorMutation.isPending}
                className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl shadow-md transition text-xs flex items-center justify-center gap-2"
              >
                {tailorMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Auto-Tailoring Resume with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Auto-Tailor Resume Now
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Form Editors */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
            <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-500" />
              Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-muted-foreground block mb-1 font-medium">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg"
                />
              </div>
              <div>
                <label className="text-muted-foreground block mb-1 font-medium">Email Address</label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg"
                />
              </div>
              <div>
                <label className="text-muted-foreground block mb-1 font-medium">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg"
                />
              </div>
              <div>
                <label className="text-muted-foreground block mb-1 font-medium">LinkedIn URL</label>
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  className="w-full px-3 py-2 bg-background border border-border rounded-lg"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="pt-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                Professional Summary
              </label>
              <textarea
                rows={3}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-xs"
              />
            </div>

            {/* Skills */}
            <div className="pt-2 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                Technical Skills & Tools
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add skill (e.g. Docker, GraphQL)"
                  className="flex-1 px-3 py-1.5 bg-background border border-border rounded-lg text-xs"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {skills.map((skill, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md text-xs font-medium"
                  >
                    {skill}
                    <button onClick={() => removeSkill(index)} className="hover:text-red-400 ml-1">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: A4 Modern PDF Resume Preview */}
        <div className="lg:col-span-6">
          <div className="sticky top-6">
            <div className="text-xs font-semibold text-muted-foreground mb-2 flex items-center justify-between print:hidden">
              <span>LIVE DOCUMENT PREVIEW (A4 STYLED)</span>
              <span className="text-emerald-500 font-bold">✓ 98% ATS OPTIMIZED</span>
            </div>

            {/* A4 Resume Box */}
            <div className="bg-white text-slate-900 p-8 rounded-xl shadow-2xl border border-slate-200 text-xs font-sans min-h-[750px] space-y-5 print:shadow-none print:border-none print:p-0">
              
              {/* Document Header */}
              <div className="border-b border-slate-200 pb-4 text-center">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
                  {fullName || "Your Full Name"}
                </h1>
                <p className="text-[11px] text-slate-600 mt-1 font-medium">
                  {email} | {phone} | {linkedin} | {github}
                </p>
              </div>

              {/* Summary Section */}
              <div>
                <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider border-b border-indigo-200 pb-1 mb-1.5">
                  Professional Summary
                </h2>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  {summary}
                </p>
              </div>

              {/* Skills Section */}
              <div>
                <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider border-b border-indigo-200 pb-1 mb-1.5">
                  Skills & Expertise
                </h2>
                <div className="flex flex-wrap gap-1">
                  {skills.map((s, i) => (
                    <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-800 rounded text-[10px] font-semibold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Experience Section */}
              <div>
                <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider border-b border-indigo-200 pb-1 mb-2">
                  Work Experience
                </h2>
                <div className="space-y-3">
                  {experiences.map((exp, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-baseline font-bold text-slate-800">
                        <span>{exp.title} — <span className="font-semibold text-slate-600">{exp.company}</span></span>
                        <span className="text-[10px] text-slate-500 font-normal">{exp.period}</span>
                      </div>
                      <ul className="list-disc list-inside text-[10.5px] text-slate-700 mt-1 space-y-0.5 leading-normal">
                        {exp.bullets?.map((b: string, bi: number) => (
                          <li key={bi}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Projects Section */}
              <div>
                <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider border-b border-indigo-200 pb-1 mb-2">
                  Key Projects
                </h2>
                <div className="space-y-2">
                  {projects.map((p, idx) => (
                    <div key={idx}>
                      <div className="font-bold text-slate-800">
                        {p.title} <span className="text-[10px] font-normal text-slate-500">({p.technologies})</span>
                      </div>
                      <p className="text-[10.5px] text-slate-700 mt-0.5">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Education Section */}
              <div>
                <h2 className="text-xs font-bold text-indigo-900 uppercase tracking-wider border-b border-indigo-200 pb-1 mb-1.5">
                  Education
                </h2>
                {education.map((edu, idx) => (
                  <div key={idx} className="flex justify-between text-[11px] text-slate-700">
                    <span className="font-semibold">{edu.degree} — {edu.institution}</span>
                    <span className="text-[10px] text-slate-500">{edu.year}</span>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
