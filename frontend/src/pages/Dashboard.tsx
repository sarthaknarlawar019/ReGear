import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight, BadgeCheck, Boxes, LayoutDashboard, LockKeyhole, Settings, ShoppingBag, Tag, UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import OrderList from "../components/OrderList";
import api, { apiError } from "../services/api";
import { useAuth } from "../services/auth-context";
import type { User } from "../services/auth-context";
import { formatStatus, useApiResource, useOrders } from "../services/marketplace";
import type { Product } from "../services/marketplace";

const input = "mt-2 block w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-normal text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
const button = "inline-flex min-h-10 items-center justify-center rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60";
const panel = "min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm";
const navLink = "flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-800";

function Metric({ label, value, icon: Icon, detail }: { label: string; value: string | number; icon: LucideIcon; detail?: string }) {
  return (
    <div className={panel + " p-4 sm:p-5"}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-slate-600">{label}</p>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
          <Icon size={16} aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 break-words text-2xl font-semibold tracking-tight text-slate-950 tabular-nums sm:text-3xl">{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}

function ListingMetrics() {
  const { data, error, loading, reload } = useApiResource<Product[]>("/products/mine", "Unable to load listing totals.");
  const active = data?.filter(({ status }) => status === "AVAILABLE").length;
  const sold = data?.filter(({ status }) => status === "SOLD").length;
  const unavailable = loading ? "Loading…" : "Unavailable";

  return <>
    <Metric label="Active Listings" value={active ?? "—"} icon={Tag} detail={active === undefined ? unavailable : undefined} />
    <Metric label="Sold Products" value={sold ?? "—"} icon={BadgeCheck} detail={sold === undefined ? unavailable : undefined} />
    {error && <p role="alert" className="col-span-full text-sm text-red-700">{error} <button type="button" onClick={reload} className="font-semibold underline">Try again</button></p>}
  </>;
}

function DashboardNavigation({ user }: { user: User }) {
  const initials = user.name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();

  return (
    <aside className={panel + " self-start p-3 lg:sticky lg:top-24 lg:p-4"}>
      <div className="flex items-center gap-3 border-b border-slate-100 px-2 pb-3 pt-1 lg:pb-4">
        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-100 text-sm font-bold text-blue-800" aria-hidden="true">{initials || <UserRound size={18} />}</div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-950">{user.name}</p>
          <p className="text-xs text-slate-500">{formatStatus(user.role)} account</p>
        </div>
      </div>
      <nav aria-label="Dashboard navigation" className="mt-2 flex flex-wrap gap-1 lg:mt-3 lg:flex-col">
        <a href="#overview" className={navLink + " bg-blue-50 text-blue-800"}><LayoutDashboard size={17} aria-hidden="true" />Overview</a>
        <Link to="/dashboard/orders" className={navLink}><ShoppingBag size={17} aria-hidden="true" />My Orders</Link>
        {user.role !== "BUYER" && <Link to="/dashboard/listings" className={navLink}><Boxes size={17} aria-hidden="true" />My Listings</Link>}
        <a href="#account-settings" className={navLink}><Settings size={17} aria-hidden="true" />Account settings</a>
      </nav>
    </aside>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const orders = useOrders();
  if (!user) return null;

  return (
    <section className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-7">
        <DashboardNavigation user={user} />
        <div className="min-w-0 space-y-6">
          <div id="overview" className="relative isolate scroll-mt-28 overflow-hidden rounded-2xl bg-linear-to-br from-blue-950 via-blue-900 to-blue-700 px-5 py-8 text-white shadow-sm sm:px-8 sm:py-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-48 -z-10 size-96 rounded-full border border-white/15 bg-white/5" />
            <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-64 -z-10 size-[32rem] rounded-full border border-white/15" />
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Dashboard</h1>
            <p className="mt-2 text-sm text-blue-100 sm:text-base">Manage your orders and account in one place.</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Metric label="Total Orders" value={orders.data?.length ?? "—"} icon={ShoppingBag} detail={orders.loading ? "Loading…" : orders.error ? "Unavailable" : undefined} />
            {user.role === "BUYER" ? <>
              <Metric label="Active Listings" value="—" icon={Tag} detail="Seller accounts" />
              <Metric label="Sold Products" value="—" icon={BadgeCheck} detail="Seller accounts" />
            </> : <ListingMetrics />}
            <Metric label="Account Type" value={formatStatus(user.role)} icon={UserRound} />
          </div>

          <section className={panel} aria-labelledby="recent-orders-heading">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-5 sm:px-6">
              <div>
                <h2 id="recent-orders-heading" className="text-xl font-semibold tracking-tight text-slate-950">Recent orders</h2>
                <p className="mt-1 text-sm text-slate-500">Your latest purchases</p>
              </div>
              <Link to="/dashboard/orders" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-50">
                View All Orders <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
            <OrderList {...orders} limit={5} emptyMessage="Your purchases will appear here after you place an order." />
          </section>

          <AccountSettings user={user} />
        </div>
      </div>
    </section>
  );
}

type Area = "profile" | "password";

function AccountSettings({ user }: { user: User }) {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(user.email);
  const [pending, setPending] = useState<Area | null>(null);
  const [feedback, setFeedback] = useState<{ area: Area; message: string; error?: boolean } | null>(null);
  const updatingEmail = email.trim().toLowerCase() !== user.email;

  async function submit(event: FormEvent<HTMLFormElement>, area: Area) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (area === "password" && data.password !== data.confirmPassword) {
      setFeedback({ area, message: "Passwords must match.", error: true });
      return;
    }
    delete data.confirmPassword;
    setPending(area);
    setFeedback(null);
    try {
      if (area === "profile") {
        const response = await api.put<{ data: User }>("/auth/me", data);
        const updated = response.data.data;
        setUser(updated);
        setEmail(updated.email);
        const name = form.elements.namedItem("name");
        if (name instanceof HTMLInputElement) name.value = updated.name;
        setFeedback({ area, message: "Profile saved." });
      } else {
        await api.put("/auth/password", data);
        setUser(null);
        navigate("/login", { replace: true, state: { message: "Password changed. Sign in with your new password." } });
      }
    } catch (error) {
      setFeedback({ area, message: apiError(error, "Could not save changes."), error: true });
    } finally {
      setPending(null);
    }
  }

  function message(area: Area) {
    if (feedback?.area !== area) return null;
    return <p role={feedback.error ? "alert" : "status"} className={"text-sm " + (feedback.error ? "text-red-700" : "text-emerald-700")}>{feedback.message}</p>;
  }

  return (
    <section id="account-settings" className="scroll-mt-28" aria-labelledby="account-settings-heading">
      <h2 id="account-settings-heading" className="mb-4 text-xl font-semibold tracking-tight text-slate-950">Account settings</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <form onSubmit={(event) => submit(event, "profile")} className={panel + " space-y-4 p-5 sm:p-6"}>
          <SettingsHeading title="Profile details" description="Update the name and email on your account." icon={UserRound} />
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <input name="name" className={input} defaultValue={user.name} autoComplete="name" minLength={2} maxLength={100} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input name="email" type="email" className={input} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          </label>
          {updatingEmail && <label className="block text-sm font-medium text-slate-700">
            Current password
            <input name="currentPassword" type="password" className={input} autoComplete="off" required />
            <span className="mt-1 block text-xs font-normal text-slate-500">Required to change your email address.</span>
          </label>}
          {message("profile")}
          <button type="submit" className={button} disabled={pending !== null}>{pending === "profile" ? "Saving…" : "Save profile"}</button>
        </form>
        <form onSubmit={(event) => submit(event, "password")} className={panel + " space-y-4 p-5 sm:p-6"}>
          <SettingsHeading title="Change password" description="Choose a new password with at least eight characters." icon={LockKeyhole} />
          <label className="block text-sm font-medium text-slate-700">
            Current password
            <input name="currentPassword" type="password" className={input} autoComplete="off" required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            New password
            <input name="password" type="password" className={input} autoComplete="new-password" minLength={8} required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Confirm new password
            <input name="confirmPassword" type="password" className={input} autoComplete="new-password" minLength={8} required />
          </label>
          {message("password")}
          <button type="submit" className={button} disabled={pending !== null}>{pending === "password" ? "Saving…" : "Change password"}</button>
        </form>
      </div>
    </section>
  );
}

function SettingsHeading({ title, description, icon: Icon }: { title: string; description: string; icon: LucideIcon }) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon size={18} aria-hidden="true" /></span>
      <div>
        <h3 className="font-semibold text-slate-950">{title}</h3>
        <p className="mt-1 text-sm text-slate-600">{description}</p>
      </div>
    </div>
  );
}
