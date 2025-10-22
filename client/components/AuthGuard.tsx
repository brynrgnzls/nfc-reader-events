import React from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

type AuthGuardProps = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  redirectTo?: string;
};

export default function AuthGuard({
  children,
  fallback = null,
  redirectTo = "/",
}: AuthGuardProps) {
  const router = useRouter();
  const { accessToken, loading, refreshAccessToken } = useAuth();

  useEffect(() => {
    let mounted = true;
    async function check() {
      const isValidated = await refreshAccessToken();
      if (!isValidated && mounted) {
        router.push(redirectTo);
      }
    }

    check();
    return () => {
      mounted = false;
    };
  }, [accessToken, router, redirectTo]);

  if (loading) return <>{fallback}</>;

  // If accessToken still missing, redirect will already be in progress
  if (!accessToken) return <>{fallback}</>;

  return <>{children}</>;
}
