import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { ArrowLeft, Send, Sparkles, MessageSquare, Award, Star } from "lucide-react";

export const MockInterviewSession: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  
  const [answerText, setAnswerText] = useState("");
  const [lastFeedback, setLastFeedback] = useState<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const sessionId = parseInt(id || "0");

  // Fetch session details
  const { data: session, isLoading, error } = useQuery({
    queryKey: ["sessionDetail", sessionId],
    queryFn: () => api.getInterviewSession(sessionId),
    enabled: !!sessionId,
  });

  // Mutation to submit answer
  const answerMutation = useMutation({
    mutationFn: (text: string) => api.submitInterviewAnswer(sessionId, text),
    onSuccess: (feedback) => {
      setLastFeedback(feedback);
      setAnswerText("");
      queryClient.invalidateQueries({ queryKey: ["sessionDetail", sessionId] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success("Answer evaluated!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to submit answer.");
    },
  });

  // Scroll to bottom on transcript updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.transcript]);

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-muted border-t-primary animate-spin" />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="p-8 text-center bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl max-w-xl mx-auto mt-12">
        <h3 className="font-bold text-lg mb-2">Error loading interview</h3>
        <p className="text-sm">Please return to the list and try again.</p>
        <button onClick={() => navigate("/mock-interview")} className="mt-4 px-4 py-2 bg-neutral-900 text-white rounded-xl">
          Back to list
        </button>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    answerMutation.mutate(answerText);
  };

  // Calculations for final feedback
  const getAverageScore = (key: string) => {
    if (!session.feedback || session.feedback.length === 0) return 0;
    const total = session.feedback.reduce((sum: number, item: any) => sum + (item[key] || 0), 0);
    return Math.round(total / session.feedback.length);
  };

  const avgComm = getAverageScore("communication_score");
  const avgTech = getAverageScore("technical_score");
  const avgConf = getAverageScore("confidence_score");
  const overallAvg = Math.round((avgComm + avgTech + avgConf) / 3);

  return (
    <div className="space-y-6 max-h-[85vh] flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/mock-interview")}
            className="p-1.5 border border-border hover:bg-secondary rounded-xl transition"
            aria-label="Go back to Interview Prep"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-bold text-lg leading-tight">
              {session.question_type} Interview
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Difficulty: {session.difficulty} • Question {session.current_question_index + 1} of {session.questions.length}
            </p>
          </div>
        </div>

        {session.is_completed && (
          <span className="px-3 py-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-bold">
            Session Completed
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Chat Thread */}
        <div className="lg:col-span-2 flex flex-col bg-card border border-border rounded-2xl overflow-hidden shadow-sm h-full min-h-[450px]">
          {/* Scrollable conversation */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {session.transcript.map((msg: any, i: number) => {
              const isInterviewer = msg.role === "interviewer";
              return (
                <div key={i} className={`flex ${isInterviewer ? "justify-start" : "justify-end"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isInterviewer
                        ? "bg-secondary text-foreground rounded-tl-sm"
                        : "bg-neutral-900 text-white dark:bg-zinc-100 dark:text-neutral-900 rounded-tr-sm"
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold tracking-wider opacity-60 block mb-1">
                      {isInterviewer ? "Interviewer AI" : "You"}
                    </span>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Form Entry Zone */}
          <div className="border-t border-border p-4 shrink-0 bg-background/50">
            {session.is_completed ? (
              <div className="text-center py-2 text-sm font-semibold text-muted-foreground">
                This mock interview session is complete. Review your dashboard on the right.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex gap-2.5">
                <textarea
                  rows={2}
                  required
                  placeholder="Type your response here..."
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm resize-none"
                  disabled={answerMutation.isPending}
                />
                <button
                  type="submit"
                  disabled={answerMutation.isPending || !answerText.trim()}
                  className="px-4 py-2 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 rounded-xl transition flex items-center justify-center self-end disabled:opacity-50 h-[48px]"
                  aria-label="Send response"
                >
                  {answerMutation.isPending ? (
                    <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Real-time Feedback & Summary Column */}
        <div className="lg:col-span-1 h-full overflow-y-auto">
          {session.is_completed ? (
            /* Session Completed Summary Dashboard */
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
              <div className="text-center space-y-2 pb-4 border-b border-border">
                <Award className="w-12 h-12 text-indigo-500 mx-auto animate-bounce" />
                <h2 className="font-bold text-xl">Evaluation Report</h2>
                <p className="text-xs text-muted-foreground">
                  Summary stats for the mock session.
                </p>
              </div>

              {/* Aggregated score circles */}
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-secondary/30 p-3.5 border rounded-xl">
                  <span className="text-sm font-semibold">Overall Performance</span>
                  <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">
                    {overallAvg}%
                  </span>
                </div>

                <div className="space-y-3.5 pt-2">
                  {[
                    { label: "Technical Accuracy", score: avgTech },
                    { label: "Communication Flow", score: avgComm },
                    { label: "Confidence Tone", score: avgConf }
                  ].map((stat, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-muted-foreground">{stat.label}</span>
                        <span>{stat.score}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all"
                          style={{ width: `${stat.score}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* STAR methodology helper tips */}
              <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-xl p-4 space-y-2">
                <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-300 flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  Interviewer Insights
                </h4>
                <p className="text-xs text-indigo-900/80 dark:text-indigo-400/80 leading-relaxed">
                  Continue practicing. Aligning answers to the STAR (Situation, Task, Action, Result) model is recommended to increase behavioral grades.
                </p>
              </div>
            </div>
          ) : lastFeedback ? (
            /* Live Feedback on Last Answer */
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
              <div>
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
                  Latest Question Analysis
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  AI feedback on your previous answer.
                </p>
              </div>

              {/* Scores bar */}
              <div className="space-y-3 pt-2">
                {[
                  { label: "Technical", val: lastFeedback.technical_score },
                  { label: "Communication", val: lastFeedback.communication_score },
                  { label: "Confidence", val: lastFeedback.confidence_score }
                ].map((s, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs border-b border-border/60 pb-2">
                    <span className="text-muted-foreground font-medium">{s.label}</span>
                    <span className="font-bold text-foreground">{s.val}%</span>
                  </div>
                ))}
              </div>

              {/* Grammar Check */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  Grammar Notes
                </span>
                <p className="text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg leading-relaxed">
                  {lastFeedback.grammar_feedback || "No grammar issues found!"}
                </p>
              </div>

              {/* Better answer suggestion */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 block">
                  Suggested Response Structure
                </span>
                <p className="text-xs text-muted-foreground bg-secondary/30 p-3 rounded-lg leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto">
                  {lastFeedback.suggested_better_answer}
                </p>
              </div>
            </div>
          ) : (
            /* Instructions State */
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm text-center py-16 text-muted-foreground space-y-3">
              <MessageSquare className="w-8 h-8 mx-auto text-muted/60" />
              <h3 className="font-bold text-sm text-foreground">Interactive Simulator</h3>
              <p className="text-xs leading-relaxed max-w-[200px] mx-auto">
                Submit text responses to interviewer prompts. Detailed feedback displays on the right block.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default MockInterviewSession;
