import { useState } from "react";

function Login({ setPage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const res = await fetch("http://localhost:5000/login", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ email, password }),
    });

    const data = await res.text();
    if (data === "success") setPage("editor");
    else alert("Invalid login");
  };

  return (
    <div className="container">
      <h2>Login</h2>
      <input placeholder="Email" onChange={e=>setEmail(e.target.value)} /><br/><br/>
      <input type="password" placeholder="Password" onChange={e=>setPassword(e.target.value)} /><br/><br/>
      <button onClick={login}>Login</button>
      <br/>
      <button onClick={()=>setPage("register")}>Register</button>
    </div>
  );
}

export default Login;