
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, Link2, Users, Filter, Loader2 } from "lucide-react";
import { supabase } from "../../lib/supabase";

type Referral = {
  id: string;
  business_id: string;
  agent_id: number;
  referral_code: string;
  attributed_at: string;
  source: string | null;
  created_at: string;
};

type AgentOption = {
  id: number;
  full_name: string;
};

export default function AdminReferralsPage() {
  const [rows, setRows] = useState<Referral[]>([]);
  const [agents, setAgents] = useState<AgentOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [agentFilter, setAgentFilter] = useState("all");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const [referralsResult, agentsResult] = await Promise.all([
      supabase.from("business_referrals")
        .select("id,business_id,agent_id,referral_code,attributed_at,source,created_at")
        .order("created_at", { ascending: false }),
      supabase.from("platform_agents")
        .select("id,full_name")
        .order("full_name"),
    ]);

    if (referralsResult.error) setMessage(referralsResult.error.message);
    else setRows((referralsResult.data || []) as Referral[]);

    if (agentsResult.error) setMessage(agentsResult.error.message);
    else setAgents((agentsResult.data || []) as AgentOption[]);

    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const agentNames = useMemo(
    () => new Map(agents.map(a => [a.id, a.full_name])),
    [agents]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(r => {
      const name = agentNames.get(r.agent_id) || "";
      const matchesSearch = !q ||
        r.business_id.toLowerCase().includes(q) ||
        r.referral_code.toLowerCase().includes(q) ||
        name.toLowerCase().includes(q) ||
        (r.source || "").toLowerCase().includes(q);

      return matchesSearch &&
        (agentFilter === "all" || String(r.agent_id) === agentFilter);
    });
  }, [rows, search, agentFilter, agentNames]);

  const uniqueBusinesses = new Set(rows.map(r => r.business_id)).size;

  return (
    <div className="min-h-full space-y-6 text-white">



      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-emerald-400">Agent Network</p>
          <h1 className="text-2xl font-bold sm:text-3xl">Business Referrals</h1>
          <p className="mt-2 text-sm text-slate-400">Track businesses attributed to MaamulX agents.</p>
        </div>
        <button onClick={() => void load()} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </header>

      {message && <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-300">{message}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: "Total Referrals", value: rows.length, icon: Link2 },
          { label: "Referred Businesses", value: uniqueBusinesses, icon: Users },
          { label: "Agents With Referrals", value: new Set(rows.map(r => r.agent_id)).size, icon: Filter },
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
          <div><h2 className="font-semibold">All Referrals</h2><p className="mt-1 text-xs text-slate-500">{filtered.length} records</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search business, agent or code..." className="w-full rounded-xl border border-white/10 bg-[#07110F] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 sm:w-72" />
            </div>
            <select value={agentFilter} onChange={e => setAgentFilter(e.target.value)} className="rounded-xl border border-white/10 bg-[#07110F] px-3 py-2.5 text-sm outline-none">
              <option value="all">All agents</option>
              {agents.map(a => <option key={a.id} value={a.id}>{a.full_name}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left">
            <thead className="bg-white/[.025] text-xs uppercase tracking-wider text-slate-500">
              <tr>{["Business ID", "Agent", "Referral Code", "Source", "Attributed Date"].map(x => <th key={x} className="px-5 py-4">{x}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={5} className="py-14 text-center text-slate-400"><Loader2 className="mx-auto animate-spin" />Loading referrals...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="py-14 text-center text-slate-500">No referrals found.</td></tr>
              ) : filtered.map(r => (
                <tr key={r.id} className="hover:bg-white/[.025]">
                  <td className="px-5 py-4"><span className="font-mono text-xs text-slate-300">{r.business_id}</span></td>
                  <td className="px-5 py-4 text-sm font-medium">{agentNames.get(r.agent_id) || `Agent #${r.agent_id}`}</td>
                  <td className="px-5 py-4"><span className="rounded-lg bg-emerald-500/5 px-3 py-2 font-mono text-xs text-emerald-400">{r.referral_code}</span></td>
                  <td className="px-5 py-4 text-sm text-slate-400">{r.source || "—"}</td>
                  <td className="px-5 py-4 text-sm text-slate-400">{new Date(r.attributed_at || r.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
