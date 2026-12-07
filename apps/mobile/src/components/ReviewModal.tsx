import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { X, Star } from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { mobileApiClient } from "../services/mobileApiClient";

interface ReviewModalProps {
  visible: boolean;
  sessionId: string;
  peerName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReviewModal({
  visible,
  sessionId,
  peerName,
  onClose,
  onSuccess,
}: ReviewModalProps) {
  const { colors } = useAppTheme();
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!visible) return null;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await mobileApiClient.post("/reviews", {
        sessionId,
        rating,
        feedback: feedback.trim(),
      });
      Alert.alert("Thank You!", "Your rating has been saved.");
      setFeedback("");
      setRating(5);
      onSuccess();
      onClose();
    } catch (err: any) {
      Alert.alert("Review Failed", err.response?.data?.message || err.message || "Could not submit review");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Rate {peerName}</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.subtitle, { color: colors.muted }]}>
            How was your skill session? Your rating helps other Sukkur IBA learners.
          </Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => setRating(star)} style={{ padding: 4 }}>
                <Star
                  size={34}
                  color={colors.gold}
                  fill={rating >= star ? colors.gold : "transparent"}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { color: colors.muted }]}>
            Optional Comment Feedback
          </Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
            placeholder="Share what was helpful (optional)..."
            placeholderTextColor={colors.muted}
            value={feedback}
            onChangeText={setFeedback}
            multiline
          />

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primaryBtn }]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.primaryBtnText} />
            ) : (
              <Text style={[styles.submitText, { color: colors.primaryBtnText }]}>
                Submit Rating
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    padding: 20,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  starsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 18,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    height: 84,
    textAlignVertical: "top",
    fontSize: 14,
  },
  submitBtn: {
    marginTop: 16,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: {
    fontSize: 14,
    fontWeight: "800",
  },
});
