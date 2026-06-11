import { useState, useEffect } from "react";
import { apiFetch } from "./api";
import Kitchen from "./Kitchen";
import ReadyOrders from "./ReadyOrders";
import MenuAdmin from "./MenuAdmin";
import CreateUser from "./CreateUser";
import * as XLSX from "xlsx";

function Home({ user }) {
  if (!user) return <div>Please login</div>;

  const role = user?.role;
  const getDefaultTab = () => {
    if(role==="CHEF") return "kitchen";
    if(role==="ADMIN") return "orders";
    return "orders";
  };
  const [activeTab, setActiveTab] = useState(getDefaultTab());

  const tabs = [
    { key: "orders", label: "Orders", roles: ["WAITER", "ADMIN"] },
    { key: "kitchen", label: "Kitchen", roles: ["CHEF", "ADMIN"] },
    { key: "ready", label: "Ready Orders", roles: ["WAITER", "CHEF", "ADMIN"] },
    { key: "tables", label: "Tables", roles: ["ADMIN", "WAITER"]},
    { key: "menu", label: "Menu Admin", roles: ["ADMIN"] },
    { key: "users", label: "Users", roles: ["ADMIN"] },
    { key: "reports", label: "Reports", roles: ["ADMIN"] },
  ].filter((tab) => tab.roles.includes(role));

  const [tableNumber, setTableNumber] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [menu, setMenu] = useState([]);
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [order, setOrder] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [finalTotal, setFinalTotal] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredMenu, setFilteredMenu] = useState([]);
  const [showMessage, setShowMessage] = useState(false);
  const [tables, setTables] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [report, setReport] = useState(null);
  const [waiters, setWaiters] = useState([]);
  const [waiterId, setWaiterId] = useState("");
  const [cart, setCart] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMode, setPaymentMode] = useState("");
  const [otherDetails, setOtherDetails] = useState("");
  const [reportType, setReportType] = useState("ITEM_WISE");
  const [paymentModeFilter, setPaymentModeFilter] = useState("ALL");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("ALL");
  const [itemComment, setItemComment] = useState("");
  const [billGenerated, setBillGenerated] = useState(false);
  const [billReports, setBillReports] = useState([]);
  const [selectedKots, setSelectedKots] = useState([]);
  const [showKotModal, setShowKotModal] = useState(false);
  const [placedItems, setPlacedItems] = useState([]);
  // const [reportPage, setReportPage] = useState(1);
  // const reportPageSize = 10;
  
  useEffect(() => {
    fetchWaiters();
  }, []);

  useEffect(() => {
    fetchMenu();
    fetchTables();
  }, []);

  useEffect(() => {
  if (tableNumber) {
    loadOrder();
  }
}, [tableNumber]);

  useEffect(() => {
    const filtered = menu.filter((item) =>
      item.itemName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredMenu(filtered);
  }, [searchTerm, menu]);

  useEffect(() => {
  setCart([]);

  if (tableNumber) {
    loadOrder();
  }

}, [tableNumber]);

  const payload = {
    tableNumber: Number(tableNumber),
    waiterId: Number(waiterId),
  };

  const fetchMenu = async () => {
    const res = await apiFetch("http://localhost:8080/menu");
    const data = await res.json();
    setMenu(data);
  };

  const fetchTables = async () => {
  try {
    const token = sessionStorage.getItem("token");
    const res = await apiFetch("http://localhost:8080/orders/tables", {
      headers: {
        Authorization: `Bearer ${token}` 
      }
    });
      if (!res.ok) {
      const text = await res.text(); // 👈 important
      console.error("Backend error:", text);
      return;
    }
    const data = await res.json();
    setTables(data);
  } catch (err) {
    console.error("Error fetching tables", err);
  }
};

    const loadOrder = async () => {
    if (!tableNumber) {
      alert("Please select a table");
      return;
    }

    try {
      const res = await apiFetch(
        `http://localhost:8080/orders/table/${tableNumber}`
      );

      if (res.status === 404) {
        alert("No active order found. Click Start Order.");
        return;
      }

      const data = await res.json();

      setOrder(data);
      setOrderId(data.id);
      setWaiterId(data.waiterId ? String(data.waiterId) : "");

      if (data.items) {
        setPlacedItems(
          data.items
            .filter(i => i.status !== "SERVED" && i.status !== "CANCELLED")
            .map(i => ({
              id: i.id,
              menuCode: i.menuItem?.menuCode,
              itemName: i.itemName,
              quantity: i.quantity,
              status: i.status,
              comment: i.comment || "",
            }))
        );
      }
      else{
        setPlacedItems([]);
      }
      setCart([]);
    } catch (err) {
      console.error("Error loading order", err);
    }
  };

  const startOrder = async () => {
  if (!tableNumber) {
    alert("Please select a table");
    return;
  }

  if (!waiterId) {
    alert("Please select waiter");
    return;
  }

  try {
    const createRes = await apiFetch("http://localhost:8080/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderType: "DINE_IN",
        tableNumber: Number(tableNumber),
        waiterId: Number(waiterId)
      }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      alert(errText || "Failed to start order");
      return;
    }

    const data = await createRes.json();

    setOrder(data);
    setOrderId(data.id);
    setWaiterId(data.waiterId ? String(data.waiterId) : "");

    alert("Order started");

  } catch (err) {
    console.error("Error starting order", err);
  }
};


  // const loadOrder = async () => {
  //   if(!tableNumber){
  //     alert("Please select a table");
  //     return;
  //   }
  //   try {
  //     const res = await apiFetch(
  //       `http://localhost:8080/orders/table/${tableNumber}`
  //     );

  //     let data;

  //     if (res.status === 404) {
  //         if (!waiterId) {
  //             alert("Please select waiter");
  //             return;
  //       }
  //       const createRes = await apiFetch("http://localhost:8080/orders", {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({
  //           orderType: "DINE_IN",
  //           tableNumber: Number(tableNumber),
  //           waiterId: Number(waiterId)
  //         }),
  //       });

  //       data = await createRes.json();
  //     } else {
  //       const data = await res.json();
  //       setOrder(data)
  //       setOrderId(data.id)
  //       setWaiterId(data.waiterId ? String(data.waiterId): "");
  //       return;
  //     }

  //     setOrder(data);
  //     setOrderId(data.id);

  //     if(data.items){
  //       setCart(
  //         data.items
  //         .filter(i=> i.status !=="SERVED" && i.status !=="CANCELLED")
  //         .map(i=> ({
  //           id: i.id,
  //           menuCode: i.menuItem?.menuCode,
  //           itemName: i.itemName,
  //           quantity: i.quantity,
  //           status: i.status
  //         }))
  //       );
  //     }
  //     fetchTables();

  //   } catch (err) {
  //     console.error("Error loading orders",err);
  //   }
  // };

  // const addItem = async () => {
  //   await apiFetch(`http://localhost:8080/orders/${orderId}/items`, {
  //     method: "POST",
  //     headers: {
  //       "Content-Type": "application/json",
  //     },
  //     body: JSON.stringify({
  //       addItemRequests: [
  //         {
  //           menuCode: selectedItem,
  //           quantity: Number(quantity),
  //         },
  //       ],
  //     }),
  //   });

  //   await loadOrder();
  //   setQuantity(1);
  //   setSearchTerm("");
  //   setSelectedItem("");
  //   setFilteredMenu([]);
  // };

      const addItem = () => {
  if (!selectedItem) {
    alert("Select item");
    return;
  }

  const normalizedComment = itemComment.trim();

  const existing = cart.find(
    c =>
      c.menuCode === selectedItem &&
      (c.comment || "").trim().toLowerCase() === normalizedComment.toLowerCase()
  );

  if (existing) {
    setCart(cart.map(c =>
      c.menuCode === selectedItem &&
      (c.comment || "").trim().toLowerCase() === normalizedComment.toLowerCase()
        ? { ...c, quantity: c.quantity + Number(quantity) }
        : c
    ));
  } else {
    setCart([
      ...cart,
      {
        menuCode: selectedItem,
        itemName: searchTerm,
        quantity: Number(quantity),
        comment: normalizedComment,
      }
    ]);
  }

  setQuantity(1);
  setSearchTerm("");
  setSelectedItem("");
  setItemComment("");
  setFilteredMenu([]);
};

    //   const placeOrder = async () => {
    //   try {
    //     await apiFetch(`http://localhost:8080/orders/${orderId}/items`, {
    //       method: "POST",
    //       headers: {
    //         "Content-Type": "application/json",
    //       },
    //       body: JSON.stringify({
    //         addItemRequests: cart.map(item => ({
    //           menuCode: item.menuCode,
    //           quantity: item.quantity
    //         }))
    //       }),
    //     });

    //     setCart([]); // clear cart
    //     await loadOrder(); // refresh order

    //   } catch (err) {
    //     console.error("Place order failed", err);
    //   }
    // };

    const placeOrder = async () => {
  try {
    console.log("PLACE ORDER CLICKED");
    console.log("orderId:", orderId);
    console.log("cart:", cart);

    const currentOrderId = orderId?.id || orderId;

    if (!currentOrderId) {
      alert("Please click Start Order first");
      return;
    }

    if (!cart || cart.length === 0) {
      alert("Cart is empty");
      return;
    }

    const res = await apiFetch(`http://localhost:8080/orders/${currentOrderId}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        addItemRequests: cart.map(item => ({
          menuCode: item.menuCode,
          quantity: item.quantity,
          comment: item.comment || "",
        })),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      alert(errText || "Failed to place order");
      return;
    }

    setCart([]);

    await loadOrder();   // refresh placedItems, not cart
    await fetchTables();

    alert("Order placed successfully");

  } catch (err) {
    console.error("Place order failed", err);
    alert("Place order failed");
  }
};

  // const deleteItem = async (itemId) => {
  //   await apiFetch(`http://localhost:8080/orders/items/${itemId}`, {
  //     method: "DELETE",
  //   });
  //   loadOrder();
  // };

//   const deleteItem = async (orderItemId) => {
//   try {
//     await apiFetch(
//       `http://localhost:8080/orders/items/${orderItemId}/cancel?quantity=${quantity}`,
//       {
//         method: "PUT",
//       }
//     );

//     await loadOrder();
//   } catch (err) {
//     console.error("Cancel failed", err);
//   }
// };


const deleteItem = async (orderItemId) => {

  const qty = prompt("Enter quantity to delete:");

  if (!qty || qty <= 0) {
    alert("Please enter valid quantity");
    return;
  }

  try {

    await apiFetch(
      `http://localhost:8080/orders/items/${orderItemId}/cancel?quantity=${qty}`,
      {
        method: "PUT",
      }
    );

    alert("Item deleted successfully");

  } catch (error) {

    console.error("DELETE ERROR:", error);

    alert("Error deleting item");

    return;
  }

  // 🔥 outside catch block
  try {

    fetchOrderDetails(selectedTableId);

  } catch (err) {

    console.error("REFRESH ERROR:", err);

  }
};

// const deleteItem = async (orderItemId) => {
//   const qty = prompt("Enter quantity to delete:");

//   if (!qty || qty <= 0) {
//     alert("Please enter valid quantity");
//     return;
//   }

//   try {
//     await axios.put(
//       `http://localhost:8080/orders/items/${orderItemId}/cancel?qty=${qty}`
//     );

//     alert("Item deleted successfully");
//     fetchOrderDetails(selectedTableId); // reload order
//   } catch (error) {
//     alert(error.response?.data || "Error deleting item");
//   }
// };

  const deleteAllItem = async (itemId, quantity) => {
  try {
    await apiFetch(
      `http://localhost:8080/orders/items/${itemId}/cancel?quantity=${quantity}`,
      {
        method: "PUT",
      }
    );

    await loadOrder();
  } catch (err) {
    console.error("Cancel failed", err);
  }
};

  const generateBillHTML = (finalAmount) => {
    return `
      <html>
        <body style="font-family: Arial; padding:20px;">
          <h1 style="text-align:center;">Spice Garden</h1>
          <p>Order ID: ${orderId}</p>
          <p>Table: ${tableNumber}</p>

          <table border="1" width="100%" cellspacing="0" cellpadding="5">
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
            ${order.items
              .map(
                (item) => `
              <tr>
                <td>${item.itemName}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price}</td>
                <td>₹${item.price * item.quantity}</td>
              </tr>
            `
              )
              .join("")}
          </table>

          <h3>Subtotal: ₹${order.totalAmount}</h3>
          <h3>Discount: ${discount}%</h3>
          <h2>Final: ₹${finalAmount}</h2>
        </body>
      </html>
    `;
  };

  const updateQuantity = async (itemId, newQty) => {
  if (newQty < 1) return;

  try {
    await apiFetch(`http://localhost:8080/orders/items/${itemId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        quantity: newQty,
      }),
    });

    loadOrder(); // refresh UI
  } catch (err) {
    console.error("Update failed", err);
  }
};

  const generateBill = async () => {
    try {
      const res = await apiFetch(
        `http://localhost:8080/orders/${orderId}/bill?discount=${discount}`,
        { method: "PUT" }
      );

      const data = await res.json();

      setFinalTotal(data.finalAmount);
      setBillGenerated(true);
      setShowMessage(true);

      printBill(data);

      //const win = window.open("", "_blank", "width=400,height=600");

      // if (!win) {
      //   alert("Please allow popups");
      //   return;
      // }

      // win.document.write(generateBillHTML(data.finalAmount));
      // win.document.close();

      // setTimeout(() => win.print(), 500);
      setTimeout(() => setShowMessage(false), 3000);
    } catch (err) {
      console.error("Bill error:", err);
    }
  };

// const markAsPaid = async (orderId) => {
//   try {
//     await fetch(
//       `http://localhost:8080/orders/${orderId}/pay?paymentMode=${paymentMode}`,
//       {
//         method: "PUT",
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("token")}`
//         }
//       }
//     );

//     alert("Payment successful");
//     // refresh orders

//   } catch (err) {
//     console.error(err);
//   }
// };

  const payBill = async () => {
    await apiFetch(`http://localhost:8080/orders/${orderId}/pay`, {
      method: "PUT",
    });

    alert("Payment successful");
    setOrder(null);
    setOrderId(null);
    setFinalTotal(null);
    fetchTables();
  };

  const fetchReport = async () => {
  if (!startDate || !endDate) {
    alert("Select both dates");
    return;
  }



  try {
    const res = await apiFetch(
      `http://localhost:8080/orders/reports/sales` +
    `?startDate=${startDate}` +
    `&endDate=${endDate}` +
    `&reportType=${reportType}` +
    `&paymentStatus=${paymentStatusFilter}` +
    `&paymentMode=${paymentModeFilter}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        }
      }
    );

    const data = await res.json();
    setReport(data);

  } catch (err) {
    console.error(err);
  }
};

  const handlePayment = async () => {
  try {
    if (!paymentMode) {
      alert("Select payment mode");
      return;
    }

    const payload = {
      paymentMode: paymentMode === "OTHERS" ? otherDetails : paymentMode,
    };

    await apiFetch(`http://localhost:8080/orders/${orderId}/pay`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    setShowPaymentModal(false);
    alert("Payment successful");

    // reset order
    setOrder(null);
    setCart([]);

  } catch (err) {
    console.error("Payment failed", err);
  }
};

  const downloadReport = async () => {
  if (!selectedDate) {
    alert("Please select a date");
    return;
  }

  try {
    const res = await apiFetch(
      `http://localhost:8080/orders/reports/sales?date=${selectedDate}`,
      {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        }
      }
    );

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sales_report.xlsx";
    a.click();

  } catch (err) {
    console.error("Download failed", err);
  }
};

const fetchWaiters = async () => {
  try {
    const res = await apiFetch("http://localhost:8080/waiters");

    if (!res.ok) {
      throw new Error("Failed to fetch waiters");
    }

    const data = await res.json();
    setWaiters(Array.isArray(data)?data:[]);
  } catch (err) {
    console.error("Error fetching waiters:", err);
    setWaiters([]);
  }
};


const printBill = (order) => {
  if (!order) {
    alert("Bill data not available");
    return;
  }

  const subtotal = Number(order.totalAmount || 0);
  //const discountPercent = Number(order.discount || 0);
  const discount = Number(order.discount || 0);
  const taxAmount = Number(order.taxAmount || 0);
  const finalAmount = Number(order.finalAmount || 0);

  const billWindow = window.open("", "_blank", "width=400,height=600");

  if (!billWindow) {
    alert("Popup blocked. Please allow popups.");
    return;
  }

  billWindow.document.open();

  billWindow.document.write(`
    <html>
      <head>
        <title>Bill</title>
        <style>
          body {
            font-family: monospace;
            width: 80mm;
            margin: 0;
            padding: 8px;
            font-size: 12px;
            background: white;
            color: black;
          }

          .center { text-align: center; }
          .bold { font-weight: bold; }
          .line {
            border-top: 1px dashed #000;
            margin: 6px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            gap: 8px;
          }
          .item-name { width: 45%; }
          .qty { width: 15%; text-align: center; }
          .amount { width: 25%; text-align: right; }

          @media print {
            button { display: none; }
            body { background: white; color: black; }
          }
        </style>
      </head>

      <body>
        <div class="center">
          <h2>Spice Garden</h2>
          <div>Shop No. 12, Mumbai</div>
          <div>GSTIN: 27ABCDE1234F1Z5</div>
        </div>

        <div class="line"></div>

        <div>Bill No: ${order.billNumber}</div>
        <div>Date: ${new Date().toLocaleString()}</div>
        <div>Table: ${order.tableNumber}</div>
        <div>Waiter: ${order.waiterName || "N/A"}</div>

        <div class="line"></div>

        <div class="row bold">
          <div class="item-name">Item</div>
          <div class="qty">Qty</div>
          <div class="amount">Amt</div>
        </div>

        <div class="line"></div>

        ${(order.items || []).map(item => `
          <div class="row">
            <div class="item-name">${item.itemName}</div>
            <div class="qty">${item.quantity}</div>
            <div class="amount">₹${(Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)}</div>
          </div>
        `).join("")}

        <div class="line"></div>

        <div class="row">
          <div>Subtotal</div>
          <div>₹${subtotal.toFixed(2)}</div>
        </div>

        <div class="row">
          <div>Discount</div>
          <div>-₹${discount.toFixed(2)}</div>
        </div>

        <div class="row">
          <div>GST</div>
          <div>₹${taxAmount.toFixed(2)}</div>
        </div>

        <div class="row bold">
          <div>Total</div>
          <div>₹${finalAmount.toFixed(2)}</div>
        </div>

        <div class="line"></div>

        <div class="center bold">
          Thank You! Visit Again
        </div>

        <br />

        <div class="center">
          <button onclick="window.print()">Print Bill</button>
        </div>
      </body>
    </html>
  `);

  billWindow.document.close();
};

  const fetchBillReport = async () => {
  if (!startDate || !endDate) {
    alert("Please select date range");
    return;
  }

  const res = await apiFetch(
    `http://localhost:8080/orders/reports/bills?startDate=${startDate}&endDate=${endDate}`
  );

  const data = await res.json();
  setBillReports(data);
  };

  const viewKots = async (orderId) => {
  try {

    const res = await apiFetch(
      `http://localhost:8080/orders/${orderId}/kots`
    );

    if (!res.ok) {
      const err = await res.text();
      alert(err || "Failed to fetch KOTs");
      return;
    }

    const data = await res.json();

    console.log("KOTS:", data);

    setSelectedKots(Array.isArray(data) ? data : []);
    setShowKotModal(true);

  } catch (err) {
    console.error("Fetch KOT failed", err);
  }
};

const downloadBillReportExcel = () => {
  if (!billReports || billReports.length === 0) {
    alert("No report data to download");
    return;
  }

  const excelData = billReports.map((row) => ({
    "Bill Time": row.billGeneratedAt
      ? new Date(row.billGeneratedAt).toLocaleString()
      : "N/A",
    "Bill Number": row.billNumber || "N/A",
    "Table Number": row.tableNumber || "N/A",
    "Waiter Name": row.waiterName || "N/A",
    "Bill Total": Number(row.billTotal || 0).toFixed(2),
    "Payment Mode": row.paymentMode || "N/A",
    "Order ID": row.orderId,
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Bill Report");

  XLSX.writeFile(
    workbook,
    `Bill_Report_${startDate}_to_${endDate}.xlsx`
  );
};

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-extrabold text-black">
            Spice Garden
          </h1>

          <button
            onClick={() => {
              sessionStorage.removeItem("user");
              window.location.reload();
            }}
            className="text-red-500"
          >
            Logout
          </button>
        </div>

        {/* TABS */}
        <div className="flex gap-3 mb-6 border-b pb-3">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-t-lg font-medium ${
                activeTab === tab.key
                  ? "bg-white border border-b-0 shadow text-blue-600"
                  : "text-gray-600 hover:text-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />

        <button onClick={fetchBillReport}>
          Generate Report
        </button>

        <table className="w-full border mt-4">
          <thead>
            <tr>
              <th>Time</th>
              <th>Bill No</th>
              <th>Table</th>
              <th>Waiter</th>
              <th>Total</th>
              <th>Payment Mode</th>
              <th>KOTs</th>
            </tr>
          </thead>

          <tbody>
            {billReports.map((row) => (
              <tr key={row.orderId}>
                <td>{new Date(row.billGeneratedAt).toLocaleString()}</td>
                <td>{row.billNumber}</td>
                <td>{row.tableNumber}</td>
                <td>{row.waiterName}</td>
                <td>₹{row.billTotal}</td>
                <td>{row.paymentMode}</td>
                <td>
                  <button onClick={() => viewKots(row.orderId)}>
                    View KOTs
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table> */}

        {/* ORDERS TAB */}
        {activeTab === "orders" && ( role==="WAITER" || role==="ADMIN") &&(
          <>
            <div className="bg-white p-4 rounded-2xl shadow mb-6">
              <h2 className="text-2xl font-extrabold text-black">Enter Table</h2>
              <select
              className="border p-2 rounded mr-2"
              value={tableNumber || ""}
              onChange={(e) => setTableNumber(e.target.value)}
            >
              <option value="">Select Table</option>

              {tables.map((table) => (
                <option
                  key={table.tableNumber}
                  value={table.tableNumber}
                >
                  Table {table.tableNumber} ({table.capacity})
                  {table.occupied ? "(Occupied)" : "(Available)"}
                </option>
              ))}
            </select>

            <select
              className="border p-2 rounded mr-2"
              value={waiterId}
              onChange={(e) => setWaiterId(e.target.value)}
            >
              <option value="">Select Waiter</option>
              {waiters.map((w)=>(
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>

            <button 
            onClick={startOrder}
            className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50">
              Start Order
            </button>

              {/* <p className="text-sm text-gray-500 mt-1">
                Select an available table (occupied tables are disabled)
              </p> */}

              {/* <button
                className="bg-blue-500 text-white px-4 py-2 rounded"
                onClick={loadOrder}
              >
                Load Order
              </button> */}
            </div>

            {!orderId && (
              <p className="text-red-500 mb-4">
                ⚠️ Please load or create an order first
              </p>
            )}

            <div className="grid grid-cols-2 gap-6">

              {/* LEFT */}
              <div className="bg-white p-4 rounded-2xl shadow">
                <h2 className="text-xl font-extrabold text-black">Add Item</h2>

                <div className="relative">
                  <input
                    className="border p-2 w-full mb-2"
                    placeholder="Search item..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  {searchTerm && filteredMenu.length > 0 && (
                    <div className="absolute bg-white border w-full max-h-40 overflow-y-auto rounded shadow z-10">
                      {filteredMenu.map((item) => (
                        <div
                          key={item.menuCode}
                          className="p-2 hover:bg-gray-100 cursor-pointer"
                          onClick={() => {
                            setSelectedItem(item.menuCode);
                            setSearchTerm(item.itemName);
                            setFilteredMenu([]);
                          }}
                        >
                          {item.itemName} (₹{item.price})
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                  <h2 className="text-xl font-extrabold text-black"> Quantity </h2>
                <input
                  className="border p-2 w-full mb-3"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />

                <input
                  type="text"
                  value={itemComment}
                  onChange={(e) => setItemComment(e.target.value)}
                  placeholder="Comment e.g. less spicy, no onion"
                  className="border p-2 w-full mb-3"
                />

                <button
                  className="bg-green-500 text-white px-4 py-2 rounded w-full"
                  onClick={addItem}
                  //disabled={!orderId}
                >
                  Add Item
                </button>
              </div>

              {/* RIGHT */}
              <div className="bg-white p-4 rounded-2xl shadow">
                <h2 className="text-xl font-extrabold text-black">Order Items</h2>

                <div className="bg-yellow-100 p-3 rounded mb-3">
                <h3 className="font-semibold">Cart (Not sent to kitchen)</h3>

                {cart.length === 0 ? (
                  <p>No items in cart</p>
                ) : (
                  cart.map((item, idx) => (
                    <p key={idx}>
                      {item.itemName} x {item.quantity}
                    </p>
                  ))
                )}
              </div>

              <button
                className="bg-blue-600 text-white px-4 py-2 rounded w-full mt-3"
                onClick={placeOrder}
                //disabled={!cart.length || !orderId}
              >
                PLACE ORDER
              </button>

                {!order || order.items.length === 0 ? (
                  <p>No items</p>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b">
                        <th className="py-2">Item</th>
                        <th className="py-2 text-center">Qty</th>
                        <th className="py-2 text-right">Price</th>
                        <th className="py-2 text-right">Total</th>
                        <th className="py-2 text-center">Remove one Qty</th>
                        <th className="py-2 text-center">Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item) => (
                        <tr key={item.id} className="border-b">
                          <td className="py-2">{item.itemName}</td>
                          <td className="py-2 text-center">
                            <div className="flex items-center justify-center gap-2">              
                            {/* <button
                              className="bg-gray-200 px-2 rounded"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              -
                            </button> */}

                            <span>{item.quantity}</span>

                            {/* <button
                              className="bg-gray-200 px-2 rounded"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            >
                              +
                            </button> */}
                          </div>
                          </td>
                          <td className="py-2 text-right">₹{item.price}</td>
                          <td className="py-2 text-right">
                            ₹{item.price * item.quantity}
                          </td>
                          <td className="py-2 text-center">
                            <button
                              className="text-red-500"
                              onClick={() => deleteItem(item.id)}
                            >
                              Delete
                            </button>
                          </td>
                          <td className="py-2 text-center">
                            <button
                              className="text-red-500"
                              onClick={() => deleteAllItem(item.id, item.quantity)}
                            >
                              Delete All
                            </button>
                          </td>

                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                <h3 className="mt-4">
                  Subtotal: ₹{order?.totalAmount || 0}
                </h3>

                <input
                  className="border p-2 w-full mt-3"
                  placeholder="Discount %"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />

                <button
                  className="bg-purple-500 text-white px-4 py-2 rounded w-full mt-3"
                  onClick={generateBill}
                >
                  Generate Bill
                </button>

                {finalTotal && (
                  <h2 className="text-xl font-extrabold text-black">
                    Final: ₹{finalTotal}
                  </h2>
                )}
                {/* {
                 <select
                  value={paymentModes[order.id]||"CASH"}
                  onChange={(e) => setPaymentModes({
                    ...paymentModes,
                    [orderId]:e.target.value
                  })}
                  className="border p-2 rounded mr-2"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                </select> } */}

                {showPaymentModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                  
                  <div className="bg-white p-6 rounded-xl w-96">
                    
                    <h2 className="text-xl font-bold mb-4">Select Payment Mode</h2>

                    {/* Payment Options */}
                    <div className="flex flex-col gap-2 mb-4">

                      {["CASH", "UPI", "CARD", "OTHERS"].map((mode) => (
                        <label key={mode} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="payment"
                            value={mode}
                            checked={paymentMode === mode}
                            onChange={(e) => setPaymentMode(e.target.value)}
                          />
                          {mode}
                        </label>
                      ))}

                    </div>

                    {/* Others Input */}
                    {paymentMode === "OTHERS" && (
                      <input
                        type="text"
                        placeholder="Enter details"
                        className="w-full border p-2 rounded mb-4"
                        value={otherDetails}
                        onChange={(e) => setOtherDetails(e.target.value)}
                      />
                    )}

                    {/* Buttons */}
                    <div className="flex justify-end gap-2">
                      <button
                        className="px-4 py-2 bg-gray-400 rounded"
                        onClick={() => setShowPaymentModal(false)}
                      >
                        Cancel
                      </button>

                      <button
                        className="px-4 py-2 bg-green-600 text-white rounded"
                        onClick={handlePayment}
                      >
                        Confirm Pay
                      </button>
                    </div>
                  </div>
                </div>
              )}

              
              

                <button
                  onClick={()=>setShowPaymentModal(true)}
                  disabled={!billGenerated}
                  className="bg-green-600 text-white px-4 py-2 rounded w-full mt-3"
                >
                  Pay
                </button>
              </div>

            </div>
          </>

          
        )}

      {activeTab === "reports" && (
  <div className="p-6">

    <h1 className="text-3xl text-black font-bold mb-6">
      Reports
    </h1>

    <div className="mt-6 bg-white p-4 rounded-xl shadow">

      <div className="flex gap-4 mb-4">
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="border p-2 rounded"
        />

        <button
          type="button"
          onClick={fetchBillReport}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Generate Report
        </button>

        <button
          type="button"
          onClick={downloadBillReportExcel}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Download Excel
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse border text-sm">

          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Time</th>
              <th className="border p-2">Bill No</th>
              <th className="border p-2">Table</th>
              <th className="border p-2">Waiter</th>
              <th className="border p-2">Total</th>
              <th className="border p-2">Payment Mode</th>
              <th className="border p-2">KOTs</th>
            </tr>
          </thead>

          <tbody>
            {billReports.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="border p-4 text-center"
                >
                  No reports found
                </td>
              </tr>
            ) : (
              billReports.map((row) => (
                <tr key={row.orderId}>
                  <td className="border p-2">
                    {new Date(row.billGeneratedAt).toLocaleString()}
                  </td>

                  <td className="border p-2">
                    {row.billNumber}
                  </td>

                  <td className="border p-2">
                    {row.tableNumber}
                  </td>

                  <td className="border p-2">
                    {row.waiterName}
                  </td>

                  <td className="border p-2">
                    ₹{Number(row.billTotal || 0).toFixed(2)}
                  </td>

                  <td className="border p-2">
                    {row.paymentMode}
                  </td>

                  <td className="border p-2">
                    <button
                      onClick={() => viewKots(row.orderId)}
                      className="bg-purple-600 text-white px-3 py-1 rounded text-xs"
                    >
                      View KOTs
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>
    </div>
  </div>
)}
{showKotModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">

    <div className="bg-white w-[700px] max-h-[80vh] overflow-y-auto rounded-xl p-6">

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-black font-bold">
          KOT Details
        </h2>

        <button
          onClick={() => setShowKotModal(false)}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Close
        </button>
      </div>

      {selectedKots.map((kot, index) => (
        <div
          key={index}
          className="border rounded-lg p-4 mb-4"
        >
          <div className="flex justify-between mb-2">
            <div>
              <b>{kot.kotNumber}</b>
            </div>

            <div>
              {kot.kitchen}
            </div>
          </div>

          <div className="text-sm text-gray-600 mb-3">
            {new Date(kot.createdAt).toLocaleString()}
          </div>

          <table className="w-full border-collapse border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Item</th>
                <th className="border p-2">Qty</th>
                <th className="border p-2">Comment</th>
                <th className="border p-2">Status</th>
              </tr>
            </thead>

            <tbody>
              {kot.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="border p-2">
                    {item.itemName}
                  </td>

                  <td className="border p-2 text-center">
                    {item.quantity}
                  </td>

                  <td className="border p-2">
                    {item.comment || "-"}
                  </td>

                  <td className="border p-2">
                    {item.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  </div>
)}



        {/* <div className="mt-6 bg-white p-4 rounded-xl shadow">
  <h2 className="text-xl text-black font-bold mb-4">Bill Report</h2>

  <div className="flex gap-4 mb-4">
    <input
      type="date"
      value={startDate}
      onChange={(e) => setStartDate(e.target.value)}
      className="border p-2 rounded"
    />

    <input
      type="date"
      value={endDate}
      onChange={(e) => setEndDate(e.target.value)}
      className="border p-2 rounded"
    />

    <button
      onClick={fetchBillReport}
      className="bg-blue-600 text-white px-4 py-2 rounded"
    >
      Generate Report
    </button>

    <button
      type="button"
      onClick={downloadBillReportExcel}
      className="bg-green-600 text-white px-4 py-2 rounded"
    >
      Download Excel
    </button>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full border-collapse border text-sm">
      <thead className="bg-gray-100">
        <tr>
          <th className="border p-2 text-left">Time</th>
          <th className="border p-2 text-left">Bill No</th>
          <th className="border p-2 text-left">Table</th>
          <th className="border p-2 text-left">Waiter</th>
          <th className="border p-2 text-right">Bill Total</th>
          <th className="border p-2 text-left">Payment Mode</th>
          <th className="border p-2 text-center">KOTs</th>
        </tr>
      </thead>

      <tbody>
        {billReports.length === 0 ? (
          <tr>
            <td colSpan="7" className="border p-4 text-center text-gray-500">
              No bills found
            </td>
          </tr>
        ) : (
          billReports.map((row) => (
            <tr key={row.orderId} className="hover:bg-gray-50">
              <td className="border p-2">
                {row.billGeneratedAt
                  ? new Date(row.billGeneratedAt).toLocaleString()
                  : "N/A"}
              </td>

              <td className="border p-2 font-medium">
                {row.billNumber || "N/A"}
              </td>

              <td className="border p-2">
                {row.tableNumber}
              </td>

              <td className="border p-2">
                {row.waiterName || "N/A"}
              </td>

              <td className="border p-2 text-right font-semibold">
                ₹{Number(row.billTotal || 0).toFixed(2)}
              </td>

              <td className="border p-2">
                {row.paymentMode || "N/A"}
              </td>

              <td className="border p-2 text-center">
                <button
                  onClick={() => viewKots(row.orderId)}
                  className="bg-purple-600 text-white px-3 py-1 rounded text-xs"
                >
                  View KOTs
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
</div>

{showKotModal && (
  <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">

    <div className="bg-white w-[700px] max-h-[80vh] overflow-y-auto rounded-xl p-6">

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-black font-bold">
          KOT Details
        </h2>

        <button
          onClick={() => setShowKotModal(false)}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Close
        </button>
      </div>

      {selectedKots.map((kot, index) => (
        <div
          key={index}
          className="border rounded-lg p-4 mb-4"
        >
          <div className="flex justify-between mb-2">
            <div>
              <b>{kot.kotNumber}</b>
            </div>

            <div>
              {kot.kitchen}
            </div>
          </div>

          <div className="text-sm text-gray-600 mb-3">
            {new Date(kot.createdAt).toLocaleString()}
          </div>

          <table className="w-full border-collapse border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Item</th>
                <th className="border p-2">Qty</th>
                <th className="border p-2">Comment</th>
                <th className="border p-2">Status</th>
              </tr>
            </thead>

            <tbody>
              {kot.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="border p-2">
                    {item.itemName}
                  </td>

                  <td className="border p-2 text-center">
                    {item.quantity}
                  </td>

                  <td className="border p-2">
                    {item.comment || "-"}
                  </td>

                  <td className="border p-2">
                    {item.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  </div>
)} */}

            {activeTab === "tables" && (
            <div className="bg-white p-4 rounded-2xl shadow">
              <h2 className="text-xl font-semibold text-black mb-4">Table Status</h2>

              <div className="grid grid-cols-5 gap-4">
                {tables.map((table) => (
                  <div
                    key={table.id}
                    className={`p-4 rounded-xl text-center font-bold text-white ${
                      table.occupied ? "bg-red-500" : "bg-green-500"
                    }`}
                  >
                    <p>Table {table.tableNumber}</p>
                    <p className="text-sm">
                      {table.occupied ? "Occupied" : "Available"}
                    </p>
                    <p className="text-xs">Seats: {table.capacity}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        {activeTab === "users" && <CreateUser />}

        {activeTab === "kitchen" && (role==="CHEF" || role==="ADMIN") && (<Kitchen />)}
        {activeTab === "ready" && <ReadyOrders />}
        {activeTab === "menu" && <MenuAdmin />}
      </div>
    </div>
  );
}

export default Home;