import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Layers3,
  LockKeyhole,
  Mail,
  ShieldCheck,
  CalendarDays,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { useAuth } from "./AuthContext";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsLoading(true);

    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });

      toast.success("Welcome back to TeamFlow!");
      navigate("/", { replace: true });
    } catch (err: unknown) {
      let message = "Unable to sign in. Please check your credentials.";

      if (axios.isAxiosError(err)) {
        const responseData = err.response?.data as
          | { message?: string | string[] }
          | undefined;

        const apiMessage = responseData?.message;

        if (Array.isArray(apiMessage)) {
          message = apiMessage.join(", ");
        } else if (typeof apiMessage === "string") {
          message = apiMessage;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }

      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen lg:h-screen lg:overflow-hidden bg-white lg:grid lg:grid-cols-2">
      {/* Left branding panel */}

      <section className="relative hidden h-dvh flex-col overflow-hidden bg-gradient-to-br from-[#F5F3FF] via-[#EEF2FF] to-[#E0E7FF] px-10 py-9 lg:flex xl:px-14">
        {/* Background decoration */}
        <div className="pointer-events-none absolute -left-32 top-1/4 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-purple-200/50 blur-3xl" />

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
            <Layers3 size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-900">
            TeamFlow
          </span>
        </div>

        {/* Main content */}
        <div className="relative z-10 flex flex-1 items-center">
          <div className="grid w-full grid-cols-1 items-center gap-8 xl:grid-cols-[0.9fr_1.1fr]">
            {/* Text content */}
            <div className="max-w-sm">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/70 px-3 py-1.5 text-xs font-medium text-indigo-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Workforce management
              </div>

              <h2 className="text-4xl font-bold leading-[1.15] tracking-tight text-slate-900 xl:text-5xl">
                Work better,
                <br />
                <span className="text-indigo-600">together.</span>
              </h2>

              <p className="mt-5 max-w-xs text-sm leading-6 text-slate-500 xl:text-base">
                One simple workspace to manage leaves, approvals, and your team.
              </p>

              <div className="mt-7 flex items-center gap-2 text-sm font-medium text-slate-600">
                <ShieldCheck size={18} className="text-indigo-600" />
                Simple. Secure. Organized.
              </div>
            </div>

            {/* Illustration */}
            <div className="relative mx-auto w-full max-w-[370px]">
              {/* Decorative circle */}
              <div className="absolute inset-5 rounded-full bg-indigo-200/40 blur-2xl" />

              {/* Calendar card */}
              <div className="relative rounded-3xl border border-white/90 bg-white/90 p-5 shadow-2xl shadow-indigo-900/10 backdrop-blur-xl xl:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Team calendar
                    </p>
                    <p className="mt-1 text-xs text-slate-400">November 2026</p>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <CalendarDays size={21} />
                  </div>
                </div>

                {/* Calendar weekdays */}
                <div className="mt-6 grid grid-cols-7 gap-2 text-center text-[11px] font-medium text-slate-400">
                  {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
                    <span key={i}>{day}</span>
                  ))}
                </div>

                {/* Calendar dates */}
                <div className="mt-3 grid grid-cols-7 gap-2 text-center text-xs">
                  {Array.from({ length: 35 }, (_, i) => {
                    const day = i - 5;
                    const highlighted = [12, 13, 19, 20, 26].includes(day);
                    const selected = day === 25;

                    return (
                      <div
                        key={i}
                        className={`flex aspect-square items-center justify-center rounded-lg ${
                          day < 1 || day > 30
                            ? "text-transparent"
                            : selected
                              ? "bg-indigo-600 font-semibold text-white shadow-md shadow-indigo-200"
                              : highlighted
                                ? "bg-indigo-50 font-medium text-indigo-700"
                                : "text-slate-600"
                        }`}
                      >
                        {day < 1 || day > 30 ? "" : day}
                      </div>
                    );
                  })}
                </div>

                {/* Calendar legend */}
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-500" />
                    <span className="text-[11px] text-slate-500">Approved</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-[11px] text-slate-500">Pending</span>
                  </div>
                </div>
              </div>

              {/* Floating approval card */}
              <div className="absolute -bottom-5 -left-5 flex items-center gap-3 rounded-2xl border border-white bg-white p-3.5 shadow-xl shadow-indigo-900/10 xl:-left-9">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={21} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Leave approved
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Request completed
                  </p>
                </div>
              </div>

              {/* Floating team card */}
              <div className="absolute -right-3 top-8 rounded-xl border border-white bg-white p-3 shadow-xl shadow-indigo-900/10 xl:-right-7">
                <div className="flex -space-x-2">
                  {[
                    "bg-indigo-500",
                    "bg-pink-400",
                    "bg-amber-400",
                    "bg-emerald-500",
                  ].map((color, i) => (
                    <div
                      key={i}
                      className={`h-8 w-8 rounded-full border-2 border-white ${color}`}
                    />
                  ))}
                </div>
                <p className="mt-2 text-[11px] font-semibold text-slate-700">
                  Your team
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Right login panel */}

      <section className="flex min-h-dvh flex-1 items-center justify-center bg-white px-5 py-8 sm:px-10 lg:h-dvh lg:min-h-0 lg:overflow-y-auto lg:px-12 lg:py-6">
        <div className="w-full max-w-[420px]">
          {/* Mobile logo */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Layers3 size={22} />
            </div>
            <span className="text-xl font-bold text-slate-900">TeamFlow</span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Sign in to continue to your workspace.
            </p>
          </div>

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Work email
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-sm font-medium text-indigo-600 transition hover:text-indigo-700 hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-12 w-full rounded-lg border border-slate-200 bg-white pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
