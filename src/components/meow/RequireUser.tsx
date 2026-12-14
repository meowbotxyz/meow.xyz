import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { useMeowUser } from "@/lib/meow-session";

// Dashboard guard from the original app: no demo user, go to sign-in.
export function RequireUser({ children }: { children: (user: string) => ReactNode }) {
  const user = useMeowUser();
  const navigate = useNavigate();
  useEffect(() => {
    if (user === null) navigate({ to: "/login", replace: true });
  }, [user, navigate]);
  if (!user) return <div className="min-h-screen bg-background" />;
  return <>{children(user)}</>;
}
