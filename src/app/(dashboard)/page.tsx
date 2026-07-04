"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/layout/Header";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import {
  dashboardService,
  DashboardSummaryResponse,
  DashboardPopularDishResponse,
  DashboardOverviewChartResponse,
  DashboardTableStatusResponse,
} from "@/services/dashboard-service";
import { API_IMAGE_BASE } from "@/lib/api-client";

// ── Helpers ────────────────────────────────────────────────────────────────

const fmt$ = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v || 0);

const fmtK = (v: number) => {
  if (v >= 1000) return `$${(v / 1000).toFixed(0)}k`;
  return `$${v}`;
};

// ── Mini Bar Chart Component ───────────────────────────────────────────────
function MiniBarChart({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ value: v, index: i }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <BarChart data={chartData}>
        <Bar dataKey="value" radius={[2, 2, 2, 2]} barSize={6}>
          {chartData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={color}
              fillOpacity={index === chartData.length - 1 ? 1 : 0.4}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [popularDishes, setPopularDishes] = useState<DashboardPopularDishResponse[]>([]);
  const [chartData, setChartData] = useState<DashboardOverviewChartResponse[]>([]);
  const [tableStatus, setTableStatus] = useState<DashboardTableStatusResponse | null>(null);
  const [chartView, setChartView] = useState<"Monthly" | "Daily" | "Weekly">("Monthly");
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    fetchData();
  }, [chartView]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sum, pop, chart, tab] = await Promise.all([
        dashboardService.getSummary(),
        dashboardService.getPopularDishes(6),
        dashboardService.getOverviewChart(chartView),
        dashboardService.getTableStatus()
      ]);
      setSummary(sum);
      setPopularDishes(pop);
      setChartData(chart);
      setTableStatus(tab);
    } catch (err) {
      console.error("Dashboard fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: "csv" | "excel") => {
    try {
      const res = await dashboardService.exportOverview(chartView);
      if (res.Success && res.Data && res.Data.length > 0) {
        const data = res.Data;
        const headers = Object.keys(data[0]);

        if (format === "csv") {
          const csvRows = [];
          csvRows.push(headers.join(","));
          for (const row of data) {
            const values = headers.map(header => {
              const val = row[header] === null || row[header] === undefined ? "" : String(row[header]);
              const escaped = val.replace(/"/g, '""');
              return `"${escaped}"`;
            });
            csvRows.push(values.join(","));
          }
          const csvString = csvRows.join("\n");
          const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `dashboard_overview_${chartView.toLowerCase()}.csv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        } else {
          // Excel export using HTML table format
          let tableHtml = "<table><thead><tr>";
          headers.forEach(header => {
            tableHtml += `<th style="background-color:#f2f2f2;border:1px solid #ddd;padding:8px;">${header}</th>`;
          });
          tableHtml += "</tr></thead><tbody>";
          for (const row of data) {
            tableHtml += "<tr>";
            headers.forEach(header => {
              const val = row[header] === null || row[header] === undefined ? "" : String(row[header]);
              tableHtml += `<td style="border:1px solid #ddd;padding:8px;">${val}</td>`;
            });
            tableHtml += "</tr>";
          }
          tableHtml += "</tbody></table>";

          const blob = new Blob([tableHtml], { type: "application/vnd.ms-excel" });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `dashboard_overview_${chartView.toLowerCase()}.xls`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }
      } else {
        alert("No data available to export");
      }
    } catch (err) {
      console.error("Export error", err);
      alert("Failed to export data");
    }
  };

  // Dummy mini-chart data for the KPI cards since we don't have historical daily arrays in the summary endpoint
  const dummySalesData = [4, 6, 8, 5, 7, 9, 6, 8, 10, 7, 12];
  const dummyRevenueData = [10, 15, 12, 18, 14, 20, 18, 22, 16, 25, 24];
  const dummyTableData = [2, 3, 5, 4, 6, 8, 5, 7, 9, 6, 8];

  // Map chart data for Recharts
  const formattedChartData = chartData.map((d) => ({
    name:
      chartView === "Monthly"
        ? d.MonthName?.substring(0, 3).toUpperCase()
        : chartView === "Weekly"
          ? `W${d.WeekNo}`
          : d.ChartDate
            ? new Date(d.ChartDate).getDate().toString()
            : "",
    Sales: d.TotalOrders,
    Revenue: d.Revenue,
  }));

  const totalTables = tableStatus?.TableDetails ? tableStatus.TableDetails.length : (tableStatus ? (tableStatus.OccupiedTables + tableStatus.AvailableTables + tableStatus.ReservedTables) : 0);

  return (
    <div className="flex flex-col min-h-screen bg-[#0E0E10] text-white">
      <Header title="Dashboard" />

      <div className="p-5 space-y-6 max-w-[1600px]">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Daily Sales */}
          <div className="bg-[#1a1a1c] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-[130px]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Daily Sales</p>
                <h3 className="text-xl font-bold">{fmtK(summary?.DailySales || 0)}</h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
                $
              </div>
            </div>
            <div className="flex items-end justify-between mt-2">
              <span className="text-gray-500 text-xs">Today</span>
              <div className="w-[120px]">
                <MiniBarChart data={dummySalesData} color="#34d399" />
              </div>
            </div>
          </div>

          {/* Monthly Revenue */}
          <div className="bg-[#1a1a1c] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-[130px]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Monthly Revenue</p>
                <h3 className="text-xl font-bold">{fmtK(summary?.MonthlyRevenue || 0)}</h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
                $
              </div>
            </div>
            <div className="flex items-end justify-between mt-2">
              <span className="text-gray-500 text-xs">This Month</span>
              <div className="w-[120px]">
                <MiniBarChart data={dummyRevenueData} color="#a78bfa" />
              </div>
            </div>
          </div>

          {/* Table Occupancy */}
          <div className="bg-[#1a1a1c] border border-white/5 rounded-2xl p-5 flex flex-col justify-between h-[130px]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-400 text-[11px] font-medium mb-1 uppercase tracking-wider">Table Occupancy</p>
                <h3 className="text-xl font-bold">{summary?.TableOccupancy || 0} Tables</h3>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#F4B5D1]/20 text-[#F4B5D1] flex items-center justify-center font-bold text-sm">
                T
              </div>
            </div>
            <div className="flex items-end justify-between mt-2">
              <span className="text-gray-500 text-xs">
                Total Capacity ({summary?.ReservedTables || 0} Reserved)
              </span>
              <div className="w-[120px]">
                <MiniBarChart data={dummyTableData} color="#F4B5D1" />
              </div>
            </div>
          </div>
        </div>

        {/* Popular Dishes Row */}
        <div className="bg-[#1a1a1c] border border-white/5 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-bold">Popular Dishes</h3>
            <button className="text-primary text-sm font-medium hover:underline">
              See All
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-4">
            {popularDishes.map((dish, i) => (
              <div
                key={dish.ItemId || i}
                className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.02]"
              >
                <div className="flex items-center gap-4">
                  {/* Image Placeholder */}
                  <div className="w-16 h-12 rounded-lg bg-white/10 overflow-hidden shrink-0">
                    {dish.ProductImage ? (
                      <img
                        src={`${API_IMAGE_BASE}/uploads/ProductMaster/${dish.ProductImage}`}
                        alt={dish.ItemName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900" />
                    )}
                  </div>
                  <div>   
                    <h4 className="font-semibold text-sm text-gray-200">
                      {dish.ItemName}
                    </h4>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Sold : {dish.TotalQuantitySold}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "text-xs font-medium mb-0.5",
                      dish.StockStatus === "In Stock"
                        ? "text-[#F4B5D1]"
                        : "text-red-400"
                    )}
                  >
                    {dish.StockStatus}
                  </p>
                  <p className="text-sm font-bold">{fmt$(dish.Price)}</p>
                </div>
              </div>
            ))}
            {popularDishes.length === 0 && (
              <div className="col-span-full py-3 text-center text-sm text-gray-500">
                No dishes found
              </div>
            )}
          </div>
        </div>

        {/* Overview Chart */}
        <div className="bg-[#1a1a1c] border border-white/5 rounded-2xl p-5">
          <div className="flex flex-wrap gap-4 justify-between items-center mb-8">
            <h3 className="text-xl font-bold">Overview</h3>
            <div className="flex items-center gap-4">
              <div className="flex bg-[#232325] rounded-lg p-1">
                {["Monthly", "Daily", "Weekly"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setChartView(type as any)}
                    className={cn(
                      "px-4 py-1.5 text-sm font-medium rounded-md transition-all",
                      chartView === type
                        ? "bg-[#F4B5D1] text-black"
                        : "text-gray-400 hover:text-white"
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <div className="relative">
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  className="flex items-center gap-2 px-4 py-1.5 rounded-lg border border-white/10 text-sm font-medium hover:bg-white/5 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
                {showExportMenu && (
                  <div className="absolute right-0 mt-2 w-36 bg-[#232325] border border-white/10 rounded-lg shadow-xl overflow-hidden z-10">
                    <button
                      onClick={() => { setShowExportMenu(false); handleExport("csv"); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      Export as CSV
                    </button>
                    <button
                      onClick={() => { setShowExportMenu(false); handleExport("excel"); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors border-t border-white/5"
                    >
                      Export as Excel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Custom Legend */}
          <div className="flex items-center gap-5 mb-6">
            <div className="flex items-center gap-2">
              <span className="w-8 h-2 rounded-full bg-[#F4B5D1]" />
              <span className="text-sm font-medium text-gray-300">Sales</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-8 h-2 rounded-full bg-gray-400" />
              <span className="text-sm font-medium text-gray-300">Revenue</span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={formattedChartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F4B5D1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#F4B5D1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                dy={10}
              />
              <YAxis
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
                tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val)}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#6b7280", fontSize: 12 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1a1a1c",
                  borderColor: "#ffffff15",
                  borderRadius: "8px",
                  color: "#fff",
                }}
                itemStyle={{ color: "#fff" }}
              />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="Revenue"
                stroke="#9ca3af"
                strokeWidth={2}
                fill="transparent"
                dot={false}
                activeDot={{ r: 4, fill: "#9ca3af" }}
              />
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="Sales"
                stroke="#F4B5D1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorSales)"
                dot={false}
                activeDot={{ r: 6, fill: "#F4B5D1", stroke: "#fff", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
