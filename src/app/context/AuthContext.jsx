"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authClient } from "@/app/lib/auth-client";
import { getMe } from "@/app/lib/api";

const AuthContext = createContext({ user: null, loading: true, login: async () => {}, loginWithGoogle: async () => {}, logout: async () => {}, signUp: async () => {}, refreshUser: async () => {} });

export function AuthProvider({ children }) {
  const { data: sessionData, isPending, refetch } = authClient.useSession();
  const [profile, setProfile] = useState(null);

  const loadProfile = useCallback(async () => {
    const p = await getMe().catch(() => null);
    setProfile(p); return p;
  }, []);

  // Signed-out state derives from sessionData (user is null without a
  // session), so only fetch the profile when a session exists.
  const sessionUserId = sessionData?.user?.id;
  useEffect(() => {
    if (!sessionUserId) return;
    let live = true;
    getMe().then(p => { if (live) setProfile(p); }).catch(() => {});
    return () => { live = false; };
  }, [sessionUserId]);

  const raw = sessionData?.user ?? null;
  const user = raw ? {
    ...raw, ...(profile || {}),
    uid: raw.id, id: raw.id,
    role: profile?.role || raw.role || "customer",
    subscriptionPlan: profile?.subscriptionPlan || raw.subscriptionPlan || "free",
    businessName: profile?.businessName || raw.businessName || "",
    displayName: profile?.name || raw.name || raw.email || "Pizza Lover",
    name: profile?.name || raw.name || "",
    photoURL: profile?.image || raw.image || "",
    image: profile?.image || raw.image || "",
    email: raw.email,
  } : null;

  async function login({ email, password } = {}) {
    if (!email || !password) throw new Error("Email and password are required.");
    const { data, error } = await authClient.signIn.email({ email, password });
    if (error) throw new Error(error.message || "Unable to sign in.");
    await refetch(); await loadProfile(); return data;
  }
  async function loginWithGoogle(callbackURL = "/dashboard") {
    const { data, error } = await authClient.signIn.social({ provider: "google", callbackURL });
    if (error) throw new Error(error.message || "Unable to sign in with Google.");
    return data;
  }
  async function signUp({ name, email, password, image, role } = {}) {
    if (!email || !password) throw new Error("Email and password are required.");
    const { data, error } = await authClient.signUp.email({
      name: name || email.split("@")[0], email, password,
      ...(image ? { image } : {}),
      ...(role ? { role } : {}),
    });
    if (error) throw new Error(error.message || "Unable to sign up.");
    await refetch(); await loadProfile(); return data;
  }
  async function logout() { const { error } = await authClient.signOut(); if (error) throw new Error(error.message || "Unable to sign out."); setProfile(null); await refetch(); }

  return <AuthContext.Provider value={{ user, loading: isPending, login, loginWithGoogle, logout, signUp, refreshUser: async () => { await refetch(); return loadProfile(); } }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
