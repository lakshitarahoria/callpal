"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Zap, BookOpen, UserCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

export default function BottomNav() {
  const pathname = usePathname();
  const [appMode, setAppMode] = useState<"calm" | "power" | null>(null);

  useEffect(() => {
    try {
      const m = localStorage.getItem("callpal_app_mode") as "calm" | "power" | null;
      setAppMode(m);
    } catch { /* ignore */ }
  }, [pathname]);

  // Hide on first-visit mode selection and active call screens
  const hidden =
    pathname === "/" ||
    pathname === "/realistic/call" ||
    pathname === "/guide/call";
  if (hidden) return null;

  const homeHref =
    appMode === "calm" ? "/calm" : appMode === "power" ? "/power" : "/calm";
  const isHome = pathname === "/calm" || pathname === "/power";

  // White-background pages get the light nav; dark pages get the dark nav
  const isLightPage =
    pathname === "/calm" ||
    pathname === "/power" ||
    pathname === "/profile";

  const NAV_ITEMS = [
    { href: homeHref, icon: Home, label: "Home", accent: "#7C3AED" },
    { href: "/realistic/input", icon: Zap, label: "Practice", accent: "#f59e0b" },
    { href: "/guide/input", icon: BookOpen, label: "Guide", accent: "#3B82F6" },
    { href: "/profile", icon: UserCircle2, label: "Profile", accent: "#6B7280" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
      <motion.nav
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30, delay: 0.1 }}
        className="w-full max-w-sm"
        style={
          isLightPage
            ? {
                background: "rgba(255,255,255,0.97)",
                borderTop: "1px solid #F3F4F6",
                boxShadow: "0 -4px 24px rgba(0,0,0,0.07)",
              }
            : {
                background: "rgba(15,17,23,0.88)",
                borderTop: "1px solid rgba(255,255,255,0.07)",
                boxShadow: "0 -4px 24px rgba(0,0,0,0.4)",
              }
        }
      >
        <div className="flex items-center px-2 pb-5 pt-2">
          {NAV_ITEMS.map(({ href, icon: Icon, label, accent }) => {
            const isActive =
              href === homeHref
                ? isHome
                : pathname.startsWith("/" + href.split("/")[1]);

            return (
              <Link key={href} href={href} className="flex-1">
                <motion.div
                  whileTap={{ scale: 0.86 }}
                  className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl relative"
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-active-bg"
                      className="absolute inset-0 rounded-xl"
                      style={{ background: `${accent}12` }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon
                    size={19}
                    className="relative z-10"
                    style={{
                      color: isActive
                        ? accent
                        : isLightPage
                        ? "rgba(107,114,128,0.55)"
                        : "rgba(148,163,184,0.5)",
                      filter: isActive ? `drop-shadow(0 0 5px ${accent}70)` : "none",
                    }}
                  />
                  <span
                    className="text-[10px] font-medium relative z-10"
                    style={{
                      color: isActive
                        ? accent
                        : isLightPage
                        ? "rgba(107,114,128,0.5)"
                        : "rgba(148,163,184,0.4)",
                    }}
                  >
                    {label}
                  </span>
                </motion.div>
              </Link>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );
}
