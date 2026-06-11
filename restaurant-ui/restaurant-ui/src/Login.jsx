import { useState } from "react";
import { apiFetch } from "./api";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
  try{
  const res = await apiFetch("http://localhost:8080/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      username,
      password
    })
  });

  const data = await res.json();

  sessionStorage.setItem("token", data.token);
  sessionStorage.setItem("user", JSON.stringify({ role: data.role }));

  onLogin({ role: data.role });
}
catch(err){
  console.error("Login failed",err);
}
};

  return (

    

    <div className="flex justify-center items-center h-screen">
      <div className="p-6 border rounded shadow w-80">
        <h2 className="text-xl mb-4">Login</h2>
        <input
          className="border p-2 w-full mb-3"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          className="border p-2 w-full mb-3"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="bg-blue-500 text-white w-full py-2 rounded"
          onClick={handleLogin}
        >
          Login
        </button>
      </div>
    </div>
  );
}