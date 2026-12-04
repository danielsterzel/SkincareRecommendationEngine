import Image from "next/image";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/app/ui/Wordmark";

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <div className="relative hidden p-3 lg:block">
        <div className="sticky top-3 h-[calc(100dvh-24px)] overflow-hidden rounded-[28px] bg-sunken">
          <Image
            src="/register.jpg"
            alt=""
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
        </div>
      </div>

      <div className="flex min-h-dvh flex-col px-5 sm:px-8 lg:px-12">
        <header className="flex h-16 items-center lg:h-[72px]">
          <Link href="/" aria-label="Aurelia home" className="-mx-1 rounded-lg px-1">
            <Wordmark />
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em]">
              {title}
            </h1>
            <p className="mt-2 text-[15px] text-muted">{description}</p>
            <div className="mt-9">{children}</div>
            <div className="mt-8 text-center text-[14px] text-muted">{footer}</div>
          </div>
        </main>
      </div>
    </div>
  );
}

export function Field({
  label,
  id,
  className,
  children,
  ...props
}: ComponentProps<"input"> & { label: string; id: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-medium">
        {label}
      </label>
      <input
        id={id}
        className={cn(
          "h-12 w-full min-w-0 rounded-[14px] bg-surface px-4 text-[15px] text-ink shadow-[0_0_0_1px_var(--line)] outline-none transition-shadow duration-200 placeholder:text-faint focus:shadow-[0_0_0_1.5px_var(--ink)] focus-visible:outline-none",
          className,
        )}
        {...props}
      />
      {children}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4" aria-hidden>
      <span className="h-px flex-1 bg-line" />
      <span className="text-[13px] text-faint">or</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function GoogleButton() {
  return (
    <button
      type="button"
      className="flex h-12 w-full items-center justify-center gap-3 rounded-full bg-surface text-[15px] font-medium shadow-[0_0_0_1px_var(--line)] transition-shadow duration-200 hover:shadow-lift active:scale-[0.99]"
    >
      <Image src="/google.svg" alt="" width={18} height={18} />
      Continue with Google
    </button>
  );
}

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors hover:decoration-ink"
    >
      {children}
    </Link>
  );
}
