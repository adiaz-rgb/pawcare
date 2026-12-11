// app/dashboard/page.tsx
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  FileText,
  Layers,
  LogOut,
  PawPrint,
  Pencil,
  Plus,
  RefreshCw,
  Stethoscope,
  Trash2,
  X,
} from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { clearTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ActiveTab = "pets" | "breeds" | "veterinarians" | "medical-records";

interface Pet {
  pet_id?: number;
  id?: number;
  pet_name: string;
  breed_id: number;
  status?: "Available" | "Adopted";
  rescued_date: string;
  created_at?: string;
}

interface Breed {
  breed_id?: number;
  id?: number;
  breed_name: string;
  species: "Dog" | "Cat" | "Other";
}

interface Veterinarian {
  vet_id?: number;
  id?: number;
  vet_name: string;
  license_no?: string | null;
  specialization?: string;
}

interface MedicalRecord {
  record_id?: number;
  id?: number;
  pet_id: number;
  vet_id: number;
  diagnosis: string;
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

const formatDateInput = (dateStr?: string) => {
  if (!dateStr) return "";
  return dateStr.split("T")[0];
};

const formatDisplayDate = (dateStr?: string) => {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime())
    ? dateStr
    : parsed.toLocaleDateString();
};

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  // Active section tab
  const [activeTab, setActiveTab] = useState<ActiveTab>("pets");

  // Shared entity lists (kept in sync for dropdowns & tables)
  const [pets, setPets] = useState<Pet[]>([]);
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [vets, setVets] = useState<Veterinarian[]>([]);
  const [records, setRecords] = useState<MedicalRecord[]>([]);

  // Global UI states
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Single record inspection states
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [selectedBreed, setSelectedBreed] = useState<Breed | null>(null);
  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(
    null
  );

  // Pet form fields
  const [petName, setPetName] = useState("");
  const [breedId, setBreedId] = useState("");
  const [status, setStatus] = useState<"Available" | "Adopted">("Available");
  const [rescuedDate, setRescuedDate] = useState("");

  // Breed form fields
  const [breedName, setBreedName] = useState("");
  const [species, setSpecies] = useState<"Dog" | "Cat" | "Other">("Dog");

  // Veterinarian form fields
  const [vetName, setVetName] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [specialization, setSpecialization] = useState("General");

  // Medical Record form fields
  const [recordPetId, setRecordPetId] = useState("");
  const [recordVetId, setRecordVetId] = useState("");
  const [diagnosis, setDiagnosis] = useState("");

  // ID helpers
  const getPetId = (pet: Pet) => pet.pet_id ?? pet.id ?? 0;
  const getBreedId = (breed: Breed) => breed.breed_id ?? breed.id ?? 0;
  const getVetId = (vet: Veterinarian) => vet.vet_id ?? vet.id ?? 0;
  const getMedicalRecordId = (rec: MedicalRecord) =>
    rec.record_id ?? rec.id ?? 0;

  // Lookup helpers for readable labels in tables
  const getBreedLabel = (id: number) => {
    const found = breeds.find((b) => getBreedId(b) === id);
    return found ? `#${id} (${found.breed_name})` : `#${id}`;
  };

  const getPetLabel = (id: number) => {
    const found = pets.find((p) => getPetId(p) === id);
    return found ? `#${id} (${found.pet_name})` : `#${id}`;
  };

  const getVetLabel = (id: number) => {
    const found = vets.find((v) => getVetId(v) === id);
    return found ? `#${id} (${found.vet_name})` : `#${id}`;
  };

  // Load all clinic datasets together so dropdowns always have fresh data
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [petsRes, breedsRes, vetsRes, recordsRes] = await Promise.all([
        apiClient<Pet[]>(CONFIG.ENDPOINTS.PETS, {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<Breed[]>(CONFIG.ENDPOINTS.BREEDS, {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<Veterinarian[]>(CONFIG.ENDPOINTS.VETERINARIANS, {
          method: "GET",
          requiresAuth: true,
        }),
        apiClient<MedicalRecord[]>(CONFIG.ENDPOINTS.MEDICAL_RECORDS, {
          method: "GET",
          requiresAuth: true,
        }),
      ]);

      setPets(Array.isArray(petsRes) ? petsRes : []);
      setBreeds(Array.isArray(breedsRes) ? breedsRes : []);
      setVets(Array.isArray(vetsRes) ? vetsRes : []);
      setRecords(Array.isArray(recordsRes) ? recordsRes : []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch clinic data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isChecking) {
      fetchAllData();
    }
  }, [isChecking, fetchAllData]);

  const clearSelectedDetails = () => {
    setSelectedPet(null);
    setSelectedBreed(null);
    setSelectedVet(null);
    setSelectedRecord(null);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    // Reset Pet form
    setPetName("");
    setBreedId("");
    setStatus("Available");
    setRescuedDate("");
    // Reset Breed form
    setBreedName("");
    setSpecies("Dog");
    // Reset Vet form
    setVetName("");
    setLicenseNo("");
    setSpecialization("General");
    // Reset Medical Record form
    setRecordPetId("");
    setRecordVetId("");
    setDiagnosis("");
  };

  const handleTabSwitch = (tab: ActiveTab) => {
    setActiveTab(tab);
    closeForm();
    clearSelectedDetails();
    setError("");
    setSuccess("");
  };

  // Open CREATE Form for the active tab
  const openCreateForm = () => {
    closeForm();
    clearSelectedDetails();
    setError("");
    setSuccess("");

    if (activeTab === "pets") {
      setRescuedDate(new Date().toISOString().split("T")[0]);
      if (breeds.length > 0) {
        setBreedId(String(getBreedId(breeds[0])));
      }
    } else if (activeTab === "breeds") {
      setSpecies("Dog");
    } else if (activeTab === "veterinarians") {
      setSpecialization("General");
    } else if (activeTab === "medical-records") {
      if (pets.length > 0) {
        setRecordPetId(String(getPetId(pets[0])));
      }
      if (vets.length > 0) {
        setRecordVetId(String(getVetId(vets[0])));
      }
    }

    setIsFormOpen(true);
  };

  // Open EDIT Form for each entity type
  const openEditPet = (pet: Pet) => {
    closeForm();
    clearSelectedDetails();
    setError("");
    setSuccess("");
    setEditingId(getPetId(pet));
    setPetName(pet.pet_name || "");
    setBreedId(pet.breed_id !== undefined ? String(pet.breed_id) : "");
    setStatus(pet.status || "Available");
    setRescuedDate(formatDateInput(pet.rescued_date));
    setIsFormOpen(true);
  };

  const openEditBreed = (breed: Breed) => {
    closeForm();
    clearSelectedDetails();
    setError("");
    setSuccess("");
    setEditingId(getBreedId(breed));
    setBreedName(breed.breed_name || "");
    setSpecies(breed.species || "Dog");
    setIsFormOpen(true);
  };

  const openEditVet = (vet: Veterinarian) => {
    closeForm();
    clearSelectedDetails();
    setError("");
    setSuccess("");
    setEditingId(getVetId(vet));
    setVetName(vet.vet_name || "");
    setLicenseNo(vet.license_no || "");
    setSpecialization(vet.specialization || "General");
    setIsFormOpen(true);
  };

  const openEditRecord = (rec: MedicalRecord) => {
    closeForm();
    clearSelectedDetails();
    setError("");
    setSuccess("");
    setEditingId(getMedicalRecordId(rec));
    setRecordPetId(rec.pet_id !== undefined ? String(rec.pet_id) : "");
    setRecordVetId(rec.vet_id !== undefined ? String(rec.vet_id) : "");
    setDiagnosis(rec.diagnosis || "");
    setIsFormOpen(true);
  };

  // READ Single item handlers
  const handleViewPet = async (id: number) => {
    clearSelectedDetails();
    setError("");
    setSuccess("");
    try {
      const data = await apiClient<Pet>(`${CONFIG.ENDPOINTS.PETS}/${id}`, {
        method: "GET",
        requiresAuth: true,
      });
      setSelectedPet(data);
    } catch (err: any) {
      setError(err.message || "Failed to load pet details.");
    }
  };

  const handleViewBreed = async (id: number) => {
    clearSelectedDetails();
    setError("");
    setSuccess("");
    try {
      const data = await apiClient<Breed>(`${CONFIG.ENDPOINTS.BREEDS}/${id}`, {
        method: "GET",
        requiresAuth: true,
      });
      setSelectedBreed(data);
    } catch (err: any) {
      setError(err.message || "Failed to load breed details.");
    }
  };

  const handleViewVet = async (id: number) => {
    clearSelectedDetails();
    setError("");
    setSuccess("");
    try {
      const data = await apiClient<Veterinarian>(
        `${CONFIG.ENDPOINTS.VETERINARIANS}/${id}`,
        {
          method: "GET",
          requiresAuth: true,
        }
      );
      setSelectedVet(data);
    } catch (err: any) {
      setError(err.message || "Failed to load veterinarian details.");
    }
  };

  const handleViewRecord = async (id: number) => {
    clearSelectedDetails();
    setError("");
    setSuccess("");
    try {
      const data = await apiClient<MedicalRecord>(
        `${CONFIG.ENDPOINTS.MEDICAL_RECORDS}/${id}`,
        {
          method: "GET",
          requiresAuth: true,
        }
      );
      setSelectedRecord(data);
    } catch (err: any) {
      setError(err.message || "Failed to load medical record details.");
    }
  };

  // Unified CREATE & UPDATE Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (activeTab === "pets") {
        const payload = {
          pet_name: petName.trim(),
          breed_id: Number(breedId),
          status,
          rescued_date: rescuedDate,
        };
        if (editingId !== null) {
          await apiClient(`${CONFIG.ENDPOINTS.PETS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess(`Pet #${editingId} updated successfully.`);
        } else {
          await apiClient(CONFIG.ENDPOINTS.PETS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("New pet record created successfully.");
        }
      } else if (activeTab === "breeds") {
        const payload = {
          breed_name: breedName.trim(),
          species,
        };
        if (editingId !== null) {
          await apiClient(`${CONFIG.ENDPOINTS.BREEDS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess(`Breed #${editingId} updated successfully.`);
        } else {
          await apiClient(CONFIG.ENDPOINTS.BREEDS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("New breed added successfully.");
        }
      } else if (activeTab === "veterinarians") {
        const payload = {
          vet_name: vetName.trim(),
          license_no: licenseNo.trim() || undefined,
          specialization: specialization.trim() || "General",
        };
        if (editingId !== null) {
          await apiClient(`${CONFIG.ENDPOINTS.VETERINARIANS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess(`Veterinarian #${editingId} updated successfully.`);
        } else {
          await apiClient(CONFIG.ENDPOINTS.VETERINARIANS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("New veterinarian registered successfully.");
        }
      } else if (activeTab === "medical-records") {
        const payload = {
          pet_id: Number(recordPetId),
          vet_id: Number(recordVetId),
          diagnosis: diagnosis.trim(),
        };
        if (editingId !== null) {
          await apiClient(`${CONFIG.ENDPOINTS.MEDICAL_RECORDS}/${editingId}`, {
            method: "PUT",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess(`Medical Record #${editingId} updated successfully.`);
        } else {
          await apiClient(CONFIG.ENDPOINTS.MEDICAL_RECORDS, {
            method: "POST",
            requiresAuth: true,
            body: JSON.stringify(payload),
          });
          setSuccess("New medical record created successfully.");
        }
      }

      closeForm();
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || "Operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  // Unified DELETE Handler
  const handleDelete = async (
    endpoint: string,
    id: number,
    entityLabel: string
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${entityLabel} #${id}?`
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");
    try {
      await apiClient(`${endpoint}/${id}`, {
        method: "DELETE",
        requiresAuth: true,
      });

      clearSelectedDetails();
      setSuccess(`${entityLabel} #${id} deleted successfully.`);
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || `Failed to delete ${entityLabel.toLowerCase()}.`);
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  if (isChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F4F5F4] font-sans">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#78977A] border-t-transparent" />
        <p className="text-sm font-medium text-[#171717]/70">
          Verifying session...
        </p>
      </div>
    );
  }

  const tabMeta: Record<
    ActiveTab,
    {
      label: string;
      title: string;
      description: string;
      addLabel: string;
      count: number;
    }
  > = {
    pets: {
      label: "Pets",
      title: "Registered Pets",
      description:
        "All patient and shelter animal records in the PawCare database.",
      addLabel: "Add Pet",
      count: pets.length,
    },
    breeds: {
      label: "Breeds",
      title: "Breed Directory",
      description:
        "Manage animal breeds and species classifications used across pets.",
      addLabel: "Add Breed",
      count: breeds.length,
    },
    veterinarians: {
      label: "Veterinarians",
      title: "Veterinary Staff",
      description:
        "Registered clinic veterinarians, license numbers, and specializations.",
      addLabel: "Add Veterinarian",
      count: vets.length,
    },
    "medical-records": {
      label: "Medical Records",
      title: "Clinical Medical Records",
      description:
        "Veterinary diagnoses and treatment logs linked to clinic patients.",
      addLabel: "Add Medical Record",
      count: records.length,
    },
  };

  return (
    <div className="min-h-screen bg-[#F4F5F4] text-[#171717] font-sans">
      {/* Top Clinic Navigation Bar */}
      <nav className="sticky top-0 z-20 border-b border-[#171717]/10 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#78977A] text-white shadow-sm">
              <PawLogo className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight text-[#171717] leading-none">
                  PawCare Portal
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#E9F0E9] px-2.5 py-0.5 text-xs font-medium text-[#171717]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#78977A]" />
                  Clinic Dashboard
                </span>
              </div>
              <p className="text-xs text-[#171717]/60 mt-1">
                Veterinary &amp; Adoption Management System
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleLogout}
            className="h-10 rounded-xl border-[#171717]/15 bg-white text-[#171717] hover:bg-[#171717] hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-6 md:p-8 space-y-6">
        {/* Hero / Quick Overview Banner */}
        <div className="rounded-2xl bg-[#171717] text-white p-6 md:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-lg shadow-[#171717]/10">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#78977A]/50 bg-white/5 px-3 py-0.5 text-xs font-medium text-[#E9F0E9]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#78977A]" />
              Clinic Operations Center
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight">
              PawCare Management Registry
            </h2>
            <p className="text-sm text-white/70">
              Manage pets, breed classifications, licensed veterinarians, and
              clinical medical records.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 self-start lg:self-center">
            <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-right">
              <p className="text-xs text-white/60">Pets</p>
              <p className="text-lg font-bold text-[#E9F0E9]">{pets.length}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-right">
              <p className="text-xs text-white/60">Breeds</p>
              <p className="text-lg font-bold text-[#E9F0E9]">
                {breeds.length}
              </p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-right">
              <p className="text-xs text-white/60">Vets</p>
              <p className="text-lg font-bold text-[#E9F0E9]">{vets.length}</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-right">
              <p className="text-xs text-white/60">Records</p>
              <p className="text-lg font-bold text-[#E9F0E9]">
                {records.length}
              </p>
            </div>
          </div>
        </div>

        {/* Module Navigation Tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#171717]/10 bg-white p-2 shadow-sm">
          <button
            type="button"
            onClick={() => handleTabSwitch("pets")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "pets"
                ? "bg-[#171717] text-white"
                : "text-[#171717]/70 hover:bg-[#E9F0E9] hover:text-[#171717]"
            }`}
          >
            <PawPrint className="h-4 w-4" />
            Pets ({pets.length})
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("breeds")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "breeds"
                ? "bg-[#171717] text-white"
                : "text-[#171717]/70 hover:bg-[#E9F0E9] hover:text-[#171717]"
            }`}
          >
            <Layers className="h-4 w-4" />
            Breeds ({breeds.length})
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("veterinarians")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "veterinarians"
                ? "bg-[#171717] text-white"
                : "text-[#171717]/70 hover:bg-[#E9F0E9] hover:text-[#171717]"
            }`}
          >
            <Stethoscope className="h-4 w-4" />
            Veterinarians ({vets.length})
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch("medical-records")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === "medical-records"
                ? "bg-[#171717] text-white"
                : "text-[#171717]/70 hover:bg-[#E9F0E9] hover:text-[#171717]"
            }`}
          >
            <FileText className="h-4 w-4" />
            Medical Records ({records.length})
          </button>
        </div>

        {/* Status Notifications */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 text-sm text-red-700 bg-red-50 rounded-2xl border border-red-200"
          >
            <p className="leading-5">{error}</p>
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2.5 p-4 text-sm font-medium text-[#171717] bg-[#E9F0E9] rounded-2xl border border-[#78977A]/40">
            <span className="h-2 w-2 rounded-full bg-[#78977A]" />
            <p>{success}</p>
          </div>
        )}

        {/* CREATE / UPDATE Form Card (Dynamic per active tab) */}
        {isFormOpen && (
          <Card className="rounded-2xl bg-white border-[#171717]/10 shadow-xl shadow-[#171717]/[0.04]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 pt-6 px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E9F0E9] text-[#78977A]">
                  <PawLogo className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-[#171717]">
                    {activeTab === "pets" &&
                      (editingId !== null
                        ? `Update Pet Record #${editingId}`
                        : "Register New Pet")}
                    {activeTab === "breeds" &&
                      (editingId !== null
                        ? `Update Breed #${editingId}`
                        : "Add New Breed")}
                    {activeTab === "veterinarians" &&
                      (editingId !== null
                        ? `Update Veterinarian #${editingId}`
                        : "Register New Veterinarian")}
                    {activeTab === "medical-records" &&
                      (editingId !== null
                        ? `Update Medical Record #${editingId}`
                        : "Create Medical Record")}
                  </CardTitle>
                  <CardDescription className="text-xs text-[#171717]/60">
                    {editingId !== null
                      ? "Modify the fields below and save changes."
                      : "Complete the required details below to save to PawCare."}
                  </CardDescription>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={closeForm}
                className="rounded-xl text-[#171717]/60 hover:bg-[#E9F0E9] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>

            <CardContent className="px-6 pb-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* PETS FORM */}
                {activeTab === "pets" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="pet_name"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Pet Name
                      </Label>
                      <Input
                        id="pet_name"
                        placeholder="e.g. Buddy"
                        value={petName}
                        onChange={(e) => setPetName(e.target.value)}
                        required
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="breed_id"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Breed
                      </Label>
                      {breeds.length > 0 ? (
                        <select
                          id="breed_id"
                          value={breedId}
                          onChange={(e) => setBreedId(e.target.value)}
                          required
                          className="flex h-11 w-full rounded-xl border border-[#171717]/15 bg-white px-3 py-2 text-sm text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977A]"
                        >
                          <option value="" disabled>
                            Select a breed...
                          </option>
                          {breeds.map((b) => {
                            const id = getBreedId(b);
                            return (
                              <option key={id} value={id}>
                                #{id} — {b.breed_name} ({b.species})
                              </option>
                            );
                          })}
                        </select>
                      ) : (
                        <Input
                          id="breed_id"
                          type="number"
                          min="1"
                          placeholder="Add a breed in Breeds tab first"
                          value={breedId}
                          onChange={(e) => setBreedId(e.target.value)}
                          required
                          className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                        />
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="status"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Adoption Status
                      </Label>
                      <select
                        id="status"
                        value={status}
                        onChange={(e) =>
                          setStatus(e.target.value as "Available" | "Adopted")
                        }
                        className="flex h-11 w-full rounded-xl border border-[#171717]/15 bg-white px-3 py-2 text-sm text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      >
                        <option value="Available">Available</option>
                        <option value="Adopted">Adopted</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="rescued_date"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Rescued Date
                      </Label>
                      <Input
                        id="rescued_date"
                        type="date"
                        value={rescuedDate}
                        onChange={(e) => setRescuedDate(e.target.value)}
                        required
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                  </div>
                )}

                {/* BREEDS FORM */}
                {activeTab === "breeds" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="breed_name"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Breed Name
                      </Label>
                      <Input
                        id="breed_name"
                        placeholder="e.g. Aspin, Puspin, Labrador"
                        value={breedName}
                        onChange={(e) => setBreedName(e.target.value)}
                        required
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="species"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Species
                      </Label>
                      <select
                        id="species"
                        value={species}
                        onChange={(e) =>
                          setSpecies(e.target.value as "Dog" | "Cat" | "Other")
                        }
                        className="flex h-11 w-full rounded-xl border border-[#171717]/15 bg-white px-3 py-2 text-sm text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      >
                        <option value="Dog">Dog</option>
                        <option value="Cat">Cat</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* VETERINARIANS FORM */}
                {activeTab === "veterinarians" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="vet_name"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Veterinarian Name
                      </Label>
                      <Input
                        id="vet_name"
                        placeholder="e.g. Dr. Maria Santos"
                        value={vetName}
                        onChange={(e) => setVetName(e.target.value)}
                        required
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="license_no"
                        className="text-sm font-medium text-[#171717]"
                      >
                        License Number
                      </Label>
                      <Input
                        id="license_no"
                        placeholder="e.g. PRC-004821"
                        value={licenseNo}
                        onChange={(e) => setLicenseNo(e.target.value)}
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label
                        htmlFor="specialization"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Specialization
                      </Label>
                      <Input
                        id="specialization"
                        placeholder="e.g. General, Surgery, Dermatology"
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                        required
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                  </div>
                )}

                {/* MEDICAL RECORDS FORM */}
                {activeTab === "medical-records" && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="record_pet_id"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Patient (Pet)
                      </Label>
                      {pets.length > 0 ? (
                        <select
                          id="record_pet_id"
                          value={recordPetId}
                          onChange={(e) => setRecordPetId(e.target.value)}
                          required
                          className="flex h-11 w-full rounded-xl border border-[#171717]/15 bg-white px-3 py-2 text-sm text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977A]"
                        >
                          <option value="" disabled>
                            Select a pet...
                          </option>
                          {pets.map((p) => {
                            const id = getPetId(p);
                            return (
                              <option key={id} value={id}>
                                #{id} — {p.pet_name} ({p.status || "Available"})
                              </option>
                            );
                          })}
                        </select>
                      ) : (
                        <Input
                          id="record_pet_id"
                          type="number"
                          min="1"
                          placeholder="Register a pet first"
                          value={recordPetId}
                          onChange={(e) => setRecordPetId(e.target.value)}
                          required
                          className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="record_vet_id"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Attending Veterinarian
                      </Label>
                      {vets.length > 0 ? (
                        <select
                          id="record_vet_id"
                          value={recordVetId}
                          onChange={(e) => setRecordVetId(e.target.value)}
                          required
                          className="flex h-11 w-full rounded-xl border border-[#171717]/15 bg-white px-3 py-2 text-sm text-[#171717] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#78977A]"
                        >
                          <option value="" disabled>
                            Select a veterinarian...
                          </option>
                          {vets.map((v) => {
                            const id = getVetId(v);
                            return (
                              <option key={id} value={id}>
                                #{id} — {v.vet_name} (
                                {v.specialization || "General"})
                              </option>
                            );
                          })}
                        </select>
                      ) : (
                        <Input
                          id="record_vet_id"
                          type="number"
                          min="1"
                          placeholder="Add a veterinarian first"
                          value={recordVetId}
                          onChange={(e) => setRecordVetId(e.target.value)}
                          required
                          className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="diagnosis"
                        className="text-sm font-medium text-[#171717]"
                      >
                        Diagnosis &amp; Notes
                      </Label>
                      <Input
                        id="diagnosis"
                        placeholder="e.g. Annual rabies vaccination & deworming"
                        value={diagnosis}
                        onChange={(e) => setDiagnosis(e.target.value)}
                        required
                        className="h-11 rounded-xl border-[#171717]/15 bg-white text-[#171717] focus-visible:ring-2 focus-visible:ring-[#78977A]"
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeForm}
                    className="h-10 rounded-xl border-[#171717]/15 text-[#171717] hover:bg-[#F4F5F4]"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="h-10 rounded-xl bg-[#171717] hover:bg-[#78977A] text-white font-medium transition-colors"
                  >
                    {submitting
                      ? "Saving..."
                      : editingId !== null
                      ? "Save Changes"
                      : tabMeta[activeTab].addLabel}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* READ Single Item Details Card (Pet) */}
        {selectedPet && (
          <Card className="rounded-2xl bg-white border-[#78977A]/40 shadow-lg shadow-[#171717]/[0.03]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-6 px-6">
              <div>
                <CardTitle className="text-lg font-bold text-[#171717]">
                  Patient Profile (#{getPetId(selectedPet)})
                </CardTitle>
                <CardDescription className="text-xs text-[#171717]/60">
                  Direct record lookup from GET {CONFIG.ENDPOINTS.PETS}/
                  {getPetId(selectedPet)}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedPet(null)}
                className="rounded-xl text-[#171717]/60 hover:bg-[#E9F0E9] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 px-6 pb-6 text-sm">
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Pet Name
                </span>
                <span className="font-semibold text-[#171717]">
                  {selectedPet.pet_name}
                </span>
              </div>
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">Breed</span>
                <span className="font-semibold text-[#171717]">
                  {getBreedLabel(selectedPet.breed_id)}
                </span>
              </div>
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Rescued Date
                </span>
                <span className="font-semibold text-[#171717]">
                  {formatDisplayDate(selectedPet.rescued_date)}
                </span>
              </div>
              <div className="rounded-xl bg-[#E9F0E9] p-3.5">
                <span className="text-xs text-[#171717]/60 block">Status</span>
                <span className="font-semibold text-[#171717]">
                  {selectedPet.status || "Available"}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* READ Single Item Details Card (Breed) */}
        {selectedBreed && (
          <Card className="rounded-2xl bg-white border-[#78977A]/40 shadow-lg shadow-[#171717]/[0.03]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-6 px-6">
              <div>
                <CardTitle className="text-lg font-bold text-[#171717]">
                  Breed Profile (#{getBreedId(selectedBreed)})
                </CardTitle>
                <CardDescription className="text-xs text-[#171717]/60">
                  Direct record lookup from GET {CONFIG.ENDPOINTS.BREEDS}/
                  {getBreedId(selectedBreed)}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedBreed(null)}
                className="rounded-xl text-[#171717]/60 hover:bg-[#E9F0E9] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-6 pb-6 text-sm">
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Breed ID
                </span>
                <span className="font-semibold text-[#171717]">
                  #{getBreedId(selectedBreed)}
                </span>
              </div>
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Breed Name
                </span>
                <span className="font-semibold text-[#171717]">
                  {selectedBreed.breed_name}
                </span>
              </div>
              <div className="rounded-xl bg-[#E9F0E9] p-3.5">
                <span className="text-xs text-[#171717]/60 block">Species</span>
                <span className="font-semibold text-[#171717]">
                  {selectedBreed.species}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* READ Single Item Details Card (Veterinarian) */}
        {selectedVet && (
          <Card className="rounded-2xl bg-white border-[#78977A]/40 shadow-lg shadow-[#171717]/[0.03]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-6 px-6">
              <div>
                <CardTitle className="text-lg font-bold text-[#171717]">
                  Veterinarian Profile (#{getVetId(selectedVet)})
                </CardTitle>
                <CardDescription className="text-xs text-[#171717]/60">
                  Direct record lookup from GET {CONFIG.ENDPOINTS.VETERINARIANS}
                  /{getVetId(selectedVet)}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedVet(null)}
                className="rounded-xl text-[#171717]/60 hover:bg-[#E9F0E9] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 px-6 pb-6 text-sm">
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Veterinarian Name
                </span>
                <span className="font-semibold text-[#171717]">
                  {selectedVet.vet_name}
                </span>
              </div>
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  License Number
                </span>
                <span className="font-semibold text-[#171717]">
                  {selectedVet.license_no || "N/A"}
                </span>
              </div>
              <div className="rounded-xl bg-[#E9F0E9] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Specialization
                </span>
                <span className="font-semibold text-[#171717]">
                  {selectedVet.specialization || "General"}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* READ Single Item Details Card (Medical Record) */}
        {selectedRecord && (
          <Card className="rounded-2xl bg-white border-[#78977A]/40 shadow-lg shadow-[#171717]/[0.03]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 pt-6 px-6">
              <div>
                <CardTitle className="text-lg font-bold text-[#171717]">
                  Medical Record (#{getMedicalRecordId(selectedRecord)})
                </CardTitle>
                <CardDescription className="text-xs text-[#171717]/60">
                  Direct record lookup from GET{" "}
                  {CONFIG.ENDPOINTS.MEDICAL_RECORDS}/
                  {getMedicalRecordId(selectedRecord)}
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedRecord(null)}
                className="rounded-xl text-[#171717]/60 hover:bg-[#E9F0E9] hover:text-[#171717]"
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4 px-6 pb-6 text-sm">
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">Patient</span>
                <span className="font-semibold text-[#171717]">
                  {getPetLabel(selectedRecord.pet_id)}
                </span>
              </div>
              <div className="rounded-xl bg-[#F4F5F4] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Veterinarian
                </span>
                <span className="font-semibold text-[#171717]">
                  {getVetLabel(selectedRecord.vet_id)}
                </span>
              </div>
              <div className="rounded-xl bg-[#E9F0E9] p-3.5">
                <span className="text-xs text-[#171717]/60 block">
                  Diagnosis
                </span>
                <span className="font-semibold text-[#171717]">
                  {selectedRecord.diagnosis}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Module Data Table Card */}
        <Card className="rounded-2xl bg-white border-[#171717]/10 shadow-xl shadow-[#171717]/[0.04]">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 pt-6 pb-4">
            <div>
              <CardTitle className="text-xl font-bold text-[#171717]">
                {tabMeta[activeTab].title}
              </CardTitle>
              <CardDescription className="text-sm text-[#171717]/60">
                {tabMeta[activeTab].description}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                onClick={fetchAllData}
                disabled={loading}
                className="h-10 rounded-xl border-[#171717]/15 bg-white text-[#171717] hover:bg-[#E9F0E9] transition-colors"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </Button>
              <Button
                onClick={openCreateForm}
                className="h-10 rounded-xl bg-[#171717] hover:bg-[#78977A] text-white font-medium shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4 mr-2" />
                {tabMeta[activeTab].addLabel}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="px-6 pb-6">
            <div className="rounded-xl border border-[#171717]/10 overflow-hidden">
              {/* PETS TABLE */}
              {activeTab === "pets" && (
                <Table>
                  <TableHeader className="bg-[#F4F5F4]">
                    <TableRow className="border-[#171717]/10 hover:bg-[#F4F5F4]">
                      <TableHead className="w-[80px] font-semibold text-[#171717]">
                        ID
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Pet Name
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Breed
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Rescued Date
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Status
                      </TableHead>
                      <TableHead className="text-right font-semibold text-[#171717]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          Loading pet records...
                        </TableCell>
                      </TableRow>
                    ) : pets.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          No pets registered yet. Click &quot;Add Pet&quot; to
                          create the first record.
                        </TableCell>
                      </TableRow>
                    ) : (
                      pets.map((pet) => {
                        const id = getPetId(pet);
                        const isAdopted = pet.status === "Adopted";
                        return (
                          <TableRow
                            key={id}
                            className="border-[#171717]/10 hover:bg-[#E9F0E9]/40 transition-colors"
                          >
                            <TableCell className="font-semibold text-[#171717]">
                              #{id}
                            </TableCell>
                            <TableCell className="font-medium text-[#171717]">
                              {pet.pet_name}
                            </TableCell>
                            <TableCell className="text-[#171717]/80">
                              {getBreedLabel(pet.breed_id)}
                            </TableCell>
                            <TableCell className="text-[#171717]/80">
                              {formatDisplayDate(pet.rescued_date)}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                  isAdopted
                                    ? "bg-[#171717]/10 text-[#171717]/80"
                                    : "bg-[#E9F0E9] text-[#171717]"
                                }`}
                              >
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    isAdopted
                                      ? "bg-[#171717]/50"
                                      : "bg-[#78977A]"
                                  }`}
                                />
                                {pet.status || "Available"}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewPet(id)}
                                  className="rounded-lg border-[#171717]/15 text-[#171717] hover:bg-[#E9F0E9]"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1" />
                                  View
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => openEditPet(pet)}
                                  className="rounded-lg bg-[#E9F0E9] text-[#171717] hover:bg-[#78977A] hover:text-white transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    handleDelete(
                                      CONFIG.ENDPOINTS.PETS,
                                      id,
                                      "Pet"
                                    )
                                  }
                                  className="rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              )}

              {/* BREEDS TABLE */}
              {activeTab === "breeds" && (
                <Table>
                  <TableHeader className="bg-[#F4F5F4]">
                    <TableRow className="border-[#171717]/10 hover:bg-[#F4F5F4]">
                      <TableHead className="w-[80px] font-semibold text-[#171717]">
                        ID
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Breed Name
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Species
                      </TableHead>
                      <TableHead className="text-right font-semibold text-[#171717]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          Loading breeds...
                        </TableCell>
                      </TableRow>
                    ) : breeds.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          No breeds found. Click &quot;Add Breed&quot; to add
                          one.
                        </TableCell>
                      </TableRow>
                    ) : (
                      breeds.map((breed) => {
                        const id = getBreedId(breed);
                        return (
                          <TableRow
                            key={id}
                            className="border-[#171717]/10 hover:bg-[#E9F0E9]/40 transition-colors"
                          >
                            <TableCell className="font-semibold text-[#171717]">
                              #{id}
                            </TableCell>
                            <TableCell className="font-medium text-[#171717]">
                              {breed.breed_name}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F0E9] px-2.5 py-0.5 text-xs font-medium text-[#171717]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#78977A]" />
                                {breed.species}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewBreed(id)}
                                  className="rounded-lg border-[#171717]/15 text-[#171717] hover:bg-[#E9F0E9]"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1" />
                                  View
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => openEditBreed(breed)}
                                  className="rounded-lg bg-[#E9F0E9] text-[#171717] hover:bg-[#78977A] hover:text-white transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    handleDelete(
                                      CONFIG.ENDPOINTS.BREEDS,
                                      id,
                                      "Breed"
                                    )
                                  }
                                  className="rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              )}

              {/* VETERINARIANS TABLE */}
              {activeTab === "veterinarians" && (
                <Table>
                  <TableHeader className="bg-[#F4F5F4]">
                    <TableRow className="border-[#171717]/10 hover:bg-[#F4F5F4]">
                      <TableHead className="w-[80px] font-semibold text-[#171717]">
                        ID
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Veterinarian Name
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        License No.
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Specialization
                      </TableHead>
                      <TableHead className="text-right font-semibold text-[#171717]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          Loading veterinarians...
                        </TableCell>
                      </TableRow>
                    ) : vets.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          No veterinarians registered yet. Click &quot;Add
                          Veterinarian&quot; to create one.
                        </TableCell>
                      </TableRow>
                    ) : (
                      vets.map((vet) => {
                        const id = getVetId(vet);
                        return (
                          <TableRow
                            key={id}
                            className="border-[#171717]/10 hover:bg-[#E9F0E9]/40 transition-colors"
                          >
                            <TableCell className="font-semibold text-[#171717]">
                              #{id}
                            </TableCell>
                            <TableCell className="font-medium text-[#171717]">
                              {vet.vet_name}
                            </TableCell>
                            <TableCell className="text-[#171717]/80">
                              {vet.license_no || "-"}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F0E9] px-2.5 py-0.5 text-xs font-medium text-[#171717]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#78977A]" />
                                {vet.specialization || "General"}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewVet(id)}
                                  className="rounded-lg border-[#171717]/15 text-[#171717] hover:bg-[#E9F0E9]"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1" />
                                  View
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => openEditVet(vet)}
                                  className="rounded-lg bg-[#E9F0E9] text-[#171717] hover:bg-[#78977A] hover:text-white transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    handleDelete(
                                      CONFIG.ENDPOINTS.VETERINARIANS,
                                      id,
                                      "Veterinarian"
                                    )
                                  }
                                  className="rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              )}

              {/* MEDICAL RECORDS TABLE */}
              {activeTab === "medical-records" && (
                <Table>
                  <TableHeader className="bg-[#F4F5F4]">
                    <TableRow className="border-[#171717]/10 hover:bg-[#F4F5F4]">
                      <TableHead className="w-[80px] font-semibold text-[#171717]">
                        ID
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Patient (Pet)
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Veterinarian
                      </TableHead>
                      <TableHead className="font-semibold text-[#171717]">
                        Diagnosis
                      </TableHead>
                      <TableHead className="text-right font-semibold text-[#171717]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          Loading medical records...
                        </TableCell>
                      </TableRow>
                    ) : records.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="h-28 text-center text-[#171717]/60"
                        >
                          No medical records logged yet. Click &quot;Add Medical
                          Record&quot; to create one.
                        </TableCell>
                      </TableRow>
                    ) : (
                      records.map((rec) => {
                        const id = getMedicalRecordId(rec);
                        return (
                          <TableRow
                            key={id}
                            className="border-[#171717]/10 hover:bg-[#E9F0E9]/40 transition-colors"
                          >
                            <TableCell className="font-semibold text-[#171717]">
                              #{id}
                            </TableCell>
                            <TableCell className="font-medium text-[#171717]">
                              {getPetLabel(rec.pet_id)}
                            </TableCell>
                            <TableCell className="text-[#171717]/80">
                              {getVetLabel(rec.vet_id)}
                            </TableCell>
                            <TableCell className="text-[#171717]">
                              {rec.diagnosis}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewRecord(id)}
                                  className="rounded-lg border-[#171717]/15 text-[#171717] hover:bg-[#E9F0E9]"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1" />
                                  View
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => openEditRecord(rec)}
                                  className="rounded-lg bg-[#E9F0E9] text-[#171717] hover:bg-[#78977A] hover:text-white transition-colors"
                                >
                                  <Pencil className="w-3.5 h-3.5 mr-1" />
                                  Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() =>
                                    handleDelete(
                                      CONFIG.ENDPOINTS.MEDICAL_RECORDS,
                                      id,
                                      "Medical Record"
                                    )
                                  }
                                  className="rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}