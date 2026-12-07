import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { X, Star, MapPin, Award, MessageSquareQuote } from "lucide-react-native";
import { UserProfile, PeerReview } from "@skillx/shared-contracts";
import { useAppTheme } from "../context/ThemeContext";
import { mobileApiClient } from "../services/mobileApiClient";

interface UserProfileModalProps {
  user: UserProfile | null;
  visible: boolean;
  onClose: () => void;
  onBook?: (user: UserProfile) => void;
}

export function UserProfileModal({ user, visible, onClose, onBook }: UserProfileModalProps) {
  const { colors } = useAppTheme();

  const { data: reviews = [], isLoading } = useQuery<PeerReview[]>({
    queryKey: ["user-reviews", user?._id],
    enabled: visible && !!user?._id,
    queryFn: async () => {
      const res = await mobileApiClient.get(`/reviews/user/${user!._id}?limit=5`);
      return res.data?.data || [];
    },
  });

  if (!visible || !user) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.header}>
            <View style={styles.userRow}>
              {user.avatarUrl ? (
                <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
              ) : (
                <View style={[styles.avatarFallback, { backgroundColor: colors.primaryBtn }]}>
                  <Text style={[styles.avatarText, { color: colors.primaryBtnText }]}>
                    {user.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.text }]}>{user.name}</Text>
                {user.username ? (
                  <Text style={[styles.username, { color: colors.gold }]}>@{user.username}</Text>
                ) : null}
                <Text style={[styles.dept, { color: colors.muted }]}>
                  {user.department} • Sukkur IBA
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Rating & Hub */}
            <View style={styles.statsRow}>
              <View style={[styles.statPill, { backgroundColor: colors.surfaceAlt }]}>
                <Star size={14} color={colors.gold} fill={colors.gold} />
                <Text style={[styles.statText, { color: colors.text }]}>
                  {(user.rating ?? 5).toFixed(1)} ({user.reviewCount ?? 0} reviews)
                </Text>
              </View>
              {user.campusHubPreference ? (
                <View style={[styles.statPill, { backgroundColor: colors.surfaceAlt }]}>
                  <MapPin size={14} color={colors.textSecondary} />
                  <Text style={[styles.statText, { color: colors.text }]}>
                    {user.campusHubPreference}
                  </Text>
                </View>
              ) : null}
            </View>

            {user.bio ? (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.muted }]}>ABOUT</Text>
                <Text style={[styles.bioText, { color: colors.text }]}>{user.bio}</Text>
              </View>
            ) : null}

            {/* Skills & Experiences */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.muted }]}>
                SKILLS & EXPERIENCE
              </Text>
              {user.skillExperiences && user.skillExperiences.length > 0 ? (
                <View style={{ gap: 8 }}>
                  {user.skillExperiences.map((exp, idx) => (
                    <View
                      key={idx}
                      style={[styles.expRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
                    >
                      <Award size={15} color={colors.gold} />
                      <Text style={[styles.expSkill, { color: colors.text }]}>{exp.skill}</Text>
                      <Text style={[styles.expLevel, { color: colors.muted }]}>{exp.experience}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.tagsWrap}>
                  {(user.skillsToTeach || []).map((s, i) => (
                    <View key={i} style={[styles.skillTag, { backgroundColor: colors.badgeBg }]}>
                      <Text style={[styles.skillTagText, { color: colors.badgeText }]}>{s}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Reviews */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.muted }]}>
                PEER REVIEWS
              </Text>
              {isLoading ? (
                <ActivityIndicator size="small" color={colors.gold} />
              ) : reviews.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.muted }]}>
                  No reviews yet.
                </Text>
              ) : (
                <View style={{ gap: 8 }}>
                  {reviews.map((rev) => (
                    <View
                      key={rev.id}
                      style={[styles.reviewCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
                    >
                      <View style={styles.reviewHeader}>
                        <Text style={[styles.reviewerName, { color: colors.text }]}>
                          {rev.reviewerName}
                        </Text>
                        <View style={styles.reviewStars}>
                          <Star size={12} color={colors.gold} fill={colors.gold} />
                          <Text style={[styles.reviewRating, { color: colors.gold }]}>
                            {rev.rating}.0
                          </Text>
                        </View>
                      </View>
                      {rev.feedback ? (
                        <Text style={[styles.reviewFeedback, { color: colors.textSecondary }]}>
                          "{rev.feedback}"
                        </Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>

          {onBook && (
            <TouchableOpacity
              style={[styles.bookBtn, { backgroundColor: colors.primaryBtn }]}
              onPress={() => {
                onClose();
                onBook(user);
              }}
            >
              <Text style={[styles.bookBtnText, { color: colors.primaryBtnText }]}>
                Book 1-Hour Session (1 Token)
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    maxHeight: "85%",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  avatarImg: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarFallback: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 22,
    fontWeight: "800",
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
  },
  username: {
    fontSize: 13,
    fontWeight: "700",
  },
  dept: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  statPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statText: {
    fontSize: 12,
    fontWeight: "600",
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
    marginBottom: 8,
  },
  bioText: {
    fontSize: 13,
    lineHeight: 19,
  },
  expRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  expSkill: {
    fontSize: 13,
    fontWeight: "700",
    flex: 1,
  },
  expLevel: {
    fontSize: 12,
    fontWeight: "600",
  },
  tagsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  skillTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  skillTagText: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptyText: {
    fontSize: 12,
    fontStyle: "italic",
  },
  reviewCard: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  reviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reviewerName: {
    fontSize: 12,
    fontWeight: "700",
  },
  reviewStars: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  reviewRating: {
    fontSize: 12,
    fontWeight: "700",
  },
  reviewFeedback: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: "italic",
  },
  bookBtn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  bookBtnText: {
    fontSize: 14,
    fontWeight: "800",
  },
});
