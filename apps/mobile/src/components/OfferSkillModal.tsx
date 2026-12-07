import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { X } from "lucide-react-native";
import { CampusHub, CampusHubSchema } from "@skillx/shared-contracts";
import { useAppTheme } from "../context/ThemeContext";
import { mobileApiClient } from "../services/mobileApiClient";

interface OfferSkillModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const HUBS = CampusHubSchema.options;

export function OfferSkillModal({ visible, onClose, onSuccess }: OfferSkillModalProps) {
  const { colors } = useAppTheme();
  const [skill, setSkill] = useState("");
  const [description, setDescription] = useState("");
  const [campusHub, setCampusHub] = useState<CampusHub>(HUBS[0]);
  const [availableTime, setAvailableTime] = useState("Tomorrow 2:00 PM");
  const [durationHours, setDurationHours] = useState(1);
  const [tokenCost, setTokenCost] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!visible) return null;

  const handleSubmit = async () => {
    if (skill.trim().length < 2) {
      Alert.alert("Required", "Please enter the skill you are offering.");
      return;
    }
    if (availableTime.trim().length < 2) {
      Alert.alert("Required", "Please enter your preferred time.");
      return;
    }

    setIsSubmitting(true);
    try {
      await mobileApiClient.post("/offers", {
        skill: skill.trim(),
        description: description.trim(),
        campusHub,
        availableTime: availableTime.trim(),
        durationHours,
        tokenCost,
      });
      setSkill("");
      setDescription("");
      Alert.alert("Offer Live!", "Your skill offer is now visible to learners.");
      onSuccess();
      onClose();
    } catch (err: any) {
      Alert.alert("Failed", err.response?.data?.message || err.message || "Could not create offer");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Offer a Skill</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.label, { color: colors.muted }]}>Skill You Are Teaching *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
              placeholder="e.g. Python, Calculus II, Financial Modeling"
              placeholderTextColor={colors.muted}
              value={skill}
              onChangeText={setSkill}
            />

            <Text style={[styles.label, { color: colors.muted }]}>Short Description (Optional)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text, height: 70 }]}
              placeholder="What will you cover in this session?"
              placeholderTextColor={colors.muted}
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text style={[styles.label, { color: colors.muted }]}>Favored Venue (Campus Hub) *</Text>
            <View style={styles.chipsWrap}>
              {HUBS.map((hub) => {
                const active = campusHub === hub;
                return (
                  <TouchableOpacity
                    key={hub}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primaryBtn : colors.surfaceAlt,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => setCampusHub(hub)}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: active ? colors.primaryBtnText : colors.text,
                      }}
                    >
                      {hub}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.muted }]}>Preferred Date & Time *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
              placeholder="e.g. Mon & Wed 2:00 PM"
              placeholderTextColor={colors.muted}
              value={availableTime}
              onChangeText={setAvailableTime}
            />

            <Text style={[styles.label, { color: colors.muted }]}>Class Duration (Hours)</Text>
            <View style={styles.row}>
              {[1, 2, 3].map((h) => {
                const active = durationHours === h;
                return (
                  <TouchableOpacity
                    key={h}
                    style={[
                      styles.optBtn,
                      { backgroundColor: active ? colors.primaryBtn : colors.surfaceAlt, borderColor: colors.border },
                    ]}
                    onPress={() => setDurationHours(h)}
                  >
                    <Text style={{ fontWeight: "700", color: active ? colors.primaryBtnText : colors.text }}>
                      {h} {h === 1 ? "Hour" : "Hours"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.label, { color: colors.muted }]}>Tokens Charged</Text>
            <View style={styles.row}>
              {[1, 2, 3, 5].map((t) => {
                const active = tokenCost === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[
                      styles.optBtn,
                      { backgroundColor: active ? colors.primaryBtn : colors.surfaceAlt, borderColor: colors.border },
                    ]}
                    onPress={() => setTokenCost(t)}
                  >
                    <Text style={{ fontWeight: "700", color: active ? colors.primaryBtnText : colors.text }}>
                      {t} {t === 1 ? "Token" : "Tokens"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primaryBtn }]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.primaryBtnText} />
            ) : (
              <Text style={[styles.submitText, { color: colors.primaryBtnText }]}>
                Offer Skill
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
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  card: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    maxHeight: "90%",
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  optBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  submitBtn: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  submitText: {
    fontSize: 15,
    fontWeight: "800",
  },
});
