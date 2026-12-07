import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Image,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import {
  X,
  User,
  Moon,
  Sun,
  Info,
  LogOut,
  Coins,
  ChevronRight,
} from "lucide-react-native";
import { useAppTheme } from "../context/ThemeContext";
import { useMobileAuth } from "../hooks/useMobileAuth";

interface SideMenuModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SideMenuModal({ visible, onClose }: SideMenuModalProps) {
  const router = useRouter();
  const { isDark, toggleDark, colors } = useAppTheme();
  const { user, logout } = useMobileAuth();
  const [showAbout, setShowAbout] = useState(false);

  if (!visible) return null;

  const handleNavigateProfile = () => {
    onClose();
    router.push("/profile" as any);
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out of SkillX?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          onClose();
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.drawer, { backgroundColor: colors.surface, borderRightColor: colors.border }]}>
          {/* Header */}
          <View style={[styles.header, { backgroundColor: "#122838" }]}>
            <View style={styles.headerTop}>
              <View style={styles.brandRow}>
                <Image
                  source={require("../../assets/logo.png")}
                  style={styles.brandLogo}
                />
                <View>
                  <Text style={styles.brandTitle}>SkillX</Text>
                  <Text style={styles.brandSub}>Sukkur IBA Exchange</Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <X size={20} color="#EDD8BD" />
              </TouchableOpacity>
            </View>

            {user && (
              <View style={styles.userBox}>
                {user.avatarUrl ? (
                  <Image source={{ uri: user.avatarUrl }} style={styles.avatarImg} />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarText}>
                      {(user.name || "S").charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {user.name}
                  </Text>
                  <Text style={styles.userMeta} numberOfLines={1}>
                    {user.username ? `@${user.username} • ` : ""}
                    {user.department}
                  </Text>
                </View>
                <View style={styles.tokenPill}>
                  <Coins size={13} color="#E4D1AF" />
                  <Text style={styles.tokenPillText}>{user.tokenBalance}</Text>
                </View>
              </View>
            )}
          </View>

          {/* Menu Items */}
          <View style={styles.menuList}>
            <TouchableOpacity
              style={[styles.menuItem, { borderBottomColor: colors.border }]}
              onPress={handleNavigateProfile}
            >
              <View style={styles.menuLeft}>
                <User size={20} color={colors.text} />
                <Text style={[styles.menuText, { color: colors.text }]}>My Profile & Skills</Text>
              </View>
              <ChevronRight size={18} color={colors.muted} />
            </TouchableOpacity>

            <View style={[styles.menuItem, { borderBottomColor: colors.border }]}>
              <View style={styles.menuLeft}>
                {isDark ? (
                  <Moon size={20} color={colors.gold} />
                ) : (
                  <Sun size={20} color={colors.text} />
                )}
                <Text style={[styles.menuText, { color: colors.text }]}>Dark Mode</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleDark}
                trackColor={{ false: "#D7C5B3", true: "#E4D1AF" }}
                thumbColor={isDark ? "#122838" : "#173A52"}
              />
            </View>

            <TouchableOpacity
              style={[styles.menuItem, { borderBottomColor: colors.border }]}
              onPress={() => setShowAbout((prev) => !prev)}
            >
              <View style={styles.menuLeft}>
                <Info size={20} color={colors.text} />
                <Text style={[styles.menuText, { color: colors.text }]}>About SkillX</Text>
              </View>
              <ChevronRight size={18} color={colors.muted} />
            </TouchableOpacity>

            {showAbout && (
              <View style={[styles.aboutBox, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                <Text style={[styles.aboutTitle, { color: colors.text }]}>
                  SkillX — Sukkur IBA Peer Exchange
                </Text>
                <Text style={[styles.aboutBody, { color: colors.muted }]}>
                  Exchange skills with verified @iba-suk.edu.pk peers using zero-fiat SkillX Tokens.
                  Tokens lock safely in escrow and release via QR or 4-digit campus handshake.
                </Text>
                <Text style={[styles.aboutVersion, { color: colors.gold }]}>Version 1.0.0</Text>
              </View>
            )}
          </View>

          {/* Footer Logout */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <LogOut size={18} color="#EF4444" />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  drawer: {
    width: "80%",
    maxWidth: 320,
    height: "100%",
    borderRightWidth: 1,
    justifyContent: "space-between",
  },
  backdrop: {
    flex: 1,
  },
  header: {
    paddingTop: 48,
    paddingBottom: 20,
    paddingHorizontal: 18,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandLogo: {
    width: 38,
    height: 38,
    borderRadius: 10,
  },
  brandTitle: {
    color: "#EDD8BD",
    fontSize: 18,
    fontWeight: "800",
  },
  brandSub: {
    color: "#E4D1AF",
    fontSize: 11,
  },
  closeBtn: {
    padding: 6,
  },
  userBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#173A52",
    padding: 12,
    borderRadius: 14,
  },
  avatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E4D1AF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#122838",
    fontWeight: "800",
    fontSize: 16,
  },
  userName: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  userMeta: {
    color: "#EDD8BD",
    fontSize: 11,
    marginTop: 2,
  },
  tokenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#122838",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tokenPillText: {
    color: "#E4D1AF",
    fontWeight: "800",
    fontSize: 12,
  },
  menuList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuText: {
    fontSize: 15,
    fontWeight: "600",
  },
  aboutBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  aboutTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 4,
  },
  aboutBody: {
    fontSize: 12,
    lineHeight: 17,
  },
  aboutVersion: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 6,
  },
  footer: {
    padding: 18,
    borderTopWidth: 1,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 15,
    fontWeight: "700",
  },
});
