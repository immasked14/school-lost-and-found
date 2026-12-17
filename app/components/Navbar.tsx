
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { getCurrentProfile } from "@/lib/profile";
import { useState, useEffect } from "react";

function Navbar() {
  const router = useRouter();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const syncAuth = async () => {
      const { data } = await supabase.auth.getUser();
      setIsLoggedIn(!!data.user);

      if (data.user) {
        const profile = await getCurrentProfile();
        setRole(profile.role);
      } else {
        setRole(null);
      }
    };

    syncAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setIsLoggedIn(!!session);

        if (session) {
          const profile = await getCurrentProfile();
          setRole(profile.role);
        } else {
          setRole(null);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    setRole(null);
    setMenuOpen(false);
    router.push("/");
  };

  const isOSA = role === "osa";

  const navLinks = isOSA
    ? [
        { href: "/osa", label: "OSA Dashboard" },
        { href: "/possible-matches", label: "Possible Matches" },
        { href: "/osa/claims", label: "Pending Claims" },
      ]
    : [
        { href: "/", label: "Home" },
        { href: "/found-items", label: "Found Items" },
        { href: "/report-lost", label: "Report Lost" },
        { href: "/report-found", label: "Report Found" },
        { href: "/claim", label: "Submit Claim" },
      ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="relative z-50 bg-blue-900 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">

        {/* LOGO */}
        <Link
          href={isOSA ? "/osa" : "/"}
          onClick={closeMenu}
          className="flex min-w-0 items-center gap-2 sm:gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-lg font-bold text-blue-900 sm:h-10 sm:w-10">
            &#128270;
          </div>

          <div className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight sm:text-lg">
              {isOSA ? "OSA Lost & Found" : "School Lost & Found"}
            </span>

            {isOSA && (
              <span className="text-xs font-semibold text-yellow-300">
                OSA Admin
              </span>
            )}
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-4 text-sm lg:flex xl:gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap transition hover:text-yellow-300"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* DESKTOP AUTH BUTTON */}
        <div className="hidden lg:block">
          {isLoggedIn ? (
            <button
              onClick={handleLogout}
              className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-blue-900 transition hover:bg-yellow-400"
            >
              Log Out
            </button>
          ) : (
            !isOSA && (
              <Link
                href="/login"
                className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-blue-900 transition hover:bg-yellow-400"
              >
                Log In
              </Link>
            )
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-700 text-2xl transition hover:bg-blue-800 lg:hidden"
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      {/* MOBILE DROPDOWN */}
      {menuOpen && (
        <div className="border-t border-blue-800 bg-blue-950 px-4 py-4 shadow-xl lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="rounded-lg px-4 py-3 text-sm font-medium transition hover:bg-blue-800 hover:text-yellow-300"
              >
                {link.label}
              </Link>
            ))}

            <div className="mt-3 border-t border-blue-800 pt-3">
              {isLoggedIn ? (
                <button
                  onClick={handleLogout}
                  className="w-full rounded-full bg-white px-5 py-3 text-sm font-semibold text-blue-900 transition hover:bg-yellow-400"
                >
                  Log Out
                </button>
              ) : (
                !isOSA && (
                  <Link
                    href="/login"
                    onClick={closeMenu}
                    className="block w-full rounded-full bg-white px-5 py-3 text-center text-sm font-semibold text-blue-900 transition hover:bg-yellow-400"
                  >
                    Log In
                  </Link>
                )
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
