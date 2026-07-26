import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { ListSkeleton } from "../components/Skeleton";
import {
  Upload,
  FileText,
  Trash2,
  Brain,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Copy,
  Check,
  ChevronRight
} from "lucide-react";

export const ResumeAnalyzer: React.FC = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeResumeId, setActiveResumeId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Queries
  const { data: resumes = [], isLoading: isResumesLoading } = useQuery({
    queryKey: ["resumes"],
    queryFn: api.listResumes,
  });

  const { data: activeAnalysis, isLoading: isAnalysisLoading } = useQuery({
    queryKey: ["analysis", activeResumeId],
    queryFn: () => (activeResumeId ? api.analyzeResume(activeResumeId) : null),
    enabled: !!activeResumeId,
  });

  // Mutations
  const uploadMutation = useMutation({
    mutationFn: api.uploadResume,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success(`Successfully uploaded ${data.filename}!`);
      setSelectedFile(null);
      setActiveResumeId(data.id);
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to upload resume.");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteHistoryItem("resume", id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardStats"] });
      toast.success("Resume deleted successfully.");
      if (activeResumeId === id) {
        setActiveResumeId(null);
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to delete resume.");
    },
  });

  // Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const filename = file.name.toLowerCase();
    if (filename.endsWith(".pdf") || filename.endsWith(".docx") || filename.endsWith(".txt")) {
      setSelectedFile(file);
    } else {
      toast.error("Unsupported file format. Please upload a PDF, DOCX or TXT file.");
    }
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append("file", selectedFile);
    uploadMutation.mutate(formData);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Resume Analyzer</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review resume formatting, ATS parsing readiness, and bullet improvements.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Upload Panel & Saved list */}
        <div className="space-y-6 lg:col-span-1">
          {/* Uploader Card */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-base font-bold tracking-tight">Upload Resume</h2>
            
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed border-border rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition ${
                dragActive ? "border-primary bg-secondary/40" : "hover:bg-secondary/20"
              }`}
              onClick={() => document.getElementById("file-upload")?.click()}
            >
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
              />
              <Upload className="w-8 h-8 text-muted-foreground mb-3" />
              <span className="text-sm font-semibold text-foreground">
                {selectedFile ? selectedFile.name : "Drag & drop files here"}
              </span>
              <p className="text-xs text-muted-foreground mt-1">
                Supports PDF, DOCX, TXT (Max 5MB)
              </p>
            </div>

            {selectedFile && (
              <button
                onClick={handleUploadSubmit}
                disabled={uploadMutation.isPending}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-semibold rounded-xl transition disabled:opacity-50"
              >
                {uploadMutation.isPending ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                ) : (
                  "Upload & Analyze"
                )}
              </button>
            )}
          </div>

          {/* History / File List Card */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
            <h2 className="text-base font-bold tracking-tight">Saved Resumes</h2>
            
            {isResumesLoading ? (
              <ListSkeleton />
            ) : resumes.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {resumes.map((res: any) => (
                  <div
                    key={res.id}
                    onClick={() => setActiveResumeId(res.id)}
                    className={`flex items-center justify-between p-3 border rounded-xl cursor-pointer transition group ${
                      activeResumeId === res.id
                        ? "bg-secondary border-primary/30"
                        : "border-border hover:bg-secondary/40"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-sm font-medium truncate max-w-[130px]">
                        {res.filename}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteMutation.mutate(res.id);
                        }}
                        className="p-1 text-muted-foreground hover:text-rose-500 rounded-md transition"
                        title="Delete resume"
                        aria-label="Delete resume"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No resumes uploaded yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Analysis details */}
        <div className="lg:col-span-2">
          {activeResumeId ? (
            isAnalysisLoading ? (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm space-y-6 flex flex-col items-center justify-center min-h-[400px]">
                <Brain className="w-12 h-12 text-muted-foreground animate-bounce" />
                <div className="text-center">
                  <h3 className="font-bold text-lg">Analyzing Resume...</h3>
                  <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                    We are reading formatting templates, searching grammar constructs, and preparing recommendations.
                  </p>
                </div>
              </div>
            ) : activeAnalysis ? (
              <div className="space-y-6">
                {/* Score Banner */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col sm:flex-row items-center gap-6 justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 flex items-center justify-center font-bold text-2xl text-indigo-600 dark:text-indigo-400">
                      {activeAnalysis.score}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold tracking-tight">Resume Grade</h2>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        ATS quality estimation based on layout and bullet structure.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    {/* Add shortcut route links or metadata */}
                  </div>
                </div>

                {/* Grid Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Grammar & Checklist */}
                  <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                      Grammar & Style
                    </h3>
                    <ul className="space-y-2 text-sm text-muted-foreground pl-1">
                      {activeAnalysis.detailed_analysis?.grammar?.map((item: string, i: number) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Formatting checklist */}
                  <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                    <h3 className="font-bold flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      Formatting & Layout
                    </h3>
                    <ul className="space-y-2 text-sm text-muted-foreground pl-1">
                      {activeAnalysis.detailed_analysis?.formatting?.map((item: string, i: number) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Weak bullet point optimizations */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                  <h3 className="font-bold flex items-center gap-2 text-lg">
                    <AlertCircle className="w-5 h-5 text-indigo-500" />
                    Bullet Point Suggestions
                  </h3>
                  <div className="space-y-4">
                    {activeAnalysis.detailed_analysis?.weak_bullet_points?.map((bullet: any, idx: number) => (
                      <div key={idx} className="border border-border rounded-xl p-4 bg-secondary/20 space-y-3">
                        <div className="text-sm">
                          <span className="font-semibold text-rose-500 block">Original bullet:</span>
                          <span className="text-muted-foreground italic">"{bullet.original}"</span>
                        </div>
                        <div className="text-sm border-t border-border/60 pt-2">
                          <span className="font-semibold text-emerald-500 block">Improved bullet:</span>
                          <span className="text-foreground font-medium">"{bullet.suggestion}"</span>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center justify-between border-t border-border/40 pt-2">
                          <span>Reason: {bullet.reason}</span>
                          <button
                            onClick={() => handleCopy(bullet.suggestion, `bullet-${idx}`)}
                            className="flex items-center gap-1.5 text-indigo-500 hover:underline font-semibold"
                          >
                            {copiedId === `bullet-${idx}` ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            Copy Suggestion
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Improved Summary */}
                <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg">Optimized Professional Summary</h3>
                    <button
                      onClick={() => handleCopy(activeAnalysis.detailed_analysis?.improved_summary || "", "summary")}
                      className="flex items-center gap-1.5 text-xs text-indigo-500 font-semibold"
                    >
                      {copiedId === "summary" ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      Copy Summary
                    </button>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed bg-secondary/30 p-4 border rounded-xl">
                    {activeAnalysis.detailed_analysis?.improved_summary}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
                <Brain className="w-10 h-10 text-muted/60 mb-2 animate-pulse" />
                <span className="text-base font-semibold text-muted-foreground">
                  Select a resume to view analysis
                </span>
                <p className="text-sm text-muted-foreground max-w-xs mt-1">
                  Upload a new resume or select an existing resume profile from the list to fetch AI grades.
                </p>
              </div>
            )
          ) : (
            <div className="bg-card border border-border rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center min-h-[400px]">
              <Brain className="w-10 h-10 text-muted/60 mb-2 animate-pulse" />
              <span className="text-base font-semibold text-muted-foreground">
                Select a resume to view analysis
              </span>
              <p className="text-sm text-muted-foreground max-w-xs mt-1">
                Upload a new resume or select an existing resume profile from the list to fetch AI grades.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default ResumeAnalyzer;
