import ReadyOrders from "./ReadyOrders";
import { Routes,Route } from "react-router-dom";
import Home from "./Home";
import Kitchen from "./Kitchen";
import MenuAdmin from "./MenuAdmin";
import Layout from "./Layout";
import Login from "./login";
import { useState } from "react";

function App() {
  const [user , setUser] = useState(
    JSON.parse(sessionStorage.getItem("user"))
  );

  if(!user){
    return <Login onLogin={setUser} />;
  }

  return <Home user={user}/>;

  // return (
  //   <Routes>
  //     <Route path="/" element={<Layout />} >
  //       <Route index element = {<Home />} />
  //       <Route path="/kitchen" element={<Kitchen />} />
  //       <Route path="/ready" element={<ReadyOrders />} />
  //       <Route path="/menu" element={<MenuAdmin />} />
  //     </Route>
  // </Routes>
  // );
}

export default App;