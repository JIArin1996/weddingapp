import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type GuestStatus = "confirmed" | "pending" | "declined";
export type TaskPriority = "high" | "medium" | "low";
export type TaskStatus = "todo" | "in-progress" | "done";
export type DrinkCategory = "Beer" | "Wine" | "Spirits" | "Soft";

export interface Guest {
  id: string;
  name: string;
  status: GuestStatus;
  plusOne: boolean;
  group: string;
  dietary: string[];
}

export interface TaskItem {
  id: string;
  title: string;
  category: string;
  dueDate: string;
  priority: TaskPriority;
  assignee: string;
  status: TaskStatus;
}

export interface BudgetItem {
  id: string;
  category: string;
  estimated: number;
  actual: number;
  paid: number;
}

export interface DrinkItem {
  id: string;
  name: string;
  category: DrinkCategory;
  servingsPerBottle: number;
  baseConsumption: number;
  owned: number;
}

export interface WeddingData {
  weddingDate: string;
  totalBudget: number;
  guestTarget: number;
  guests: Guest[];
  tasks: TaskItem[];
  budgetItems: BudgetItem[];
  drinks: DrinkItem[];
}

interface WeddingContextValue {
  data: WeddingData;
  confirmedSeats: number;
  setWeddingDate: (value: string) => void;
  setTotalBudget: (value: number) => void;
  setGuestTarget: (value: number) => void;
  addGuest: (value: Omit<Guest, "id">) => void;
  updateGuest: (id: string, patch: Partial<Omit<Guest, "id">>) => void;
  removeGuest: (id: string) => void;
  addTask: (value: Omit<TaskItem, "id">) => void;
  updateTask: (id: string, patch: Partial<Omit<TaskItem, "id">>) => void;
  removeTask: (id: string) => void;
  addBudgetItem: (value: Omit<BudgetItem, "id">) => void;
  updateBudgetItem: (id: string, patch: Partial<Omit<BudgetItem, "id">>) => void;
  removeBudgetItem: (id: string) => void;
  updateDrink: (id: string, patch: Partial<Omit<DrinkItem, "id">>) => void;
}

const STORAGE_KEY = "wedding-os-data-v1";

const initialData: WeddingData = {
  weddingDate: "2026-10-24",
  totalBudget: 12000,
  guestTarget: 150,
  guests: [
    { id: "g1", name: "Juan Perez", status: "confirmed", plusOne: true, group: "Familia novio", dietary: [] },
    { id: "g2", name: "Maria Gomez", status: "pending", plusOne: false, group: "Amigos novia", dietary: ["Vegano"] },
    { id: "g3", name: "Carlos Lopez", status: "declined", plusOne: true, group: "Trabajo", dietary: [] },
    { id: "g4", name: "Ana Martinez", status: "confirmed", plusOne: false, group: "Familia novia", dietary: ["Sin TACC"] },
    { id: "g5", name: "Luis Rodriguez", status: "confirmed", plusOne: true, group: "Amigos novio", dietary: [] },
  ],
  tasks: [
    {
      id: "t1",
      title: "Pagar sena del salon",
      category: "Pagos",
      dueDate: "2026-06-10",
      priority: "high",
      assignee: "JM",
      status: "todo",
    },
    {
      id: "t2",
      title: "Definir menu con catering",
      category: "Catering",
      dueDate: "2026-06-15",
      priority: "high",
      assignee: "M",
      status: "in-progress",
    },
    {
      id: "t3",
      title: "Enviar invitaciones digitales",
      category: "Invitados",
      dueDate: "2026-07-01",
      priority: "medium",
      assignee: "J",
      status: "todo",
    },
    {
      id: "t4",
      title: "Contratar fotografo",
      category: "Foto",
      dueDate: "2026-05-20",
      priority: "high",
      assignee: "JM",
      status: "done",
    },
  ],
  budgetItems: [
    { id: "b1", category: "Catering", estimated: 5500, actual: 5000, paid: 2000 },
    { id: "b2", category: "Salon", estimated: 3000, actual: 3000, paid: 3000 },
    { id: "b3", category: "Musica", estimated: 1200, actual: 1500, paid: 500 },
    { id: "b4", category: "Foto y video", estimated: 2000, actual: 2000, paid: 0 },
  ],
  drinks: [
    { id: "d1", name: "Cerveza (latas)", category: "Beer", servingsPerBottle: 1, baseConsumption: 4, owned: 120 },
    { id: "d2", name: "Vino tinto", category: "Wine", servingsPerBottle: 6, baseConsumption: 1.5, owned: 12 },
    { id: "d3", name: "Vino blanco", category: "Wine", servingsPerBottle: 6, baseConsumption: 0.5, owned: 4 },
    { id: "d4", name: "Fernet", category: "Spirits", servingsPerBottle: 15, baseConsumption: 2, owned: 3 },
    { id: "d5", name: "Gin", category: "Spirits", servingsPerBottle: 15, baseConsumption: 1.5, owned: 2 },
    { id: "d6", name: "Agua mineral", category: "Soft", servingsPerBottle: 4, baseConsumption: 2, owned: 24 },
    { id: "d7", name: "Gaseosa", category: "Soft", servingsPerBottle: 5, baseConsumption: 3, owned: 30 },
  ],
};

const WeddingContext = createContext<WeddingContextValue | null>(null);

function parseStoredData(raw: string | null): WeddingData {
  if (!raw) {
    return initialData;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<WeddingData>;
    return {
      ...initialData,
      ...parsed,
      guests: parsed.guests ?? initialData.guests,
      tasks: parsed.tasks ?? initialData.tasks,
      budgetItems: parsed.budgetItems ?? initialData.budgetItems,
      drinks: parsed.drinks ?? initialData.drinks,
    };
  } catch {
    return initialData;
  }
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function WeddingProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<WeddingData>(() => parseStoredData(localStorage.getItem(STORAGE_KEY)));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const confirmedSeats = useMemo(
    () =>
      data.guests.reduce((total, guest) => {
        if (guest.status !== "confirmed") {
          return total;
        }

        return total + 1 + (guest.plusOne ? 1 : 0);
      }, 0),
    [data.guests],
  );

  const value: WeddingContextValue = {
    data,
    confirmedSeats,
    setWeddingDate: (value) => setData((current) => ({ ...current, weddingDate: value })),
    setTotalBudget: (value) => setData((current) => ({ ...current, totalBudget: Math.max(0, value) })),
    setGuestTarget: (value) => setData((current) => ({ ...current, guestTarget: Math.max(0, value) })),
    addGuest: (value) =>
      setData((current) => ({
        ...current,
        guests: [...current.guests, { id: makeId("g"), ...value }],
      })),
    updateGuest: (id, patch) =>
      setData((current) => ({
        ...current,
        guests: current.guests.map((guest) => (guest.id === id ? { ...guest, ...patch } : guest)),
      })),
    removeGuest: (id) =>
      setData((current) => ({
        ...current,
        guests: current.guests.filter((guest) => guest.id !== id),
      })),
    addTask: (value) =>
      setData((current) => ({
        ...current,
        tasks: [...current.tasks, { id: makeId("t"), ...value }],
      })),
    updateTask: (id, patch) =>
      setData((current) => ({
        ...current,
        tasks: current.tasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
      })),
    removeTask: (id) =>
      setData((current) => ({
        ...current,
        tasks: current.tasks.filter((task) => task.id !== id),
      })),
    addBudgetItem: (value) =>
      setData((current) => ({
        ...current,
        budgetItems: [...current.budgetItems, { id: makeId("b"), ...value }],
      })),
    updateBudgetItem: (id, patch) =>
      setData((current) => ({
        ...current,
        budgetItems: current.budgetItems.map((item) => (item.id === id ? { ...item, ...patch } : item)),
      })),
    removeBudgetItem: (id) =>
      setData((current) => ({
        ...current,
        budgetItems: current.budgetItems.filter((item) => item.id !== id),
      })),
    updateDrink: (id, patch) =>
      setData((current) => ({
        ...current,
        drinks: current.drinks.map((drink) => (drink.id === id ? { ...drink, ...patch } : drink)),
      })),
  };

  return <WeddingContext.Provider value={value}>{children}</WeddingContext.Provider>;
}

export function useWedding() {
  const value = useContext(WeddingContext);

  if (!value) {
    throw new Error("useWedding must be used inside WeddingProvider");
  }

  return value;
}
