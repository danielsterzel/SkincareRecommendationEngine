"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { logoutRequest } from "@/lib/auth/auth-api";
import { useAuth } from "@/lib/auth/auth-storage";
import type { User } from "@/lib/auth/auth-schemas";
import { cn } from "@/lib/cn";

export function AccountMenu({
  user,
  tone = "light",
}: {
  user: User;
  tone?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const queryClient = useQueryClient();

  const name = user.displayName?.trim() || user.email.split("@")[0];
  const initial = name.charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function logout() {
    setLeaving(true);
    try {
      await logoutRequest();
    } catch {
      setLeaving(false);
      toast.error("Couldn't log you out", {
        description: "Check your connection and try again.",
      });
      return;
    }
    useAuth.getState().clearSession();
    queryClient.removeQueries({ queryKey: ["auth"] });
    queryClient.removeQueries({ queryKey: ["skin-profile"] });
    router.replace("/login");
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-[background-color,transform] duration-200 active:scale-95",
          tone === "dark"
            ? "bg-white/12 text-white hover:bg-white/18"
            : "bg-ink text-white hover:bg-ink/85",
        )}
      >
        {initial}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-12 z-50 w-64 origin-top-right rounded-[20px] bg-surface p-1.5 text-ink shadow-float"
          >
            <div className="px-3 pb-2.5 pt-2">
              <p className="truncate text-[15px] font-semibold">{name}</p>
              <p className="truncate text-[13px] text-muted">{user.email}</p>
            </div>
            <button
              type="button"
              role="menuitem"
              disabled={leaving}
              onClick={logout}
              className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-ink transition-colors hover:bg-ink/5 disabled:opacity-50"
            >
              <LogOut className="size-4 text-muted" strokeWidth={1.8} />
              {leaving ? "Logging out…" : "Log out"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
