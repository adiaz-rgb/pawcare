"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { setTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
}

function PawLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="15.5" r="4" />
      <circle cx="6.5" cy="10.5" r="2.1" />
      <circle cx="10.2" cy="7.2" r="2.1" />
      <circle cx="13.8" cy="7.2" r="2.1" />
      <circle cx="17.5" cy="10.5" r="2.1" />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: false });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F4F5F4] font-sans">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#78977A] border-t-transparent" />
        <p className="text-sm font-medium text-[#171717]/70">
          Checking session...
        </p>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiClient<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username: username.trim(), password }),
      });

      setTokens(data.accessToken, data.refreshToken);
      router.push(CONFIG.ROUTES.DASHBOARD);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#F4F5F4] text-[#171717] font-sans">
      {/* Left Brand / Visual Panel with Veterinary Image (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between p-12 text-white relative overflow-hidden bg-[#171717]">
        {/* Background Veterinary Image */}
        <img
          src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=1400&q=85"
          alt="Veterinarian examining a happy dog in a modern clinic"
          className="absolute inset-0 h-full w-full object-cover object-center scale-105 opacity-55"
        />

        {/* Charcoal & Sage Gradient Overlay for High Text Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/80 to-[#1C231D]/75" />
        <div className="absolute inset-0 bg-[#78977A]/10 mix-blend-multiply" />

        {/* Brand Header */}
        <div className="flex items-center gap-3.5 z-10">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#78977A] text-white shadow-md shadow-black/30">
            <PawLogo className="h-6 w-6" />
          </div>
          <div>
            <p className="font-semibold text-lg leading-none tracking-tight text-white">
              PawCare Portal
            </p>
            <p className="text-xs text-[#E9F0E9]/80 mt-1">
              Veterinary &amp; Adoption Management
            </p>
          </div>
        </div>

        {/* Hero Copy & Frosted Glass Clinic Card */}
        <div className="space-y-6 max-w-md z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#78977A]/50 bg-[#171717]/60 backdrop-blur-md px-3.5 py-1 text-xs font-medium text-[#E9F0E9]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#78977A]" />
            Clinic &amp; Shelter Operations
          </div>

          <h2 className="text-4xl font-bold tracking-tight leading-[1.2] text-white">
            Manage your clinic, pets, and adoption workflows seamlessly.
          </h2>

          <p className="text-sm text-white/80 leading-relaxed">
            Sign in to review pending adoption applications, access patient
            medical records, and coordinate daily veterinary operations.
          </p>

          {/* Frosted Glass Feature Strip */}
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md p-4">
            <div>
              <p className="text-base font-semibold text-[#E9F0E9]">
                Encrypted JWT
              </p>
              <p className="text-xs text-white/65 mt-0.5">
                Role-protected staff sessions
              </p>
            </div>
            <div className="border-l border-white/15 pl-4">
              <p className="text-base font-semibold text-[#E9F0E9]">
                Unified Care
              </p>
              <p className="text-xs text-white/65 mt-0.5">
                Medical logs &amp; adoptions
              </p>
            </div>
          </div>
        </div>

        {/* Subtle Copyright Footer */}
        <p className="text-xs text-white/50 z-10">
          © {new Date().getFullYear()} PawCare Veterinary &amp; Adoption System.
          All rights reserved.
        </p>
      </div>

      {/* Right Login Form Panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-10">
        {/* Mobile Brand Header */}
        <div className="lg:hidden flex items-center gap-3 mb-8">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#78977A] text-white shadow-sm">
            <PawLogo className="h-5 w-5" />
          </div>
          <div>
            <span className="font-semibold text-lg tracking-tight text-[#171717] block leading-none">
              PawCare Portal
            </span>
            <span className="text-xs text-[#171717]/60">
              Vet &amp; Adoption System
            </span>
          </div>
        </div>

        <Card className="w-full max-w-md rounded-2xl bg-white border-[#171717]/10 shadow-xl shadow-[#171717]/[0.04]">
          <CardHeader className="space-y-1.5 pb-6 pt-8 px-8">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#E9F0E9] text-[#78977A] mb-2">
              <PawLogo className="h-5 w-5" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-[#171717]">
              Sign in to your account
            </CardTitle>
            <CardDescription className="text-sm text-[#171717]/60">
              Enter your credentials to access the PawCare dashboard.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleLogin}>
            <CardContent className="space-y-5 px-8">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 text-sm text-red-700 bg-red-50 rounded-xl border border-red-200"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-5 w-5 shrink-0 text-red-500"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <p className="leading-5">{error}</p>
                </div>
              )}

              {/* Username Field with Icon */}
              <div className="space-y-2">
                <Label
                  htmlFor="username"
                  className="text-sm font-medium text-[#171717]"
                >
                  Username
                </Label>
                <div className="relative">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#171717]/40"
                  >
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    required
                    className="h-11 pl-10 rounded-xl border-[#171717]/15 bg-white text-[#171717] placeholder:text-[#171717]/40 focus-visible:ring-2 focus-visible:ring-[#78977A] focus-visible:border-[#78977A]"
                  />
                </div>
              </div>

              {/* Password Field with Lock Icon & Eye Toggle */}
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-sm font-medium text-[#171717]"
                >
                  Password
                </Label>
                <div className="relative">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#171717]/40"
                  >
                    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    required
                    className="h-11 pl-10 pr-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] placeholder:text-[#171717]/40 focus-visible:ring-2 focus-visible:ring-[#78977A] focus-visible:border-[#78977A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#171717]/50 hover:bg-[#E9F0E9] hover:text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977A] transition-colors"
                  >
                    {showPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                        <line x1="2" x2="22" y1="2" y2="22" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4 px-8 pb-8 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#171717] hover:bg-[#78977A] text-white font-medium shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#78977A] focus-visible:ring-offset-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </span>
                ) : (
                  "Sign In"
                )}
              </Button>

              <p className="text-sm text-center text-[#171717]/60">
                Don&apos;t have an account?{" "}
                <Link
                  href={CONFIG.ROUTES.REGISTER}
                  className="font-semibold text-[#78977A] hover:text-[#171717] underline-offset-4 hover:underline transition-colors"
                >
                  Create an account
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}