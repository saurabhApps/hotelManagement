import { useEffect, useState } from "react";
import { apiFetch } from "./api";

function Kitchen() {
  const [kots, setKots] = useState([]);
  const [selectedKitchen, setSelectedKitchen] = useState("ITALIAN");

  const kitchens = ["ITALIAN", "JUICE", "INDIAN", "SOUTH INDIAN"];

  // 🔥 Fetch KOTs
  const fetchKots = async () => {
    try {
      const res = await apiFetch(
        `http://localhost:8080/orders/kot?kitchen=${selectedKitchen}`
      );

      const data = await res.json();

      console.log("KOT DATA:", data);

      setKots(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching KOTs:", err);
      setKots([]);
    }
  };

  // 🔁 Fetch on change
  useEffect(() => {
    fetchKots();
  }, [selectedKitchen]);

  // 🔁 Auto refresh
  useEffect(() => {
    const interval = setInterval(fetchKots, 5000);
    return () => clearInterval(interval);
  }, [selectedKitchen]);

  // 🔥 Update KOT ITEM status (IMPORTANT CHANGE)
  const updateItemStatus = async (itemId, status) => {
    try {
      const res = await apiFetch(
        `http://localhost:8080/orders/kot/items/${itemId}/status?status=${status}`,
        { method: "PUT" }
      );

      if (!res.ok) throw new Error("Failed");

      fetchKots();
    } catch (err) {
      console.error(err);
      alert("Error updating status");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">

      <h1 className="text-3xl font-bold mb-6">👨‍🍳 Kitchen Display</h1>

      {/* 🔥 Kitchen Dropdown */}
      <div className="mb-6">
        <select
          value={selectedKitchen}
          onChange={(e) => setSelectedKitchen(e.target.value)}
          className="text-black border p-2 rounded"
        >
          {kitchens.map((kitchen) => (
            <option key={kitchen} value={kitchen}>
              {kitchen}
            </option>
          ))}
        </select>
      </div>

      {/* 🔥 EMPTY STATE */}
      {kots.length === 0 ? (
        <p className="text-gray-400">
          No active KOTs for {selectedKitchen}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-6">

          {kots.map((kot) =>{
              const activeItems = kot.items.filter(
              (item) => item.status !== "READY" && item.status !== "SERVED"
            );

            if (activeItems.length === 0) return null;
            return (
            <div
              key={kot.kotId}
              className={`p-4 rounded-xl shadow ${
                kot.type === "CANCEL"
                  ? "bg-red-800"
                  : "bg-gray-800"
              }`}
            >
              {/* 🔥 HEADER */}
              <div className="flex justify-between items-center mb-2">
                <h2 className="font-bold text-lg">
                  KOT #{kot.kotNumber}
                </h2>
                <span className="text-sm bg-black px-2 py-1 rounded">
                  {kot.kitchen}
                </span>
              </div>

              {/* 🔥 TYPE */}
              <p className="text-xs mb-2">
                Type: {kot.type}
              </p>

              {/* 🔥 ITEMS (IMPORTANT CHANGE HERE) */}
              <div className="border-t border-gray-600 pt-2">
                {kot.items.map((item) => (
                  <div
                    key={item.id} // ✅ IMPORTANT
                    className={`mb-3 p-2 rounded ${
                      item.quantity < 0 ? "bg-red-900" : ""
                    }`}
                  >
                    {/* ITEM INFO */}
                    <div className="flex justify-between">
                      <span>{item.itemName}</span>
                      <span>x {item.quantity}</span>
                      <span>Note: {item.comment}</span>
                    </div>

                    {/* STATUS */}
                    <p
                      className={`text-sm ${
                        item.status === "PENDING"
                          ? "text-red-400"
                          : item.status === "PREPARING"
                          ? "text-yellow-400"
                          : "text-green-400"
                      }`}
                    >
                      {item.status}
                    </p>

                    {/* ACTION BUTTONS (ITEM LEVEL) */}
                    <div className="flex gap-2 mt-2">
                      <button
                        className="bg-blue-500 px-2 py-1 rounded disabled:bg-gray-500"
                        disabled={item.status !== "PENDING"}
                        onClick={() =>
                          updateItemStatus(item.id, "PREPARING")
                        }
                      >
                        Start
                      </button>

                      <button
                        className="bg-green-600 px-2 py-1 rounded disabled:bg-gray-500"
                        disabled={item.status !== "PREPARING"}
                        onClick={() =>
                          updateItemStatus(item.id, "READY")
                        }
                      >
                        Ready
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )})}

        </div>
      )}
    </div>
  );
} 

export default Kitchen;