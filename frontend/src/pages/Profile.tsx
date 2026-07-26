import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../utils/api";
import { useToast } from "../components/Toast";
import { User, Globe, Sparkles, ShieldCheck } from "lucide-react";

const GithubIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const LinkedinIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(user?.full_name || "");
  const [preferredRoles, setPreferredRoles] = useState(user?.preferred_roles || "");
  const [preferredLocations, setPreferredLocations] = useState(user?.preferred_locations || "");
  const [skills, setSkills] = useState(user?.skills || "");
  const [github, setGithub] = useState(user?.github || "");
  const [linkedin, setLinkedin] = useState(user?.linkedin || "");
  const [portfolio, setPortfolio] = useState(user?.portfolio || "");

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const updatedData = await api.updateProfile({
        full_name: fullName,
        preferred_roles: preferredRoles,
        preferred_locations: preferredLocations,
        skills,
        github,
        linkedin,
        portfolio,
      });
      
      updateUser(updatedData);
      toast.success("Profile details updated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile & Preferences</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Update your target roles, skills list, and social link bindings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Avatar Details Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm flex flex-col items-center text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-secondary border border-border flex items-center justify-center font-bold text-2xl text-foreground">
              {fullName ? fullName.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2) : "ME"}
            </div>
            <div>
              <h2 className="font-bold text-lg">{fullName || "Anonymous User"}</h2>
              <span className="text-xs text-muted-foreground">{user?.email}</span>
            </div>

            <div className="flex gap-1.5 justify-center pt-2">
              <span className="px-2 py-0.5 border border-border bg-secondary text-muted-foreground text-[10px] font-semibold rounded-md">
                Candidate Member
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-500/5 to-purple-500/5 border border-indigo-500/10 rounded-2xl p-5 space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-indigo-950 dark:text-indigo-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
              Privacy Guard
            </h3>
            <p className="text-xs text-indigo-900/80 dark:text-indigo-400/80 leading-relaxed">
              Your profile configurations are stored locally and encrypted before passing to LLM parsers for resume matching.
            </p>
          </div>
        </div>

        {/* Right Side: Fields Forms */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <form onSubmit={handleSave} className="space-y-6">
              <h3 className="font-bold text-base border-b border-border pb-3 flex items-center gap-2">
                <Sparkles className="w-4.5 h-4.5 text-indigo-500" />
                Personal Information
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                      <User className="w-4.5 h-4.5" />
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                    />
                  </div>
                </div>

                {/* Target roles */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Preferred Job Roles
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Frontend Engineer, Product Manager"
                    value={preferredRoles}
                    onChange={(e) => setPreferredRoles(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>

                {/* Locations */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Preferred Locations
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. San Francisco, London, Remote"
                    value={preferredLocations}
                    onChange={(e) => setPreferredLocations(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>

                {/* Skills list */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Core Skills (Comma Separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. React, TypeScript, Python, SQL, Docker, AWS"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                  />
                </div>
              </div>

              <h3 className="font-bold text-base border-b border-border pb-3 pt-4 flex items-center gap-2">
                <Globe className="w-4.5 h-4.5 text-indigo-500" />
                Web & Social Bindings
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* GitHub */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    GitHub Profile
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                      <GithubIcon className="w-4.5 h-4.5" />
                    </span>
                    <input
                      type="url"
                      placeholder="https://github.com/username"
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                    />
                  </div>
                </div>

                {/* LinkedIn */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    LinkedIn Profile
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                      <LinkedinIcon className="w-4.5 h-4.5" />
                    </span>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={linkedin}
                      onChange={(e) => setLinkedin(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                    />
                  </div>
                </div>

                {/* Portfolio */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Personal Portfolio URL
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-muted-foreground">
                      <Globe className="w-4.5 h-4.5" />
                    </span>
                    <input
                      type="url"
                      placeholder="https://mywebsite.com"
                      value={portfolio}
                      onChange={(e) => setPortfolio(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-950/50 border border-slate-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-zinc-100 transition text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center justify-center gap-2 py-2.5 px-6 bg-neutral-900 dark:bg-zinc-100 hover:bg-neutral-800 dark:hover:bg-zinc-200 text-white dark:text-neutral-900 font-bold rounded-xl transition shadow disabled:opacity-50"
              >
                {isSaving ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white dark:border-neutral-950 border-t-transparent animate-spin" />
                ) : (
                  "Save Profile Changes"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Profile;
