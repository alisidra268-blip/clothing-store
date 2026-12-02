import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useStore } from "../../context/StoreContext";
import { isFirebaseConfigured } from "../../config/firebase";
import { DEMO_CREDENTIALS } from "../../services/authService";
import { Field, Input } from "../../components/ui/Form";
import Button from "../../components/ui/Button";
import Logo from "../../components/shared/Logo";

export default function LoginPage() {
  const { user, isAdmin, login } = useAuth();
  const { settings } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const target = location.state?.from || "/admin";
  if (user && isAdmin) return <Navigate to={target} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-brand/40 blur-3xl" />
        <Logo name={settings.storeName} light className="relative" />
        <div className="relative mt-auto max-w-md">
          <h1 className="font-display text-4xl leading-tight">Run your store from one place.</h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Track orders, manage products and update your store settings — all in real time.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center bg-paper px-4 py-12">
        <div className="w-full max-w-sm">
          <Logo name={settings.storeName} className="lg:hidden" />
          <h2 className="mt-8 text-2xl font-semibold tracking-tight lg:mt-0">Admin sign in</h2>
          <p className="mt-1 text-sm text-stone-500">Use your store admin account.</p>

          {!isFirebaseConfigured && (
            <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              Demo mode. Sign in with <strong>{DEMO_CREDENTIALS.email}</strong> / <strong>{DEMO_CREDENTIALS.password}</strong>
              <button
                type="button"
                className="ml-1 underline"
                onClick={() => {
                  setEmail(DEMO_CREDENTIALS.email);
                  setPassword(DEMO_CREDENTIALS.password);
                }}
              >
                Fill in
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Field label="Email" htmlFor="email">
              <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password" htmlFor="password">
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <Button type="submit" size="lg" className="w-full" loading={loading}>
              Sign in
            </Button>
          </form>

          <Button to="/" variant="ghost" size="sm" className="mt-6">
            ← Back to store
          </Button>
        </div>
      </div>
    </div>
  );
}
