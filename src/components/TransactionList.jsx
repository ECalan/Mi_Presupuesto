const fmt = (n) =>
  "Q " + Number(n).toLocaleString("es-GT", { minimumFractionDigits: 2 });

export default function TransactionList({
  transactions,
  categories,
  onEdit,
  onDelete,
}) {
  if (transactions.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 p-8 text-center text-gray-400 dark:text-slate-500 text-sm">
        No hay transacciones registradas
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 overflow-hidden">
      {transactions.map((t, i) => {
        const cat = categories.find((c) => c.id === t.categoryId);
        return (
          <div
            key={t.id}
            className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
              i < transactions.length - 1
                ? "border-b border-gray-50 dark:border-slate-700"
                : ""
            }`}
          >
            {/* Ícono */}
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ background: cat?.color || "#6366f1" }}
            >
              {(cat?.name || "?")[0].toUpperCase()}
            </span>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 dark:text-slate-200 truncate">
                {cat?.name || "Sin categoría"}
              </p>
              {t.description && (
                <p className="text-xs text-gray-400 dark:text-slate-500 truncate">
                  {t.description}
                </p>
              )}
              <p className="text-xs text-gray-300 dark:text-slate-600">
                {t.date}
              </p>
            </div>

            {/* Monto */}
            <p
              className={`text-sm font-semibold flex-shrink-0 ${
                t.type === "income" ? "text-emerald-500" : "text-rose-500"
              }`}
            >
              {t.type === "income" ? "+" : "-"}
              {fmt(t.amount)}
            </p>

            {/* Acciones */}
            <div className="flex gap-1 flex-shrink-0">
              <button
                onClick={() => onEdit(t)}
                className="p-1 text-gray-300 dark:text-slate-600 hover:text-indigo-500 transition-colors"
                title="Editar"
              >
                ✏️
              </button>
              <button
                onClick={() => onDelete(t.id)}
                className="p-1 text-gray-300 dark:text-slate-600 hover:text-rose-500 transition-colors"
                title="Eliminar"
              >
                🗑️
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
