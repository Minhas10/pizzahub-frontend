"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { dashboardPathFor } from "@/app/lib/api";
export default function DashboardRedirect() {
  const { user, loading } = useAuth(); const router = useRouter();
  useEffect(() => { if (!loading) router.replace(user ? dashboardPathFor(user.role) : "/login"); }, [loading, user, router]);
  return <div className="py-24 text-center text-sm text-[var(--color-text-muted)]">Redirecting to your dashboard…</div>;
}
