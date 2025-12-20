"use client";

import { useEffect, useState } from "react";

/* ---------------- Types ---------------- */

type InventoryItem = {
  itemId: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  lastSoldDate: string | null;
  status: "OK" | "LOW" | "DEAD";
};

// Modal State Type
type TransactionModalState = {
  isOpen: boolean;
  type: "IN" | "OUT";
  itemId: string;
  itemName: string;
  currentStock: number;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

/* ---------------- Page Component ---------------- */

export default function Home() {
  const [data, setData] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // New: State for the Transaction Modal
  const [transactionModal, setTransactionModal] =
    useState<TransactionModalState | null>(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/inventory`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error("Failed to fetch inventory", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // 1. Open the Modal instead of using prompt()
  const openTransaction = (item: InventoryItem, type: "IN" | "OUT") => {
    setTransactionModal({
      isOpen: true,
      type,
      itemId: item.itemId,
      itemName: item.name,
      currentStock: item.quantity,
    });
  };

  // 2. Execute the API call (Triggered by Modal)
  const executeTransaction = async (qty: number) => {
    if (!transactionModal) return;

    const endpoint =
      transactionModal.type === "IN" ? "/stock/in" : "/stock/out";

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: transactionModal.itemId,
          quantity: qty,
        }),
      });

      if (!res.ok) throw new Error();

      // Success: Close modal and refresh data
      setTransactionModal(null);
      fetchInventory();
    } catch {
      alert("Transaction failed. Please check backend logs.");
    }
  };

  if (loading && data.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 text-slate-500">
        <svg
          className="animate-spin h-8 w-8 text-indigo-600 mb-2"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <span className="ml-3 font-medium">Loading System...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Insyd <span className="text-indigo-600">Inventory</span>
            </h1>
            <p className="text-slate-500 mt-1">
              Real-time visibility & control
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchInventory}
              className="group flex items-center px-4 py-2 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-indigo-300 hover:text-indigo-600 transition-all text-sm font-medium"
            >
              <RefreshIcon className="w-4 h-4 mr-2 text-slate-400 group-hover:text-indigo-600 transition-colors" />
              Refresh
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-all text-sm font-medium"
            >
              <span className="mr-1 text-lg leading-none">+</span> Add SKU
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            title="Total SKUs"
            value={data.length}
            icon={<BoxIcon />}
            trend="Active"
            color="indigo"
          />
          <StatCard
            title="Low Stock Alerts"
            value={data.filter((i) => i.status === "LOW").length}
            icon={<AlertIcon />}
            trend="Needs Attention"
            color="amber"
          />
          <StatCard
            title="Dead Stock"
            value={data.filter((i) => i.status === "DEAD").length}
            icon={<DeadIcon />}
            trend="Capital Stuck"
            color="rose"
          />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 className="font-semibold text-slate-800">Inventory Levels</h3>
            <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded border">
              Live Sync
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <Th>SKU</Th>
                  <Th>Product Details</Th>
                  <Th>Stock Level</Th>
                  <Th>Health Status</Th>
                  <Th>Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.map((item) => (
                  <tr
                    key={item.itemId}
                    className="hover:bg-slate-50/80 transition-colors group"
                  >
                    <Td>
                      <span className="font-mono text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">
                        {item.sku}
                      </span>
                    </Td>
                    <Td>
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-900">
                          {item.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          {item.category}
                        </span>
                      </div>
                    </Td>
                    <Td>
                      <div className="flex items-center">
                        <span
                          className={`font-bold text-lg ${
                            item.status === "LOW"
                              ? "text-amber-600"
                              : "text-slate-700"
                          }`}
                        >
                          {item.quantity}
                        </span>
                        <span className="text-xs text-slate-400 ml-1.5 font-medium uppercase">
                          units
                        </span>
                      </div>
                    </Td>
                    <Td>
                      <StatusBadge status={item.status} />
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <ActionButton
                          type="IN"
                          onClick={() => openTransaction(item, "IN")}
                        />
                        <ActionButton
                          type="OUT"
                          onClick={() => openTransaction(item, "OUT")}
                        />
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.length === 0 && (
            <div className="p-12 text-center text-slate-400">
              No inventory data found. Click "Add SKU" to start.
            </div>
          )}
        </div>
      </div>

      {/* Add SKU Modal */}
      {showAddModal && (
        <AddItemModal
          onClose={() => setShowAddModal(false)}
          onCreated={() => {
            setShowAddModal(false);
            fetchInventory();
          }}
        />
      )}

      {/* New Transaction Modal */}
      {transactionModal && (
        <TransactionModal
          isOpen={transactionModal.isOpen}
          onClose={() => setTransactionModal(null)}
          onSubmit={executeTransaction}
          type={transactionModal.type}
          itemName={transactionModal.itemName}
          currentStock={transactionModal.currentStock}
        />
      )}
    </div>
  );
}

/* ---------------- Components ---------------- */

// 1. Transaction Modal (Replaces Prompt)
function TransactionModal({
  isOpen,
  onClose,
  onSubmit,
  type,
  itemName,
  currentStock,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (qty: number) => void;
  type: "IN" | "OUT";
  itemName: string;
  currentStock: number;
}) {
  const [qty, setQty] = useState("");

  if (!isOpen) return null;

  const isIssue = type === "OUT";
  const isInvalid = isIssue && Number(qty) > currentStock;

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm border border-slate-100 p-6 scale-100 transition-transform">
        <div className="flex justify-between items-center mb-4">
          <h3
            className={`text-lg font-bold ${
              isIssue ? "text-rose-600" : "text-indigo-600"
            }`}
          >
            {isIssue ? "Issue Stock" : "Restock Inventory"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-4">
          <p className="text-xs text-slate-500 uppercase font-semibold">
            Product
          </p>
          <p className="font-medium text-slate-800">{itemName}</p>
          <p className="text-xs text-slate-500 mt-1">
            Current Stock: <span className="font-bold">{currentStock}</span>
          </p>
        </div>

        <label className="block text-xs font-semibold text-slate-500 mb-1.5">
          QUANTITY
        </label>
        <input
          type="number"
          className={`w-full border rounded-lg px-3 py-2 text-lg mb-2 focus:ring-2 outline-none ${
            isInvalid
              ? "border-rose-300 focus:ring-rose-200"
              : "border-slate-300 focus:ring-indigo-200"
          }`}
          placeholder="0"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          autoFocus
        />

        {isInvalid && (
          <p className="text-xs text-rose-500 mb-4 font-medium">
            ⚠️ Cannot issue more than current stock.
          </p>
        )}

        <div className="flex gap-3 justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (Number(qty) > 0 && !isInvalid) onSubmit(Number(qty));
            }}
            disabled={!qty || Number(qty) <= 0 || isInvalid}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
              isIssue
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            Confirm {isIssue ? "Issue" : "Restock"}
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. Add Item Modal (Polished)
function AddItemModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [sku, setSku] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [reorderLevel, setReorderLevel] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!sku || !name || !reorderLevel) {
      alert("Fill required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku,
          name,
          category,
          reorder_level: Number(reorderLevel),
        }),
      });

      if (!res.ok) throw new Error();
      onCreated();
    } catch {
      alert("Failed to create item");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md border border-slate-100 overflow-hidden transform transition-all">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">Add New SKU</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          <Input
            label="SKU (Barcode)"
            placeholder="e.g. CEM-50KG-01"
            value={sku}
            onChange={setSku}
          />
          <Input
            label="Product Name"
            placeholder="e.g. UltraTech Cement"
            value={name}
            onChange={setName}
          />
          <Input
            label="Category"
            placeholder="e.g. Raw Materials"
            value={category}
            onChange={setCategory}
          />
          <Input
            label="Reorder Threshold"
            type="number"
            placeholder="e.g. 20"
            value={reorderLevel}
            onChange={setReorderLevel}
          />
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Item"}
          </button>
        </div>
      </div>
    </div>
  );
}

// 3. UI Helpers
function StatCard({ title, value, icon, trend, color }: any) {
  const styles: any = {
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
  };
  const textStyles: any = {
    indigo: "text-indigo-600",
    amber: "text-amber-600",
    rose: "text-rose-600",
  };
  return (
    <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
          <h4 className="text-3xl font-bold text-slate-900">{value}</h4>
        </div>
        <div className={`p-3 rounded-lg ${styles[color]}`}>{icon}</div>
      </div>
      <div className="mt-4 flex items-center text-xs">
        <span className={`font-medium ${textStyles[color]}`}>● {trend}</span>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: "OK" | "LOW" | "DEAD" }) {
  if (status === "DEAD") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 border border-rose-200">
        <span className="w-1.5 h-1.5 bg-rose-500 rounded-full mr-1.5"></span>
        Dead Stock
      </span>
    );
  }
  if (status === "LOW") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-200">
        <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mr-1.5 animate-pulse"></span>
        Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5"></span>
      Healthy
    </span>
  );
}

function ActionButton({
  onClick,
  type,
}: {
  onClick: () => void;
  type: "IN" | "OUT";
}) {
  const isAdd = type === "IN";
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-all duration-200 ${
        isAdd
          ? "border-indigo-200 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300"
          : "border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 hover:text-rose-600"
      }`}
      title={isAdd ? "Restock Inventory" : "Issue Stock"}
    >
      {isAdd ? (
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4v16m8-8H4"
          />
        </svg>
      ) : (
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2.5"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
        </svg>
      )}
    </button>
  );
}

function Input({ label, value, onChange, placeholder, type = "text" }: any) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300"
      />
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
      {children}
    </th>
  );
}

function Td({ children }: { children: React.ReactNode }) {
  return (
    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
      {children}
    </td>
  );
}

// Icons
const RefreshIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
    />
  </svg>
);
const BoxIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
    />
  </svg>
);
const AlertIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
    />
  </svg>
);
const DeadIcon = () => (
  <svg
    className="w-6 h-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);
