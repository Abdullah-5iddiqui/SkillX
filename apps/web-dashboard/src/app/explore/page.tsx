"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  UserProfile,
  Department,
  DepartmentSchema,
  PaginatedResult,
  SkillOffer,
  CampusHub,
  CampusHubSchema,
  PeerReview
} from "@skillx/shared-contracts";
import {
  Search,
  Sparkles,
  BookOpen,
  Filter,
  CheckCircle2,
  PlusCircle,
  MapPin,
  Clock,
  Star,
  Coins,
  X,
  Award
} from "lucide-react";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";
import { SkillCard } from "@/components/SkillCard";
import { BookingDrawer } from "@/components/BookingDrawer";

const departments: ("All" | Department)[] = ["All", ...DepartmentSchema.options];
const campusHubs = CampusHubSchema.options;

export default function ExplorePage() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState<"All" | Department>("All");
  const [activeType, setActiveType] = useState<"offers" | "teach" | "learn">("offers");
  const [bookingTutor, setBookingTutor] = useState<UserProfile | null>(null);
  const [profileUser, setProfileUser] = useState<UserProfile | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Offer Skill Modal state
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [offerSkill, setOfferSkill] = useState("");
  const [offerDesc, setOfferDesc] = useState("");
  const [offerHub, setOfferHub] = useState<CampusHub>("Knowledge Center");
  const [offerTime, setOfferTime] = useState("Tomorrow 2:00 PM");
  const [offerDuration, setOfferDuration] = useState(1);
  const [offerTokens, setOfferTokens] = useState(1);
  const [offerSubmitting, setOfferSubmitting] = useState(false);
  const [offerError, setOfferError] = useState<string | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const {
    data: offersData,
    isLoading: offersLoading,
    refetch: refetchOffers
  } = useQuery<PaginatedResult<SkillOffer>>({
    queryKey: ["skillOffers", debouncedQuery, selectedDept],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedQuery.trim()) params.append("q", debouncedQuery.trim());
      if (selectedDept !== "All") params.append("department", selectedDept);
      params.append("limit", "24");
      const res = await apiClient.get(`/offers?${params.toString()}`);
      return res.data;
    }
  });

  const {
    data: searchResult,
    isLoading,
    isError,
    refetch
  } = useQuery<PaginatedResult<UserProfile>>({
    queryKey: ["usersSearch", debouncedQuery, selectedDept, activeType],
    enabled: activeType !== "offers",
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedQuery.trim()) params.append("q", debouncedQuery.trim());
      if (selectedDept !== "All") params.append("department", selectedDept);
      params.append("type", activeType === "learn" ? "learn" : "teach");
      params.append("limit", "24");

      const res = await apiClient.get(`/users/search?${params.toString()}`);
      return res.data;
    }
  });

  const { data: profileReviews = [] } = useQuery<PeerReview[]>({
    queryKey: ["userReviewsModal", profileUser?._id],
    enabled: Boolean(profileUser?._id),
    queryFn: async () => {
      const res = await apiClient.get(`/reviews/user/${profileUser!._id}?limit=5`);
      return res.data?.data || [];
    }
  });

  // Never show logged-in user's own profile card or own offers
  const students = (searchResult?.data || []).filter((s) => s._id !== user?._id);
  const offers = (offersData?.data || []).filter((o) => o.tutor?._id !== user?._id);

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setOfferError(null);
    if (!offerSkill.trim()) {
      setOfferError("Please enter the skill you are offering.");
      return;
    }
    setOfferSubmitting(true);
    try {
      await apiClient.post("/offers", {
        skill: offerSkill.trim(),
        description: offerDesc.trim(),
        campusHub: offerHub,
        availableTime: offerTime.trim(),
        durationHours: offerDuration,
        tokenCost: offerTokens
      });
      setOfferModalOpen(false);
      setOfferSkill("");
      setOfferDesc("");
      setSuccessBanner("Your skill offer is now live for Sukkur IBA learners!");
      refetchOffers();
      refetch();
    } catch (err: any) {
      setOfferError(err.response?.data?.message || err.message || "Failed to post skill offer");
    } finally {
      setOfferSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#122838] via-[#173A52] to-[#122838] rounded-3xl p-6 sm:p-10 text-white shadow-lg relative overflow-hidden border border-[#E4D1AF]/20">
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-[#E4D1AF]/15 border border-[#E4D1AF]/35 rounded-full px-3 py-1 text-xs font-bold text-[#EDD8BD] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#E4D1AF]" />
            <span>Sukkur IBA Peer Skill Network</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Exchange Knowledge. Earn Tokens. Learn Faster.
          </h1>
          <p className="mt-2 text-sm text-[#EDD8BD]/85 leading-relaxed">
            Find vetted Sukkur IBA students teaching CS algorithms, calculus, financial modeling, or language skills. Book sessions with zero fiat cost using SkillX Tokens.
          </p>
        </div>
      </div>

      {successBanner && (
        <div className="p-4 bg-[#EDD8BD] border border-[#E4D1AF] rounded-2xl flex items-center justify-between text-[#122838] text-xs font-semibold">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner(null)} className="font-bold ml-4">
            Dismiss
          </button>
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="bg-white dark:bg-[#173A52] rounded-2xl border border-[#E9DCCF] dark:border-[#264D68] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill (e.g. Python, Linear Algebra, Accounting) or student name..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm focus:outline-none focus:ring-2 focus:ring-[#E4D1AF] transition"
            />
          </div>

          <div className="flex bg-[#F6F1EB] dark:bg-[#122838] p-1 rounded-xl shrink-0 self-start sm:self-auto border border-[#E9DCCF] dark:border-[#264D68]">
            <button
              onClick={() => setActiveType("offers")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeType === "offers"
                  ? "bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] shadow-sm"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              Skill Offers
            </button>
            <button
              onClick={() => setActiveType("teach")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeType === "teach"
                  ? "bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] shadow-sm"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tutors
            </button>
            <button
              onClick={() => setActiveType("learn")}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeType === "learn"
                  ? "bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] shadow-sm"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Learners
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="opacity-60 font-bold uppercase tracking-wider text-[10px] mr-1 flex items-center gap-1 shrink-0">
            <Filter className="w-3 h-3" />
            Dept:
          </span>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-3 py-1 rounded-lg font-semibold shrink-0 transition-all ${
                selectedDept === dept
                  ? "bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] shadow-sm"
                  : "bg-[#F6F1EB] dark:bg-[#122838] hover:opacity-80"
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {activeType === "offers" ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold">Live Skill Offers</h2>
            <span className="text-xs font-semibold opacity-70">{offers.length} offers live</span>
          </div>

          {offersLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-56 bg-[#EBDAC5]/60 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : offers.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {offers.map((offer) => (
                <div
                  key={offer._id}
                  className="bg-white dark:bg-[#173A52] rounded-2xl border border-[#E9DCCF] dark:border-[#264D68] p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div
                      onClick={() => setProfileUser(offer.tutor)}
                      className="flex items-center gap-3 cursor-pointer group"
                    >
                      {offer.tutor.avatarUrl ? (
                        <img
                          src={offer.tutor.avatarUrl}
                          alt={offer.tutor.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] font-bold flex items-center justify-center">
                          {offer.tutor.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate group-hover:underline">
                          {offer.tutor.name}
                        </p>
                        <p className="text-xs opacity-70 truncate">
                          {offer.tutor.username ? `@${offer.tutor.username} • ` : ""}
                          {offer.tutor.department}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-bold text-[#8A6A3B] dark:text-[#E4D1AF]">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {(offer.tutor.rating ?? 5).toFixed(1)}
                      </div>
                    </div>

                    <h3 className="font-extrabold text-base mt-3">{offer.skill}</h3>
                    {offer.description && (
                      <p className="text-xs opacity-80 mt-1">{offer.description}</p>
                    )}

                    <div className="mt-3 space-y-1 text-xs opacity-85">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{offer.campusHub}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {offer.availableTime} • {offer.durationHours}h
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setBookingTutor(offer.tutor)}
                    className="w-full py-2.5 rounded-xl bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] text-xs font-extrabold flex items-center justify-center gap-1.5 hover:opacity-90 transition"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    Sign Up &amp; Book ({offer.tokenCost} Token{offer.tokenCost > 1 ? "s" : ""})
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#173A52] rounded-3xl border border-[#E9DCCF] dark:border-[#264D68] p-10 text-center max-w-md mx-auto my-8">
              <h3 className="font-bold text-base">No live skill offers yet</h3>
              <p className="text-xs opacity-70 mt-1">
                Click &ldquo;Offer Skill&rdquo; below to create the first custom skill class!
              </p>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold">
              {activeType === "teach" ? "Available Peer Tutors" : "Students Seeking Mentors"}
            </h2>
            <span className="text-xs font-semibold opacity-70">
              {students.length} students found
            </span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-64 bg-[#EBDAC5]/60 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : isError ? (
            <div className="bg-rose-50 border border-rose-200 rounded-3xl p-8 text-center max-w-md mx-auto my-8 space-y-3">
              <p className="text-sm font-bold text-rose-900">Unable to load peer directory</p>
              <button
                onClick={() => refetch()}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Retry
              </button>
            </div>
          ) : students.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {students.map((student) => (
                <div
                  key={student._id}
                  onClick={() => setProfileUser(student)}
                  className="cursor-pointer"
                >
                  <SkillCard
                    student={student}
                    activeType={activeType === "learn" ? "learn" : "teach"}
                    onBook={(tutor) => setBookingTutor(tutor)}
                    isCurrentUser={user?._id === student._id}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#173A52] rounded-3xl border border-[#E9DCCF] dark:border-[#264D68] p-12 text-center max-w-md mx-auto my-8">
              <h3 className="font-bold text-base">No students matched</h3>
              <p className="text-xs opacity-70 mt-1">
                Try adjusting your search terms or selecting a different academic department.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Bottom Offer Skill Button */}
      {isAuthenticated && (
        <div className="flex justify-center pt-4 pb-6">
          <button
            onClick={() => setOfferModalOpen(true)}
            className="px-8 py-3.5 rounded-2xl bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] font-extrabold text-sm shadow-lg hover:opacity-90 transition flex items-center gap-2"
          >
            <PlusCircle className="w-5 h-5" />
            Offer Skill
          </button>
        </div>
      )}

      {/* Offer Skill Modal */}
      {offerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-[#173A52] rounded-3xl max-w-lg w-full p-6 border border-[#E9DCCF] dark:border-[#264D68] shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Offer a Skill</h2>
              <button onClick={() => setOfferModalOpen(false)} aria-label="Close offer modal">
                <X className="w-5 h-5" />
              </button>
            </div>

            {offerError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                {offerError}
              </div>
            )}

            <form onSubmit={handleCreateOffer} className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase mb-1">Skill Name *</label>
                <input
                  type="text"
                  value={offerSkill}
                  onChange={(e) => setOfferSkill(e.target.value)}
                  placeholder="e.g. Python, Calculus II"
                  className="w-full px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={offerDesc}
                  onChange={(e) => setOfferDesc(e.target.value)}
                  placeholder="What will learners gain from this session?"
                  className="w-full px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Favored Venue *</label>
                  <select
                    value={offerHub}
                    onChange={(e) => setOfferHub(e.target.value as CampusHub)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
                  >
                    {campusHubs.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Preferred Time *</label>
                  <input
                    type="text"
                    value={offerTime}
                    onChange={(e) => setOfferTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Duration (Hours)</label>
                  <select
                    value={offerDuration}
                    onChange={(e) => setOfferDuration(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
                  >
                    <option value={1}>1 Hour</option>
                    <option value={2}>2 Hours</option>
                    <option value={3}>3 Hours</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Tokens Charged</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={offerTokens}
                    onChange={(e) => setOfferTokens(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#E9DCCF] dark:border-[#264D68] bg-[#F6F1EB] dark:bg-[#122838] text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={offerSubmitting}
                className="w-full py-3 rounded-xl bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] font-extrabold text-sm mt-2"
              >
                {offerSubmitting ? "Publishing Offer..." : "Offer Skill"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* User Profile Detail Modal */}
      {profileUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white dark:bg-[#173A52] rounded-3xl max-w-md w-full p-6 border border-[#E9DCCF] dark:border-[#264D68] shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {profileUser.avatarUrl ? (
                  <img
                    src={profileUser.avatarUrl}
                    alt={profileUser.name}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] font-black text-xl flex items-center justify-center">
                    {profileUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-extrabold">{profileUser.name}</h3>
                  {profileUser.username && (
                    <p className="text-xs font-bold opacity-75">@{profileUser.username}</p>
                  )}
                  <p className="text-xs opacity-70">
                    {profileUser.department} • ★ {(profileUser.rating ?? 5).toFixed(1)} (
                    {profileUser.reviewCount ?? 0} reviews)
                  </p>
                </div>
              </div>
              <button onClick={() => setProfileUser(null)} aria-label="Close profile modal">
                <X className="w-5 h-5" />
              </button>
            </div>

            {profileUser.bio && <p className="text-xs leading-relaxed opacity-85">{profileUser.bio}</p>}

            <div>
              <h4 className="text-xs font-bold uppercase opacity-60 mb-2">Skills &amp; Experience</h4>
              {profileUser.skillExperiences && profileUser.skillExperiences.length > 0 ? (
                <div className="space-y-1.5">
                  {profileUser.skillExperiences.map((se, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F6F1EB] dark:bg-[#122838] text-xs"
                    >
                      <span className="font-bold flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" />
                        {se.skill}
                      </span>
                      <span className="opacity-75">{se.experience}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(profileUser.skillsToTeach || []).map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-[#EDD8BD] text-[#122838] text-xs font-semibold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase opacity-60 mb-2">Peer Reviews</h4>
              {profileReviews.length === 0 ? (
                <p className="text-xs opacity-60 italic">No reviews yet.</p>
              ) : (
                <div className="space-y-2">
                  {profileReviews.map((r) => (
                    <div
                      key={r.id}
                      className="p-2.5 rounded-xl bg-[#F6F1EB] dark:bg-[#122838] text-xs space-y-1"
                    >
                      <div className="flex justify-between font-bold">
                        <span>{r.reviewerName}</span>
                        <span>★ {r.rating}.0</span>
                      </div>
                      {r.feedback && <p className="opacity-80 italic">&ldquo;{r.feedback}&rdquo;</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                const target = profileUser;
                setProfileUser(null);
                setBookingTutor(target);
              }}
              className="w-full py-3 rounded-xl bg-[#122838] dark:bg-[#E4D1AF] text-[#E4D1AF] dark:text-[#122838] font-extrabold text-sm"
            >
              Book Session
            </button>
          </div>
        </div>
      )}

      {/* Booking Drawer / Modal */}
      <BookingDrawer
        tutor={bookingTutor}
        isOpen={Boolean(bookingTutor)}
        onClose={() => setBookingTutor(null)}
        onSuccess={() => {
          setSuccessBanner("Session booked successfully! Tokens locked into escrow.");
          refetch();
          refetchOffers();
        }}
      />
    </div>
  );
}
