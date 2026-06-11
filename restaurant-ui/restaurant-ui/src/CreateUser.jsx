import { useState } from "react";
import { apiFetch } from "./api";

export default function CreateUser() {
  const [form, setForm] = useState({
    username: "",
    password: "",
    role: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const validate = () => {
    if (!form.username.trim()) return "Username is required";
    if (form.password.length < 4) return "Password must be at least 4 characters";
    if (!form.role) return "Please select a role";
    return null;
  };

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const res = await apiFetch("http://localhost:8080/auth/register", {
        method: "POST",
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }

      setSuccess("User created successfully ✅");

      // reset form
      setForm({
        username: "",
        password: "",
        role: ""
      });

    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Create User</h2>


      {/* Error */}
      {error && <p className="text-red-500 mb-2">{error}</p>}

      {/* Success */}
      {success && <p className="text-green-600 mb-2">{success}</p>}

      {/* Username */}
      <input
        name="username"
        value={form.username}
        onChange={handleChange}
        placeholder="Username"
        className="w-full border p-2 mb-3 rounded"
      />

      {/* Password */}
      <input
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        placeholder="Password"
        className="w-full border p-2 mb-3 rounded"
      />

      {/* Role Dropdown */}
      <select
        name="role"
        value={form.role}
        onChange={handleChange}
        className="w-full border p-2 mb-4 rounded"
      >
        <option value="">Select Role</option>
        <option value="ADMIN">ADMIN</option>
        <option value="WAITER">WAITER</option>
        <option value="CHEF">CHEF</option>
      </select>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
      >
        Create User
      </button>
    </div>
  );
}