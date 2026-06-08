import { useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);

const Input = (props) => (
  <input
    {...props}
    className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
  />
);

export default function TransactionForm({
  categories,
  onSave,
  onClose,
  initial,
}) {
  const [form, setForm] = useState(
    initial || {
      type: "expense",
      categoryId: "",
      amount: "",
      description: "",
      date: today(),
    },
  );
  const [saving, setSaving] = useState(false);

  const cats = categories.filter((c) => c.type === form.type);
  const handle = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.amount || !form.categoryId) return;
    setSaving(true);
    await onSave({ ...form, amount: parseFloat(form.amount) });
    setSaving(false);
    onClose();
  };

  return (
    <div className="space-y-4">
      {/* Tipo */}
      <div className="flex gap-2">
        {["income", "expense"].map((t) => (
          <button
            key={t}
            onClick={() => setForm((f) => ({ ...f, type: t, categoryId: "" }))}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              form.type === t
                ? t === "income"
                  ? "bg-emerald-500 text-white"
                  : "bg-rose-500 text-white"
                : "bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-600"
            }`}
          >
            {t === "income" ? "Ingreso" : "Egreso"}
          </button>
        ))}
      </div>

      <Input
        name="amount"
        type="number"
        placeholder="Monto (Q)"
        value={form.amount}
        onChange={handle}
      />

      <select
        name="categoryId"
        value={form.categoryId}
        onChange={handle}
        className="w-full border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
      >
        <option value="">Seleccionar categoría</option>
        {cats.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <Input
        name="description"
        placeholder="Descripción (opcional)"
        value={form.description}
        onChange={handle}
      />
      <Input name="date" type="date" value={form.date} onChange={handle} />

      <button
        onClick={submit}
        disabled={saving}
        className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
      >
        {saving ? "Guardando..." : initial ? "Guardar cambios" : "Agregar"}
      </button>
    </div>
  );
}
