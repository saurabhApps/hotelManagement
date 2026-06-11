import { Outlet, useNavigate, useLocation } from "react-router-dom";

function Layout() {

  const navigate = useNavigate();
  const location = useLocation();

  const navButton = (path, label) => (
    <button
      onClick={() => navigate(path)}
      className={`px-3 py-1 rounded 
        ${location.pathname === path 
          ? "bg-yellow-400 text-black"   // active
          : "bg-white text-black"}
      `}
    >
      {label}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-100">

      {/* 🔥 GLOBAL NAVBAR */}
      <div className="bg-black text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">🍽️ Spice Garden</h1>

        <div className="flex gap-4">
          {navButton("/", "Orders")}
          {navButton("/kitchen", "Kitchen")}
          {navButton("/ready", "Ready")}
          {navButton("/menu", "Menu")}
        </div>
      </div>

      {/* 🔥 PAGE CONTENT */}
      <div className="p-4">
        <Outlet />
      </div>
    </div>
  );
}

export default Layout;