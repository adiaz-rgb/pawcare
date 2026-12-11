// lib/config.ts
export const CONFIG = {
  API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL || "https://backend-1y9i.onrender.com",
  STORAGE_KEYS: {
    ACCESS_TOKEN: "accessToken",
    REFRESH_TOKEN: "refreshToken",
  },
  ROUTES: {
    HOME: "/",
    LOGIN: "/login",
    REGISTER: "/register",
    DASHBOARD: "/dashboard",
  },
  ENDPOINTS: {
    LOGIN: "/auth/login",
    REGISTER: "/auth/register",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    USERS: "/users",
    PETS: "/pets",
    BREEDS: "/breeds",
    OWNERS: "/owners",
    VETERINARIANS: "/veterinarians",
    ADOPTION_APPLICATIONS: "/adoption-applications",
    MEDICAL_RECORDS: "/medical-records",
  },
} as const;