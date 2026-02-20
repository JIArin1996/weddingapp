import { createBrowserRouter, RouterProvider, Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, Calculator, CheckSquare, Menu, X, PiggyBank } from "lucide-react";
import { useState, type ComponentType } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

import Dashboard from "./pages/Dashboard";
import Guests from "./pages/Guests";
import Stock from "./pages/Stock";
import Budget from "./pages/Budget";
import Tasks from "./pages/Tasks";
import { WeddingProvider } from "./state/wedding-context";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const SidebarItem = ({ to, icon: Icon, label }: { to: string; icon: ComponentType<{ size?: number }>; label: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== "/" && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
        isActive ? "bg-rose-50 text-rose-600" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
      )}
    >
      <Icon size={20} />
      <span>{label}</span>
    </Link>
  );
};

const Layout = () => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {isSidebarOpen && <div className="fixed inset-0 bg-black/20 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-100">
          <span className="text-xl font-bold text-gray-900">Wedding OS</span>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-500 hover:text-gray-700" aria-label="Cerrar menu">
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" />
          <SidebarItem to="/guests" icon={Users} label="Invitados" />
          <SidebarItem to="/stock" icon={Calculator} label="Stock bebidas" />
          <SidebarItem to="/budget" icon={PiggyBank} label="Presupuesto" />
          <SidebarItem to="/tasks" icon={CheckSquare} label="Tareas" />
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-100">
          <p className="text-sm font-medium text-gray-900">Juan & Maria</p>
          <p className="text-xs text-gray-500">Administradores</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between h-16 px-4">
            <button onClick={() => setSidebarOpen(true)} className="text-gray-500 hover:text-gray-700" aria-label="Abrir menu">
              <Menu size={24} />
            </button>
            <span className="text-lg font-semibold text-gray-900">Wedding OS</span>
            <div className="w-6" />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "guests", Component: Guests },
      { path: "stock", Component: Stock },
      { path: "budget", Component: Budget },
      { path: "tasks", Component: Tasks },
      { path: "*", Component: () => <div className="p-4">Pagina no encontrada</div> },
    ],
  },
]);

export default function App() {
  return (
    <WeddingProvider>
      <RouterProvider router={router} />
    </WeddingProvider>
  );
}
