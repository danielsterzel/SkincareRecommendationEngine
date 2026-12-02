"use client";

import { useMe } from "@/lib/hooks/useMe";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoaderCircle } from "lucide-react";

export function ProtectedRoute({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();

  const { isPending, isFetching, isError, isSuccess } = useMe();

  useEffect(() => {
    if (isError && !isFetching) {
      router.replace("/login");
    }
  }, [isError, isFetching, router]);

  if (isPending) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-offwhite text-ink">
        <LoaderCircle className="size-6 animate-spin" />
        <p className="text-sm text-secondary">Checking your session…</p>
      </div>
    );
  }

  if (isError || !isSuccess) {
    return null;
  }

  return <>{children}</>;
}