import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { FileSignature, Copy, Check, Sparkles, Mail, FileText } from "lucide-react";

export const Generators: React.FC = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<"cover-letter" | "email">("cover-letter");
  
  // State for Cover Letter
  const [clResumeId, setClResumeId] = useState("");
  const [clCompany, setClCompany] = useState("");
  const [clRole, setClRole] = useState("");
  const [clJd, setClJd] = useState("");
  const [clTone, setClTone] = useState("Professional");
  const [clResult, setClResult] = useState<any>(null);

  // State for Email
  const [emailType, setEmailType] = useState("Application");
  const [emailCompany, setEmailCompany] = useState("");
  const [emailRole, setEmailRole] = useState("");
  const [emailDetails, setEmailDetails] = useState("");
  const [emailResult, setEmailResult] = useState<any>(null);

  const [copied, setCopied] = useState(false);

  // Queries
  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  // Mutations
  const clMutation = useMutation({
    mutationFn: api.generateCoverLetter,
    onSuccess: (data) => {
      setClResult(data);
      toast.success("Cover letter generated!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to generate cover letter.");
    },
  });

  const emailMutation = useMutation({
    mutationFn: api.generateEmail,
    onSuccess: (data) => {
      setEmailResult(data);
      toast.success("Email template generated!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to generate email.");
    },
  });

  const handleClSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clResumeId) {
      toast.error("Please select a resume profile.");
      return;
    }
    if (!clCompany || !clRole) {
      toast.error("Please enter company and role.");
      return;
    }
    clMutation.mutate({
      resume_id: parseInt(clResumeId),
      company_name: clCompany,
      job_role: clRole,
      job_description: clJd,
      tone: clTone,
    });
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailCompany || !emailRole) {
      toast.error("Please enter company and role.");
      return;
    }
    emailMutation.mutate({
      email_type: emailType,
      company_name: emailCompany,
      job_role: emailRole,
      details: emailDetails,
    });
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Writers & Generators</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Draft customized cover letters and emails to follow up on applications.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-6">
        <button
          onClick={() => setActiveTab("cover-letter")}
          className={`pb-3 font-semibold text-sm transition border-b-2 -mb-[2px] ${
            activeTab === "cover-letter"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Cover Letter Generator
        </button>
        <button
          onClick={() => setActiveTab("email")}
          className={`pb-3 font-semibold text-sm transition border-b-2 -mb-[2px] ${
            activeTab === "email"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Email Template Builder
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Panel */}
        <div className="lg:col-span-1">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            {activeTab === "cover-letter" ? (
              /* Cover letter config form */
              <form onSubmit={handleClSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Source Resume Profile
                  </label>
                  <select
                    value={clResumeId}
                    onChange={(e) => setClResumeId(e.target.value)}
                    required
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  >
                    <option value="">
                      {resumes.length > 0 ? "-- Choose Profile --" : "-- No Resumes Uploaded --"}
                    </option>
                    {resumes.map((res: any) => (
                      <option key={res.id} value={res.id}>
                        {res.filename}
                      </option>
                    ))}
                  </select>
                  {resumes.length === 0 && (
                    <p className="text-xs text-amber-500 font-medium pt-1">
                      ⚠️ No resume found. Please <a href="/resumes" className="underline font-bold text-amber-400">upload a resume here</a> first!
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. OpenAI"
                    value={clCompany}
                    onChange={(e) => setClCompany(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Target Role
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Developer"
                    value={clRole}
                    onChange={(e) => setClRole(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Writer Tone
                  </label>
                  <select
                    value={clTone}
                    onChange={(e) => setClTone(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  >
                    <option value="Professional">Professional (Formal & polished)</option>
                    <option value="Friendly">Friendly (Casual & enthusiastic)</option>
                    <option value="Formal">Formal (Standard corporate)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Job Description (Optional)
                  </label>
                  <textarea
                    placeholder="Paste JD requirements to match qualifications..."
                    rows={4}
                    value={clJd}
                    onChange={(e) => setClJd(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={clMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-bold rounded-xl transition shadow disabled:opacity-50"
                >
                  {clMutation.isPending ? (
                    <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                  ) : (
                    "Draft Cover Letter"
                  )}
                </button>
              </form>
            ) : (
              /* Email config form */
              <form onSubmit={handleEmailSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Email Category
                  </label>
                  <select
                    value={emailType}
                    onChange={(e) => setEmailType(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  >
                    <option value="Application">Job Application Email</option>
                    <option value="Follow-up">Follow-up Email</option>
                    <option value="Thank You">Thank You Email</option>
                    <option value="Confirmation">Interview Confirmation</option>
                    <option value="Offer Acceptance">Offer Acceptance</option>
                    <option value="Offer Rejection">Offer Rejection</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Amazon"
                    value={emailCompany}
                    onChange={(e) => setEmailCompany(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Job Role
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cloud Solutions Architect"
                    value={emailRole}
                    onChange={(e) => setEmailRole(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Context Details (Optional)
                  </label>
                  <textarea
                    placeholder="Add interview time, contact names, or reasons for rejection..."
                    rows={4}
                    value={emailDetails}
                    onChange={(e) => setEmailDetails(e.target.value)}
                    className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={emailMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-bold rounded-xl transition shadow disabled:opacity-50"
                >
                  {emailMutation.isPending ? (
                    <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                  ) : (
                    "Build Email Draft"
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2">
          {activeTab === "cover-letter" ?
            /* Cover letter review */
            clMutation.isPending ? (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <Sparkles className="w-12 h-12 text-muted-foreground animate-pulse" />
                <h3 className="font-bold text-lg">Writing Cover Letter...</h3>
                <p className="text-sm text-muted-foreground text-center max-w-sm mt-1">
                  We are reading your skills, mapping experience metrics, and formulating the cover letter copy.
                </p>
              </div>
            ) : clResult ? (
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-border">
                  <h2 className="font-bold text-base flex items-center gap-2">
                    <FileSignature className="w-5 h-5 text-indigo-500" />
                    Generated Cover Letter
                  </h2>
                  <button
                    onClick={() => handleCopy(clResult.content)}
                    className="flex items-center gap-1.5 text-xs text-indigo-500 font-semibold"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    Copy Document
                  </button>
                </div>
                <div className="text-sm leading-relaxed text-muted-foreground bg-secondary/30 p-6 rounded-xl overflow-y-auto max-h-[500px] whitespace-pre-wrap font-mono">
                  {clResult.content}
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
                <FileText className="w-10 h-10 text-muted/60 mb-2" />
                <span className="text-base font-semibold text-muted-foreground">
                  Cover letter draft will display here
                </span>
                <p className="text-sm text-muted-foreground max-w-xs mt-1">
                  Fill out company and target roles to trigger drafting.
                </p>
              </div>
            )
          :
            /* Email review */
            emailMutation.isPending ? (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] space-y-4">
                <Sparkles className="w-12 h-12 text-muted-foreground animate-pulse" />
                <h3 className="font-bold text-lg">Writing Email Draft...</h3>
                <p className="text-sm text-muted-foreground text-center max-w-sm mt-1">
                  Formulating template based on details.
                </p>
              </div>
            ) : emailResult ? (
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-border">
                  <h2 className="font-bold text-base flex items-center gap-2">
                    <Mail className="w-5 h-5 text-indigo-500" />
                    Generated Email Template
                  </h2>
                  <button
                    onClick={() => handleCopy(emailResult.content)}
                    className="flex items-center gap-1.5 text-xs text-indigo-500 font-semibold"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    Copy Text
                  </button>
                </div>
                <div className="text-sm leading-relaxed text-muted-foreground bg-secondary/30 p-6 rounded-xl overflow-y-auto max-h-[500px] whitespace-pre-wrap font-mono">
                  {emailResult.content}
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
                <Mail className="w-10 h-10 text-muted/60 mb-2" />
                <span className="text-base font-semibold text-muted-foreground">
                  Email template draft will display here
                </span>
                <p className="text-sm text-muted-foreground max-w-xs mt-1">
                  Fill out company and target roles to trigger drafting.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
  );
};
export default Generators;
