import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { ListSkeleton } from "../components/Skeleton";
import { Play, Sparkles, MessageSquareCode, Award, Clock } from "lucide-react";

export const InterviewPrep: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();

  const [resumeId, setResumeId] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [questionType, setQuestionType] = useState("Technical");

  // Queries
  const { data: resumes = [] } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  const { data: sessions = [], isLoading: isSessionsLoading } = useQuery({
    queryKey: ["interviewSessions"],
    queryFn: api.listInterviewSessions,
  });

  // Mutation
  const startSessionMutation = useMutation({
    mutationFn: api.startInterviewSession,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["interviewSessions"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success("Interview session initialized successfully!");
      navigate(`/mock-interview/session/${data.id}`);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to start interview session.");
    },
  });

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeId) {
      toast.error("Please select a resume profile.");
      return;
    }
    
    startSessionMutation.mutate({
      resume_id: parseInt(resumeId),
      difficulty,
      question_type: questionType,
    });
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Mock Interview Simulator</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure difficulty and categories, start interactive chats, and get analytical feedbacks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Settings Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <h2 className="text-lg font-bold tracking-tight mb-5 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Session Settings
            </h2>

            <form onSubmit={handleStart} className="space-y-5">
              {/* Select Resume */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Target Resume Profile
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

              {/* Select Difficulty */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["Easy", "Medium", "Hard"].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDifficulty(lvl)}
                      className={`py-2 px-3 text-xs font-bold rounded-xl border transition ${
                        difficulty === lvl
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-transparent text-muted-foreground border-border hover:bg-secondary/40"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Question Types */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Interview Category
                </label>
                <select
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                >
                  <option value="Technical">Technical (General)</option>
                  <option value="HR">HR / General Conversation</option>
                  <option value="Behavioural">Behavioral (STAR model)</option>
                  <option value="Coding">Coding & DSA</option>
                  <option value="System Design">System Design & Scale</option>
                </select>
              </div>

              {/* Action */}
              <button
                type="submit"
                disabled={startSessionMutation.isPending}
                className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-bold rounded-xl transition shadow disabled:opacity-50"
              >
                {startSessionMutation.isPending ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Launch Interview
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Saved Sessions list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-lg font-bold tracking-tight">Previous Interview Sessions</h2>
            
            {isSessionsLoading ? (
              <ListSkeleton />
            ) : sessions.length > 0 ? (
              <div className="space-y-3">
                {sessions.map((sess: any) => (
                  <div
                    key={sess.id}
                    onClick={() => navigate(`/mock-interview/session/${sess.id}`)}
                    className="flex items-center justify-between p-4 border border-border rounded-2xl hover:bg-secondary/40 cursor-pointer transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="p-2.5 bg-neutral-900/5 dark:bg-white/5 border border-border rounded-xl">
                        <MessageSquareCode className="w-5 h-5 text-indigo-500" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-foreground truncate">
                          {sess.question_type} Interview
                        </h4>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                          <span className="flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" />
                            {sess.difficulty}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(sess.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      {sess.is_completed ? (
                        <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-semibold">
                          Completed
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 rounded-full text-xs font-semibold">
                          In Progress
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground space-y-2">
                <MessageSquareCode className="w-8 h-8 text-muted/50 mx-auto animate-pulse" />
                <p className="text-sm">No previous interview sessions found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
export default InterviewPrep;
