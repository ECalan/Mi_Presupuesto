import { useState } from "react";

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

const Badge = ({ type }) => (
  <span
    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
      type === "income"
        ? "bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300"
        : "bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300"
    }`}
  >
    {type === "income" ? "Ingreso" : "Egreso"}
  </span>
);

export default function CategoryManager({
  categories,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [form, setForm] = useState({
    name: "",
    type: "expense",
    color: "#6366f1",
  });
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setForm({ name: "", type: "expense", color: "#6366f1" });
    setEditing(null);
  };

  const submit = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    if (editing) await onUpdate(editing, form);
    else await onAdd({ ...form, id: uid() });
    setSaving(false);
    reset();
  };

  const startEdit = (c) => {
    setEditing(c.id);
    setForm({ name: c.name, type: c.type, color: c.color });
  };

  return (
    <div className="space-y-4">
      {/* Formulario */}
      <div className="space-y-3">
        <div className="flex gap-2">
          {["income", "expense"].map((t) => (
            <button
              key={t}
              onClick={() => setForm((f) => ({ ...f, type: t }))}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                form.type === t
                  ? t === "income"
                    ? "bg-emerald-500 text-white"
                    : "bg-rose-500 text-white"
                  : "bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400"
              }`}
            >
              {t === "income" ? "Ingreso" : "Egreso"}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Nombre de categoría"
            className="flex-1 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-2 text-sm bg-white dark:bg-slate-700 text-gray-800 dark:text-slate-200 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
            className="w-10 h-10 rounded-xl border border-gray-200 dark:border-slate-600 cursor-pointer p-1 bg-white dark:bg-slate-700"
            title="Elegir color"
          />
        </div>
        <button
          onClick={submit}
          disabled={saving}
          className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
        >
          {saving
            ? "Guardando..."
            : editing
              ? "Actualizar categoría"
              : "Agregar categoría"}
        </button>
        {editing && (
          <button
            onClick={reset}
            className="w-full py-2 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-400 rounded-xl text-sm hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
          >
            Cancelar edición
          </button>
        )}
      </div>

      {/* Lista */}
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {categories.map((c) => (
          <div
            key={c.id}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            <span
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: c.color }}
            />
            <span className="flex-1 text-sm text-gray-700 dark:text-slate-300 truncate">
              {c.name}
            </span>
            <Badge type={c.type} />
            <button
              onClick={() => startEdit(c)}
              className="text-gray-300 dark:text-slate-600 hover:text-indigo-500 transition-colors"
              title="Editar"
            >
              ✏️
            </button>
            <button
              onClick={() => onDelete(c.id)}
              className="text-gray-300 dark:text-slate-600 hover:text-rose-500 transition-colors"
              title="Eliminar"
            >
              🗑️
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
