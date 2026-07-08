"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { BarChart3, Package, Sparkles } from "lucide-react";
import { isAuthenticated, loginWithGoogle } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) router.replace("/dashboard");
  }, [router]);

  async function handleGoogleSuccess(response: CredentialResponse) {
    if (!response.credential) {
      setError("Google sign-in did not return a credential");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await loginWithGoogle(response.credential);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-500/20 via-transparent to-transparent" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm">
              <Package className="h-6 w-6 text-teal-300" />
            </div>
            <span className="text-xl font-bold text-white">Spaceship Logistics</span>
          </div>
        </div>
        <div className="relative space-y-6">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
            AI-powered analytics for modern logistics operations
          </h2>
          <p className="max-w-md text-lg leading-relaxed text-slate-300">
            Monitor KPIs, visualize performance, and ask natural-language questions backed by real
            order data.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {[
              { icon: BarChart3, label: "Live KPIs & charts" },
              { icon: Sparkles, label: "Claude AI insights" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 backdrop-blur-sm"
              >
                <Icon className="h-4 w-4 text-teal-300" />
                {label}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-sm text-slate-500">© 2025 Spaceship Logistics Analytics</p>
      </div>

      <div className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700">
                <Package className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">Spaceship Logistics</span>
            </div>
          </div>

          <div className="card-elevated p-8 sm:p-10">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome</h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in with your Google account to explore dashboards and ask AI-powered questions.
            </p>

            <div className="mt-8 flex flex-col items-center gap-4">
              {loading ? (
                <p className="text-sm text-slate-500">Signing in...</p>
              ) : (
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google sign-in was cancelled or failed")}
                  useOneTap={false}
                  theme="outline"
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                  width="320"
                />
              )}
              {error && (
                <div className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
