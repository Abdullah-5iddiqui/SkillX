import React, { useState } from "react";
import { TouchableOpacity } from "react-native";
import { Tabs } from "expo-router";
import { Compass, CalendarCheck, MessageSquare, Wallet, Menu } from "lucide-react-native";
import { useAppTheme } from "../../src/context/ThemeContext";
import { SideMenuModal } from "../../src/components/SideMenuModal";

export default function TabsLayout() {
  const { colors } = useAppTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: true,
          headerStyle: {
            backgroundColor: colors.headerBg,
          },
          headerTitleStyle: {
            fontWeight: "700",
            color: colors.headerText,
          },
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => setMenuOpen(true)}
              style={{ marginLeft: 16, padding: 4 }}
              accessibilityLabel="Open menu"
            >
              <Menu size={22} color={colors.headerText} />
            </TouchableOpacity>
          ),
          tabBarActiveTintColor: colors.gold,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "600",
          },
        }}
      >
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explore",
            tabBarIcon: ({ color, size }) => <Compass size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="sessions"
          options={{
            title: "Sessions",
            tabBarIcon: ({ color, size }) => <CalendarCheck size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="chat"
          options={{
            title: "Chat",
            tabBarIcon: ({ color, size }) => <MessageSquare size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="wallet"
          options={{
            title: "Wallet",
            tabBarIcon: ({ color, size }) => <Wallet size={size} color={color} />,
          }}
        />
      </Tabs>

      <SideMenuModal visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
