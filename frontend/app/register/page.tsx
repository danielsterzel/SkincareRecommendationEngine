"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { executeRegister } from "@/lib/auth/auth-service";
import { toast } from "sonner";
import { useMe } from "@/lib/hooks/useMe";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { Button } from "../ui/Button";
import {
  AuthLayout,
  AuthLink,
  Field,
  GoogleButton,
  OrDivider,
} from "../components/auth/AuthLayout";

export default function Register() {

  const [displayName, setDisplayName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [retypedPassword, setRetypedPassword] = useState("")
  const register = useMutation({
    mutationFn: executeRegister,
    onSuccess: () => {
      toast.success("Account has been created", {
        description: "Check your email and confirm your account."
      })
    },
    onError: (error) => {
      toast.error("Couldn't create the account", {
        description: error.message
      })
    }
  })

  const {data: user} = useMe()
  const router = useRouter()
  
  useEffect(() => {
    if(user)
      {
        router.replace("/initial-analysis")
        return
      }
    
  }, [router, user])

  const passwordRules = [
  { label: "12–256 characters", met: password.length >= 12 && password.length <= 256 },
  { label: "One uppercase letter", met: /[A-Z]/.test(password) },
  { label: "One lowercase letter", met: /[a-z]/.test(password) },
  { label: "One number", met: /[0-9]/.test(password) },
  {
    label: "One special character",
    met: /[^A-Za-z0-9\s]/.test(password),
  },
  ];
  
  return (
    <AuthLayout
      title="Create your account"
      description="It takes a minute. Your skin profile will be saved to it."
      footer={
        <>
          Already have an account? <AuthLink href="/login">Log in</AuthLink>
        </>
      }
    >
      <form
        id="register-form"
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (register.isPending) return;

          if (retypedPassword !== password) {
            toast.error("Passwords don't match", {
              description: "Type the same password in both fields.",
            });
            return;
          }

          register.mutate({ displayName, email, password });
        }}
      >
        <Field
          label="What should we call you?"
          id="display-name"
          name="displayName"
          type="text"
          autoComplete="nickname"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
          minLength={3}
          maxLength={120}
          placeholder="Your name or nickname"
        />
        <Field
          label="Email"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@example.com"
        />
        <Field
          label="Password"
          id="password"
          name="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          aria-describedby="password-requirements"
          required
          minLength={12}
          maxLength={256}
          placeholder="At least 12 characters"
        >
          <ul
            id="password-requirements"
            aria-label="Password requirements"
            className="mt-1 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2"
          >
            {passwordRules.map((rule) => (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-2 text-[13px] transition-colors duration-200",
                  rule.met ? "text-ink" : "text-muted",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-full transition-[background-color,box-shadow] duration-200",
                    rule.met
                      ? "bg-ink text-white"
                      : "shadow-[inset_0_0_0_1.5px_rgb(23_22_21/0.2)]",
                  )}
                >
                  {rule.met && <Check className="size-2.5" strokeWidth={3.5} />}
                </span>
                <span>
                  <span className="sr-only">
                    {rule.met ? "Met: " : "Not met: "}
                  </span>
                  {rule.label}
                </span>
              </li>
            ))}
          </ul>
        </Field>
        <Field
          label="Repeat password"
          id="repeat-password"
          name="repeatPassword"
          type="password"
          autoComplete="new-password"
          onChange={(e) => setRetypedPassword(e.target.value)}
          required
          minLength={12}
          maxLength={256}
          placeholder="Type it once more"
        />

        <Button
          type="submit"
          size="lg"
          loading={register.isPending}
          className="mt-2 w-full"
        >
          {register.isPending ? "Creating account" : "Create account"}
        </Button>
      </form>

      <OrDivider />
      <GoogleButton />
    </AuthLayout>
  );
}
