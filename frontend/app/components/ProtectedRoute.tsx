"use client";

import { useMe } from "@/lib/hooks/useMe";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Spinner } from "@/app/ui/Spinner";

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
      <div
        role="status"
        className="flex min-h-dvh items-center justify-center bg-canvas text-muted"
      >
        <Spinner />
        <span className="sr-only">Checking your session</span>
      </div>
    );
  }

  if (isError || !isSuccess) {
    return null;
  }

  return <>{children}</>;
}
