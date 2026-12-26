"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, FileText, LayoutDashboard, LogOut, ShieldCheck, Users } from "lucide-react";
import type { Role, User } from "@/types";
import { api } from "@/lib/api";
import { clearSession, getHomePathForRole, getStoredUser, getToken, setSession } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";

interface AppShellProps {
  allowedRoles: Role[];
  children: (user: User) => ReactNode;
}

export function AppShell({ allowedRoles, children }: AppShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    const cached = getStoredUser();
    if (cached && allowedRoles.includes(cached.role)) {
      setUser(cached);
    }

    api<{ user: User }>("/auth/me")
      .then(({ user: fresh }) => {
        setSession(token, fresh);
        if (!allowedRoles.includes(fresh.role)) {
          router.replace(getHomePathForRole(fresh.role));
          return;
        }
        setUser(fresh);
        setLoading(false);
      })
      .catch(() => {
        clearSession();
        router.replace("/login");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  function handleSignOut() {
    clearSession();
    router.replace("/login");
  }

  const navItems =
    user?.role === "AGENT"
      ? [
          { href: "/agent", label: "Students", icon: Users, matchExact: false },
          { href: "/agent/applications", label: "Applications", icon: FileText, matchExact: true },
        ]
      : user?.role === "UNIVERSITY"
      ? [
          { href: "/university", label: "Applications", icon: LayoutDashboard, matchExact: false },
          { href: "/university/programs", label: "Programs", icon: BookOpen, matchExact: true },
        ]
      : [{ href: "/admin", label: "Overview", icon: ShieldCheck, matchExact: true }];

  function isNavActive(href: string, matchExact: boolean) {
    if (matchExact) return pathname === href;
    if (href === "/agent") return pathname === "/agent" || pathname.startsWith("/agent/students");
    if (href === "/university") {
      return pathname === "/university" || pathname.startsWith("/university/applications");
    }
    return pathname.startsWith(href);
  }

  if (loading && !user) {
    return (
      <div className="auth-shell">
        <div className="loading-box">Loading your ConnectedHE workspace…</div>
      </div>
    );
  }

  if (!user) return null;

  const orgLabel =
    user.role === "UNIVERSITY"
      ? user.university?.name || user.organizationName || "University"
      : user.role === "AGENT"
      ? user.agentProfile?.agencyName || user.organizationName || "Admission Agent"
      : "Platform Admin";

  return (
    <div className="portal-shell">
      <header className="portal-header">
        <div className="container portal-header-inner">
          <div className="portal-left">
            <Link href={getHomePathForRole(user.role)} className="brand">
              <span className="brand-mark">C</span>
              <span>
                Connected<span className="accent">HE</span>
              </span>
            </Link>

            <nav className="portal-nav" aria-label="Workspace navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.href, item.matchExact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`portal-nav-link ${active ? "active" : ""}`}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="portal-right">
            <div className="user-chip">
              <div className="user-chip-text">
                <div className="user-chip-name">{user.name}</div>
                <div className="user-chip-org">{orgLabel}</div>
              </div>
              <Avatar src={user.avatarUrl} name={user.name} size={36} />
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="portal-main">
        <div className="container">{children(user)}</div>
      </main>
    </div>
  );
}
