import { useState, useEffect } from "react";
import { db, onAuthChange, logoutUser } from "./firebase";
import { useTheme } from "./context/ThemeContext";
import { exportToCSV, exportToPDF } from "./utils/exportUtils";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import Charts from "./components/Charts";
import TransactionList from "./components/TransactionList";
import TransactionForm from "./components/TransactionForm";
import CategoryManager from "./components/CategoryManager";
import ProfilePage from "./components/ProfilePage";

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center p-4"
    style={{ background: "rgba(0,0,0,0.45)" }}
  >
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-slate-700">
        <h2 className="font-semibold text-gray-800 dark:text-slate-100">
          {title}
        </h2>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 text-2xl leading-none"
        >
          ×
        </button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

// ─── Botón exportar ───────────────────────────────────────────────────────────
const ExportMenu = ({ transactions, categories }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
      >
        Exportar ▾
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 w-36 bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-lg z-40 overflow-hidden">
            <button
              onClick={() => {
                exportToCSV(transactions, categories);
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 text-xs text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              📊 Excel / CSV
            </button>
            <button
              onClick={() => {
                exportToPDF(transactions, categories);
                setOpen(false);
              }}
              className="w-full text-left px-4 py-2.5 text-xs text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              📄 PDF
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// ─── Toggle tema ──────────────────────────────────────────────────────────────
const ThemeToggle = () => {
  const { dark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      className="w-8 h-8 rounded-xl border border-gray-200 dark:border-slate-600 flex items-center justify-center text-base hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
      title={dark ? "Tema claro" : "Tema oscuro"}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
};

// ─── Contenedor centrado ──────────────────────────────────────────────────────
const Container = ({ children }) => (
  <div className="w-full max-w-[1440px] mx-auto px-6">{children}</div>
);

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(undefined);
  const [transactions, setTx] = useState([]);
  const [categories, setCats] = useState([]);
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dataLoading, setDL] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsub = onAuthChange((u) => setUser(u ?? null));
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) {
      setTx([]);
      setCats([]);
      return;
    }
    (async () => {
      setDL(true);
      try {
        const [t, c] = await Promise.all([
          db.getTransactions(user.uid),
          db.getCategories(user.uid),
        ]);
        setTx(t);
        setCats(c);
      } catch (e) {
        setError("Error al cargar datos. Revisa tu configuración de Firebase.");
        console.error(e);
      } finally {
        setDL(false);
      }
    })();
  }, [user]);

  const refreshTx = async () => {
    const t = await db.getTransactions(user.uid);
    setTx(t);
  };
  const refreshCats = async () => {
    const c = await db.getCategories(user.uid);
    setCats(c);
  };

  const handleSaveTx = async (data) => {
    if (editing) await db.updateTransaction(user.uid, data.id, data);
    else await db.addTransaction(user.uid, data);
    await refreshTx();
  };
  const handleDeleteTx = async (id) => {
    await db.deleteTransaction(user.uid, id);
    await refreshTx();
  };
  const handleAddCat = async (c) => {
    await db.addCategory(user.uid, c);
    await refreshCats();
  };
  const handleUpdateCat = async (id, data) => {
    await db.updateCategory(user.uid, id, data);
    await refreshCats();
  };
  const handleDeleteCat = async (id) => {
    await db.deleteCategory(user.uid, id);
    await refreshCats();
  };
  const openEdit = (t) => {
    setEditing(t);
    setModal("edit");
  };

  const filtered = transactions.filter((t) => {
    const matchType = filter === "all" || t.type === filter;
    const catName = (
      categories.find((c) => c.id === t.categoryId)?.name || ""
    ).toLowerCase();
    const matchSearch =
      !search ||
      (t.description || "").toLowerCase().includes(search.toLowerCase()) ||
      catName.includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  if (user === undefined)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
        <p className="text-gray-400 text-sm animate-pulse">Cargando...</p>
      </div>
    );

  if (!user) return <AuthPage />;

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow p-6 max-w-sm text-center space-y-3">
          <p className="text-rose-500 font-medium">⚠️ Error de conexión</p>
          <p className="text-gray-500 dark:text-slate-400 text-sm">{error}</p>
          <button
            onClick={logoutUser}
            className="text-xs text-indigo-500 hover:underline"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 transition-colors duration-200">
      {/* Header — fondo full ancho, contenido centrado */}
      <header className="w-full bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 sticky top-0 z-40">
        <Container>
          <div className="py-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="font-semibold text-gray-800 dark:text-slate-100 text-base">
                Mi Presupuesto
              </h1>
              <p className="text-xs text-gray-400 dark:text-slate-500 truncate max-w-48">
                {user.displayName || user.email}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <ThemeToggle />
              <ExportMenu transactions={transactions} categories={categories} />
              <button
                onClick={() => setModal("cats")}
                className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 dark:border-slate-600 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                Categorías
              </button>
              <button
                onClick={() => {
                  setEditing(null);
                  setModal("add");
                }}
                className="px-3 py-1.5 text-xs rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors"
              >
                + Agregar
              </button>
              <button
                onClick={() => setModal("profile")}
                className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900 hover:bg-indigo-200 dark:hover:bg-indigo-800 text-indigo-600 dark:text-indigo-300 font-semibold text-sm flex items-center justify-center transition-colors"
                title="Mi perfil"
              >
                {(user.displayName || user.email)[0].toUpperCase()}
              </button>
            </div>
          </div>
        </Container>
      </header>

      {/* Main */}
      <main className="w-full py-6">
        <Container>
          {dataLoading ? (
            <div className="text-center text-gray-400 text-sm py-10 animate-pulse">
              Cargando datos...
            </div>
          ) : (
            <>
              <div className="mb-5">
                <Dashboard transactions={transactions} />
              </div>

              <div className="flex flex-col lg:flex-row gap-5">
                {/* Gráficas */}
                <div className="lg:w-1/2">
                  <Charts transactions={transactions} categories={categories} />
                </div>
                {/* Lista */}
                <div className="lg:w-1/2 space-y-4">
                  <div className="flex gap-2 flex-wrap">
                    {[
                      ["all", "Todos"],
                      ["income", "Ingresos"],
                      ["expense", "Egresos"],
                    ].map(([v, l]) => (
                      <button
                        key={v}
                        onClick={() => setFilter(v)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          filter === v
                            ? "bg-indigo-500 text-white"
                            : "bg-white dark:bg-slate-800 text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700"
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar..."
                      className="flex-1 min-w-32 border border-gray-200 dark:border-slate-600 rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                    />
                  </div>
                  <TransactionList
                    transactions={filtered}
                    categories={categories}
                    onEdit={openEdit}
                    onDelete={handleDeleteTx}
                  />
                </div>
              </div>
            </>
          )}
        </Container>
      </main>

      {/* Modales */}
      {(modal === "add" || modal === "edit") && (
        <Modal
          title={modal === "edit" ? "Editar transacción" : "Nueva transacción"}
          onClose={() => setModal(null)}
        >
          <TransactionForm
            categories={categories}
            onSave={handleSaveTx}
            onClose={() => setModal(null)}
            initial={editing}
          />
        </Modal>
      )}
      {modal === "cats" && (
        <Modal title="Gestionar categorías" onClose={() => setModal(null)}>
          <CategoryManager
            categories={categories}
            onAdd={handleAddCat}
            onUpdate={handleUpdateCat}
            onDelete={handleDeleteCat}
          />
        </Modal>
      )}
      {modal === "profile" && (
        <Modal title="Mi perfil" onClose={() => setModal(null)}>
          <ProfilePage user={user} onClose={() => setModal(null)} />
          <div className="pt-3 border-t border-gray-100 dark:border-slate-700 mt-3">
            <button
              onClick={logoutUser}
              className="w-full py-2 rounded-xl text-sm text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cerrar sesión
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
