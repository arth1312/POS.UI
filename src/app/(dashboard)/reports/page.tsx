"use client";

import { useState, useCallback, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { cn } from "@/lib/utils";
import { Calendar, FileText, TrendingUp } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  reportService,
  ReservationReport,
  SalesReport,
  StaffReport,
  InventoryReport,
} from "@/services/report-service";
import { wasteManagementService, WasteManagementResponse } from "@/services/waste-management-service";

// ── Constants ──────────────────────────────────────────────────────────────

const TABS = [
  { id: "reservation", label: "Reservation Report" },
  { id: "revenue",     label: "Revenue Report"     },
  { id: "staff",       label: "Staff Report"        },
  { id: "waste",       label: "Waste Report"        },
] as const;

type TabId = (typeof TABS)[number]["id"];

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
const PIE_COLORS = ["#F4B5D1", "#a78bfa", "#fb7185", "#64748b", "#fbbf24", "#34d399"];

// ── Helpers ────────────────────────────────────────────────────────────────

const fmt$ = (v: number | null | undefined) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v ?? 0);

const fmtDate = (iso: string | null | undefined) => {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return `${d.getDate().toString().padStart(2,"0")}.${(d.getMonth()+1).toString().padStart(2,"0")}.${d.getFullYear()}`;
  } catch { return iso; }
};

const fmtTime = (t: string | null | undefined) => {
  if (!t) return "—";
  const parts = t.split(":");
  if (parts.length < 2) return t;
  const h = parseInt(parts[0]);
  const m = parts[1].padStart(2, "0");
  return `${(h % 12 || 12).toString().padStart(2, "0")}:${m} ${h >= 12 ? "PM" : "AM"}`;
};

// ── Pie Tooltip ────────────────────────────────────────────────────────────

const PieTip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a1c] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold text-white">{payload[0].name}</p>
      <p className="text-gray-400">{payload[0].value}</p>
    </div>
  );
};

// ── Donut Chart ────────────────────────────────────────────────────────────

function DonutChart({
  data,
  centerLabel,
  centerValue,
}: {
  data: { name: string; value: number }[];
  centerLabel: string;
  centerValue: string;
}) {
  const hasRealData = data.some((d) => d.value > 0);
  const chartData = hasRealData ? data : [{ name: "No Data", value: 1 }];

  return (
    <div className="relative flex items-center justify-center" style={{ width: 210, height: 210 }}>
      <ResponsiveContainer width={210} height={210}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={68}
            outerRadius={98}
            paddingAngle={hasRealData ? 3 : 0}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
          >
            {chartData.map((_, i) => (
              <Cell
                key={i}
                fill={hasRealData ? PIE_COLORS[i % PIE_COLORS.length] : "#2a2a2c"}
                stroke="transparent"
              />
            ))}
          </Pie>
          {hasRealData && <Tooltip content={<PieTip />} />}
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-gray-400 text-xs font-medium">{centerLabel}</span>
        <span className="text-white text-xl font-bold leading-tight">{centerValue}</span>
      </div>
    </div>
  );
}

// ── Legend Item ────────────────────────────────────────────────────────────

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-3 h-3 rounded-full shrink-0" style={{ background: color }} />
      <span className="text-sm text-gray-300">{label}</span>
    </div>
  );
}

// ── Status Filter Bar ──────────────────────────────────────────────────────

function StatusBar({
  statuses,
  active,
  onChange,
}: {
  statuses: string[];
  active: string;
  onChange: (s: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap mb-4">
      {statuses.map((s) => (
        <button
          key={s}
          onClick={() => onChange(s)}
          className={cn(
            "px-4 py-1.5 rounded-xl text-sm font-medium transition-all",
            active === s
              ? "bg-primary text-black shadow-lg shadow-primary/20"
              : "text-gray-400 hover:text-gray-200"
          )}
        >
          {s}
        </button>
      ))}
    </div>
  );
}

// ── Date Range Picker ──────────────────────────────────────────────────────

function DateRangePicker({
  from,
  to,
  onFromChange,
  onToChange,
}: {
  from: string;
  to: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2 bg-[#1a1a1c] border border-white/10 rounded-xl px-4 py-2.5">
      <Calendar className="h-4 w-4 text-primary shrink-0" />
      <input
        type="date"
        value={from}
        onChange={(e) => onFromChange(e.target.value)}
        className="bg-transparent text-sm text-gray-300 outline-none w-[120px]"
      />
      <span className="text-gray-500 text-sm">—</span>
      <input
        type="date"
        value={to}
        onChange={(e) => onToChange(e.target.value)}
        className="bg-transparent text-sm text-gray-300 outline-none w-[120px]"
      />
    </div>
  );
}

// ── RESERVATION TAB ────────────────────────────────────────────────────────

function ReservationTab({ 
  report, 
  page, 
  totalRecords, 
  pageSize, 
  onPageChange 
}: { 
  report: ReservationReport | null;
  page: number;
  totalRecords: number;
  pageSize: number;
  onPageChange: (p: number) => void;
}) {
  const [statusFilter, setStatusFilter] = useState("All");

  if (!report) return <EmptyState />;

  const list = report.ReservationList ?? [];

  // ① Compute status summary directly from the reservation list (most reliable)
  const statusCounts: Record<string, number> = {};
  list.forEach((r) => {
    const s = r.Status || "Unknown";
    statusCounts[s] = (statusCounts[s] ?? 0) + 1;
  });

  // Also merge from StatusSummary if it has data
  (report.StatusSummary ?? []).forEach((s) => {
    if (!statusCounts[s.Status]) statusCounts[s.Status] = s.TotalReservations;
  });

  const donutData = Object.entries(statusCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  const total = list.length;

  // ② Build monthly line chart from the list
  type MonthKey = "All" | string;
  const monthLine: Record<string, { [status: string]: number }> = {};
  MONTHS.forEach((m) => { monthLine[m] = {}; });

  list.forEach((r) => {
    if (!r.ReservationDate) return;
    const d = new Date(r.ReservationDate);
    const mon = MONTHS[d.getMonth()];
    if (!mon) return;
    const s = r.Status || "Unknown";
    monthLine[mon][s] = (monthLine[mon][s] ?? 0) + 1;
  });

  const lineData = MONTHS.map((m) => ({ month: m, ...monthLine[m] }));
  const allStatuses = [...new Set(list.map((r) => r.Status || "Unknown"))];

  // ③ Filter table — "All" shows everything
  const filtered = statusFilter === "All" ? list : list.filter((r) => r.Status === statusFilter);
  const filterOptions = ["All", ...allStatuses.filter((s) => s !== "All")];

  return (
    <div className="space-y-6">
      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-5">
        {/* Donut */}
        <div className="bg-[#141416] rounded-2xl p-5 flex items-center gap-5 border border-white/5">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Total Reservations</h3>
            <DonutChart
              data={donutData}
              centerLabel="Total"
              centerValue={total.toString()}
            />
          </div>
          <div className="space-y-3">
            {donutData.map((d, i) => (
              <LegendItem
                key={d.name}
                color={PIE_COLORS[i % PIE_COLORS.length]}
                label={`${d.name} (${d.value})`}
              />
            ))}
          </div>
        </div>

        {/* Line chart */}
        <div className="bg-[#141416] rounded-2xl p-5 border border-white/5">
          <StatusBar
            statuses={filterOptions}
            active={statusFilter}
            onChange={setStatusFilter}
          />
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={lineData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#1a1a1c", border: "1px solid #ffffff15", borderRadius: 10, fontSize: 12 }}
              />
              {allStatuses.map((s, i) => (
                <Line
                  key={s}
                  type="monotone"
                  dataKey={s}
                  stroke={PIE_COLORS[i % PIE_COLORS.length]}
                  strokeWidth={statusFilter === s || statusFilter === "All" ? 2.5 : 1}
                  dot={false}
                  strokeOpacity={statusFilter === "All" || statusFilter === s ? 1 : 0.3}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#141416] rounded-2xl border border-white/5 overflow-hidden flex flex-col">
        <div className="flex-1">
          {filtered.length === 0 ? (
            <p className="text-center text-gray-500 py-12 text-sm">No reservations found for this filter.</p>
          ) : (
            filtered.map((r, i) => (
              <div
                key={`${r.ReservationId}-${i}`}
                className={cn(
                  "grid grid-cols-7 gap-2 px-6 py-3 items-center border-b border-white/[0.03] last:border-0",
                  i % 2 === 1 ? "bg-white/[0.02]" : ""
                )}
              >
                <div>
                  <p className="text-[10px] text-primary font-medium">Reservation ID</p>
                  <p className="text-sm text-white font-semibold">#{r.ReservationId}</p>
                </div>
                <div>
                  <p className="text-[10px] text-primary font-medium">Customer Name</p>
                  <p className="text-sm text-white">{r.CustomerName || "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] text-primary font-medium">Table</p>
                  <p className="text-sm text-white">{r.TableNumber || "—"}</p>
                </div>
                <div>
                  <p className="text-[10px] text-primary font-medium">Reservation Date</p>
                  <p className="text-sm text-white">{fmtDate(r.ReservationDate)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-primary font-medium">Check In</p>
                  <p className="text-sm text-white">{fmtTime(r.ReservationTime)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-primary font-medium">Pax</p>
                  <p className="text-sm text-white">{r.PaxCount}</p>
                </div>
                <div>
                  <p className="text-[10px] text-primary font-medium">Deposit</p>
                  <p className="text-sm text-white font-semibold">{fmt$(r.DepositAmount)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination Controls */}
        {totalRecords > pageSize && statusFilter === "All" && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-white/5 bg-[#1a1a1c]">
            <p className="text-xs text-gray-400">
              Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalRecords)} of {totalRecords} records
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPageChange(page - 1)}
                disabled={page <= 1}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-gray-300 hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-xs text-white font-medium px-2">Page {page}</span>
              <button
                onClick={() => onPageChange(page + 1)}
                disabled={page * pageSize >= totalRecords}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-white/10 text-gray-300 hover:bg-white/5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── REVENUE TAB ────────────────────────────────────────────────────────────

function RevenueTab({ report }: { report: SalesReport | null }) {
  if (!report) return <EmptyState />;

  const pm = report.ProfitMargin;
  const monthly = report.MonthlySales ?? [];
  const paymentMethods = report.PaymentMethodSummary ?? [];
  const cancelled = report.CancelledOrders;
  const taxDiscount = report.TaxDiscountSummary;

  // ① Donut: revenue breakdown
  const donutData = [
    { name: "Profit",   value: Math.max(0, Math.round(pm?.Profit ?? 0)) },
    { name: "Tax",      value: Math.max(0, Math.round(pm?.Tax ?? 0)) }
  ].filter((d) => d.value > 0);

  // Total actually collected (Profit + Tax)
  const totalRevenue = (pm?.Profit ?? 0) + (pm?.Tax ?? 0);

  // ② Monthly line chart
  const monthMap: Record<string, number> = {};
  MONTHS.forEach((m) => (monthMap[m] = 0));
  monthly.forEach((ms) => {
    const idx = ms.MonthNo - 1;
    if (idx >= 0 && idx < 12) monthMap[MONTHS[idx]] += ms.MonthlySales;
  });
  const lineData = MONTHS.map((m) => ({ month: m, Revenue: monthMap[m] }));

  return (
    <div className="space-y-6">
      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-5">
        {/* Donut */}
        <div className="bg-[#141416] rounded-2xl p-5 flex items-center gap-5 border border-white/5">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Total Revenue</h3>
            <DonutChart
              data={donutData}
              centerLabel="Total"
              centerValue={fmt$(totalRevenue)}
            />
          </div>
          <div className="space-y-3">
            {donutData.map((d, i) => (
              <LegendItem
                key={d.name}
                color={PIE_COLORS[i % PIE_COLORS.length]}
                label={`${d.name}: ${fmt$(d.value)}`}
              />
            ))}
          </div>
        </div>

        {/* Monthly line chart */}
        <div className="bg-[#141416] rounded-2xl p-5 border border-white/5">
          <p className="text-sm text-gray-400 font-medium mb-4">Monthly Revenue Trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={lineData} margin={{ top: 0, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`}
              />
              <Tooltip
                formatter={(v) => fmt$(v as number)}
                contentStyle={{ background: "#1a1a1c", border: "1px solid #ffffff15", borderRadius: 10, fontSize: 12 }}
              />
              <Line type="monotone" dataKey="Revenue" stroke="#F4B5D1" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Collected",  value: fmt$(totalRevenue) },
          { label: "Total Tax",        value: fmt$(taxDiscount?.TotalTax ?? pm?.Tax ?? 0) },
          { label: "Total Discount",   value: fmt$(taxDiscount?.TotalDiscount ?? pm?.DiscountAmount ?? 0) },
          { label: "Profit Margin",    value: `${(pm?.ProfitMarginPercentage ?? 0).toFixed(1)}%` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {/* Cancelled Orders + Profit */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
          <p className="text-xs text-gray-500 mb-1">Cancelled Orders</p>
          <p className="text-xl font-bold text-white">{cancelled?.CancelledOrders ?? 0}</p>
          <p className="text-sm text-gray-500">{fmt$(cancelled?.CancelledAmount)} lost revenue</p>
        </div>
        <div className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
          <p className="text-xs text-gray-500 mb-1">Net Profit</p>
          <p className="text-xl font-bold text-white">{fmt$(pm?.Profit)}</p>
          <p className="text-sm text-gray-500">After tax & discount</p>
        </div>
      </div>

      {/* Payment Methods Table */}
      <div className="bg-[#141416] rounded-2xl border border-white/5 overflow-hidden">
        <div className="grid grid-cols-7 px-6 py-3 text-[10px] text-primary font-semibold uppercase border-b border-white/5">
          <span>S.No</span>
          <span className="col-span-3">Payment Method</span>
          <span>Transactions</span>
          <span className="col-span-2 text-right">Total Amount</span>
        </div>
        {paymentMethods.length === 0 ? (
          <p className="text-center text-gray-500 py-10 text-sm">No payment data available.</p>
        ) : (
          paymentMethods.map((item, i) => (
            <div
              key={item.PaymentMethodName}
              className={cn(
                "grid grid-cols-7 gap-2 px-6 py-3 items-center border-b border-white/[0.03] last:border-0",
                i % 2 === 1 ? "bg-white/[0.02]" : ""
              )}
            >
              <p className="text-sm text-gray-400 font-medium">{String(i + 1).padStart(2, "0")}</p>
              <div className="col-span-3">
                <p className="text-sm text-white">{item.PaymentMethodName}</p>
              </div>
              <div>
                <p className="text-sm text-white">{item.TotalTransactions}</p>
              </div>
              <div className="col-span-2 text-right">
                <p className="text-sm text-white font-semibold">{fmt$(item.TotalAmount)}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ── STAFF TAB ──────────────────────────────────────────────────────────────

function StaffTab({ report }: { report: StaffReport | null }) {
  if (!report) return <EmptyState />;

  const staffSales = report.StaffSales ?? [];
  const cashiers   = report.CashierPerformance ?? [];
  const waiters    = report.WaiterPerformance ?? [];
  const attendance = report.AttendanceSummary ?? [];
  const shifts     = report.ShiftSummary ?? [];

  // ① Donut — use attendance status breakdown if available, else role breakdown
  let donutData: { name: string; value: number }[] = [];
  if (attendance.length > 0) {
    const agg: Record<string, number> = {};
    attendance.forEach((a) => {
      agg[a.AttendanceStatus] = (agg[a.AttendanceStatus] ?? 0) + a.TotalDays;
    });
    donutData = Object.entries(agg).map(([name, value]) => ({ name, value }));
  }
  // Fallback: cashier vs waiter
  if (donutData.length === 0) {
    if (cashiers.length > 0) donutData.push({ name: "Cashier", value: cashiers.length });
    if (waiters.length > 0)  donutData.push({ name: "Waiter",  value: waiters.length });
    if (donutData.length === 0 && staffSales.length > 0)
      donutData.push({ name: "Staff", value: staffSales.length });
  }

  const totalStaff = staffSales.length;

  // ② Line chart — cashier vs waiter collection (normalize by name to show each person)
  // Spread each cashier's collection across months proportionally (best we can without month-level data)
  const lineData = MONTHS.map((month) => {
    const obj: Record<string, number | string> = { month };
    cashiers.forEach((c) => { obj[c.CashierName] = Math.round(c.TotalCollection / 12); });
    waiters.forEach((w)  => { obj[w.WaiterName]  = Math.round(w.SalesAmount / 12); });
    return obj;
  });

  const cashierNames = cashiers.map((c) => c.CashierName);
  const waiterNames  = waiters.map((w) => w.WaiterName);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-5">
        {/* Donut */}
        <div className="bg-[#141416] rounded-2xl p-5 flex items-center gap-5 border border-white/5">
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Total Staff</h3>
            <DonutChart
              data={donutData}
              centerLabel="Total"
              centerValue={totalStaff.toString()}
            />
          </div>
          <div className="space-y-3">
            {donutData.map((d, i) => (
              <LegendItem
                key={d.name}
                color={PIE_COLORS[i % PIE_COLORS.length]}
                label={`${d.name} (${d.value})`}
              />
            ))}
          </div>
        </div>

        {/* Performance chart */}
        <div className="bg-[#141416] rounded-2xl p-5 border border-white/5">
          <p className="text-sm text-gray-400 font-medium mb-4">Staff Collection (Monthly Avg)</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={lineData} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fill: "#6b7280", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : `${v}`}
              />
              <Tooltip
                formatter={(v) => fmt$(v as number)}
                contentStyle={{ background: "#1a1a1c", border: "1px solid #ffffff15", borderRadius: 10, fontSize: 12 }}
              />
              {cashierNames.map((n, i) => (
                <Line key={n} type="monotone" dataKey={n} stroke={PIE_COLORS[i % PIE_COLORS.length]} strokeWidth={2} dot={false} />
              ))}
              {waiterNames.map((n, i) => (
                <Line key={n} type="monotone" dataKey={n} stroke={PIE_COLORS[(i + cashierNames.length) % PIE_COLORS.length]} strokeWidth={2} dot={false} strokeDasharray="4 2" />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary KPI cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
          <p className="text-xs text-gray-500 mb-1">Total Cashier Revenue</p>
          <p className="text-xl font-bold text-white">{fmt$(cashiers.reduce((s, c) => s + c.TotalCollection, 0))}</p>
          <p className="text-sm text-gray-500">{cashiers.length} cashier{cashiers.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
          <p className="text-xs text-gray-500 mb-1">Total Waiter Revenue</p>
          <p className="text-xl font-bold text-white">{fmt$(waiters.reduce((s, w) => s + w.SalesAmount, 0))}</p>
          <p className="text-sm text-gray-500">{waiters.length} waiter{waiters.length !== 1 ? "s" : ""}</p>
        </div>
        <div className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
          <p className="text-xs text-gray-500 mb-1">Total Orders Handled</p>
          <p className="text-xl font-bold text-white">{staffSales.reduce((s, st) => s + st.OrdersHandled, 0)}</p>
          <p className="text-sm text-gray-500">Across all {totalStaff} staff</p>
        </div>
      </div>

      {/* Staff Sales Table */}
      <div className="bg-[#141416] rounded-2xl border border-white/5 overflow-hidden">
        <div className="grid grid-cols-4 px-6 py-3 text-[10px] text-primary font-semibold uppercase border-b border-white/5">
          <span>Staff Name</span>
          <span>Orders Handled</span>
          <span>Total Sales</span>
          <span>Avg / Order</span>
        </div>
        {staffSales.length === 0 ? (
          <p className="text-center text-gray-500 py-12 text-sm">No staff data found.</p>
        ) : (
          staffSales.map((s, i) => (
            <div
              key={s.FullName + i}
              className={cn(
                "grid grid-cols-4 gap-2 px-6 py-3 items-center border-b border-white/[0.03] last:border-0",
                i % 2 === 1 ? "bg-white/[0.02]" : ""
              )}
            >
              <p className="text-sm text-white font-medium">{s.FullName}</p>
              <p className="text-sm text-gray-300">{s.OrdersHandled}</p>
              <p className="text-sm text-white font-semibold">{fmt$(s.TotalSales)}</p>
              <p className="text-sm text-gray-300">
                {s.OrdersHandled > 0 ? fmt$(s.TotalSales / s.OrdersHandled) : "—"}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Shift Summary (if available) */}
      {shifts.length > 0 && (
        <div className="bg-[#141416] rounded-2xl border border-white/5 overflow-hidden">
          <div className="px-6 py-3 border-b border-white/5">
            <p className="text-sm text-primary font-semibold uppercase text-[10px] tracking-wider">Shift Summary</p>
          </div>
          {shifts.map((sh, i) => (
            <div
              key={i}
              className={cn(
                "grid grid-cols-3 px-6 py-3 border-b border-white/[0.03] last:border-0",
                i % 2 === 1 ? "bg-white/[0.02]" : ""
              )}
            >
              <div>
                <p className="text-[10px] text-primary font-medium">Shift Start</p>
                <p className="text-sm text-white">{fmtTime(sh.ShiftStartTime)}</p>
              </div>
              <div>
                <p className="text-[10px] text-primary font-medium">Shift End</p>
                <p className="text-sm text-white">{fmtTime(sh.ShiftEndTime)}</p>
              </div>
              <div>
                <p className="text-[10px] text-primary font-medium">Total Staff</p>
                <p className="text-sm text-white font-semibold">{sh.TotalStaff}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── INVENTORY TAB ──────────────────────────────────────────────────────────

function InventoryTab({ report }: { report: InventoryReport | null }) {
  if (!report) return <EmptyState />;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total Inventory Value", value: fmt$(report.InventoryValuation?.TotalInventoryValue) },
          { label: "Total Stock In", value: report.StockIn?.TotalStockIn?.toString() || "0" },
          { label: "Out of Stock Items", value: report.StockOut?.OutOfStockProducts?.toString() || "0" },
          { label: "Total Low Stock", value: report.LowStock?.length?.toString() || "0" },
        ].map(({ label, value }) => (
          <div key={label} className="bg-[#141416] border border-white/5 rounded-2xl px-5 py-3">
            <p className="text-xs text-gray-500 mb-1">{label}</p>
            <p className="text-xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#1a1a1c] border border-white/5 rounded-[32px] p-5 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-6">Current Stock</h3>
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full min-w-[800px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-gray-500 text-sm">
                <th className="py-3 px-3 font-medium">Product Name</th>
                <th className="py-3 px-3 font-medium">Category</th>
                <th className="py-3 px-3 font-medium text-center">Quantity</th>
                <th className="py-3 px-3 font-medium text-right">Price</th>
                <th className="py-3 px-3 font-medium text-right">Value</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {report.CurrentStock?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-gray-500">No data available</td>
                </tr>
              ) : (
                report.CurrentStock?.map((item, idx) => (
                  <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-3 font-medium text-white">{item.ProductName}</td>
                    <td className="py-3 px-3 text-gray-400">{item.CategoryName}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={cn(
                        "font-bold",
                        item.Quantity <= 0 ? "text-red-400" : "text-white"
                      )}>
                        {item.Quantity} {item.UnitName}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-gray-300">{fmt$(item.Price)}</td>
                    <td className="py-3 px-3 text-right font-medium text-[#F4B5D1]">{fmt$(item.StockValue)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── WASTE REPORT TAB ───────────────────────────────────────────────────────

function WasteReportTab({ report }: { report: WasteManagementResponse[] | null }) {
  if (!report) return <EmptyState />;

  const totalWaste = report.reduce((sum, item) => sum + item.WasteQuantity, 0);

  const reasonCounts: Record<string, number> = {};
  report.forEach(w => {
    reasonCounts[w.WasteReason] = (reasonCounts[w.WasteReason] || 0) + w.WasteQuantity;
  });

  const donutData = Object.entries(reasonCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  const fmtDateOnly = (iso: string | null | undefined) => {
    if (!iso) return "—";
    try {
      const d = new Date(iso);
      return `${d.getDate().toString().padStart(2,"0")}.${(d.getMonth()+1).toString().padStart(2,"0")}.${d.getFullYear()}`;
    } catch { return iso; }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-1 bg-[#1a1a1c] border border-white/5 rounded-[32px] p-5 shadow-xl flex flex-col items-center justify-center">
          <h3 className="text-sm font-bold text-gray-400 mb-4 w-full text-left">Waste by Reason</h3>
          <DonutChart
            data={donutData}
            centerLabel="Total Qty"
            centerValue={totalWaste.toString()}
          />
          <div className="w-full flex flex-wrap gap-x-4 gap-y-2 mt-4 justify-center">
            {donutData.map((d, i) => (
              <LegendItem
                key={d.name}
                color={PIE_COLORS[i % PIE_COLORS.length]}
                label={`${d.name} (${d.value})`}
              />
            ))}
          </div>
        </div>

        <div className="col-span-2 bg-[#1a1a1c] border border-white/5 rounded-[32px] p-5 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6">Waste Records</h3>
          <div className="overflow-x-auto custom-scrollbar max-h-[300px] overflow-y-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="sticky top-0 bg-[#1a1a1c] z-10">
                <tr className="border-b border-white/10 text-gray-500 text-sm">
                  <th className="py-3 px-3 font-medium">Date</th>
                  <th className="py-3 px-3 font-medium">Item Name</th>
                  <th className="py-3 px-3 font-medium text-center">Quantity</th>
                  <th className="py-3 px-3 font-medium">Reason</th>
                  <th className="py-3 px-3 font-medium">Logged By</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {report.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-gray-500">No waste recorded in this period</td>
                  </tr>
                ) : (
                  report.map((w, idx) => (
                    <tr key={w.PublicId || idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 text-gray-300">{fmtDateOnly(w.WasteDate)}</td>
                      <td className="py-3 px-4 font-medium text-white">{w.ProductName || w.ItemName || "—"}</td>
                      <td className="py-3 px-4 text-center font-bold text-red-400">{w.WasteQuantity}</td>
                      <td className="py-3 px-4 text-gray-300">{w.WasteReason}</td>
                      <td className="py-3 px-4 text-gray-400">{w.CreatedBy}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Empty State ────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4 text-gray-600">
      <FileText className="h-10 w-10" />
      <p className="text-sm">Click "Generate Report" to load data.</p>
    </div>
  );
}

// ── Loading Skeleton ───────────────────────────────────────────────────────

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 gap-5">
        <div className="h-72 bg-white/5 rounded-2xl" />
        <div className="h-72 bg-white/5 rounded-2xl" />
      </div>
      <div className="grid grid-cols-4 gap-4">
        {[0,1,2,3].map(i => <div key={i} className="h-20 bg-white/5 rounded-2xl" />)}
      </div>
      <div className="h-64 bg-white/5 rounded-2xl" />
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<TabId>("reservation");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const [fromDate, setFromDate] = useState(thirtyDaysAgo.toISOString().split("T")[0]);
  const [toDate,   setToDate]   = useState(today.toISOString().split("T")[0]);

  const [reservationReport, setReservationReport] = useState<ReservationReport | null>(null);
  const [reservationTotal, setReservationTotal] = useState(0);
  const [reservationPage, setReservationPage] = useState(1);
  const pageSize = 10;

  const [salesReport,       setSalesReport]       = useState<SalesReport | null>(null);
  const [staffReport,       setStaffReport]       = useState<StaffReport | null>(null);
  const [inventoryReport,   setInventoryReport]   = useState<InventoryReport | null>(null);
  const [wasteReport,       setWasteReport]       = useState<WasteManagementResponse[] | null>(null);

  const generateReport = useCallback(async (resetPage = true) => {
    setLoading(true);
    setGenerated(false);
    try {
      if (resetPage) setReservationPage(1);
      const currentPage = resetPage ? 1 : reservationPage;

      const from = fromDate ? new Date(fromDate) : undefined;
      const to   = toDate   ? new Date(toDate)   : undefined;

      const [res, sal, sta, inv, was] = await Promise.all([
        reportService.getReservationReport(from, to, currentPage, pageSize),
        reportService.getSalesReport(from, to),
        reportService.getStaffReport(from, to),
        reportService.getInventoryReport(),
        wasteManagementService.getWasteReport(from, to).then(r => r.Success ? r.Data : null),
      ]);

      setReservationReport(res.data);
      setReservationTotal(res.totalRecords);
      setSalesReport(sal);
      setStaffReport(sta);
      setInventoryReport(inv);
      setWasteReport(was || []);
      setGenerated(true);
    } catch (err) {
      console.error("Failed to generate reports:", err);
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate, reservationPage]);

  // Handle pagination for reservations
  const handlePageChange = async (newPage: number) => {
    setReservationPage(newPage);
    try {
      const from = fromDate ? new Date(fromDate) : undefined;
      const to   = toDate   ? new Date(toDate)   : undefined;
      const res = await reportService.getReservationReport(from, to, newPage, pageSize);
      setReservationReport(res.data);
      setReservationTotal(res.totalRecords);
    } catch (err) {
      console.error(err);
    }
  };

  // Auto-load on mount
  useEffect(() => {
    generateReport();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderContent = () => {
    if (!generated) return <EmptyState />;
    if (activeTab === "reservation") return (
      <ReservationTab 
        report={reservationReport} 
        page={reservationPage} 
        totalRecords={reservationTotal} 
        pageSize={pageSize} 
        onPageChange={handlePageChange} 
      />
    );
    if (activeTab === "revenue")     return <RevenueTab     report={salesReport}       />;
    if (activeTab === "staff")       return <StaffTab       report={staffReport}       />;
    if (activeTab === "waste")       return <WasteReportTab report={wasteReport}       />;
    return null;
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header title="Reports" />

      <div className="p-5 space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Tab switcher */}
          <div className="flex items-center gap-1 bg-[#141416] border border-white/5 rounded-2xl p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-sm font-medium transition-all",
                  activeTab === tab.id
                    ? "bg-primary text-black shadow-lg shadow-primary/20"
                    : "text-gray-400 hover:text-gray-200"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Date + Generate */}
          <div className="flex items-center gap-3">
            <DateRangePicker
              from={fromDate}
              to={toDate}
              onFromChange={setFromDate}
              onToChange={setToDate}
            />
            <button
              onClick={() => generateReport(true)}
              disabled={loading}
              className={cn(
                "px-6 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2",
                loading
                  ? "bg-primary/40 text-black/40 cursor-not-allowed"
                  : "bg-primary text-black hover:opacity-90 active:scale-95 shadow-lg shadow-primary/30"
              )}
            >
              <TrendingUp className="h-4 w-4" />
              {loading ? "Generating..." : "Generate Report"}
            </button>
          </div>
        </div>

        {/* Content Area */}
        {loading ? <LoadingSkeleton /> : renderContent()}
      </div>
    </div>
  );
}
