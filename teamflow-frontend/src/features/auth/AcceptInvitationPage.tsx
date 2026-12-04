
import { useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Layers3,
  LockKeyhole,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { authApi } from "./auth.api";

function getApiMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[] }
      | undefined;

    if (Array.isArray(data?.message)) return data.message.join(", ");
    if (typeof data?.message === "string") return data.message;
  }

  return "We could not accept this invitation. Please request a new invitation from your platform administrator.";
}

export default function AcceptInvitationPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token")?.trim() ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);

  const passwordChecks = useMemo(
    () => ({
      length: password.length >= 8,
      maxLength: new TextEncoder().encode(password).length <= 72,
      match: password.length > 0 && password === confirmPassword,
    }),
    [password, confirmPassword],
  );

  const tokenLooksValid = /^[a-fA-F0-9]{64}$/.test(token);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!tokenLooksValid) {
      setError(
        "This invitation link is missing or invalid. Please ask your platform administrator to send a new invitation.",
      );
      return;
    }

    if (!passwordChecks.length) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (!passwordChecks.maxLength) {
      setError("Password is too long. Please use a shorter password.");
      return;
    }

    if (!passwordChecks.match) {
      setError("The passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await authApi.acceptInvitation({ token, password });

      setAccepted(true);
      setError("");

      window.setTimeout(
        () =>
          navigate("/login", {
            replace: true,
            state: {
              message:
                response.message || "Invitation accepted. You can now sign in.",
            },
          }),
        1800,
      );
    } catch (requestError) {
      setError(getApiMessage(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-slate-50 px-4 py-3">
      <div className="w-full max-w-md">
        {/* Branding */}
        <div className="mb-4 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
            <Layers3 size={22} />
          </div>

          <span className="text-2xl font-bold tracking-tight text-slate-900">
            TeamFlow
          </span>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          {accepted ? (
            <div className="py-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 size={30} />
              </div>

              <h1 className="mt-4 text-xl font-bold text-slate-900">
                Invitation accepted
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Your HR Admin account is ready. Redirecting you to sign in...
              </p>

              <Link
                to="/login"
                className="mt-4 inline-flex text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Go to sign in
              </Link>
            </div>
          ) : (
            <>
              {/* Heading */}
              <div className="mb-5 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <KeyRound size={22} />
                </div>

                <h1 className="mt-3 text-xl font-bold text-slate-900">
                  Accept Your Invitation
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Set your password to join your TeamFlow organization.
                </p>
              </div>

              {/* Invalid invitation */}
              {!tokenLooksValid && (
                <div className="mb-4 flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <XCircle size={18} className="mt-0.5 shrink-0" />
                  <p>
                    This invitation link is missing or invalid. Please ask your
                    platform administrator to send a new invitation.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* New password */}
                <div>
                  <label
                    htmlFor="invite-password"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="invite-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      disabled={!tokenLooksValid || isSubmitting}
                      placeholder="Enter your password"
                      className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-11 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="invite-confirm-password"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="invite-confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      autoComplete="new-password"
                      required
                      disabled={!tokenLooksValid || isSubmitting}
                      placeholder="Re-enter your password"
                      className="h-11 w-full rounded-lg border border-slate-200 pl-10 pr-11 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label={
                        showConfirmPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Password requirements */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs">
                  <p
                    className={`flex items-center gap-1.5 ${
                      passwordChecks.length
                        ? "text-emerald-700"
                        : "text-slate-500"
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    At least 8 characters
                  </p>

                  <p
                    className={`flex items-center gap-1.5 ${
                      passwordChecks.match
                        ? "text-emerald-700"
                        : "text-slate-500"
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    Passwords match
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!tokenLooksValid || isSubmitting}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting
                    ? "Accepting invitation..."
                    : "Accept invitation"}
                </button>
              </form>

              {/* Security note */}
              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <ShieldCheck
                  size={16}
                  className="shrink-0 text-emerald-600"
                />
                <p>
                  Your invitation link is valid for 24 hours and can only be
                  used once.
                </p>
              </div>
            </>
          )}
        </section>

        <p className="mt-3 text-center text-xs text-slate-400">
          Need help? Contact your TeamFlow administrator.
        </p>
      </div>
    </main>
  );
}
