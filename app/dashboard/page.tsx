"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { clearTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type TabKey =
  | "overview"
  | "pets"
  | "breeds"
  | "owners"
  | "adoptions"
  | "veterinarians"
  | "medical";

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

const NAV_ITEMS: { key: TabKey; label: string; badge?: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "pets", label: "Pets", badge: "128" },
  { key: "breeds", label: "Breeds" },
  { key: "owners", label: "Owners" },
  { key: "adoptions", label: "Adoptions", badge: "14" },
  { key: "veterinarians", label: "Veterinarians" },
  { key: "medical", label: "Medical Records" },
];

const STATS = [
  { label: "Total Pets", value: "128", trend: "+12%" },
  { label: "Pending Adoptions", value: "14", trend: "4 urgent" },
  { label: "Medical Records", value: "342", trend: "+28 this wk" },
  { label: "Veterinarians", value: "9", trend: "6 active" },
];

const RECENT_ADOPTIONS = [
  {
    id: "APP-1042",
    applicant: "Camille Reyes",
    pet: "Mochi",
    date: "Dec 4, 2026",
    status: "Pending",
  },
  {
    id: "APP-1041",
    applicant: "Marco Santos",
    pet: "Buddy",
    date: "Dec 3, 2026",
    status: "Approved",
  },
  {
    id: "APP-1040",
    applicant: "Alyssa Mendoza",
    pet: "Luna",
    date: "Dec 2, 2026",
    status: "Under Review",
  },
  {
    id: "APP-1039",
    applicant: "Rafael Cruz",
    pet: "Bruno",
    date: "Dec 1, 2026",
    status: "Approved",
  },
];

const RECENT_MEDICAL = [
  {
    pet: "Bella",
    procedure: "Rabies & DHPP Booster",
    vet: "Dr. Elena Gomez",
    time: "2:30 PM",
  },
  {
    pet: "Oliver",
    procedure: "Post-Neuter Follow-Up",
    vet: "Dr. Nathan Lim",
    time: "11:15 AM",
  },
  {
    pet: "Rocky",
    procedure: "Allergy Checkup",
    vet: "Dr. Elena Gomez",
    time: "Yesterday",
  },
];

const PETS_DIRECTORY = [
  { id: "PET-019", name: "Mochi", breed: "Shih Tzu", age: "2 yrs", status: "Reserved" },
  { id: "PET-018", name: "Luna", breed: "Siamese", age: "1 yr", status: "Available" },
  { id: "PET-017", name: "Buddy", breed: "Golden Retriever", age: "3 yrs", status: "Adopted" },
  { id: "PET-016", name: "Bella", breed: "Beagle", age: "4 yrs", status: "In Clinic" },
];

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F5F4]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#78977A] border-t-transparent" />
      </div>
    );
  }

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Approved":
      case "Available":
        return "bg-[#E9F0E9] text-[#3A523C]";
      case "Pending":
      case "Reserved":
        return "bg-amber-50 text-amber-800";
      default:
        return "bg-[#171717]/5 text-[#171717]";
    }
  };

  const activeNav = NAV_ITEMS.find((n) => n.key === activeTab) || NAV_ITEMS[0];

  const renderNavIcon = (key: TabKey) => {
    switch (key) {
      case "overview":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
          </svg>
        );
      case "pets":
        return <PawLogo className="h-4 w-4 shrink-0" />;
      case "breeds":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        );
      case "owners":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        );
      case "adoptions":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <path d="M9 15l2 2 4-4" />
          </svg>
        );
      case "veterinarians":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
            <circle cx="20" cy="10" r="2" />
          </svg>
        );
      case "medical":
        return (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F4] text-[#171717] font-sans flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between bg-[#171717] text-white px-4 py-3.5 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#78977A] text-white">
            <PawLogo className="h-4 w-4" />
          </div>
          <span className="font-semibold tracking-tight">PawCare</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white rounded-lg"
        >
          {mobileMenuOpen ? "Close" : "Menu"}
        </Button>
      </div>

      {/* Minimal Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? "fixed inset-0 top-[60px] z-20 flex" : "hidden"
        } lg:flex w-full lg:w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-[#171717] via-[#1C231D] to-[#222E23] text-white`}
      >
        <div className="p-6 space-y-8">
          {/* Brand */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#78977A] text-white">
              <PawLogo className="h-5 w-5" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-white">
              PawCare
            </span>
          </div>

          {/* Navigation */}
          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#78977A] text-white"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {renderNavIcon(item.key)}
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white/10 text-white/80"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="p-6 border-t border-white/10">
          <Button
            onClick={handleLogout}
            className="w-full h-10 rounded-xl bg-white/10 hover:bg-red-600/90 text-white font-medium transition-colors"
          >
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Bar */}
        <header className="border-b border-[#171717]/10 bg-white px-6 py-5 sm:px-8">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold tracking-tight text-[#171717]">
              {activeNav.label}
            </h1>

            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                onClick={() => setActiveTab("medical")}
                className="h-9 rounded-xl border-[#171717]/15 bg-white text-[#171717] hover:bg-[#E9F0E9] hover:border-[#78977A]"
              >
                + Record
              </Button>
              <Button
                onClick={() => setActiveTab("pets")}
                className="h-9 rounded-xl bg-[#171717] hover:bg-[#78977A] text-white"
              >
                + Add Pet
              </Button>
            </div>
          </div>
        </header>

        {/* Workspace */}
        <div className="p-6 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {/* Minimal KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {STATS.map((stat) => (
              <Card
                key={stat.label}
                className="rounded-2xl bg-white border-[#171717]/10 shadow-none"
              >
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-[#171717]/55">
                    {stat.label}
                  </p>
                  <div className="flex items-baseline justify-between mt-2">
                    <p className="text-2xl sm:text-3xl font-bold text-[#171717]">
                      {stat.value}
                    </p>
                    <span className="text-xs font-medium text-[#58755A]">
                      {stat.trend}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Directory View (Shown when a module tab is selected) */}
          {activeTab !== "overview" && (
            <Card className="rounded-2xl bg-white border-[#171717]/10 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
                <CardTitle className="text-base font-semibold text-[#171717]">
                  {activeNav.label}
                </CardTitle>
                <Input
                  type="search"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 w-56 rounded-xl border-[#171717]/15 bg-[#F4F5F4]/60 focus-visible:ring-[#78977A]"
                />
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-[#171717]/10 text-xs text-[#171717]/50">
                        <th className="pb-3 font-medium">ID</th>
                        <th className="pb-3 font-medium">Name</th>
                        <th className="pb-3 font-medium">Breed</th>
                        <th className="pb-3 font-medium">Age</th>
                        <th className="pb-3 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {PETS_DIRECTORY.filter(
                        (item) =>
                          item.name
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase()) ||
                          item.breed
                            .toLowerCase()
                            .includes(searchQuery.toLowerCase())
                      ).map((pet) => (
                        <tr
                          key={pet.id}
                          className="hover:bg-[#E9F0E9]/35 transition-colors"
                        >
                          <td className="py-3 font-mono text-xs text-[#171717]/50">
                            {pet.id}
                          </td>
                          <td className="py-3 font-medium text-[#171717]">
                            {pet.name}
                          </td>
                          <td className="py-3 text-[#171717]/70">{pet.breed}</td>
                          <td className="py-3 text-[#171717]/60">{pet.age}</td>
                          <td className="py-3 text-right">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(
                                pet.status
                              )}`}
                            >
                              {pet.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Adoptions Table */}
            <Card className="lg:col-span-2 rounded-2xl bg-white border-[#171717]/10 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <CardTitle className="text-base font-semibold text-[#171717]">
                  Adoption Applications
                </CardTitle>
                <button
                  onClick={() => setActiveTab("adoptions")}
                  className="text-xs font-medium text-[#58755A] hover:underline"
                >
                  View all
                </button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-[#171717]/10 text-xs text-[#171717]/50">
                        <th className="pb-3 font-medium">Applicant</th>
                        <th className="pb-3 font-medium">Pet</th>
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {RECENT_ADOPTIONS.map((app) => (
                        <tr
                          key={app.id}
                          className="hover:bg-[#E9F0E9]/35 transition-colors"
                        >
                          <td className="py-3.5 font-medium text-[#171717]">
                            {app.applicant}
                          </td>
                          <td className="py-3.5 text-[#171717]/75">
                            {app.pet}
                          </td>
                          <td className="py-3.5 text-[#171717]/55">
                            {app.date}
                          </td>
                          <td className="py-3.5 text-right">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadge(
                                app.status
                              )}`}
                            >
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Clinical Activity */}
            <Card className="rounded-2xl bg-white border-[#171717]/10 shadow-none">
              <CardHeader className="flex flex-row items-center justify-between pb-4">
                <CardTitle className="text-base font-semibold text-[#171717]">
                  Clinical Activity
                </CardTitle>
                <button
                  onClick={() => setActiveTab("medical")}
                  className="text-xs font-medium text-[#58755A] hover:underline"
                >
                  View all
                </button>
              </CardHeader>
              <CardContent className="space-y-3">
                {RECENT_MEDICAL.map((record, index) => (
                  <div
                    key={index}
                    className="rounded-xl bg-[#F4F5F4]/70 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[#171717]">
                        {record.pet}
                      </p>
                      <span className="text-xs text-[#171717]/50">
                        {record.time}
                      </span>
                    </div>
                    <p className="text-xs text-[#171717]/75">
                      {record.procedure}
                    </p>
                    <p className="text-xs text-[#58755A]">{record.vet}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}