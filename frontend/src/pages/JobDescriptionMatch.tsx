import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { Brain, CheckCircle2, XCircle, Briefcase, Award, Sparkles } from "lucide-react";

export const JobDescriptionMatch: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [resumeId, setResumeId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jdText, setJdText] = useState("");
  const [report, setReport] = useState<any>(null);

  // Queries
  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  // Mutation
  const matchMutation = useMutation({
    mutationFn: (data: { id: number; formData: FormData }) =>
      api.matchJobDescription(data.id, data.formData),
    onSuccess: (data) => {
      setReport(data);
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success("Job description match report generated!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to calculate job match.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeId) {
      toast.error("Please select a resume.");
      return;
    }
    if (!title || !company || !jdText) {
      toast.error("Please fill in the Job Title, Company, and Job Description.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("company", company);
    formData.append("jd_text", jdText);

    matchMutation.mutate({
      id: parseInt(resumeId),
      formData,
    });
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Job Description Matching</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Paste a target job description to verify missing skills and optimize keywords.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Select Resume */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Select Resume
                </label>
                <select
                  value={resumeId}
                  onChange={(e) => setResumeId(e.target.value)}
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

              {/* Job Title */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Target Job Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                />
              </div>

              {/* Company */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                />
              </div>

              {/* Job Description Text */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Paste Job Description
                </label>
                <textarea
                  required
                  placeholder="Paste the full job requirements, skills, and details..."
                  rows={8}
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm resize-none"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={matchMutation.isPending}
                className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-bold rounded-xl transition disabled:opacity-50"
              >
                {matchMutation.isPending ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                ) : (
                  "Compare & Match"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Results panel */}
        <div className="lg:col-span-2 space-y-6">
          {matchMutation.isPending ? (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] space-y-4">
              <Brain className="w-12 h-12 text-muted-foreground animate-bounce" />
              <div className="text-center">
                <h3 className="font-bold text-lg">Comparing Resume & Job Description...</h3>
                <p className="text-sm text-muted-foreground max-w-sm mt-1">
                  We are looking for matching keywords, checking required experience years, and grading qualifications.
                </p>
              </div>
            </div>
          ) : report ? (
            <div className="space-y-6">
              {/* Top Score summary */}
              <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center gap-6 justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 flex items-center justify-center font-bold text-2xl text-indigo-600 dark:text-indigo-400">
                    {report.scores?.overall_score || 0}%
                  </div>
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">Job Match Percentage</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      ATS compatibility comparison score.
                    </p>
                  </div>
                </div>

                <a
                  href={`/builder?resume_id=${resumeId}&jd=${encodeURIComponent(jdText)}`}
                  className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-xs rounded-xl shadow-md transition flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Build Tailored CV with AI
                </a>
              </div>

              {/* Subscores Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { name: "Formatting", score: report.scores?.formatting_score },
                  { name: "Keywords", score: report.scores?.keyword_score },
                  { name: "Readability", score: report.scores?.readability_score },
                  { name: "Skills Match", score: report.scores?.skills_score },
                  { name: "Experience", score: report.scores?.experience_score }
                ].map((s, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl p-4 text-center">
                    <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider block">
                      {s.name}
                    </span>
                    <span className="text-xl font-bold mt-1.5 block">{s.score || 0}%</span>
                  </div>
                ))}
              </div>

              {/* Keywords Match List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Matched keywords */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    Matched Skills & Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {report.suggestions?.matched_skills?.map((skill: string, i: number) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 rounded-lg text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing keywords */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                  <h3 className="font-bold flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-rose-500" />
                    Missing Skills & Keywords
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {report.suggestions?.missing_skills?.map((skill: string, i: number) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20 rounded-lg text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Improvement Suggestions */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-500" />
                  Recommended Improvements
                </h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {report.suggestions?.recommended_improvements?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
              <Briefcase className="w-10 h-10 text-muted/60 mb-2 animate-pulse" />
              <span className="text-base font-semibold text-muted-foreground">
                Compare profile to target job
              </span>
              <p className="text-sm text-muted-foreground max-w-xs mt-1">
                Fill out the target details and paste the job requirements to calculate keyword gaps.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default JobDescriptionMatch;
