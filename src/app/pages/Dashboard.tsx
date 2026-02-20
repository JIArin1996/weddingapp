import { AlertCircle, DollarSign, TrendingUp, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useWedding } from "../state/wedding-context";

const StatCard = ({
  title,
  value,
  subtext,
  color,
}: {
  title: string;
  value: string;
  subtext: string;
  color: string;
}) => (
  <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
    <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    <p className={`text-xs mt-2 ${color}`}>{subtext}</p>
  </div>
);

function daysUntil(date: string): number {
  const target = new Date(`${date}T00:00:00`);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export default function Dashboard() {
  const { data, confirmedSeats } = useWedding();

  const metrics = useMemo(() => {
    const spent = data.budgetItems.reduce((sum, item) => sum + item.actual, 0);
    const paid = data.budgetItems.reduce((sum, item) => sum + item.paid, 0);
    const pendingTasks = data.tasks.filter((task) => task.status !== "done").length;
    const urgentTasks = data.tasks.filter((task) => task.status !== "done" && task.priority === "high").length;

    const drinkTargets = data.drinks.map((drink) => {
      const servingsNeeded = Math.ceil(confirmedSeats * drink.baseConsumption);
      const bottlesNeeded = Math.ceil(servingsNeeded / drink.servingsPerBottle);
      const missing = Math.max(0, bottlesNeeded - drink.owned);
      return { missing, bottlesNeeded, owned: drink.owned };
    });

    const totalNeeded = drinkTargets.reduce((sum, item) => sum + item.bottlesNeeded, 0);
    const totalOwned = drinkTargets.reduce((sum, item) => sum + item.owned, 0);
    const missingItems = drinkTargets.filter((item) => item.missing > 0).length;
    const stockCoverage = totalNeeded === 0 ? 100 : Math.min(100, Math.round((totalOwned / totalNeeded) * 100));

    const nextTasks = [...data.tasks]
      .filter((task) => task.status !== "done")
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 4);

    const nextPayments = data.budgetItems
      .map((item) => ({ category: item.category, remaining: Math.max(0, item.actual - item.paid) }))
      .filter((item) => item.remaining > 0)
      .sort((a, b) => b.remaining - a.remaining)
      .slice(0, 3);

    return { spent, paid, pendingTasks, urgentTasks, stockCoverage, missingItems, nextTasks, nextPayments };
  }, [data, confirmedSeats]);

  const totalGuests = data.guests.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard de la boda</h1>
          <p className="text-gray-500 mt-1">
            Faltan {daysUntil(data.weddingDate)} dias para el evento ({data.weddingDate}).
          </p>
        </div>
        <Link to="/guests" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
          Gestionar invitados
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Invitados confirmados" value={`${confirmedSeats}`} subtext={`de meta ${data.guestTarget}`} color="text-gray-500" />
        <StatCard
          title="Presupuesto ejecutado"
          value={`$${metrics.spent.toLocaleString()}`}
          subtext={`Pagado $${metrics.paid.toLocaleString()} de $${data.totalBudget.toLocaleString()}`}
          color={metrics.spent > data.totalBudget ? "text-red-600" : "text-emerald-600"}
        />
        <StatCard
          title="Tareas pendientes"
          value={`${metrics.pendingTasks}`}
          subtext={`${metrics.urgentTasks} de prioridad alta`}
          color={metrics.urgentTasks > 0 ? "text-rose-600" : "text-gray-500"}
        />
        <StatCard
          title="Cobertura de stock"
          value={`${metrics.stockCoverage}%`}
          subtext={`Faltan ${metrics.missingItems} items`}
          color={metrics.missingItems > 0 ? "text-amber-600" : "text-emerald-600"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Proximas tareas</h3>
            <Link to="/tasks" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              Ver tablero
            </Link>
          </div>

          {metrics.nextTasks.length === 0 ? (
            <p className="text-sm text-gray-500">No hay tareas pendientes.</p>
          ) : (
            <div className="space-y-3">
              {metrics.nextTasks.map((task) => (
                <div key={task.id} className="flex items-start gap-3 p-3 border border-gray-100 rounded-lg">
                  <div className={`mt-1 h-2 w-2 rounded-full ${task.priority === "high" ? "bg-red-500" : task.priority === "medium" ? "bg-amber-500" : "bg-blue-500"}`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{task.title}</p>
                    <p className="text-xs text-gray-500">Vence {task.dueDate}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-6">Resumen rapido</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 flex items-center gap-2"><Users size={16} /> Invitados cargados</span>
              <span className="font-medium text-gray-900">{totalGuests}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 flex items-center gap-2"><DollarSign size={16} /> Diferencia presupuesto</span>
              <span className={`font-medium ${data.totalBudget - metrics.spent >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                ${Math.abs(data.totalBudget - metrics.spent).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 flex items-center gap-2"><AlertCircle size={16} /> Pagos pendientes</span>
              <span className="font-medium text-gray-900">{metrics.nextPayments.length}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600 flex items-center gap-2"><TrendingUp size={16} /> Fecha objetivo</span>
              <span className="font-medium text-gray-900">{data.weddingDate}</span>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Siguientes pagos</h4>
            {metrics.nextPayments.length === 0 ? (
              <p className="text-sm text-gray-500">Todo el presupuesto cargado esta cubierto.</p>
            ) : (
              <div className="space-y-2">
                {metrics.nextPayments.map((payment) => (
                  <div key={payment.category} className="flex justify-between text-sm">
                    <span className="text-gray-600">{payment.category}</span>
                    <span className="font-medium text-gray-900">${payment.remaining.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
