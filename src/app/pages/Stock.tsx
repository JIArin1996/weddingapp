import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { useWedding } from "../state/wedding-context";

export default function Stock() {
  const { data, confirmedSeats, updateDrink } = useWedding();
  const [extraGuests, setExtraGuests] = useState(0);

  const projectedGuests = Math.max(0, confirmedSeats + extraGuests);

  const totals = useMemo(() => {
    const items = data.drinks.map((drink) => {
      const servingsNeeded = Math.ceil(projectedGuests * drink.baseConsumption);
      const bottlesNeeded = Math.ceil(servingsNeeded / drink.servingsPerBottle);
      const missing = Math.max(0, bottlesNeeded - drink.owned);
      return { ...drink, bottlesNeeded, missing };
    });

    const totalNeeded = items.reduce((sum, item) => sum + item.bottlesNeeded, 0);
    const totalOwned = items.reduce((sum, item) => sum + item.owned, 0);
    const missingUnits = items.reduce((sum, item) => sum + item.missing, 0);

    return { items, totalNeeded, totalOwned, missingUnits };
  }, [data.drinks, projectedGuests]);

  const coverage = totals.totalNeeded === 0 ? 100 : Math.min(100, Math.round((totals.totalOwned / totals.totalNeeded) * 100));

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Parametros generales</h2>
        <div className="flex flex-col md:flex-row gap-6 items-end">
          <div className="w-full md:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-sm font-medium text-gray-700">
              Confirmados (automatico)
              <input type="number" value={confirmedSeats} disabled className="mt-1 block w-full rounded-lg border-gray-300 bg-gray-100 py-2 px-3" />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Colchon extra
              <input
                type="number"
                value={extraGuests}
                onChange={(event) => setExtraGuests(Number(event.target.value) || 0)}
                className="mt-1 block w-full rounded-lg border-gray-300 py-2 px-3"
              />
            </label>
          </div>

          <div className="flex-1 bg-blue-50 p-4 rounded-lg border border-blue-100">
            <div className="flex items-start gap-3">
              <Info className="text-blue-500 mt-0.5" size={20} />
              <div>
                <h4 className="font-semibold text-blue-900 text-sm">Resumen de compras</h4>
                <p className="text-blue-700 text-sm mt-1">
                  Cobertura actual {coverage}%. Faltan {totals.missingUnits} botellas/unidades para {projectedGuests} personas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Calculo de bebidas</h2>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bebida</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-36">Consumo / pax</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-36">Rinde / botella</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Objetivo</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-36">Tengo</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Falta</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {totals.items.map((drink) => (
                <tr key={drink.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-900">{drink.name}</span>
                      <span className="text-xs text-gray-500">{drink.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      min="0"
                      step="0.25"
                      value={drink.baseConsumption}
                      onChange={(event) => updateDrink(drink.id, { baseConsumption: Math.max(0, Number(event.target.value) || 0) })}
                      className="w-full text-center text-sm border-gray-300 rounded-md"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">{drink.servingsPerBottle}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-700">{drink.bottlesNeeded}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="number"
                      min="0"
                      value={drink.owned}
                      onChange={(event) => updateDrink(drink.id, { owned: Math.max(0, Number(event.target.value) || 0) })}
                      className="w-full text-center text-sm border-gray-300 rounded-md bg-gray-50"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {drink.missing > 0 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">-{drink.missing}</span>
                    ) : (
                      <span className="text-green-600 font-bold text-xs">OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
