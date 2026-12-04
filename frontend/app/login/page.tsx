"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { executeLogin } from "@/lib/auth/auth-service";
import { useMe } from "@/lib/hooks/useMe";
import { Button } from "../ui/Button";
import {
  AuthLayout,
  AuthLink,
  Field,
  GoogleButton,
  OrDivider,
} from "../components/auth/AuthLayout";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const login = useMutation({
    mutationFn: executeLogin,
    onSuccess: () => {
      toast.success("Welcome back");
      router.replace("/initial-analysis");
    },
    onError: () => {
      toast.error("We couldn't log you in", {
        description: "Check your email and password, then try again.",
      });
    },
  });

  const { data: user } = useMe();

  useEffect(() => {
    if (user) {
      router.replace("/initial-analysis");
    }
  }, [user, router]);

  return (
    <AuthLayout
      title="Welcome back"
      description="Log in to pick up where you left off."
      footer={
        <>
          New to Aurelia? <AuthLink href="/register">Create an account</AuthLink>
        </>
      }
    >
      <form
        id="login-form"
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (login.isPending) return;
          login.mutate({ email, password });
        }}
      >
        <Field
          label="Email"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Password"
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Your password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" size="lg" loading={login.isPending} className="mt-2 w-full">
          {login.isPending ? "Logging in" : "Log in"}
        </Button>
      </form>

      <OrDivider />
      <GoogleButton />
    </AuthLayout>
  );
}
