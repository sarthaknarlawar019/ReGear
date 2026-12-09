import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { UserRound, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    alert("Signup functionality will be connected to the backend later.");
  };

  return (
    <section className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Create Your Account
          </h1>

          <p className="text-slate-500 text-sm mt-3">
            Join ReGear and start buying and selling smarter.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Full Name
            </label>

            <div className="flex items-center border border-slate-200 rounded-lg px-4 py-3 focus-within:border-blue-500 transition">
              <UserRound size={19} className="text-slate-400 shrink-0" />

              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                required
                className="w-full ml-3 outline-none text-sm text-slate-700 placeholder:text-slate-400 bg-transparent"
              />
            </div>
          </div>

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
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                required
                minLength={8}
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

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-semibold text-slate-700 mb-2"
            >
              Confirm Password
            </label>

            <div className="flex items-center border border-slate-200 rounded-lg px-4 py-3 focus-within:border-blue-500 transition">
              <Lock size={19} className="text-slate-400 shrink-0" />

              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                required
                minLength={8}
                className="w-full ml-3 outline-none text-sm text-slate-700 placeholder:text-slate-400 bg-transparent"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="text-slate-400 hover:text-slate-700"
              >
                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 rounded-lg transition"
          >
            Create Account
            <ArrowRight size={18} />
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-7">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-semibold hover:text-blue-700"
          >
            Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}

export default Signup;
