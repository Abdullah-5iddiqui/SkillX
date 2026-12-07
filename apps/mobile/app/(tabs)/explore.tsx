import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Alert,
  Image,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Search, Star, BookOpen, Clock, MapPin, PlusCircle, Coins } from "lucide-react-native";
import {
  CampusHub,
  CampusHubSchema,
  DepartmentSchema,
  UserProfile,
  SkillOffer,
} from "@skillx/shared-contracts";
import { mobileApiClient } from "../../src/services/mobileApiClient";
import { useMobileAuth } from "../../src/hooks/useMobileAuth";
import { useAppTheme } from "../../src/context/ThemeContext";
import { CampusHubPicker } from "../../src/components/CampusHubPicker";
import { OfferSkillModal } from "../../src/components/OfferSkillModal";
import { UserProfileModal } from "../../src/components/UserProfileModal";

const DEPARTMENTS = ["All", ...DepartmentSchema.options];

export default function ExploreScreen() {
  const queryClient = useQueryClient();
  const { user } = useMobileAuth();
  const { colors } = useAppTheme();

  const [viewMode, setViewMode] = useState<"offers" | "peers">("offers");
  const [search, setSearch] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");

  // Modals
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [profileUser, setProfileUser] = useState<UserProfile | null>(null);

  // Booking Modal State
  const [selectedTutor, setSelectedTutor] = useState<UserProfile | null>(null);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedHub, setSelectedHub] = useState<CampusHub>(CampusHubSchema.options[0]);
  const [scheduledHoursAhead, setScheduledHoursAhead] = useState(24);
  const [durationHours, setDurationHours] = useState(1);

  // Fetch live skill offers
  const {
    data: offers = [],
    isLoading: offersLoading,
    refetch: refetchOffers,
  } = useQuery<SkillOffer[]>({
    queryKey: ["skill-offers", search, selectedDept],
    queryFn: async () => {
      const res = await mobileApiClient.get("/offers", {
        params: {
          q: search || undefined,
          department: selectedDept !== "All" ? selectedDept : undefined,
        },
      });
      return res.data.data || [];
    },
  });

  // Fetch peers
  const {
    data: peers = [],
    isLoading: peersLoading,
    refetch: refetchPeers,
  } = useQuery<UserProfile[]>({
    queryKey: ["peers", search, selectedDept],
    queryFn: async () => {
      const res = await mobileApiClient.get("/users/search", {
        params: {
          q: search || undefined,
          department: selectedDept !== "All" ? selectedDept : undefined,
        },
      });
      return res.data.data || [];
    },
  });

  const bookMutation = useMutation({
    mutationFn: async () => {
      if (!selectedTutor || !selectedSkill) return;
      const scheduledTime = new Date(
        Date.now() + scheduledHoursAhead * 60 * 60 * 1000
      ).toISOString();
      const res = await mobileApiClient.post("/bookings", {
        tutorId: selectedTutor._id,
        skill: selectedSkill,
        campusHub: selectedHub,
        scheduledTime,
        durationHours,
      });
      return res.data;
    },
    onSuccess: async () => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        "Session Booked!",
        `${durationHours} Token(s) locked into escrow. The tutor must confirm to accept.`,
        [{ text: "OK", onPress: () => setSelectedTutor(null) }]
      );
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
    },
    onError: async (err: any) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Booking Failed",
        err.response?.data?.message || err.message || "Could not book session"
      );
    },
  });

  const openBooking = (
    tutor: UserProfile,
    presetSkill?: string,
    presetHub?: CampusHub,
    presetDuration?: number
  ) => {
    if (user && user._id === tutor._id) {
      Alert.alert("Anti-Self Trading", "You cannot book a skill session with yourself.");
      return;
    }
    const hrs = presetDuration || 1;
    if (user && user.tokenBalance < hrs) {
      Alert.alert(
        "Insufficient Tokens",
        `You need at least ${hrs} Token(s) in your balance to book this session.`
      );
      return;
    }
    setSelectedTutor(tutor);
    setSelectedSkill(presetSkill || tutor.skillsToTeach?.[0] || "General Tutoring");
    setSelectedHub(presetHub || tutor.campusHubPreference || CampusHubSchema.options[0]);
    setDurationHours(hrs);
    setScheduledHoursAhead(24);
  };

  // Hide logged-in user's own cards & own offers
  const filteredPeers = peers.filter((p) => p._id !== user?._id);
  const filteredOffers = offers.filter((o) => o.tutor?._id !== user?._id);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* View Mode Switcher */}
      <View style={[styles.modeBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[
            styles.modeBtn,
            viewMode === "offers" && { backgroundColor: colors.primaryBtn },
          ]}
          onPress={() => setViewMode("offers")}
        >
          <Text
            style={[
              styles.modeBtnText,
              { color: viewMode === "offers" ? colors.primaryBtnText : colors.muted },
            ]}
          >
            Skill Offers ({filteredOffers.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeBtn,
            viewMode === "peers" && { backgroundColor: colors.primaryBtn },
          ]}
          onPress={() => setViewMode("peers")}
        >
          <Text
            style={[
              styles.modeBtnText,
              { color: viewMode === "peers" ? colors.primaryBtnText : colors.muted },
            ]}
          >
            Students ({filteredPeers.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Header */}
      <View
        style={[
          styles.searchBarContainer,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Search size={18} color={colors.muted} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search skill, topic, or tutor..."
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Department Filter Pills */}
      <View style={styles.deptFilterWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.deptList}
        >
          {DEPARTMENTS.map((dept) => {
            const isSelected = selectedDept === dept;
            return (
              <TouchableOpacity
                key={dept}
                style={[
                  styles.deptPill,
                  {
                    backgroundColor: isSelected ? colors.primaryBtn : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setSelectedDept(dept)}
              >
                <Text
                  style={[
                    styles.deptPillText,
                    { color: isSelected ? colors.primaryBtnText : colors.text },
                  ]}
                >
                  {dept}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main List */}
      {viewMode === "offers" ? (
        offersLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.gold} />
          </View>
        ) : (
          <FlatList
            data={filteredOffers}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContent}
            onRefresh={refetchOffers}
            refreshing={offersLoading}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <BookOpen size={44} color={colors.muted} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                  No Live Skill Offers Yet
                </Text>
                <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
                  Tap "Offer Skill" below to post the first class or check the Students tab!
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View
                style={[
                  styles.tutorCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <TouchableOpacity
                  style={styles.cardHeader}
                  onPress={() => setProfileUser(item.tutor)}
                >
                  {item.tutor.avatarUrl ? (
                    <Image source={{ uri: item.tutor.avatarUrl }} style={styles.avatarImg} />
                  ) : (
                    <View style={[styles.avatar, { backgroundColor: colors.primaryBtn }]}>
                      <Text style={[styles.avatarText, { color: colors.primaryBtnText }]}>
                        {item.tutor.name.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View style={styles.tutorInfo}>
                    <Text style={[styles.tutorName, { color: colors.text }]}>
                      {item.tutor.name}
                    </Text>
                    <Text style={[styles.tutorDept, { color: colors.muted }]}>
                      {item.tutor.username ? `@${item.tutor.username} • ` : ""}
                      {item.tutor.department}
                    </Text>
                    <View style={styles.ratingRow}>
                      <Star size={13} color={colors.gold} fill={colors.gold} />
                      <Text style={[styles.ratingText, { color: colors.gold }]}>
                        {(item.tutor.rating ?? 5).toFixed(1)} ({item.tutor.reviewCount ?? 0} reviews)
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.costPill, { backgroundColor: colors.badgeBg }]}>
                    <Coins size={12} color={colors.badgeText} />
                    <Text style={[styles.costPillText, { color: colors.badgeText }]}>
                      {item.tokenCost} Token{item.tokenCost > 1 ? "s" : ""}
                    </Text>
                  </View>
                </TouchableOpacity>

                <Text style={[styles.offerSkillTitle, { color: colors.text }]}>{item.skill}</Text>
                {item.description ? (
                  <Text style={[styles.offerDesc, { color: colors.muted }]}>
                    {item.description}
                  </Text>
                ) : null}

                <View style={styles.offerMeta}>
                  <View style={styles.metaItem}>
                    <MapPin size={13} color={colors.gold} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                      {item.campusHub}
                    </Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Clock size={13} color={colors.gold} />
                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                      {item.availableTime} • {item.durationHours}h
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.bookButton, { backgroundColor: colors.primaryBtn }]}
                  onPress={() =>
                    openBooking(item.tutor, item.skill, item.campusHub, item.durationHours)
                  }
                >
                  <Text style={[styles.bookButtonText, { color: colors.primaryBtnText }]}>
                    Sign Up & Book ({item.tokenCost} Token{item.tokenCost > 1 ? "s" : ""})
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )
      ) : peersLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.gold} />
        </View>
      ) : (
        <FlatList
          data={filteredPeers}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          onRefresh={refetchPeers}
          refreshing={peersLoading}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <BookOpen size={44} color={colors.muted} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No Other Students Found</Text>
              <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
                Try searching another skill or department.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.tutorCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => setProfileUser(item)}
              >
                {item.avatarUrl ? (
                  <Image source={{ uri: item.avatarUrl }} style={styles.avatarImg} />
                ) : (
                  <View style={[styles.avatar, { backgroundColor: colors.primaryBtn }]}>
                    <Text style={[styles.avatarText, { color: colors.primaryBtnText }]}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.tutorInfo}>
                  <Text style={[styles.tutorName, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.tutorDept, { color: colors.muted }]}>
                    {item.username ? `@${item.username} • ` : ""}
                    {item.department}
                  </Text>
                  <View style={styles.ratingRow}>
                    <Star size={13} color={colors.gold} fill={colors.gold} />
                    <Text style={[styles.ratingText, { color: colors.gold }]}>
                      {(item.rating ?? 5).toFixed(1)} ({item.reviewCount ?? 0} reviews)
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>

              <View style={styles.skillsRow}>
                {(item.skillsToTeach || []).map((skill, idx) => (
                  <View key={idx} style={[styles.skillBadge, { backgroundColor: colors.badgeBg }]}>
                    <Text style={[styles.skillBadgeText, { color: colors.badgeText }]}>
                      {skill}
                    </Text>
                  </View>
                ))}
              </View>

              <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
                <TouchableOpacity
                  style={[styles.profileBtn, { borderColor: colors.border }]}
                  onPress={() => setProfileUser(item)}
                >
                  <Text style={[styles.profileBtnText, { color: colors.text }]}>View Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.bookButton, { flex: 1, backgroundColor: colors.primaryBtn }]}
                  onPress={() => openBooking(item)}
                >
                  <Text style={[styles.bookButtonText, { color: colors.primaryBtnText }]}>
                    Book Session
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* Bottom Offer Skill Bar */}
      <View style={[styles.offerFooter, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.offerSkillBtn, { backgroundColor: colors.primaryBtn }]}
          onPress={() => setOfferModalOpen(true)}
        >
          <PlusCircle size={18} color={colors.primaryBtnText} />
          <Text style={[styles.offerSkillBtnText, { color: colors.primaryBtnText }]}>
            Offer Skill
          </Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <OfferSkillModal
        visible={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        onSuccess={() => {
          refetchOffers();
          refetchPeers();
        }}
      />

      <UserProfileModal
        user={profileUser}
        visible={!!profileUser}
        onClose={() => setProfileUser(null)}
        onBook={(u) => openBooking(u)}
      />

      {/* Booking Modal */}
      {selectedTutor && (
        <Modal
          visible={!!selectedTutor}
          animationType="slide"
          transparent
          onRequestClose={() => setSelectedTutor(null)}
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.modalContent,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                Book Session with {selectedTutor.name}
              </Text>
              <Text style={[styles.modalSubtitle, { color: colors.gold }]}>
                Escrow Deposit: {durationHours} SkillX Token{durationHours > 1 ? "s" : ""}
              </Text>

              <Text style={[styles.modalSectionLabel, { color: colors.muted }]}>Skill</Text>
              <TextInput
                style={[
                  styles.skillInput,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                value={selectedSkill}
                onChangeText={setSelectedSkill}
              />

              <CampusHubPicker selectedHub={selectedHub} onSelectHub={setSelectedHub} />

              <Text style={[styles.modalSectionLabel, { color: colors.muted, marginTop: 14 }]}>
                Schedule
              </Text>
              <View style={styles.scheduleRow}>
                {[
                  { label: "Tomorrow", hours: 24 },
                  { label: "In 2 Days", hours: 48 },
                  { label: "In 3 Days", hours: 72 },
                ].map((item) => {
                  const active = scheduledHoursAhead === item.hours;
                  return (
                    <TouchableOpacity
                      key={item.hours}
                      style={[
                        styles.scheduleChip,
                        {
                          backgroundColor: active ? colors.primaryBtn : colors.surfaceAlt,
                          borderColor: colors.border,
                        },
                      ]}
                      onPress={() => setScheduledHoursAhead(item.hours)}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "700",
                          color: active ? colors.primaryBtnText : colors.text,
                        }}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.cancelBtn, { borderColor: colors.border }]}
                  onPress={() => setSelectedTutor(null)}
                  disabled={bookMutation.isPending}
                >
                  <Text style={{ fontWeight: "700", color: colors.text }}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.confirmBtn, { backgroundColor: colors.primaryBtn }]}
                  onPress={() => bookMutation.mutate()}
                  disabled={bookMutation.isPending}
                >
                  {bookMutation.isPending ? (
                    <ActivityIndicator color={colors.primaryBtnText} />
                  ) : (
                    <Text style={{ fontWeight: "800", color: colors.primaryBtnText }}>
                      Confirm Escrow ({durationHours} Token{durationHours > 1 ? "s" : ""})
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  modeBar: {
    flexDirection: "row",
    padding: 8,
    gap: 8,
    borderBottomWidth: 1,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    margin: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  deptFilterWrapper: {
    marginBottom: 6,
  },
  deptList: {
    paddingHorizontal: 12,
    gap: 8,
  },
  deptPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  deptPillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 12,
    paddingBottom: 90,
    gap: 12,
  },
  emptyContainer: {
    paddingVertical: 50,
    alignItems: "center",
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 4,
  },
  tutorCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatarImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontWeight: "800",
    fontSize: 16,
  },
  tutorInfo: {
    flex: 1,
  },
  tutorName: {
    fontSize: 15,
    fontWeight: "800",
  },
  tutorDept: {
    fontSize: 12,
    marginTop: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "700",
  },
  costPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  costPillText: {
    fontSize: 11,
    fontWeight: "800",
  },
  offerSkillTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 10,
  },
  offerDesc: {
    fontSize: 13,
    marginTop: 4,
    lineHeight: 18,
  },
  offerMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 10,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "600",
  },
  skillsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  skillBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  skillBadgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
  profileBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
  },
  profileBtnText: {
    fontSize: 13,
    fontWeight: "700",
  },
  bookButton: {
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: "center",
  },
  bookButtonText: {
    fontSize: 13,
    fontWeight: "800",
  },
  offerFooter: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  offerSkillBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 12,
  },
  offerSkillBtnText: {
    fontSize: 15,
    fontWeight: "800",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  modalSubtitle: {
    fontSize: 13,
    fontWeight: "700",
    marginTop: 2,
    marginBottom: 14,
  },
  modalSectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  skillInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    marginBottom: 14,
  },
  scheduleRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  scheduleChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  cancelBtn: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: "center",
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
