import { useState } from "react";
import { BriefcaseBusiness, LockKeyhole, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useApp } from "../context/AppContext";

export default function Auth() {
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
      toast.success("Welcome back");
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to sign in");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-3 text-white">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">PeopleDesk</h1>
            <p className="text-sm text-slate-500">Employee management</p>
          </div>
        </div>
        <h2 className="text-2xl font-semibold text-slate-900">Sign in</h2>
        <p className="mt-1 text-sm text-slate-500">
          Use your work account to continue.
        </p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          <label className="block text-sm font-medium text-slate-700">
            Email
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-300 px-3">
              <Mail size={17} className="text-slate-400" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full py-3 outline-none"
                placeholder="you@company.com"
              />
            </div>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <div className="mt-1 flex items-center gap-2 rounded-lg border border-slate-300 px-3">
              <LockKeyhole size={17} className="text-slate-400" />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full py-3 outline-none"
                placeholder="••••••••"
              />
            </div>
          </label>
          <button
            disabled={busy}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">
          Contact your administrator if you need an account.
        </p>
      </div>
    </div>
  );
}
