import React from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../utils/api";
import { DashboardSkeleton } from "../components/Skeleton";
import {
  FileText,
  MessageSquareCode,
  FileSignature,
  Activity,
  TrendingUp,
  FilePlus,
  Play
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export const Dashboard: React.FC = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ["dashboardStats"],
    queryFn: api.getDashboardStats,
  });

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl max-w-xl mx-auto mt-12">
        <h3 className="font-bold text-lg mb-2">Failed to load Dashboard data</h3>
        <p className="text-sm">{error.message || "An unexpected error occurred."}</p>
      </div>
    );
  }

  const cards = [
    {
      title: "Resumes Uploaded",
      value: stats?.resumes_count || 0,
      description: "Parsed resume profiles",
      icon: FileText,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
    },
    {
      title: "Avg Resume Score",
      value: `${stats?.avg_resume_score || 0}%`,
      description: "Overall career score",
      icon: TrendingUp,
      color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
    },
    {
      title: "Mock Interviews",
      value: stats?.interviews_count || 0,
      description: `${stats?.completed_interviews || 0} sessions completed`,
      icon: MessageSquareCode,
      color: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20"
    },
    {
      title: "Created Letters/Emails",
      value: (stats?.cover_letters_count || 0) + (stats?.emails_count || 0),
      description: "Job application collateral",
      icon: FileSignature,
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
    }
  ];

  const formatRelativeTime = (isoString: string) => {
    const now = new Date();
    const date = new Date(isoString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.max(1, Math.floor(diffMs / 60000));
    
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-8">
      {/* Title greeting */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track resume scores, practice chats, and job optimization reports.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/resumes"
            className="flex items-center gap-2 px-4 py-2.5 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 text-sm font-semibold rounded-xl transition duration-200 shadow-sm"
          >
            <FilePlus className="w-4 h-4" />
            Upload Resume
          </Link>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-card border border-border p-6 rounded-2xl shadow-sm hover:shadow-md transition duration-200 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-sm font-semibold text-muted-foreground">
                  {card.title}
                </span>
                <div className={`p-2 border rounded-xl ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-3xl font-bold tracking-tight">{card.value}</span>
                <p className="text-xs text-muted-foreground mt-1">{card.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics & Activities Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ATS Score Chart Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm lg:col-span-2 space-y-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight">ATS Score History</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Score match progression over job target uploads.
            </p>
          </div>
          
          <div className="h-72 w-full pt-4">
            {stats?.ats_history && stats.ats_history.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.ats_history}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
                  <XAxis dataKey="date" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--card)",
                      borderColor: "var(--border)",
                      color: "var(--foreground)",
                      borderRadius: "0.75rem"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#scoreColor)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-border rounded-xl">
                <Activity className="w-8 h-8 text-muted/60 mb-2" />
                <span className="text-sm font-semibold text-muted-foreground">
                  No matching data available
                </span>
                <p className="text-xs text-muted-foreground max-w-xs mt-1">
                  Upload a resume and compare it with job descriptions in the "Job Match" tab to generate ATS logs.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity Card */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-lg font-bold tracking-tight">Recent Activity</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Logs of your career assistant events.
            </p>
          </div>

          <div className="space-y-4">
            {stats?.recent_activity && stats.recent_activity.length > 0 ? (
              stats.recent_activity.map((act: any) => (
                <div key={act.id} className="flex items-start gap-3.5 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0 animate-ping" />
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground font-medium leading-normal">
                      {act.description}
                    </p>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(act.time)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground space-y-2">
                <Activity className="w-8 h-8 text-muted/50 mx-auto" />
                <p className="text-sm">No activity recorded yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Launch Shortcuts */}
      <div className="bg-gradient-to-r from-indigo-500/5 to-violet-500/5 border border-indigo-500/10 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-indigo-950 dark:text-indigo-200">
            Ready to prepare for your next interview?
          </h2>
          <p className="text-sm text-indigo-700/80 dark:text-indigo-300/80 mt-1 max-w-xl">
            Start a simulated live chat interview tailored to your resume experience. Get evaluated on technical accuracy, communication structure, and grammar.
          </p>
        </div>
        <Link
          to="/mock-interview"
          className="flex items-center gap-2 px-5 py-3 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-bold rounded-xl transition shadow"
        >
          <Play className="w-4 h-4 fill-current" />
          Start Mock Session
        </Link>
      </div>
    </div>
  );
};
export default Dashboard;
