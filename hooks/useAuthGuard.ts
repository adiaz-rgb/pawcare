"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

interface UseAuthGuardOptions {
  requireAuth: boolean;
}

export function useAuthGuard({ requireAuth }: UseAuthGuardOptions) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = getAccessToken();

    if (requireAuth && !token) {
      router.replace(CONFIG.ROUTES.LOGIN);
    } else if (!requireAuth && token) {
      router.replace(CONFIG.ROUTES.DASHBOARD);
    } else {
      setIsChecking(false);
    }
  }, [requireAuth, router]);

  return { isChecking };
}