"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock, Mail, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";
import Image from "next/image";
import { checkLoginRateLimit, requestPasswordReset } from "@/lib/actions/auth";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawRedirect = searchParams.get("redirect") ?? "/admin";
  // Prevent open redirect: only allow relative paths starting with /admin
  const redirectTo = rawRedirect.startsWith("/admin") ? rawRedirect : "/admin";
  const unauthorized = searchParams.get("error") === "unauthorized";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Server-side rate limiting
    const rl = await checkLoginRateLimit();
    if (!rl.allowed) {
      setError("יותר מדי ניסיונות. נסו שוב בעוד דקה.");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      // Always show generic error to prevent user enumeration
      setError("אימייל או סיסמה שגויים");
      setLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  }

  return (
    <div className="w-full max-w-sm px-4">
      {/* Logo */}
      <div className="text-center mb-8">
        <Image
          src="/logo.png"
          alt="TOP ציפויים"
          width={180}
          height={64}
          className="h-14 w-auto mx-auto mb-2"
        />
        <p className="text-white/50 text-sm">כניסה לפאנל הניהול</p>
      </div>

      {/* Unauthorized message */}
      {unauthorized && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-4">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          <p className="text-sm text-red-400">אין לך הרשאות ניהול</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-white/70 mb-1.5">
            אימייל
          </label>
          <div className="relative">
            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              placeholder="admin@topcipuyim.co.il"
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-4 pr-10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange transition-colors"
              dir="ltr"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-white/70 mb-1.5">
            סיסמה
          </label>
          <div className="relative">
            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2.5 px-10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-brand-orange focus:border-brand-orange transition-colors"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
              aria-label={showPassword ? "הסתר סיסמה" : "הצג סיסמה"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-brand-orange hover:bg-brand-orange-hover active:bg-brand-orange-active disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors duration-150"
        >
          {loading ? "מתחבר..." : "כניסה"}
        </button>

        {/* Forgot Password */}
        <button
          type="button"
          onClick={() => setShowReset(!showReset)}
          className="w-full text-sm text-white/40 hover:text-white/60 transition-colors"
        >
          שכחתי סיסמה
        </button>
      </form>

      {/* Password Reset */}
      {showReset && (
        <div className="mt-4 p-4 bg-white/5 border border-white/10 rounded-lg">
          {resetSent ? (
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>אם הכתובת קיימת במערכת, נשלח אליה קישור לאיפוס סיסמה.</span>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!email.trim()) {
                  setError("יש להזין כתובת אימייל");
                  return;
                }
                setLoading(true);
                await requestPasswordReset(email);
                setResetSent(true);
                setLoading(false);
              }}
              className="space-y-3"
            >
              <p className="text-sm text-white/60">
                הזינו את כתובת האימייל ונשלח קישור לאיפוס סיסמה
              </p>
              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full bg-white/10 hover:bg-white/15 disabled:opacity-50 text-white text-sm py-2 rounded-lg transition-colors"
              >
                {loading ? "שולח..." : "שלח קישור איפוס"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
