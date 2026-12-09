import { useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Search, UserRound, Plus, Menu, X } from "lucide-react";
import api, { apiError } from "../services/api";
import { useAuth } from "../services/auth-context";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [logoutError, setLogoutError] = useState("");
  const [pending, setPending] = useState(false);
  const { user, setUser, loading } = useAuth();
  const navigate = useNavigate();
  const canSell = !user || user.role !== "BUYER";

  const logout = async () => {
    setLogoutError("");
    setPending(true);
    try {
      await api.post("/auth/logout");
      setUser(null);
      setMenuOpen(false);
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(apiError(error, "Could not sign out. Please try again."));
    } finally {
      setPending(false);
    }
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = search.trim();

    if (query) {
      navigate(`/products?search=${encodeURIComponent(query)}`);
      setSearch("");
      setMenuOpen(false);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${
      isActive ? "text-blue-600" : "text-slate-600 hover:text-blue-600"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="h-20 flex items-center justify-between gap-6">
          <Link to="/" className="shrink-0">
            <img
              src="/images/regear-logo.png"
              alt="ReGear"
              className="h-14 w-auto max-w-[240px] object-contain"
            />
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            <NavLink to="/" className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/products" className={navLinkClass}>
              Explore Products
            </NavLink>
          </nav>

          <form
            onSubmit={handleSearch}
            className="hidden lg:flex items-center flex-1 max-w-sm"
          >
            <div className="flex items-center w-full border border-slate-200 rounded-lg px-3 py-2 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition">
              <Search size={18} className="text-slate-400 shrink-0" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full ml-2 outline-none text-sm text-slate-700 placeholder:text-slate-400 bg-transparent"
              />
            </div>
          </form>

          <div className="hidden lg:flex items-center gap-5">
            {user ? <>
              <Link to="/dashboard" className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600">
                <UserRound size={18} /> Dashboard
              </Link>
              <button type="button" disabled={pending} onClick={logout} className="text-sm font-medium text-slate-600 hover:text-blue-600">Sign out</button>
            </> : !loading && <>
            <Link
              to="/login"
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition"
            >
              <UserRound size={18} />
              Login
            </Link>

            <Link
              to="/signup"
              className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded-lg transition"
            >
              Sign Up
            </Link>
            </>}

            {canSell && <Link
              to="/sell"
              className="flex items-center gap-2 text-sm font-semibold text-blue-600 border border-blue-600 hover:bg-blue-50 px-4 py-2.5 rounded-lg transition"
            >
              <Plus size={17} />
              Sell Product
            </Link>}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="lg:hidden text-slate-700 hover:text-blue-600 transition"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-slate-200 py-5 space-y-5">
            <form
              onSubmit={handleSearch}
              className="flex items-center border border-slate-200 rounded-lg px-3 py-2"
            >
              <Search size={18} className="text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full ml-2 outline-none text-sm bg-transparent"
              />
            </form>

            <nav className="flex flex-col gap-4">
              <NavLink
                to="/"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Home
              </NavLink>

              <NavLink
                to="/products"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Explore Products
              </NavLink>
            </nav>

            <div className="grid grid-cols-2 gap-3">
              {user ? <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-center border border-slate-200 rounded-lg py-2.5 text-sm">Dashboard</Link>
                <button type="button" disabled={pending} onClick={logout} className="text-center border border-slate-200 rounded-lg py-2.5 text-sm">Sign out</button>
              </> : !loading && <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="text-center border border-slate-200 rounded-lg py-2.5 text-sm font-medium text-slate-700"
              >
                Login
              </Link>

              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="text-center bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold"
              >
                Sign Up
              </Link>
              </>}

              {canSell && <Link
                to="/sell"
                onClick={() => setMenuOpen(false)}
                className="col-span-2 text-center border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg py-2.5 text-sm font-semibold"
              >
                + Sell Product
              </Link>}
            </div>
          </div>
        )}
        {logoutError && <p role="alert" className="pb-3 text-sm text-red-600">{logoutError}</p>}
      </div>
    </header>
  );
}

export default Navbar;
