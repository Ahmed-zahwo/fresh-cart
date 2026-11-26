"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, LoaderCircle, Lock, Mail } from "lucide-react";

import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { signin } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";

const inputClass =
  "h-12 w-full rounded-lg border bg-white pl-11 pr-4 text-sm text-[#111827] outline-none transition placeholder:text-[#9ca3af] focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:bg-gray-50 lg:h-[50px]";

export default function LoginForm() {
  const router = useRouter();
  const { setSession } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setIsLoading(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const response = await signin(values);

      if (!response?.token || !response?.user) {
        throw new Error("Login succeeded but user data is incomplete");
      }

      setSession({
        token: response.token,
        user: response.user,
      }, rememberMe);

      setIsSuccess(true);
      setMessage("Login successful! Redirecting...");

      const redirectTo = new URLSearchParams(window.location.search).get(
        "redirect",
      );

      const safeRedirect =
        redirectTo?.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : "/";

      router.replace(safeRedirect);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div>
        <label
          htmlFor="login-email"
          className="mb-2 block text-sm font-semibold text-[#374151]"
        >
          Email Address
        </label>

        <div className="relative">
          <Mail
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
          />

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="login-email"
                type="email"
                placeholder="Enter your email"
                disabled={isLoading}
                aria-invalid={Boolean(errors.email)}
                className={`${inputClass} ${
                  errors.email ? "border-red-400" : "border-[#e5e7eb]"
                }`}
              />
            )}
          />
        </div>

        {errors.email && (
          <p className="mt-1.5 text-xs text-red-500">{errors.email.message}</p>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label
            htmlFor="login-password"
            className="block text-sm font-semibold text-[#374151]"
          >
            Password
          </label>

          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-primary"
          >
            Forgot Password?
          </Link>
        </div>

        <div className="relative">
          <Lock
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9ca3af]"
          />

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <input
                {...field}
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                disabled={isLoading}
                aria-invalid={Boolean(errors.password)}
                style={{ paddingRight: "2.75rem" }}
                className={`${inputClass} ${
                  errors.password ? "border-red-400" : "border-[#e5e7eb]"
                }`}
              />
            )}
          />

          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            disabled={isLoading}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9ca3af] transition hover:text-[#4b5563] disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {errors.password && (
          <p className="mt-1.5 text-xs text-red-500">
            {errors.password.message}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <input
          id="keep-signed-in"
          type="checkbox"
          checked={rememberMe}
          onChange={(event) => setRememberMe(event.target.checked)}
          disabled={isLoading}
          className="h-4 w-4 shrink-0 cursor-pointer rounded border-[#9ca3af] accent-primary"
        />

        <label
          htmlFor="keep-signed-in"
          className="text-sm leading-6 text-[#4b5563]"
        >
          Keep me signed in
        </label>
      </div>

      {message && (
        <p
          role="status"
          className={`rounded-lg px-3 py-2 text-sm ${
            isSuccess
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600"
          }`}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-base font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70 lg:h-12.5"
      >
        {isLoading ? (
          <>
            <LoaderCircle className="h-4.5 w-4.5 animate-spin" />
            Signing in...
          </>
        ) : (
          "Sign In"
        )}
      </button>
    </form>
  );
}
