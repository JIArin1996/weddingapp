import { useMemo, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { useWedding, type GuestStatus } from "../state/wedding-context";

function statusBadge(status: GuestStatus): string {
  if (status === "confirmed") return "bg-green-100 text-green-800";
  if (status === "pending") return "bg-yellow-100 text-yellow-800";
  return "bg-red-100 text-red-800";
}

export default function Guests() {
  const { data, addGuest, removeGuest, updateGuest } = useWedding();

  const [filter, setFilter] = useState<"all" | GuestStatus>("all");
  const [search, setSearch] = useState("");
  const [newGuestName, setNewGuestName] = useState("");
  const [newGuestGroup, setNewGuestGroup] = useState("General");
  const [newGuestDietary, setNewGuestDietary] = useState("");
  const [newGuestPlusOne, setNewGuestPlusOne] = useState(false);
  const [newGuestStatus, setNewGuestStatus] = useState<GuestStatus>("pending");

  const filteredGuests = useMemo(
    () =>
      data.guests.filter((guest) => {
        const matchesFilter = filter === "all" || guest.status === filter;
        const matchesSearch = guest.name.toLowerCase().includes(search.toLowerCase());
        return matchesFilter && matchesSearch;
      }),
    [data.guests, filter, search],
  );

  const stats = useMemo(() => {
    const confirmed = data.guests.filter((guest) => guest.status === "confirmed").length;
    const pending = data.guests.filter((guest) => guest.status === "pending").length;
    return { confirmed, pending, total: data.guests.length };
  }, [data.guests]);

  const createGuest = () => {
    const trimmedName = newGuestName.trim();
    if (!trimmedName) {
      return;
    }

    addGuest({
      name: trimmedName,
      status: newGuestStatus,
      plusOne: newGuestPlusOne,
      group: newGuestGroup.trim() || "General",
      dietary: newGuestDietary
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    });

    setNewGuestName("");
    setNewGuestDietary("");
    setNewGuestPlusOne(false);
    setNewGuestStatus("pending");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invitados</h1>
          <p className="text-sm text-gray-500 mt-1">
            Total {stats.total}. Confirmados {stats.confirmed}. Pendientes {stats.pending}.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
        <input
          type="text"
          value={newGuestName}
          onChange={(event) => setNewGuestName(event.target.value)}
          placeholder="Nombre y apellido"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="text"
          value={newGuestGroup}
          onChange={(event) => setNewGuestGroup(event.target.value)}
          placeholder="Grupo"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <input
          type="text"
          value={newGuestDietary}
          onChange={(event) => setNewGuestDietary(event.target.value)}
          placeholder="Restricciones (coma)"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        />
        <select
          value={newGuestStatus}
          onChange={(event) => setNewGuestStatus(event.target.value as GuestStatus)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
        >
          <option value="pending">Pendiente</option>
          <option value="confirmed">Confirmado</option>
          <option value="declined">Rechazado</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-gray-700 px-2">
          <input type="checkbox" checked={newGuestPlusOne} onChange={(event) => setNewGuestPlusOne(event.target.checked)} />
          Acompanante
        </label>
        <button
          onClick={createGuest}
          className="flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Plus size={18} /> Agregar
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row gap-3 justify-between bg-gray-50/50">
          <input
            type="text"
            placeholder="Buscar invitado"
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm w-full sm:max-w-xs"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            value={filter}
            onChange={(event) => setFilter(event.target.value as "all" | GuestStatus)}
          >
            <option value="all">Todos</option>
            <option value="confirmed">Confirmados</option>
            <option value="pending">Pendientes</option>
            <option value="declined">Rechazados</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase font-medium text-gray-500">
              <tr>
                <th className="px-6 py-3">Nombre</th>
                <th className="px-6 py-3">Grupo</th>
                <th className="px-6 py-3">Estado</th>
                <th className="px-6 py-3 text-center">Acomp</th>
                <th className="px-6 py-3">Restricciones</th>
                <th className="px-6 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredGuests.map((guest) => (
                <tr key={guest.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{guest.name}</td>
                  <td className="px-6 py-4">{guest.group}</td>
                  <td className="px-6 py-4">
                    <select
                      value={guest.status}
                      onChange={(event) => updateGuest(guest.id, { status: event.target.value as GuestStatus })}
                      className={`px-2 py-1 rounded-full text-xs font-medium border border-transparent ${statusBadge(guest.status)}`}
                    >
                      <option value="confirmed">Confirmado</option>
                      <option value="pending">Pendiente</option>
                      <option value="declined">Rechazado</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <input
                      type="checkbox"
                      checked={guest.plusOne}
                      onChange={(event) => updateGuest(guest.id, { plusOne: event.target.checked })}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {guest.dietary.length > 0 ? (
                        guest.dietary.map((item) => (
                          <span key={item} className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs rounded-full border border-orange-200">
                            {item}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 italic">Ninguna</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => removeGuest(guest.id)} className="text-gray-400 hover:text-red-600 p-1" aria-label={`Eliminar ${guest.name}`}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredGuests.length === 0 && <div className="p-8 text-center text-gray-500">No se encontraron invitados.</div>}
        </div>
      </div>

      <div className="text-xs text-gray-500 flex items-center gap-2">
        <Check size={14} className="text-green-600" />
        Todos los cambios quedan guardados automaticamente en este navegador.
      </div>
    </div>
  );
}
