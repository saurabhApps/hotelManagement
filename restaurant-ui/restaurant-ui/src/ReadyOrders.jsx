import { useEffect, useState } from "react";
import { apiFetch } from "./api";

function ReadyOrders() {
  const [orders, setOrders] = useState([]);

  const fetchReadyOrders = async () => {
    try {
      const res = await apiFetch("http://localhost:8080/orders/ready");
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Error fetching ready orders", err);
    }
  };

  useEffect(() => {
    fetchReadyOrders();
    const interval = setInterval(fetchReadyOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  // const markServed = async (orderId) => {
  //   try {
  //     await apiFetch(`http://localhost:8080/orders/${orderId}/served`, {
  //       method: "PUT",
  //     });
  //     fetchReadyOrders();
  //   } catch (err) {
  //     console.error(err);
  //   }
  // };

  const markAsServed = async (kotItemId) => {
  try {
    const res = await apiFetch(
      `http://localhost:8080/orders/ready/kot-items/${kotItemId}/served`,
      {
        method: "PUT",
      }
    );

    if (!res.ok) {
      const err = await res.text();
      alert(err || "Failed to mark as served");
      return;
    }

    fetchReadyOrders(); // refresh list
  } catch (err) {
    console.error("Mark served failed", err);
  }
};



  return (
  <div className="min-h-screen bg-green-50 p-6">
    <h1 className="text-3xl font-bold text-black mb-6">
      🍽 Ready Orders
    </h1>

    {orders.length === 0 ? (
      <p>No ready orders</p>
    ) : (
      <div className="grid grid-cols-3 gap-6">
        {orders.map((order) => (
          <div
            key={order.orderId}
            className="bg-white p-4 rounded-xl shadow border"
          >
            <h2 className="font-bold text-black mb-2">
              Table {order.tableNumber}
            </h2>

            {order.items.map((item, index) => (
              <div
                key={index}
                className="border-b last:border-b-0 py-2"
              >
                <p>
                  {item.itemName} x{item.quantity}
                </p>

                {item.comment && (
                  <p className="text-sm text-gray-500 italic">
                    Note: {item.comment}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    console.log("ITEM TO SERVE:", item);
                    console.log("ITEM ID:", item.id);

                    markAsServed(item.id);
                  }}
                  className="mt-2 bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                >
                  Mark Served
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    )}
  </div>
);
}

export default ReadyOrders;