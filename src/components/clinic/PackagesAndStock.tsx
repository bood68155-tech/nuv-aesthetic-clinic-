"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  Minus,
  Plus,
  Search,
  Ticket,
} from "lucide-react";
import {
  getDoctor,
  getPatient,
  SESSION_PACKAGES,
  STOCK_ITEMS,
  type PatientId,
  type SessionPackage,
  type StockCategory,
  type StockItem,
} from "@/data/mockClinicData";
import {
  cn,
  formatMonthYear,
  formatShortDate,
  initials,
} from "@/lib/format";

type StockFilter = "All" | StockCategory;

const STOCK_FILTERS: StockFilter[] = [
  "All",
  "Vial / Injectable",
  "Skincare",
  "Clinic supply",
];

export interface PackagesAndStockProps {
  packages?: SessionPackage[];
  stock?: StockItem[];
  initialTab?: "packages" | "stock";
  showTabs?: boolean;
  onPackagesChange?: (next: SessionPackage[]) => void;
  onStockChange?: (next: StockItem[]) => void;
  onOpenPatient?: (patientId: PatientId) => void;
}

function stockStatus(item: StockItem): "In stock" | "Low stock" | "Out of stock" {
  if (item.quantity <= 0) return "Out of stock";
  if (item.quantity <= item.reorderAt) return "Low stock";
  return "In stock";
}

function packageBadge(pkg: SessionPackage): {
  label: "Active" | "Completed" | "Expiring soon";
  tone: "sage" | "neutral" | "clay";
} {
  const remaining = pkg.sessionsTotal - pkg.sessionsUsed;
  if (remaining <= 0) return { label: "Completed", tone: "neutral" };

  const expiry = new Date(`${pkg.expiresOn}T12:00:00`);
  const daysLeft = Math.ceil(
    (expiry.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );
  if (!Number.isNaN(daysLeft) && daysLeft >= 0 && daysLeft <= 30) {
    return { label: "Expiring soon", tone: "clay" };
  }
  return { label: "Active", tone: "sage" };
}

export default function PackagesAndStock({
  packages: packagesProp,
  stock: stockProp,
  initialTab = "packages",
  showTabs = true,
  onPackagesChange,
  onStockChange,
  onOpenPatient,
}: PackagesAndStockProps) {
  const packagesControlled =
    packagesProp !== undefined && onPackagesChange !== undefined;
  const stockControlled = stockProp !== undefined && onStockChange !== undefined;

  const [internalPackages, setInternalPackages] = useState<SessionPackage[]>(
    () => packagesProp ?? SESSION_PACKAGES,
  );
  const [internalStock, setInternalStock] = useState<StockItem[]>(
    () => stockProp ?? STOCK_ITEMS,
  );

  const packages = packagesControlled ? packagesProp : internalPackages;
  const stock = stockControlled ? stockProp : internalStock;

  const [activeTab, setActiveTab] = useState<"packages" | "stock">(initialTab);
  const [packageQuery, setPackageQuery] = useState("");
  const [stockQuery, setStockQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("All");
  const [notice, setNotice] = useState<string | null>(null);

  const lowStockCount = useMemo(
    () => stock.filter((item) => item.quantity <= item.reorderAt).length,
    [stock],
  );

  const remainingSessions = useMemo(
    () =>
      packages.reduce(
        (total, pkg) =>
          total + Math.max(0, pkg.sessionsTotal - pkg.sessionsUsed),
        0,
      ),
    [packages],
  );

  const filteredPackages = useMemo(() => {
    const query = packageQuery.trim().toLowerCase();
    if (!query) return packages;
    return packages.filter((pkg) => {
      const patient = getPatient(pkg.patientId);
      return [patient?.name, patient?.id, pkg.treatmentName, pkg.id]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));
    });
  }, [packageQuery, packages]);

  const filteredStock = useMemo(() => {
    const query = stockQuery.trim().toLowerCase();
    return stock.filter((item) => {
      const matchesFilter =
        stockFilter === "All" || item.category === stockFilter;
      const matchesQuery =
        !query ||
        [item.name, item.brand, item.lot, item.location, item.category].some(
          (value) => value.toLowerCase().includes(query),
        );
      return matchesFilter && matchesQuery;
    });
  }, [stockFilter, stockQuery, stock]);

  const updatePackages = (next: SessionPackage[]) => {
    if (!packagesControlled) setInternalPackages(next);
    onPackagesChange?.(next);
  };

  const updateStock = (next: StockItem[]) => {
    if (!stockControlled) setInternalStock(next);
    onStockChange?.(next);
  };

  const logSession = (pkg: SessionPackage) => {
    const remaining = pkg.sessionsTotal - pkg.sessionsUsed;
    if (remaining <= 0) return;
    const nextUsed = pkg.sessionsUsed + 1;
    updatePackages(
      packages.map((item) =>
        item.id === pkg.id ? { ...item, sessionsUsed: nextUsed } : item,
      ),
    );
    const patient = getPatient(pkg.patientId);
    setNotice(
      nextUsed >= pkg.sessionsTotal
        ? `Final session logged for ${patient?.name ?? "patient"} — ${pkg.treatmentName} complete.`
        : `Session logged for ${patient?.name ?? "patient"} — ${pkg.sessionsTotal - nextUsed} remaining on ${pkg.treatmentName}.`,
    );
    void fetch(`/api/packages/${encodeURIComponent(pkg.id)}/log-session`, {
      method: "POST",
    }).catch(() => undefined);
  };

  const adjustStock = (item: StockItem, delta: number) => {
    const nextQuantity = Math.max(0, item.quantity + delta);
    if (nextQuantity === item.quantity) return;
    updateStock(
      stock.map((entry) =>
        entry.id === item.id ? { ...entry, quantity: nextQuantity } : entry,
      ),
    );
    setNotice(
      `${item.name} (${item.brand}) updated to ${nextQuantity} ${item.unit}${nextQuantity === 1 ? "" : "s"}.`,
    );
    void fetch(`/api/stock/${encodeURIComponent(item.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
    }).catch(() => undefined);
  };

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-line bg-ivory">
      {(showTabs || notice) && (
        <div className="border-b border-line px-4 pt-4 sm:px-6">
          {showTabs ? (
            <div className="flex flex-col gap-4 pb-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                className="flex w-fit items-center gap-1 rounded-full border border-line bg-cream p-1"
                role="tablist"
                aria-label="Clinic records"
              >
                <button
                  type="button"
                  role="tab"
                  id="tab-packages"
                  aria-selected={activeTab === "packages"}
                  aria-controls="panel-packages"
                  onClick={() => setActiveTab("packages")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-all duration-300",
                    activeTab === "packages"
                      ? "bg-ink text-cream shadow-sm"
                      : "text-muted hover:text-ink",
                  )}
                >
                  <Ticket size={14} strokeWidth={1.8} />
                  Session packages
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[0.625rem] tabular-nums",
                      activeTab === "packages"
                        ? "bg-cream/15 text-cream"
                        : "bg-sand text-muted",
                    )}
                  >
                    {packages.length}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  id="tab-stock"
                  aria-selected={activeTab === "stock"}
                  aria-controls="panel-stock"
                  onClick={() => setActiveTab("stock")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition-all duration-300",
                    activeTab === "stock"
                      ? "bg-ink text-cream shadow-sm"
                      : "text-muted hover:text-ink",
                  )}
                >
                  <Boxes size={14} strokeWidth={1.8} />
                  Inventory
                  {lowStockCount > 0 ? (
                    <span className="rounded-full bg-clay px-1.5 py-0.5 text-[0.625rem] font-semibold tabular-nums text-cream">
                      {lowStockCount} low
                    </span>
                  ) : null}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
                <span>
                  <strong className="font-semibold text-ink">
                    {remainingSessions}
                  </strong>{" "}
                  sessions remaining
                </span>
                <span className="hidden h-3 w-px bg-line sm:block" />
                <span>
                  <strong className="font-semibold text-ink">
                    {lowStockCount}
                  </strong>{" "}
                  item{lowStockCount === 1 ? "" : "s"} to reorder
                </span>
              </div>
            </div>
          ) : null}

          {notice ? (
            <div
              className="mb-4 flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-sand px-4 py-3 text-xs leading-relaxed text-ink"
              role="status"
              aria-live="polite"
            >
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
              <p className="flex-1">{notice}</p>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="shrink-0 text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
              >
                Dismiss
              </button>
            </div>
          ) : null}
        </div>
      )}

      {activeTab === "packages" ? (
        <div
          id="panel-packages"
          role={showTabs ? "tabpanel" : undefined}
          aria-labelledby={showTabs ? "tab-packages" : undefined}
        >
          <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-muted">
              Session tracker ·{" "}
              <span className="text-ink">demo records update live</span>
            </p>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search session packages</span>
              <Search
                size={14}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={packageQuery}
                onChange={(event) => setPackageQuery(event.target.value)}
                placeholder="Search patient or treatment"
                className="field !rounded-full !py-2.5 !pl-9 !text-xs"
              />
            </label>
          </div>

          <div className="hidden grid-cols-12 gap-4 border-b border-line bg-cream/50 px-6 py-3 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted lg:grid">
            <span className="col-span-3">Patient</span>
            <span className="col-span-3">Package</span>
            <span className="col-span-2">Sessions used</span>
            <span className="col-span-2">Remaining</span>
            <span className="col-span-2 text-right">Action</span>
          </div>

          {filteredPackages.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display text-xl font-medium tracking-[-0.03em] text-ink">
                No packages match that search.
              </p>
              <p className="mt-1.5 text-sm text-muted">
                Try a patient name, treatment or package reference.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {filteredPackages.map((pkg) => {
                const patient = getPatient(pkg.patientId);
                const practitioner = getDoctor(pkg.practitionerId);
                const remaining = Math.max(
                  0,
                  pkg.sessionsTotal - pkg.sessionsUsed,
                );
                const percent = Math.min(
                  100,
                  Math.round((pkg.sessionsUsed / pkg.sessionsTotal) * 100),
                );
                const badge = packageBadge(pkg);
                const patientName = patient?.name ?? pkg.patientId;

                return (
                  <li
                    key={pkg.id}
                    className="grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-cream/45 sm:px-6 lg:grid-cols-12 lg:items-center"
                  >
                    <div className="flex items-center gap-3 lg:col-span-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-sand font-display text-xs font-semibold tracking-[-0.02em] text-ink">
                        {initials(patientName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {patientName}
                        </p>
                        <p className="mt-0.5 text-[0.6875rem] uppercase tracking-[0.12em] text-muted">
                          {pkg.patientId} · {pkg.id.toUpperCase()}
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-3">
                      <p className="text-sm font-medium leading-snug text-ink">
                        {pkg.treatmentName}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {practitioner?.name ?? "Care team"} · Exp.{" "}
                        {formatMonthYear(pkg.expiresOn)}
                      </p>
                    </div>

                    <div className="lg:col-span-2">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="tabular-nums text-muted">
                          {pkg.sessionsUsed} of {pkg.sessionsTotal} used
                        </span>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.12em]",
                            badge.tone === "sage" && "bg-sage/10 text-sage",
                            badge.tone === "clay" && "bg-clay/10 text-clay",
                            badge.tone === "neutral" &&
                              "bg-sand text-muted",
                          )}
                        >
                          {badge.label}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-1.5">
                        {Array.from({ length: pkg.sessionsTotal }).map(
                          (_, index) => (
                            <span
                              key={index}
                              className={cn(
                                "h-1.5 flex-1 rounded-full transition-colors",
                                index < pkg.sessionsUsed
                                  ? "bg-ink"
                                  : "bg-sand-deep",
                              )}
                            />
                          ),
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 lg:col-span-2 lg:block">
                      <span className="eyebrow text-muted lg:hidden">
                        Remaining
                      </span>
                      <div className="flex items-baseline gap-1.5 lg:justify-start">
                        <span className="font-display text-2xl font-medium leading-none tracking-[-0.045em] text-ink">
                          {remaining}
                        </span>
                        <span className="text-xs text-muted">
                          / {pkg.sessionsTotal} left
                        </span>
                      </div>
                      <p className="mt-1 hidden text-[0.6875rem] text-muted lg:block">
                        {percent}% complete
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 lg:col-span-2">
                      <button
                        type="button"
                        onClick={() => logSession(pkg)}
                        disabled={remaining === 0}
                        title={
                          remaining === 0
                            ? "All sessions have been used"
                            : "Log one session (demo)"
                        }
                        aria-label={`Log one session for ${patientName} — ${pkg.treatmentName}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/20 bg-transparent px-3.5 text-[0.6875rem] font-semibold text-ink transition-all hover:border-ink hover:bg-ink hover:text-cream disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-ink/20 disabled:hover:bg-transparent disabled:hover:text-ink"
                      >
                        <Minus size={12} strokeWidth={2.2} />
                        Log
                      </button>
                      {onOpenPatient ? (
                        <button
                          type="button"
                          onClick={() => onOpenPatient(pkg.patientId)}
                          aria-label={`Open chart for ${patientName}`}
                          className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          <ArrowUpRight size={14} strokeWidth={1.8} />
                        </button>
                      ) : (
                        <Link
                          href={`/patient/${pkg.patientId}`}
                          aria-label={`Open care portal for ${patientName}`}
                          className="grid h-9 w-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"
                        >
                          <ArrowUpRight size={14} strokeWidth={1.8} />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div
          id="panel-stock"
          role={showTabs ? "tabpanel" : undefined}
          aria-labelledby={showTabs ? "tab-stock" : undefined}
        >
          <div className="flex flex-col gap-4 border-b border-line px-5 py-4 sm:px-6 xl:flex-row xl:items-center xl:justify-between">
            <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
              {STOCK_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStockFilter(filter)}
                  className={cn(
                    "shrink-0 rounded-full border px-3 py-1.5 text-[0.6875rem] font-medium transition-colors",
                    stockFilter === filter
                      ? "border-ink bg-ink text-cream"
                      : "border-line bg-transparent text-muted hover:border-ink/30 hover:text-ink",
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
            <label className="relative block w-full xl:w-64">
              <span className="sr-only">Search inventory</span>
              <Search
                size={14}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={stockQuery}
                onChange={(event) => setStockQuery(event.target.value)}
                placeholder="Search product, brand or lot"
                className="field !rounded-full !py-2.5 !pl-9 !text-xs"
              />
            </label>
          </div>

          <div className="hidden grid-cols-12 gap-4 border-b border-line bg-cream/50 px-6 py-3 text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-muted lg:grid">
            <span className="col-span-4">Product</span>
            <span className="col-span-3">Lot &amp; location</span>
            <span className="col-span-3">On hand</span>
            <span className="col-span-2 text-right">Status</span>
          </div>

          {filteredStock.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display text-xl font-medium tracking-[-0.03em] text-ink">
                Nothing in stock matches that filter.
              </p>
              <p className="mt-1.5 text-sm text-muted">
                Clear the search or choose another category.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {filteredStock.map((item) => {
                const status = stockStatus(item);
                return (
                  <li
                    key={item.id}
                    className="grid grid-cols-1 gap-4 px-5 py-5 transition-colors hover:bg-cream/45 sm:px-6 lg:grid-cols-12 lg:items-center"
                  >
                    <div className="lg:col-span-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">
                          {item.name}
                        </p>
                        <span className="rounded-full border border-line bg-sand/70 px-2.5 py-0.5 text-[0.625rem] font-medium text-muted">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {item.brand} · {item.id.toUpperCase()}
                      </p>
                    </div>

                    <div className="lg:col-span-3">
                      <p className="text-xs text-ink">
                        Lot {item.lot}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {item.location}
                      </p>
                      <p className="mt-1 text-[0.6875rem] text-muted">
                        Expires {formatShortDate(new Date(`${item.expiry}T12:00:00`))}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 lg:col-span-3 lg:justify-start">
                      <div className="inline-flex items-center gap-1 rounded-full border border-line bg-cream p-1">
                        <button
                          type="button"
                          onClick={() => adjustStock(item, -1)}
                          disabled={item.quantity <= 0}
                          aria-label={`Decrease ${item.name} by one ${item.unit}`}
                          className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                        >
                          <Minus size={14} strokeWidth={1.9} />
                        </button>
                        <span className="min-w-[4.75rem] px-2 text-center text-xs tabular-nums text-ink">
                          <strong className="font-display text-lg font-semibold tracking-[-0.03em]">
                            {item.quantity}
                          </strong>{" "}
                          {item.unit}
                          {item.quantity === 1 ? "" : "s"}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustStock(item, 1)}
                          aria-label={`Increase ${item.name} by one ${item.unit}`}
                          className="grid h-8 w-8 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
                        >
                          <Plus size={14} strokeWidth={1.9} />
                        </button>
                      </div>
                      <span className="text-[0.6875rem] text-muted lg:hidden">
                        Reorder at {item.reorderAt}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 lg:col-span-2 lg:flex-col lg:items-end lg:justify-center">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.625rem] font-semibold uppercase tracking-[0.12em]",
                          status === "In stock" && "bg-sage/10 text-sage",
                          status === "Low stock" && "bg-clay/10 text-clay",
                          status === "Out of stock" &&
                            "bg-clay text-cream",
                        )}
                      >
                        {status !== "In stock" ? (
                          <AlertTriangle size={11} strokeWidth={2} />
                        ) : null}
                        {status}
                      </span>
                      <span className="text-[0.6875rem] text-muted lg:mt-1.5">
                        Reorder at {item.reorderAt}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
