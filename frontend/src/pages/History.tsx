import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { ListSkeleton } from "../components/Skeleton";
import {
  Search,
  FileText,
  MessageSquareCode,
  FileSignature,
  Trash2,
  Eye,
  X,
  FileDown,
  Sparkles,
  Mail
} from "lucide-react";

export const History: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "resume" | "interview" | "cover_letter" | "email">("all");
  const [modalItem, setModalItem] = useState<{ type: string; data: any } | null>(null);

  // Query
  const { data, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: api.getHistory,
  });

  // Mutation
  const deleteMutation = useMutation({
    mutationFn: (args: { type: string; id: number }) => api.deleteHistoryItem(args.type, args.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success("History item deleted.");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete item.");
    },
  });

  const getCombinedHistoryList = () => {
    if (!data) return [];
    
    const list: any[] = [];
    
    // Flatten arrays into a single list with tag labels
    if (data.resumes) {
      data.resumes.forEach((item: any) => {
        list.push({
          id: item.id,
          type: "resume",
          title: item.filename,
          date: new Date(item.created_at),
          raw: item,
        });
      });
    }

    if (data.interviews) {
      data.interviews.forEach((item: any) => {
        list.push({
          id: item.id,
          type: "interview",
          title: `${item.question_type} Interview (${item.difficulty})`,
          date: new Date(item.created_at),
          raw: item,
        });
      });
    }

    if (data.cover_letters) {
      data.cover_letters.forEach((item: any) => {
        list.push({
          id: item.id,
          type: "cover_letter",
          title: `${item.job_role} Cover Letter - ${item.company_name}`,
          date: new Date(item.created_at),
          raw: item,
        });
      });
    }

    if (data.emails) {
      data.emails.forEach((item: any) => {
        list.push({
          id: item.id,
          type: "email",
          title: `${item.email_type} Email Template`,
          date: new Date(item.created_at),
          raw: item,
        });
      });
    }

    // Sort by date desc
    return list.sort((a, b) => b.date.getTime() - a.date.getTime());
  };

  const combinedList = getCombinedHistoryList();

  // Filters
  const filteredList = combinedList.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = activeFilter === "all" ? true : item.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const handleExport = (item: any) => {
    const element = document.createElement("a");
    let fileContent = "";
    let filename = "";

    if (item.type === "cover_letter") {
      fileContent = item.raw.content;
      filename = `${item.raw.job_role}_cover_letter.txt`;
    } else if (item.type === "email") {
      fileContent = item.raw.content;
      filename = `${item.raw.email_type}_email.txt`;
    } else if (item.type === "interview") {
      fileContent = item.raw.transcript
        .map((t: any) => `${t.role.toUpperCase()}: ${t.text}`)
        .join("\n\n");
      filename = `interview_transcript_${item.id}.txt`;
    } else {
      fileContent = item.raw.extracted_text;
      filename = `resume_text_${item.id}.txt`;
    }

    const file = new Blob([fileContent], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    toast.success("Document exported as TXT!");
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">History Feed</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Search, preview details, export or delete past mock questions and document drafts.
          </p>
        </div>
      </div>

      {/* Control row */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {[
            { label: "All", value: "all" },
            { label: "Resumes", value: "resume" },
            { label: "Interviews", value: "interview" },
            { label: "Cover Letters", value: "cover_letter" },
            { label: "Emails", value: "email" }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value as any)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition ${
                activeFilter === tab.value
                  ? "bg-primary border-primary text-primary-foreground"
                  : "bg-card border-border hover:bg-secondary/40 text-muted-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-6">
            <ListSkeleton />
          </div>
        ) : filteredList.length > 0 ? (
          <div className="divide-y divide-border">
            {filteredList.map((item) => {
              const dateStr = item.date.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric"
              });
              
              return (
                <div key={`${item.type}-${item.id}`} className="flex items-center justify-between p-4 hover:bg-secondary/20 transition">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Icon */}
                    <div className="p-2 border rounded-xl bg-secondary/50 shrink-0">
                      {item.type === "resume" ? (
                        <FileText className="w-4 h-4 text-blue-500" />
                      ) : item.type === "interview" ? (
                        <MessageSquareCode className="w-4 h-4 text-violet-500" />
                      ) : item.type === "cover_letter" ? (
                        <FileSignature className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Mail className="w-4 h-4 text-amber-500" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-foreground truncate max-w-[280px] sm:max-w-md">
                        {item.title}
                      </h4>
                      <span className="text-xs text-muted-foreground mt-0.5 block">{dateStr}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setModalItem({ type: item.type, data: item.raw })}
                      className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg transition"
                      title="View Details"
                      aria-label="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleExport(item)}
                      className="p-1.5 text-muted-foreground hover:text-indigo-500 rounded-lg transition"
                      title="Export TXT"
                      aria-label="Export TXT"
                    >
                      <FileDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate({ type: item.type, id: item.id })}
                      className="p-1.5 text-muted-foreground hover:text-rose-500 rounded-lg transition"
                      title="Delete log"
                      aria-label="Delete log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-16 text-center text-muted-foreground text-sm space-y-1">
            <p className="font-semibold">No history items found.</p>
            <p className="text-xs">Try searching another query or generate new dashboard assets.</p>
          </div>
        )}
      </div>

      {/* Details Preview Modal Overlay */}
      {modalItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="bg-card border border-border w-full max-w-2xl rounded-2xl shadow-xl flex flex-col max-h-[80vh] overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-border shrink-0">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
                Document Viewer
              </h3>
              <button
                onClick={() => setModalItem(null)}
                className="p-1 border hover:bg-secondary rounded-lg transition"
                aria-label="Close details modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 text-sm leading-relaxed text-muted-foreground font-mono bg-secondary/20">
              {modalItem.type === "cover_letter" || modalItem.type === "email" ? (
                <div className="whitespace-pre-wrap">{modalItem.data.content}</div>
              ) : modalItem.type === "resume" ? (
                <div className="whitespace-pre-wrap">{modalItem.data.extracted_text}</div>
              ) : modalItem.type === "interview" ? (
                <div className="space-y-4 font-sans">
                  {modalItem.data.transcript?.map((t: any, i: number) => (
                    <div key={i} className="space-y-1.5 p-3.5 border border-border rounded-xl bg-card">
                      <span className="text-xs font-bold uppercase tracking-wider block text-indigo-500">
                        {t.role}
                      </span>
                      <p className="text-foreground">{t.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div>No content available</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default History;
