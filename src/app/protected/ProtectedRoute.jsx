"use client";
// Retained for compatibility: role dashboards use DashboardShell guards now.
// Backend authorization on Express is the real enforcement layer.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  useEffect(() => { if (!loading && !user) router.replace("/login"); }, [loading, user, router]);
  if (loading || !user) return <div className="py-20 text-center text-sm text-[var(--color-text-muted)]">Checking session…</div>;
  return children;
}
