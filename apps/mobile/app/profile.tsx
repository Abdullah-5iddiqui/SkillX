import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Plus, Trash2, Save } from "lucide-react-native";
import {
  Department,
  DepartmentSchema,
  CampusHub,
  CampusHubSchema,
  SkillExperience,
} from "@skillx/shared-contracts";
import { useAppTheme } from "../src/context/ThemeContext";
import { useMobileAuth } from "../src/hooks/useMobileAuth";
import { mobileApiClient } from "../src/services/mobileApiClient";

const DEPARTMENTS = DepartmentSchema.options;
const HUBS = CampusHubSchema.options;

export default function MobileProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { user, refreshProfile } = useMobileAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [department, setDepartment] = useState<Department>("CS");
  const [campusHub, setCampusHub] = useState<CampusHub>("Knowledge Center");
  const [bio, setBio] = useState("");
  const [skillExperiences, setSkillExperiences] = useState<SkillExperience[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [newExperience, setNewExperience] = useState("Intermediate (1+ yr)");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setUsername(user.username || "");
      setAvatarUrl(user.avatarUrl || "");
      setDepartment(user.department || "CS");
      setCampusHub(user.campusHubPreference || "Knowledge Center");
      setBio(user.bio || "");
      if (user.skillExperiences && user.skillExperiences.length > 0) {
        setSkillExperiences(user.skillExperiences);
      } else if (user.skillsToTeach && user.skillsToTeach.length > 0) {
        setSkillExperiences(
          user.skillsToTeach.map((s) => ({ skill: s, experience: "Proficient" }))
        );
      }
    }
  }, [user]);

  const handleAddSkill = () => {
    if (!newSkill.trim()) return;
    setSkillExperiences((prev) => [
      ...prev,
      { skill: newSkill.trim(), experience: newExperience.trim() || "Proficient" },
    ]);
    setNewSkill("");
  };

  const handleRemoveSkill = (idx: number) => {
    setSkillExperiences((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    if (name.trim().length < 2) {
      Alert.alert("Validation", "Name must be at least 2 characters.");
      return;
    }

    setIsSaving(true);
    try {
      const payload: Record<string, any> = {
        name: name.trim(),
        department,
        campusHubPreference: campusHub,
        bio: bio.trim(),
        skillExperiences,
        skillsToTeach: skillExperiences.map((s) => s.skill),
      };
      if (username.trim()) payload.username = username.trim();
      if (avatarUrl.trim()) payload.avatarUrl = avatarUrl.trim();

      await mobileApiClient.put("/users/profile", payload);
      await refreshProfile();
      Alert.alert("Saved", "Your SkillX profile has been updated!");
      router.back();
    } catch (err: any) {
      Alert.alert("Save Failed", err.response?.data?.message || err.message || "Could not update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Avatar Preview */}
      <View style={styles.avatarSection}>
        {avatarUrl.trim() ? (
          <Image source={{ uri: avatarUrl.trim() }} style={styles.avatarImg} />
        ) : (
          <View style={[styles.avatarFallback, { backgroundColor: colors.primaryBtn }]}>
            <Text style={[styles.avatarText, { color: colors.primaryBtnText }]}>
              {(name || user?.name || "A").charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={[styles.avatarHint, { color: colors.muted }]}>
          Paste a profile photo URL below (optional)
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.label, { color: colors.muted }]}>Profile Picture URL</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
          placeholder="https://..."
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          value={avatarUrl}
          onChangeText={setAvatarUrl}
        />

        <Text style={[styles.label, { color: colors.muted }]}>Full Name *</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
          placeholder="e.g. Asif Ahmed"
          placeholderTextColor={colors.muted}
          value={name}
          onChangeText={setName}
        />

        <Text style={[styles.label, { color: colors.muted }]}>Username</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
          placeholder="e.g. asif_ahmed"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          value={username}
          onChangeText={setUsername}
        />

        <Text style={[styles.label, { color: colors.muted }]}>Department</Text>
        <View style={styles.chipsWrap}>
          {DEPARTMENTS.map((dept) => {
            const active = department === dept;
            return (
              <TouchableOpacity
                key={dept}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primaryBtn : colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => setDepartment(dept)}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: active ? colors.primaryBtnText : colors.text }}>
                  {dept}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.muted }]}>Preferred Campus Hub</Text>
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
                <Text style={{ fontSize: 12, fontWeight: "700", color: active ? colors.primaryBtnText : colors.text }}>
                  {hub}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.muted }]}>Short Bio</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text, height: 76 }]}
          placeholder="Tell peers what you're good at..."
          placeholderTextColor={colors.muted}
          value={bio}
          onChangeText={setBio}
          multiline
        />

        <Text style={[styles.label, { color: colors.muted }]}>Skills & Experience</Text>
        {skillExperiences.map((item, idx) => (
          <View
            key={idx}
            style={[styles.skillRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.skillName, { color: colors.text }]}>{item.skill}</Text>
              <Text style={[styles.skillExp, { color: colors.gold }]}>{item.experience}</Text>
            </View>
            <TouchableOpacity onPress={() => handleRemoveSkill(idx)}>
              <Trash2 size={16} color={colors.danger} />
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.addSkillBox}>
          <TextInput
            style={[styles.input, { flex: 1, backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
            placeholder="Skill (e.g. Python)"
            placeholderTextColor={colors.muted}
            value={newSkill}
            onChangeText={setNewSkill}
          />
          <TextInput
            style={[styles.input, { flex: 1, backgroundColor: colors.surfaceAlt, borderColor: colors.border, color: colors.text }]}
            placeholder="Exp (e.g. 2 yrs)"
            placeholderTextColor={colors.muted}
            value={newExperience}
            onChangeText={setNewExperience}
          />
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primaryBtn }]}
            onPress={handleAddSkill}
          >
            <Plus size={18} color={colors.primaryBtnText} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primaryBtn }]}
          onPress={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <ActivityIndicator color={colors.primaryBtnText} />
          ) : (
            <>
              <Save size={18} color={colors.primaryBtnText} />
              <Text style={[styles.saveBtnText, { color: colors.primaryBtnText }]}>
                Save Profile
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 16,
  },
  avatarImg: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "800",
  },
  avatarHint: {
    fontSize: 11,
    marginTop: 6,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 6,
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
  skillRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  skillName: {
    fontSize: 14,
    fontWeight: "700",
  },
  skillExp: {
    fontSize: 12,
    fontWeight: "600",
  },
  addSkillBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  saveBtn: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "800",
  },
});
