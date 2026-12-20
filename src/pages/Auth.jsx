import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { homeFor } from "../lib/roles";
import { Field } from "../components/ui";
import { useAuth } from "../lib/auth";
import hero from "../assets/auth-hero.jpg";

const Social = ({ label }) => (
  <button type="button" disabled title="Coming soon" className="w-full rounded-full border border-neutral-200 py-3 text-sm text-neutral-600 disabled:cursor-not-allowed">
    Continue with {label}
  </button>
);

const Auth = ({ mode }) => {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();
  const from = useLocation().state?.from ?? homeFor(user?.role);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (user) return <Navigate to={from} replace />;

  const ready = f.email && f.password && (isLogin || f.name.trim());

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(f.email, f.password);
      else {
        const [firstName, ...rest] = f.name.trim().split(/\s+/);
        await register({ firstName, lastName: rest.join(" ") || firstName, email: f.email, password: f.password, ...(f.phone ? { phone: f.phone } : {}) });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const tab = (active) => `flex-1 rounded-full py-2.5 text-center text-sm font-medium ${active ? "bg-white text-black" : "text-neutral-500"}`;

  return (
    <div className="grid min-h-screen place-items-center bg-neutral-100 p-0 font-inter tablet:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden bg-white tablet:rounded-3xl desktop:grid-cols-2">
        <img src={hero} alt="" className="hidden h-full w-full object-cover desktop:block" />
        <div className="flex flex-col p-6 tablet:p-10">
          <div className="mx-auto flex w-full max-w-xs rounded-full bg-cream p-1.5">
            <Link to="/login" className={tab(isLogin)}>Login</Link>
            <Link to="/signup" className={tab(!isLogin)}>Create Account</Link>
          </div>

          <form onSubmit={submit} className="mt-8 flex flex-1 flex-col gap-4">
            {isLogin && (
              <div>
                <h1 className="text-lg font-medium">Welcome Back</h1>
                <p className="text-xs text-neutral-500">Login to access your listings, applications and portal.</p>
              </div>
            )}
            {!isLogin && <Field label="Full name" value={f.name} onChange={set("name")} placeholder="Ridwan Adeyemi" autoComplete="name" />}
            <Field label="Email Address" type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" />
            {!isLogin && <Field label="Phone Number" type="tel" value={f.phone} onChange={set("phone")} placeholder="+2348012345678" autoComplete="tel" />}
            <Field label="Password" type="password" value={f.password} onChange={set("password")} placeholder="Enter password" autoComplete={isLogin ? "current-password" : "new-password"} minLength={isLogin ? undefined : 8} />

            {error && <p role="alert" className="text-sm text-danger">{error}</p>}

            <button disabled={!ready || busy} className="mt-2 rounded-full bg-[#06376b] py-3 text-sm font-semibold text-white disabled:bg-[#8499b3]">
              {busy ? "Please wait…" : isLogin ? "Login" : "Create Account"}
            </button>
            <p className="text-center text-xs font-semibold">or</p>
            <Social label="Google" />

            {!isLogin && (
              <p className="text-center text-[11px] text-neutral-500">
                By creating an account you agree to our <Link to="/terms" className="underline">Terms</Link> and <Link to="/privacy" className="underline">Privacy Policy</Link>.
              </p>
            )}
            <p className="mt-auto pt-6 text-center text-[11px] text-neutral-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <Link to={isLogin ? "/signup" : "/login"} className="font-semibold text-black">{isLogin ? "Create account" : "Sign in"}</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Auth;
