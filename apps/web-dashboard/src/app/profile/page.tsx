"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  CampusHub,
  CampusHubSchema,
  Department,
  DepartmentSchema,
  SkillExperience
} from "@skillx/shared-contracts";
import {
  User as UserIcon,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Save,
  Plus,
  Trash2,
  Upload,
  GraduationCap
} from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";

const campusHubs = CampusHubSchema.options;
const departments = DepartmentSchema.options;

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [department, setDepartment] = useState<Department>("CS");
  const [bio, setBio] = useState("");
  const [skillsToLearnText, setSkillsToLearnText] = useState("");
  const [skillExperiences, setSkillExperiences] = useState<SkillExperience[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [newExp, setNewExp] = useState("Intermediate (1+ yr)");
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
      setUsername(user.username || "");
      setAvatarUrl(user.avatarUrl || "");
      setDepartment(user.department || "CS");
      setBio(user.bio || "");
      setSkillsToLearnText((user.skillsToLearn || []).join(", "));
      setCampusHubPreference(user.campusHubPreference || "Knowledge Center");
      if (user.skillExperiences && user.skillExperiences.length > 0) {
        setSkillExperiences(user.skillExperiences);
      } else if (user.skillsToTeach && user.skillsToTeach.length > 0) {
        setSkillExperiences(
          user.skillsToTeach.map((s) => ({ skill: s, experience: "Proficient" }))
        );
      }
    }
  }, [user]);

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="h-64 bg-[#EBDAC5]/60 rounded-3xl animate-pulse" />
      </div>
    );
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 300 * 1024) {
      setError("Profile picture must be under 300 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addSkillExp = () => {
    if (!newSkill.trim()) return;
    setSkillExperiences((prev) => [
      ...prev,
      { skill: newSkill.trim(), experience: newExp.trim() || "Proficient" }
    ]);
    setNewSkill("");
  };

  const removeSkillExp = (idx: number) => {
    setSkillExperiences((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    const skillsToLearn = skillsToLearnText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);

    setIsSaving(true);
    try {
      const payload: Record<string, any> = {
        name: name.trim(),
        department,
        bio: bio.trim(),
        campusHubPreference,
        skillExperiences,
        skillsToTeach: skillExperiences.map((s) => s.skill),
        skillsToLearn
      };
      if (username.trim()) payload.username = username.trim();
      if (avatarUrl.trim()) payload.avatarUrl = avatarUrl.trim();

      await apiClient.put("/users/profile", payload);
      await refreshUser();
      setSuccess("Profile & skills updated!");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">My Profile &amp; Skills</h1>
        <p className="text-xs opacity-75 mt-0.5">
          Set your profile picture, username, department, and skill experience levels.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-[#173A52] rounded-3xl border border-[#E9DCCF] dark:border-[#264D68] p-6 sm:p-8 shadow-sm space-y-5"
      >
        {error && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        {/* Profile Picture */}
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name}
              className="w-16 h-16 rounded-full object-cover border-2 border-[#E4D1AF]"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#122838] text-[#E4D1AF] font-black text-2xl flex items-center justify-center">
              {(name || user.name).charAt(0).toUpperCase()}
            </div>
          )}
          <div className="space-y-1">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EDD8BD] text-[#122838] text-xs font-bold cursor-pointer hover:bg-[#E4D1AF] transition">
              <Upload className="w-3.5 h-3.5" />
              Upload Profile Picture
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            <p className="text-[11px] opacity-70">PNG or JPG under 300 KB</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <UserIcon className="w-3.5 h-3.5" />
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm focus:outline-none focus:ring-2 focus:ring-[#E4D1AF]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. asif_ahmed"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm focus:outline-none focus:ring-2 focus:ring-[#E4D1AF]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5" />
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as Department)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm focus:outline-none focus:ring-2 focus:ring-[#E4D1AF]"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              Preferred Campus Hub
            </label>
            <select
              value={campusHubPreference}
              onChange={(e) => setCampusHubPreference(e.target.value as CampusHub)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm focus:outline-none focus:ring-2 focus:ring-[#E4D1AF]"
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
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
            Short Bio (max 300 chars)
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell peers about your strengths and teaching style..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm focus:outline-none focus:ring-2 focus:ring-[#E4D1AF]"
          />
        </div>

        {/* Skills & Experience */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            Skills You Are Good At &amp; Experience
          </label>
          <div className="space-y-2 mb-3">
            {skillExperiences.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F6F1EB] dark:bg-[#122838] border border-[#E9DCCF] dark:border-[#264D68] text-sm"
              >
                <div>
                  <span className="font-bold">{item.skill}</span>
                  <span className="mx-2 opacity-40">•</span>
                  <span className="text-xs opacity-80">{item.experience}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeSkillExp(idx)}
                  className="text-rose-500 hover:text-rose-700 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Skill (e.g. Python)"
              className="flex-1 px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
            />
            <input
              type="text"
              value={newExp}
              onChange={(e) => setNewExp(e.target.value)}
              placeholder="Experience (e.g. 2 years / Advanced)"
              className="flex-1 px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
            />
            <button
              type="button"
              onClick={addSkillExp}
              className="px-4 py-2 rounded-xl bg-[#EDD8BD] text-[#122838] font-bold text-xs flex items-center justify-center gap-1 hover:bg-[#E4D1AF]"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
            Skills You Want to Learn (comma-separated)
          </label>
          <input
            type="text"
            value={skillsToLearnText}
            onChange={(e) => setSkillsToLearnText(e.target.value)}
            placeholder="e.g. Financial Modeling, UI/UX Design"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
          />
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] text-xs font-bold shadow-md disabled:opacity-50 transition flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
