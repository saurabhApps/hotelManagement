import { useState, useEffect } from "react";
import { apiFetch } from "./api";

function MenuAdmin() {
  const [itemName, setItemName] = useState("");
  const [price, setPrice] = useState("");
  const [menuCode, setMenuCode] = useState("");
  const [menuList, setMenuList] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [kitchen, setKitchen] = useState("");

  // 🔥 FETCH MENU
  const fetchMenu = async () => {
    try {
      const res = await apiFetch("http://localhost:8080/menu");
      const data = await res.json();
      setMenuList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching menu:", err);
      setMenuList([]);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  // 🔥 ADD MENU ITEM
  const addMenuItem = async () => {
    try {
      const res = await apiFetch("http://localhost:8080/menu/addNewItem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          itemName,
          price: Number(price),
          menuCode,
          kitchen,
        }),
      });

      const message = await res.text();

      if (!res.ok) {
        alert(message);
        return;
      }

      alert("Menu item added successfully");

      setItemName("");
      setPrice("");
      setMenuCode("");
      setKitchen("");

      fetchMenu(); // 🔥 refresh list

    } catch (err) {
      console.error(err);
      alert("Server error");
    }
  };

  // 🔥 DELETE
  const deleteMenuItem = async (menuCode) => {
    try {
      const res = await apiFetch(`http://localhost:8080/menu/${menuCode}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const msg = await res.text();
        alert(msg);
        return;
      }

      fetchMenu();

    } catch (err) {
      console.error(err);
    }
  };

  // 🔥 UPDATE
  const updateMenuItem = async () => {
    try {
      const res = await apiFetch(
        `http://localhost:8080/menu/${editingItem.menuCode}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingItem),
        }
      );

      const msg = await res.text();

      if (!res.ok) {
        alert(msg);
        return;
      }

      setEditingItem(null);
      fetchMenu();

    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        📋 Menu Management
      </h1>

      {/* ADD FORM */}
      <div className="bg-white p-6 rounded-xl shadow max-w-md mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Add Menu Item</h2>

        <input
          className="border p-2 w-full mb-3"
          placeholder="Menu Code"
          value={menuCode || ""}
          onChange={(e) => setMenuCode(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-3"
          placeholder="Item Name"
          value={itemName || ""}
          onChange={(e) => setItemName(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-3"
          type="number"
          placeholder="Price"
          value={price || ""}
          onChange={(e) => setPrice(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-3"
          placeholder="Kitchen"
          value={kitchen || ""}
          onChange={(e) => setKitchen(e.target.value)}
        />

        <button
          className="bg-black text-white px-4 py-2 rounded w-full"
          onClick={addMenuItem}
        >
          Add Menu Item
        </button>
      </div>

      {/* MENU TABLE */}
      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Menu List</h2>

        {menuList.length === 0 ? (
          <p>No menu items</p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Code</th>
                <th className="p-2">Name</th>
                <th className="p-2">Price</th>
                <th className="p-2">Kitchen</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>

            <tbody>
              {menuList.map((item) => (
                <tr key={item.menuCode} className="border-b">

                  {/* CODE */}
                  <td className="p-2">{item.menuCode}</td>

                  {/* NAME */}
                  <td className="p-2">
                    {editingItem?.menuCode === item.menuCode ? (
                      <input
                        value={editingItem.itemName}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            itemName: e.target.value,
                          })
                        }
                      />
                    ) : (
                      item.itemName
                    )}
                  </td>

                  {/* PRICE */}
                  <td className="p-2">
                    {editingItem?.menuCode === item.menuCode ? (
                      <input
                        type="number"
                        value={editingItem.price}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            price: e.target.value,
                          })
                        }
                      />
                    ) : (
                      `₹${item.price}`
                    )}
                  </td>

                  {/* ACTIONS */}
                  <td className="p-2 flex gap-2">

                    {editingItem?.menuCode === item.menuCode ? (
                      <>
                        <button
                          className="bg-green-500 text-white px-2 rounded"
                          onClick={updateMenuItem}
                        >
                          Save
                        </button>

                        <button
                          className="bg-gray-400 text-white px-2 rounded"
                          onClick={() => setEditingItem(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="bg-blue-500 text-white px-2 rounded"
                          onClick={() => setEditingItem(item)}
                        >
                          Edit
                        </button>

                        <button
                          className="bg-red-500 text-white px-2 rounded"
                          onClick={() => deleteMenuItem(item.menuCode)}
                        >
                          Delete
                        </button>
                      </>
                    )}

                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default MenuAdmin;