import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import api, { apiError } from "../services/api";
import { useAuth } from "../services/auth-context";
import type { User } from "../services/auth-context";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const { data } = await api.post<{ data: User }>("/auth/login", Object.fromEntries(form));
      setUser(data.data);
      const from = state?.from;
      navigate(typeof from === "string" && from.startsWith("/") && !from.startsWith("//") ? from : "/dashboard", { replace: true });
    } catch (error) {
      setError(apiError(error, "Could not sign in. Please try again."));
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome Back</h1>

          <p className="text-slate-500 text-sm mt-3">
            Sign in to continue your ReGear journey.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {typeof state?.message === "string" && <p className="text-sm text-green-700" role="status">{state.message}</p>}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Email Address
            </label>

            <div className="flex items-center border border-slate-200 rounded-lg px-4 py-3 focus-within:border-blue-500 transition">
              <Mail size={19} className="text-slate-400 shrink-0" />

              <input
                id="email"
                name="email"
                autoComplete="email"
                type="email"
                placeholder="Enter your email"
                required
                className="w-full ml-3 outline-none text-sm text-slate-700 placeholder:text-slate-400 bg-transparent"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Password
            </label>

            <div className="flex items-center border border-slate-200 rounded-lg px-4 py-3 focus-within:border-blue-500 transition">
              <Lock size={19} className="text-slate-400 shrink-0" />

              <input
                id="password"
                name="password"
                autoComplete="current-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                required
                className="w-full ml-3 outline-none text-sm text-slate-700 placeholder:text-slate-400 bg-transparent"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg transition"
          >
            {pending ? "Signing in…" : "Sign In"}
            <ArrowRight size={18} />
          </button>
        </form>

        <div className="relative my-7">
          <div className="border-t border-slate-200" />
          <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-white px-3 text-xs text-slate-400">
            NEW TO REGEAR?
          </span>
        </div>

        <p className="text-center text-sm text-slate-500">
          Don't have an account?{" "}
          <Link
            to="/signup"
            state={state}
            className="text-blue-600 font-semibold hover:text-blue-700"
          >
            Create Account
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Login;
