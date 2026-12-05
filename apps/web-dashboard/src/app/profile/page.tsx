"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CampusHub, CampusHubSchema } from "@skillx/shared-contracts";
import { User as UserIcon, Sparkles, BookOpen, MapPin, CheckCircle2, AlertCircle, Save } from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";

const campusHubs = CampusHubSchema.options;

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skillsToTeachText, setSkillsToTeachText] = useState("");
  const [skillsToLearnText, setSkillsToLearnText] = useState("");
  const [campusHubPreference, setCampusHubPreference] = useState<CampusHub>("Knowledge Center");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/auth");
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setBio(user.bio || "");
      setSkillsToTeachText((user.skillsToTeach || []).join(", "));
      setSkillsToLearnText((user.skillsToLearn || []).join(", "));
      setCampusHubPreference(user.campusHubPreference || "Knowledge Center");
    }
  }, [user]);

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="h-64 bg-slate-200/60 rounded-3xl animate-pulse" />
      </div>
    );
  }

  const parseTags = (raw: string): string[] =>
    raw
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .slice(0, 10);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const skillsToTeach = parseTags(skillsToTeachText);
    const skillsToLearn = parseTags(skillsToLearnText);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setIsSaving(true);
    try {
      const payload: Record<string, any> = {
        name: name.trim(),
        bio: bio.trim(),
        campusHubPreference
      };
      if (skillsToTeach.length > 0) payload.skillsToTeach = skillsToTeach;
      if (skillsToLearn.length > 0) payload.skillsToLearn = skillsToLearn;

      await apiClient.put("/users/profile", payload);
      await refreshUser();
      setSuccess("Profile & skills updated! You are now discoverable on Explore.");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Profile &amp; Skills</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          List the skills you can teach or want to learn so Sukkur IBA peers can find and book you.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-5"
      >
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3.5 bg-teal-50 border border-teal-200 rounded-2xl text-xs text-teal-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <UserIcon className="w-3.5 h-3.5 text-teal-600" />
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              Preferred Campus Hub
            </label>
            <select
              value={campusHubPreference}
              onChange={(e) => setCampusHubPreference(e.target.value as CampusHub)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {campusHubs.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
            Short Bio (max 300 chars)
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="e.g. CS senior passionate about Data Structures, React, and helping juniors prep for exams."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            Skills You Can Teach (comma-separated)
          </label>
          <input
            type="text"
            value={skillsToTeachText}
            onChange={(e) => setSkillsToTeachText(e.target.value)}
            placeholder="e.g. Python, Data Structures, Linear Algebra"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5 text-iba-navy" />
            Skills You Want to Learn (comma-separated)
          </label>
          <input
            type="text"
            value={skillsToLearnText}
            onChange={(e) => setSkillsToLearnText(e.target.value)}
            placeholder="e.g. Financial Modeling, UI/UX Design, Public Speaking"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-iba-navy hover:bg-primary-hover text-white text-xs font-bold shadow-md disabled:opacity-50 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
