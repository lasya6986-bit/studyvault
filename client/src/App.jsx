import { useState } from "react";
import Register from "./Register";
import Login from "./Login";
import Documents from "./Documents";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [showRegister, setShowRegister] = useState(false);

  const handleLogin = (t) => {
    localStorage.setItem("token", t);
    setToken(t);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

 return (
  <div className="app">
    <div className="brand">
      <h1>StudyVault</h1>
      <p>Your personal PDF library</p>
    </div>

    {token ? (
      <Documents token={token} onLogout={handleLogout} />
    ) : (
      <>
        <div className="card">
          {showRegister ? <Register /> : <Login onLogin={handleLogin} />}
        </div>
        <p className="switch">
          {showRegister ? "Already have an account? " : "New here? "}
          <button className="link" onClick={() => setShowRegister(!showRegister)}>
            {showRegister ? "Login" : "Register"}
          </button>
        </p>
      </>
    )}
  </div>
);
}

export default App;