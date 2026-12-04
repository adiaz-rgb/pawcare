"use client";

import Link from "next/link";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";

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

const FEATURES = [
  {
    title: "Patient & Pet Profiles",
    description: "Track breeds, medical histories, and vaccination schedules.",
  },
  {
    title: "Adoption Workflows",
    description: "Review, approve, and manage adopter applications seamlessly.",
  },
  {
    title: "Clinical Records",
    description: "Centralized veterinarian notes and treatment logs.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F4F5F4] text-[#171717] font-sans flex flex-col">
      {/* Minimal Top Navigation */}
      <header className="border-b border-[#171717]/10 bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href={CONFIG.ROUTES.HOME} className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#78977A] text-white">
              <PawLogo className="h-5 w-5" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-[#171717]">
              PawCare
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <Link href={CONFIG.ROUTES.LOGIN}>
              <Button
                variant="ghost"
                className="h-9 rounded-xl text-sm font-medium text-[#171717] hover:bg-[#E9F0E9]"
              >
                Sign In
              </Button>
            </Link>
            <Link href={CONFIG.ROUTES.REGISTER}>
              <Button className="h-9 rounded-xl bg-[#171717] hover:bg-[#78977A] text-white text-sm font-medium transition-colors">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Copy */}
          <div className="space-y-6 max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E9F0E9] px-3.5 py-1 text-xs font-semibold text-[#3A523C]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#78977A]" />
              Veterinary &amp; Adoption Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.15] text-[#171717]">
              Modern care for clinics and animal shelters.
            </h1>

            <p className="text-base text-[#171717]/65 leading-relaxed">
              Manage pets, clinical records, and adoption applications in one
              clean, unified workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link href={CONFIG.ROUTES.LOGIN}>
                <Button className="h-11 px-6 rounded-xl bg-[#171717] hover:bg-[#78977A] text-white font-medium shadow-sm transition-colors">
                  Open Portal
                </Button>
              </Link>
              <Link href={CONFIG.ROUTES.REGISTER}>
                <Button
                  variant="outline"
                  className="h-11 px-6 rounded-xl border-[#171717]/15 bg-white text-[#171717] hover:bg-[#E9F0E9] hover:border-[#78977A] font-medium transition-colors"
                >
                  Create Staff Account
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Visual Card */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden bg-[#171717] shadow-2xl shadow-[#171717]/15 aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?auto=format&fit=crop&w=1200&q=85"
                alt="Veterinarian caring for a dog"
                className="h-full w-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/90 via-transparent to-transparent" />

              {/* Bottom Status Pill */}
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-[#171717]/75 backdrop-blur-md p-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#78977A] text-white">
                    <PawLogo className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold leading-none">
                      PawCare Clinic System
                    </p>
                    <p className="text-xs text-white/65 mt-1">
                      Pets · Medical · Adoptions
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#78977A]/25 border border-[#78977A]/50 px-3 py-1 text-xs font-medium text-[#E9F0E9]">
                  Active
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean 3-Column Feature Strip */}
      <section className="border-t border-[#171717]/10 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {FEATURES.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#F4F5F4]/70 p-6 space-y-2"
            >
              <div className="h-2 w-2 rounded-full bg-[#78977A]" />
              <h2 className="text-base font-semibold text-[#171717]">
                {item.title}
              </h2>
              <p className="text-sm text-[#171717]/60 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-[#171717]/10 bg-[#F4F5F4] py-6 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#171717]/50">
          <p>© {new Date().getFullYear()} PawCare Veterinary &amp; Adoption.</p>
          <div className="flex items-center gap-4">
            <Link href={CONFIG.ROUTES.LOGIN} className="hover:text-[#171717]">
              Sign In
            </Link>
            <Link href={CONFIG.ROUTES.REGISTER} className="hover:text-[#171717]">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}