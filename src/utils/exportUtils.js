// ─── Helpers compartidos ─────────────────────────────────────────────────────
const fmt = (n) =>
  "Q " + Number(n).toLocaleString("es-GT", { minimumFractionDigits: 2 });

const catName = (categories, id) =>
  categories.find((c) => c.id === id)?.name || "Sin categoría";

// ─── Exportar a CSV (abre como Excel) ───────────────────────────────────────
export function exportToCSV(transactions, categories) {
  const BOM = "\uFEFF"; // para que Excel reconozca UTF-8
  const headers = ["Fecha", "Tipo", "Categoría", "Descripción", "Monto (Q)"];

  const rows = transactions.map((t) => [
    t.date,
    t.type === "income" ? "Ingreso" : "Egreso",
    catName(categories, t.categoryId),
    t.description || "",
    t.type === "income" ? t.amount : -t.amount,
  ]);

  // Resumen al final
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  rows.push([]);
  rows.push(["", "", "", "Total Ingresos", income]);
  rows.push(["", "", "", "Total Egresos", expense]);
  rows.push(["", "", "", "Balance", income - expense]);

  const csv = [headers, ...rows]
    .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  download(BOM + csv, "presupuesto.csv", "text/csv;charset=utf-8;");
}

// ─── Exportar a PDF (HTML → print) ───────────────────────────────────────────
export function exportToPDF(transactions, categories) {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;

  const rows = transactions
    .map(
      (t) => `
      <tr>
        <td>${t.date}</td>
        <td class="${t.type === "income" ? "income" : "expense"}">
          ${t.type === "income" ? "Ingreso" : "Egreso"}
        </td>
        <td>${catName(categories, t.categoryId)}</td>
        <td>${t.description || "—"}</td>
        <td class="${t.type === "income" ? "income" : "expense"}" style="text-align:right">
          ${t.type === "income" ? "+" : "-"}${fmt(t.amount)}
        </td>
      </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Reporte de Presupuesto</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
           font-size: 13px; color: #1f2937; padding: 32px; }
    h1  { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
    .sub { color: #6b7280; font-size: 12px; margin-bottom: 24px; }
    .summary { display: flex; gap: 16px; margin-bottom: 28px; }
    .card { flex: 1; border: 1px solid #e5e7eb; border-radius: 12px;
            padding: 14px 18px; }
    .card .label { font-size: 11px; color: #9ca3af; margin-bottom: 4px; }
    .card .value { font-size: 16px; font-weight: 700; }
    .pos { color: #059669; } .neg { color: #e11d48; }
    .ind { color: #6366f1; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f9fafb; text-align: left; padding: 9px 12px;
         font-size: 11px; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
    td { padding: 9px 12px; border-bottom: 1px solid #f3f4f6; }
    tr:last-child td { border-bottom: none; }
    .income { color: #059669; } .expense { color: #e11d48; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Reporte de Presupuesto</h1>
  <p class="sub">Generado el ${new Date().toLocaleDateString("es-GT", { dateStyle: "long" })}</p>
  <div class="summary">
    <div class="card">
      <div class="label">Balance</div>
      <div class="value ${balance >= 0 ? "ind" : "neg"}">${fmt(balance)}</div>
    </div>
    <div class="card">
      <div class="label">Ingresos</div>
      <div class="value pos">${fmt(income)}</div>
    </div>
    <div class="card">
      <div class="label">Egresos</div>
      <div class="value neg">${fmt(expense)}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Fecha</th><th>Tipo</th><th>Categoría</th><th>Descripción</th><th style="text-align:right">Monto</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  win.onload = () => {
    win.print();
  };
}

// ─── Helper descarga ──────────────────────────────────────────────────────────
function download(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), {
    href: url,
    download: filename,
  });
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
