import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useWedding } from "../state/wedding-context";

const chartColors = ["#2563eb", "#16a34a", "#eab308", "#ea580c", "#db2777", "#6b7280"];

export default function Budget() {
  const { data, addBudgetItem, removeBudgetItem, setTotalBudget, updateBudgetItem } = useWedding();

  const [category, setCategory] = useState("");
  const [estimated, setEstimated] = useState("0");
  const [actual, setActual] = useState("0");
  const [paid, setPaid] = useState("0");

  const spent = useMemo(() => data.budgetItems.reduce((sum, item) => sum + item.actual, 0), [data.budgetItems]);
  const totalPaid = useMemo(() => data.budgetItems.reduce((sum, item) => sum + item.paid, 0), [data.budgetItems]);

  const chartData = useMemo(
    () =>
      data.budgetItems.map((item, index) => ({
        name: item.category,
        value: item.actual,
        color: chartColors[index % chartColors.length],
      })),
    [data.budgetItems],
  );

  const addItem = () => {
    const trimmedCategory = category.trim();
    if (!trimmedCategory) {
      return;
    }

    addBudgetItem({
      category: trimmedCategory,
      estimated: Number(estimated) || 0,
      actual: Number(actual) || 0,
      paid: Number(paid) || 0,
    });

    setCategory("");
    setEstimated("0");
    setActual("0");
    setPaid("0");
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-end gap-3">
          <label className="text-sm text-gray-600">
            Presupuesto total
            <input
              type="number"
              min="0"
              value={data.totalBudget}
              onChange={(event) => setTotalBudget(Number(event.target.value))}
              className="mt-1 block px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Presupuesto total</p>
            <h3 className="text-2xl font-bold text-gray-900">${data.totalBudget.toLocaleString()}</h3>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Comprometido</p>
            <h3 className={`text-2xl font-bold ${spent > data.totalBudget ? "text-red-600" : "text-indigo-600"}`}>${spent.toLocaleString()}</h3>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-500">Pagado</p>
            <h3 className="text-2xl font-bold text-emerald-600">${totalPaid.toLocaleString()}</h3>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input type="text" value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Rubro" className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        <input type="number" min="0" value={estimated} onChange={(event) => setEstimated(event.target.value)} placeholder="Estimado" className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        <input type="number" min="0" value={actual} onChange={(event) => setActual(event.target.value)} placeholder="Real" className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        <input type="number" min="0" value={paid} onChange={(event) => setPaid(event.target.value)} placeholder="Pagado" className="px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        <button onClick={addItem} className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
          <Plus size={16} /> Agregar rubro
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribucion de gastos</h3>
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" innerRadius={58} outerRadius={95} paddingAngle={4} dataKey="value">
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">Detalle por rubro</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 font-medium">
                <tr>
                  <th className="px-4 py-3">Rubro</th>
                  <th className="px-4 py-3 text-right">Estimado</th>
                  <th className="px-4 py-3 text-right">Real</th>
                  <th className="px-4 py-3 text-right">Pagado</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.budgetItems.map((item) => {
                  const remaining = Math.max(0, item.actual - item.paid);
                  const status = remaining === 0 ? "Pagado" : item.paid > 0 ? "Parcial" : "Pendiente";
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{item.category}</td>
                      <td className="px-4 py-3 text-right text-gray-500">${item.estimated}</td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="number"
                          min="0"
                          value={item.actual}
                          onChange={(event) => updateBudgetItem(item.id, { actual: Math.max(0, Number(event.target.value) || 0) })}
                          className="w-24 px-2 py-1 border border-gray-300 rounded text-right"
                        />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <input
                          type="number"
                          min="0"
                          value={item.paid}
                          onChange={(event) => updateBudgetItem(item.id, { paid: Math.max(0, Number(event.target.value) || 0) })}
                          className="w-24 px-2 py-1 border border-gray-300 rounded text-right"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            status === "Pagado" ? "bg-green-100 text-green-700" : status === "Parcial" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => removeBudgetItem(item.id)} className="text-gray-400 hover:text-red-600" aria-label={`Eliminar ${item.category}`}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {data.budgetItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No hay rubros cargados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
