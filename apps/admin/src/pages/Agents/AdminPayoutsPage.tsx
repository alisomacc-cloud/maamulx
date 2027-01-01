
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Wallet, Clock, CheckCircle2, Banknote, Loader2, X } from "lucide-react";
import { supabase } from "../../lib/supabase";

type Payout = {
  id: string;
  agent_id: number;
  payout_reference: string;
  amount: number;
  currency: string;
  payment_method: string | null;
  transaction_reference: string | null;
  status: string;
  requested_at: string;
  approved_at: string | null;
  paid_at: string | null;
  admin_note: string | null;
};

type Agent = { id: number; full_name: string };

export default function AdminPayoutsPage() {
  const [rows, setRows] = useState<Payout[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState<Payout | null>(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const notify = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    const [payoutResult, agentResult] = await Promise.all([
      supabase.from("agent_payouts")
        .select("id,agent_id,payout_reference,amount,currency,payment_method,transaction_reference,status,requested_at,approved_at,paid_at,admin_note")
        .order("requested_at", { ascending: false }),
      supabase.from("platform_agents").select("id,full_name"),
    ]);

    if (payoutResult.error) notify(payoutResult.error.message);
    else setRows((payoutResult.data || []) as Payout[]);

    if (agentResult.error) notify(agentResult.error.message);
    else setAgents((agentResult.data || []) as Agent[]);

    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const names = useMemo(() => new Map(agents.map(a => [a.id, a.full_name])), [agents]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return rows.filter(r => {
      const matches = !q ||
        r.payout_reference.toLowerCase().includes(q) ||
        (names.get(r.agent_id) || "").toLowerCase().includes(q) ||
        (r.transaction_reference || "").toLowerCase().includes(q);
      return matches && (filter === "all" || r.status === filter);
    });
  }, [rows, search, filter, names]);

  const totals = {
    requested: rows.filter(r => r.status === "pending").length,
    approved: rows.filter(r => r.status === "approved").length,
    paid: rows.filter(r => r.status === "paid").length,
  };

  const updateStatus = async (payout: Payout, nextStatus: "approved" | "paid" | "rejected") => {
    if (nextStatus === "paid" && !payout.transaction_reference && !note.trim()) {
      notify("Add a transaction reference or admin note before marking as paid.");
      return;
    }

    const confirmText = nextStatus === "approved"
      ? "Approve this payout request?"
      : nextStatus === "paid"
        ? "Confirm that this payout has actually been paid?"
        : "Reject this payout request?";

    if (!window.confirm(confirmText)) return;

    setUpdating(payout.id);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!authData.user) throw new Error("Admin session not found.");

      const now = new Date().toISOString();
      const update: Record<string, unknown> = {
        status: nextStatus,
        admin_note: note.trim() || payout.admin_note,
      };

      if (nextStatus === "approved") {
        update.approved_at = now;
        update.approved_by = authData.user.id;
      }

      if (nextStatus === "paid") {
        update.paid_at = now;
        update.paid_by = authData.user.id;
      }

      const { error } = await supabase
        .from("agent_payouts")
        .update(update)
        .eq("id", payout.id);

      if (error) throw error;

      notify(`Payout marked as ${nextStatus}.`);
      setSelected(null);
      setNote("");
      await load();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Payout update failed.");
    } finally {
      setUpdating(null);
    }
  };

  const money = (amount: number, currency: string) =>
    `${currency || "ETB"} ${Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="min-h-full space-y-6 text-white">
      {message && <div className="fixed right-5 top-5 z-[10000] rounded-xl border border-emerald-500/20 bg-[#10251D] px-5 py-3 text-sm shadow-2xl">{message}</div>}
      

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-emerald-400">Agent Finance</p>
          <h1 className="text-2xl font-bold sm:text-3xl">Agent Payouts</h1>
          <p className="mt-2 text-sm text-slate-400">Review, approve and record agent payout payments.</p>
        </div>
        <button onClick={() => void load()} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Pending Requests", value: totals.requested, icon: Clock },
          { label: "Approved", value: totals.approved, icon: CheckCircle2 },
          { label: "Paid", value: totals.paid, icon: Banknote },
        ].map(card => (
          <div key={card.label} className="rounded-2xl border border-emerald-500/10 bg-[#0D1916] p-5">
            <div className="flex items-center justify-between">
              <div><p className="text-sm text-slate-400">{card.label}</p><p className="mt-2 text-2xl font-bold">{card.value}</p></div>
              <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400"><card.icon size={21} /></div>
            </div>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-emerald-500/10 bg-[#0D1916]">
        <div className="flex flex-col gap-3 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-semibold">Payout Requests</h2><p className="mt-1 text-xs text-slate-500">{filtered.length} requests</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search reference or agent..." className="w-full rounded-xl border border-white/10 bg-[#07110F] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 sm:w-64" />
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-xl border border-white/10 bg-[#07110F] px-3 py-2.5 text-sm outline-none">
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="paid">Paid</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left">
            <thead className="bg-white/[.025] text-xs uppercase tracking-wider text-slate-500">
              <tr>{["Reference", "Agent", "Amount", "Method", "Status", "Requested", "Action"].map(x => <th key={x} className="px-5 py-4">{x}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={7} className="py-14 text-center text-slate-400"><Loader2 className="mx-auto animate-spin" />Loading payouts...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="py-14 text-center text-slate-500">No payout requests found.</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id} className="hover:bg-white/[.025]">
                  <td className="px-5 py-4 font-mono text-xs text-emerald-400">{r.payout_reference}</td>
                  <td className="px-5 py-4 text-sm font-medium">{names.get(r.agent_id) || `Agent #${r.agent_id}`}</td>
                  <td className="px-5 py-4 text-sm font-semibold">{money(r.amount, r.currency)}</td>
                  <td className="px-5 py-4 text-sm text-slate-400">{r.payment_method || "—"}</td>
                  <td className="px-5 py-4"><span className={`rounded-full px-3 py-1.5 text-xs capitalize ${r.status === "paid" ? "bg-emerald-500/10 text-emerald-400" : r.status === "rejected" ? "bg-red-500/10 text-red-400" : r.status === "approved" ? "bg-blue-500/10 text-blue-400" : "bg-amber-500/10 text-amber-400"}`}>{r.status}</span></td>
                  <td className="px-5 py-4 text-sm text-slate-400">{new Date(r.requested_at).toLocaleDateString()}</td>
                  <td className="px-5 py-4"><button onClick={() => { setSelected(r); setNote(r.admin_note || ""); }} className="rounded-lg border border-white/10 px-3 py-2 text-xs hover:border-emerald-500/40">Review</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-emerald-500/20 bg-[#0D1916]">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div><h2 className="font-bold">Review Payout</h2><p className="mt-1 text-xs text-slate-500">{selected.payout_reference}</p></div>
              <button onClick={() => setSelected(null)}><X size={19} /></button>
            </div>
            <div className="space-y-3 p-5 text-sm">
              <p><span className="text-slate-500">Agent:</span> {names.get(selected.agent_id) || `Agent #${selected.agent_id}`}</p>
              <p><span className="text-slate-500">Amount:</span> {money(selected.amount, selected.currency)}</p>
              <p><span className="text-slate-500">Method:</span> {selected.payment_method || "—"}</p>
              <p><span className="text-slate-500">Transaction reference:</span> {selected.transaction_reference || "Not supplied"}</p>
              <label className="block pt-2">
                <span className="mb-2 block text-slate-400">Admin note / transaction reference</span>
                <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} className="w-full rounded-xl border border-white/10 bg-[#07110F] p-3 outline-none focus:border-emerald-500" placeholder="Enter note or payment transaction reference..." />
              </label>
            </div>
            <div className="flex flex-col gap-2 border-t border-white/10 p-5 sm:flex-row sm:justify-end">
              {selected.status === "pending" && (
                <>
                  <button disabled={updating === selected.id} onClick={() => void updateStatus(selected, "rejected")} className="rounded-xl border border-red-500/20 px-4 py-3 text-sm text-red-400">Reject</button>
                  <button disabled={updating === selected.id} onClick={() => void updateStatus(selected, "approved")} className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold">Approve</button>
                </>
              )}
              {selected.status === "approved" && (
                <button disabled={updating === selected.id} onClick={() => void updateStatus(selected, "paid")} className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold">Mark as Paid</button>
              )}
              <button onClick={() => setSelected(null)} className="rounded-xl border border-white/10 px-4 py-3 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
