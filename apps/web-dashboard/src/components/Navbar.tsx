"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Coins,
  Lock,
  LogOut,
  User as UserIcon,
  Calendar,
  Compass,
  Menu,
  X,
  Moon,
  Sun,
  Info
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useWallet } from "@/hooks/useWallet";
import { useTheme } from "@/context/ThemeContext";

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { data: wallet } = useWallet();
  const { isDark, toggleDark } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  if (pathname === "/auth") return null;

  const currentTokens = wallet ? wallet.tokenBalance : user?.tokenBalance ?? 0;
  const currentEscrow = wallet ? wallet.escrowBalance : user?.escrowBalance ?? 0;

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#122838] text-white shadow-md border-b border-[#E4D1AF]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Burger + Brand Logo */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open side menu"
              className="p-2 rounded-lg text-[#EDD8BD] hover:bg-white/10 transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/explore" className="flex items-center space-x-2.5 group">
              <img
                src="/logo.png"
                alt="SkillX Logo"
                className="w-10 h-10 rounded-xl shadow-inner object-cover border border-[#E4D1AF]/30 group-hover:scale-105 transition-transform"
              />
              <div>
                <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-1">
                  Skill<span className="text-[#E4D1AF]">X</span>
                </span>
                <span className="hidden sm:block text-[10px] text-[#EDD8BD]/80 uppercase tracking-widest font-semibold">
                  Sukkur IBA University
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <Link
              href="/explore"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                pathname === "/explore" || pathname === "/"
                  ? "bg-white/15 text-[#E4D1AF]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Compass className="w-4 h-4 text-[#E4D1AF]" />
              Explore
            </Link>
            <Link
              href="/bookings"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                pathname?.startsWith("/bookings")
                  ? "bg-white/15 text-[#E4D1AF]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Calendar className="w-4 h-4 text-[#E4D1AF]" />
              Bookings
            </Link>
            <Link
              href="/wallet"
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                pathname === "/wallet"
                  ? "bg-white/15 text-[#E4D1AF]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Coins className="w-4 h-4 text-[#E4D1AF]" />
              Wallet
            </Link>
          </nav>

          {/* User Balance & Profile */}
          <div className="flex items-center space-x-3">
            <button
              onClick={toggleDark}
              aria-label="Toggle dark mode"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#E4D1AF] transition"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated && user ? (
              <>
                <Link
                  href="/wallet"
                  className="flex items-center space-x-2 bg-[#173A52] hover:bg-[#1e4a68] border border-[#E4D1AF]/30 px-3 py-1.5 rounded-full transition-all text-xs font-semibold"
                >
                  <div className="flex items-center gap-1 text-[#E4D1AF]">
                    <Coins className="w-3.5 h-3.5" />
                    <span>{currentTokens}</span>
                    <span className="hidden xs:inline text-white/80">Tokens</span>
                  </div>
                  {currentEscrow > 0 && (
                    <div className="flex items-center gap-0.5 text-[#EDD8BD] border-l border-white/20 pl-2">
                      <Lock className="w-3 h-3" />
                      <span>{currentEscrow}</span>
                    </div>
                  )}
                </Link>

                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    aria-label="Open account menu"
                    className="flex items-center space-x-2 focus:outline-none p-1 rounded-full hover:ring-2 hover:ring-[#E4D1AF] transition"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover shadow"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#E4D1AF] text-[#122838] font-bold flex items-center justify-center text-xs shadow">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </button>

                  {dropdownOpen && (
                    <div
                      onClick={() => setDropdownOpen(false)}
                      className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#173A52] rounded-xl shadow-xl py-2 z-50 text-[#122838] dark:text-[#EDD8BD] border border-[#E9DCCF] dark:border-[#264D68]"
                    >
                      <div className="px-4 py-2 border-b border-[#E9DCCF] dark:border-[#264D68]">
                        <p className="text-sm font-bold truncate">{user.name}</p>
                        <p className="text-xs opacity-75 truncate">{user.email}</p>
                        <span className="inline-block mt-1 text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#EDD8BD] text-[#122838]">
                          {user.department}
                        </span>
                      </div>

                      <Link
                        href="/profile"
                        className="block px-4 py-2 text-xs font-medium hover:bg-[#F6F1EB] dark:hover:bg-[#122838] flex items-center gap-2"
                      >
                        <UserIcon className="w-4 h-4" />
                        My Profile &amp; Skills
                      </Link>

                      <Link
                        href="/wallet"
                        className="block px-4 py-2 text-xs font-medium hover:bg-[#F6F1EB] dark:hover:bg-[#122838] flex items-center gap-2"
                      >
                        <Coins className="w-4 h-4" />
                        Manage Token Wallet
                      </Link>

                      <button
                        onClick={logout}
                        className="w-full text-left px-4 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-2 border-t border-[#E9DCCF] dark:border-[#264D68] mt-1"
                      >
                        <LogOut className="w-4 h-4" />
                        Log Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                href="/auth"
                className="bg-[#E4D1AF] hover:bg-[#EDD8BD] text-[#122838] text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Slide-Over Side Burger Menu */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85vw] bg-white dark:bg-[#173A52] text-[#122838] dark:text-[#EDD8BD] h-full shadow-2xl border-r border-[#E9DCCF] dark:border-[#264D68] flex flex-col justify-between">
            <div>
              <div className="bg-[#122838] p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="SkillX" className="w-9 h-9 rounded-lg object-cover" />
                  <div>
                    <p className="font-extrabold text-base">SkillX</p>
                    <p className="text-[11px] text-[#E4D1AF]">Sukkur IBA Peer Exchange</p>
                  </div>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close side menu"
                  className="p-1.5 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5 text-[#EDD8BD]" />
                </button>
              </div>

              <div className="p-4 space-y-1 text-sm font-semibold">
                <Link
                  href="/explore"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F1EB] dark:hover:bg-[#122838]"
                >
                  <Compass className="w-4 h-4" />
                  Explore &amp; Offers
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F1EB] dark:hover:bg-[#122838]"
                >
                  <UserIcon className="w-4 h-4" />
                  My Profile &amp; Skills
                </Link>
                <Link
                  href="/bookings"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F1EB] dark:hover:bg-[#122838]"
                >
                  <Calendar className="w-4 h-4" />
                  Bookings &amp; Handshakes
                </Link>
                <Link
                  href="/wallet"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F1EB] dark:hover:bg-[#122838]"
                >
                  <Coins className="w-4 h-4" />
                  Token Wallet
                </Link>

                <button
                  onClick={toggleDark}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#F6F1EB] dark:hover:bg-[#122838]"
                >
                  <span className="flex items-center gap-3">
                    {isDark ? <Sun className="w-4 h-4 text-[#E4D1AF]" /> : <Moon className="w-4 h-4" />}
                    Dark Mode
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#EDD8BD] text-[#122838] font-bold">
                    {isDark ? "ON" : "OFF"}
                  </span>
                </button>

                <button
                  onClick={() => setAboutOpen((p) => !p)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F6F1EB] dark:hover:bg-[#122838]"
                >
                  <Info className="w-4 h-4" />
                  About SkillX
                </button>

                {aboutOpen && (
                  <div className="mx-2 p-3 rounded-xl bg-[#F6F1EB] dark:bg-[#122838] text-xs font-normal space-y-1 border border-[#E9DCCF] dark:border-[#264D68]">
                    <p className="font-bold">SkillX — Sukkur IBA University</p>
                    <p className="opacity-80">
                      Peer-to-peer skill exchange powered by zero-fiat SkillX Tokens, ACID escrow, and campus hub verification.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {isAuthenticated && (
              <div className="p-4 border-t border-[#E9DCCF] dark:border-[#264D68]">
                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-sm font-bold"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </button>
              </div>
            )}
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setDrawerOpen(false)} />
        </div>
      )}
    </>
  );
}
