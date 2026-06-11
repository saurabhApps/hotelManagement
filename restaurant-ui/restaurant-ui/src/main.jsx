import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import Kitchen from "./Kitchen";
import "./index.css";
import { BrowserRouter } from "react-router-dom";

//import { BrowserRouter, Routes, Route } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);