import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { useEffect, useState } from "react";
import { apiFetch } from "../lib/api";

export function FirmLayout() {
  const { logout } = useAuth();
  const [firmName, setFirmName] = useState("");

  useEffect(() => {
    apiFetch<{ name: string }>("/api/firm/settings")
      .then((res) => setFirmName(res.name))
      .catch(() => {});
  }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <nav style={{ width: 200, borderRight: "1px solid #ccc", padding: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 20,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#2563EB",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 600,
            }}
          >
            {firmName.charAt(0).toUpperCase() || "F"}
          </div>
          <strong>{firmName || "Loading..."}</strong>
        </div>

        <ul
          style={{
            listStyle: "none",
            padding: 0,
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <li>
            <NavLink to="/firm/settings">Branding & Settings</NavLink>
          </li>
          <li>
            <NavLink to="/firm/sources">Knowledge Base</NavLink>
          </li>
          <li>
            <NavLink to="/firm/leads">Leads</NavLink>
          </li>
          <li>
            <NavLink to="/firm/embed-code">Embed Code</NavLink>
          </li>
          <li><NavLink to="/firm/password">Change Password</NavLink></li>
        </ul>
        <button onClick={logout} style={{ marginTop: 24 }}>
          Log out
        </button>
      </nav>
      <main style={{ flex: 1, padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}
