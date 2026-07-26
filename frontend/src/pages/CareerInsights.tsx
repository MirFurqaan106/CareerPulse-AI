import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../utils/api";
import { Compass, BookOpen, Award, Landmark, TrendingUp, Sparkles, Milestone } from "lucide-react";

export const CareerInsights: React.FC = () => {
  const [resumeId, setResumeId] = useState("");

  // Queries
  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  const { data: report, isLoading } = useQuery({
    queryKey: ["careerInsights", resumeId],
    queryFn: () => (resumeId ? api.getCareerInsights(parseInt(resumeId)) : null),
    enabled: !!resumeId,
  });

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Career Insights & Roadmap</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Explore missing skill lists, learning resources, cert paths, and custom career milestones.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Selector Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-base font-bold tracking-tight flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-500" />
              Target Profile
            </h2>
            
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                Choose Resume Profile
              </label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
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
          </div>

          {/* Salary Insights */}
          {report?.insights?.salary_insights && (
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <Landmark className="w-5 h-5 text-indigo-500" />
                Salary Indicators
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Entry Level", range: report.insights.salary_insights.entry },
                  { label: "Mid Career", range: report.insights.salary_insights.mid },
                  { label: "Senior Expert", range: report.insights.salary_insights.senior }
                ].map((sal, i) => (
                  <div key={i} className="flex justify-between items-center text-sm border-b border-border/50 pb-2">
                    <span className="text-muted-foreground font-medium">{sal.label}</span>
                    <span className="font-bold text-foreground">{sal.range}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trending Technologies */}
          {report?.insights?.trending_technologies && (
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                Trending Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {report.insights.trending_technologies.map((tech: string, i: number) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-secondary border border-border rounded-lg text-xs font-semibold text-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 space-y-6">
          {isLoading ? (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center min-h-[400px] space-y-4">
              <Compass className="w-12 h-12 text-muted-foreground animate-spin" />
              <h3 className="font-bold text-lg">Generating Roadmap...</h3>
              <p className="text-sm text-muted-foreground max-w-sm text-center mt-1">
                We are mapping skill requirements, sorting certifications, and planning progress milestones.
              </p>
            </div>
          ) : report?.insights ? (
            <div className="space-y-6">
              {/* Career Roadmap Timeline */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-6">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Milestone className="w-5 h-5 text-indigo-500" />
                  Your Career Roadmap
                </h3>
                
                <div className="relative pl-6 border-l-2 border-border space-y-8 ml-2">
                  {report.insights.roadmap?.map((step: any, idx: number) => (
                    <div key={idx} className="relative">
                      {/* Node Bullet */}
                      <span className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-primary border-4 border-card" />
                      
                      <div className="space-y-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-500 block">
                          {step.phase}
                        </span>
                        <h4 className="font-bold text-foreground">
                          Milestone: {step.milestone}
                        </h4>
                        
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {step.skills_to_learn?.map((skill: string, sIdx: number) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 bg-neutral-900/5 dark:bg-white/5 border border-border rounded-md text-[11px] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Certifications */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-indigo-500" />
                  Target Certifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {report.insights.certifications?.map((cert: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 border border-border rounded-xl bg-secondary/20 text-sm font-semibold text-foreground flex items-center gap-3"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span>{cert}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Learning Resources */}
              <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-500" />
                  Curated Learning Resources
                </h3>
                <div className="space-y-3">
                  {report.insights.learning_resources?.map((res: any, idx: number) => (
                    <a
                      key={idx}
                      href={res.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-4 border border-border hover:bg-secondary/40 rounded-xl transition"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-bold text-sm text-foreground hover:underline">
                            {res.name}
                          </h4>
                          <span className="text-xs text-muted-foreground mt-1 block">
                            Type: {res.type}
                          </span>
                        </div>
                        <span className="text-xs text-indigo-500 font-semibold uppercase tracking-wider">
                          Open Link
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
              <Compass className="w-10 h-10 text-muted/60 mb-2 animate-pulse" />
              <span className="text-base font-semibold text-muted-foreground">
                Career insights roadmap will display here
              </span>
              <p className="text-sm text-muted-foreground max-w-xs mt-1">
                Select one of your uploaded resume profiles to trigger AI roadmap generation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default CareerInsights;
