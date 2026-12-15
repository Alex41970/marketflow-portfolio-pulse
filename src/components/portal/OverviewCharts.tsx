import { useMemo, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fmt, compactMoney } from "@/lib/currency";
import { Card } from "./Portal";

type Tx = { kind: string; amount: number | string; created_at: string };

const tip = { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 4, fontSize: 12 };
const axis = { fontSize: 11, fill: "var(--muted-foreground)" };
const k = compactMoney;
const empty = (msg: string) => <div className="grid h-full place-items-center px-6 text-center text-sm text-muted-foreground">{msg}</div>;

const RANGES = [{ l: "7D", d: 7 }, { l: "30D", d: 30 }, { l: "90D", d: 90 }, { l: "All", d: 0 }] as const;

export function BalanceHistory({ tx }: { tx: Tx[] }) {
  const [range, setRange] = useState(90);
  const data = useMemo(() => {
    let bal = 0;
    const pts = [...tx].sort((a, b) => a.created_at.localeCompare(b.created_at)).filter((t) => t.kind !== "admin_bonus")
      .map((t) => { bal += Number(t.amount); return { t: new Date(t.created_at).getTime(), v: bal }; });
    const cutoff = range ? Date.now() - range * 864e5 : 0;
    const before = pts.filter((p) => p.t < cutoff).at(-1);
    const out = pts.filter((p) => p.t >= cutoff);
    if (before) out.unshift({ t: cutoff, v: before.v });
    if (out.length) out.push({ t: Date.now(), v: out.at(-1)!.v });
    return out.map((p) => ({ ...p, d: new Date(p.t).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) }));
  }, [tx, range]);
  const change = data.length > 1 ? data.at(-1)!.v - data[0]!.v : 0;
  return (
    <Card title="Current account balance" className="xl:col-span-2" right={
      <div className="flex rounded border p-0.5 text-xs">
        {RANGES.map((r) => <button key={r.l} onClick={() => setRange(r.d)} className={`rounded-md px-2.5 py-1 font-medium transition ${range === r.d ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{r.l}</button>)}
      </div>}>
      <div className="flex items-baseline gap-3 px-5 pt-4">
        <span className="figure-serif text-2xl font-semibold">{fmt(data.at(-1)?.v ?? 0)}</span>
        <span className={`num rounded-md px-1.5 py-0.5 text-xs font-medium ${change >= 0 ? "bg-gain-soft text-gain" : "bg-loss-soft text-loss"}`}>{change >= 0 ? "+" : ""}{fmt(change)}</span>
        <span className="text-xs text-muted-foreground">in period</span>
      </div>
      <div className="h-64 p-3">
        {data.length > 1 ? (
          <ResponsiveContainer>
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs><linearGradient id="balg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.14} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="d" tick={axis} axisLine={false} tickLine={false} minTickGap={24} />
              <YAxis width={56} tick={axis} axisLine={false} tickLine={false} tickFormatter={k} domain={[(m: number) => Math.floor(m * 0.9), (m: number) => Math.ceil(m * 1.05)]} />
              <Tooltip formatter={(v: number) => [fmt(v), "Balance"]} contentStyle={tip} />
              <Area dataKey="v" type="stepAfter" stroke="var(--chart-1)" strokeWidth={1.75} fill="url(#balg)" animationDuration={900} />
            </AreaChart>
          </ResponsiveContainer>
        ) : empty("Your balance history will appear after your first account movement.")}
      </div>
    </Card>
  );
}

export function CashFlow({ tx }: { tx: Tx[] }) {
  const data = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i)); return { key: `${d.getFullYear()}-${d.getMonth()}`, m: d.toLocaleDateString("en-GB", { month: "short" }), in: 0, out: 0, net: 0 }; });
    for (const t of tx) {
      const d = new Date(t.created_at); const row = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (!row) continue; const a = Number(t.amount);
      if (a >= 0) row.in += a; else row.out += a; row.net += a;
    }
    return months;
  }, [tx]);
  const has = data.some((d) => d.in || d.out);
  return (
    <Card title="Monthly cash flow" className="xl:col-span-2" right={<span className="text-xs text-muted-foreground">Last 6 months</span>}>
      <div className="h-64 p-3">
        {has ? (
          <ResponsiveContainer>
            <BarChart data={data} stackOffset="sign" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="m" tick={axis} axisLine={false} tickLine={false} />
              <YAxis width={56} tick={axis} axisLine={false} tickLine={false} tickFormatter={k} />
              <Tooltip formatter={(v: number, n) => [fmt(v), n === "in" ? "Credits" : n === "out" ? "Debits" : n]} contentStyle={tip} cursor={{ fill: "var(--muted)" }} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-muted-foreground">{v === "in" ? "Credits" : "Debits"}</span>} />
              <Bar dataKey="in" stackId="a" fill="var(--chart-1)" radius={[2, 2, 0, 0]} maxBarSize={36} />
              <Bar dataKey="out" stackId="a" fill="var(--chart-2)" radius={[2, 2, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        ) : empty("Credits and debits will be charted here month by month.")}
      </div>
    </Card>
  );
}

