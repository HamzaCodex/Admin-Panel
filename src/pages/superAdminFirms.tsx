import { useEffect, useState } from "react";
import { useAuth } from "../lib/auth";
import { ApiError, apiFetch } from "../lib/api";
import { FirmRow } from "../components/FirmRow";

interface CreateFirmResult {
  tenant: {
    id: string;
    name: string;
    public_key: string;
  };
  allowedOrigins: string[];
  adminEmail: string;
  temporaryPassword: string;
  embedSnippet: string;
}

interface Firm {
  id: string;
  name: string;
  public_key: string;
  chatEnabled: boolean;
  createdAt: string;
  allowedOrigins: string[];
}

export function SuperAdminFirms() {
  const { logout } = useAuth();

  const [firms, setFirms] = useState<Firm[]>([]);
  const [firmsLoading, setFirmsLoading] = useState(true);
  const [firmsError, setFirmsError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [origins, setOrigins] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreateFirmResult | null>(null);

  async function loadFirms() {
    setFirmsLoading(true);
    setFirmsError(null);
    try {
      const res = await apiFetch<{ firms: Firm[] }>("/api/super-admin/firms");
      setFirms(res.firms);
    } catch (err) {
      setFirmsError(
        err instanceof ApiError ? err.message : "Failed to load firms",
      );
    } finally {
      setFirmsLoading(false);
    }
  }

  useEffect(() => {
    loadFirms();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const allowedOrigins = origins
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    setCreating(true);
    try {
      const res = await apiFetch<CreateFirmResult>("/api/super-admin/firms", {
        method: "POST",
        body: JSON.stringify({ name, contactEmail, allowedOrigins }),
      });
      setResult(res);
      setName("");
      setContactEmail("");
      setOrigins("");
      loadFirms();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to create firm");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div>
      <header>
        <h1>Firms</h1>
        <button onClick={logout}>Log out</button>
      </header>

      {result && (
        <div
          style={{ border: "2px solid black", padding: 16, marginBottom: 16 }}
        >
          <strong>Save this now — it will not be shown again.</strong>
          <p>
            Firm: {result.tenant.name} ({result.tenant.id})
          </p>
          <p>Public key: {result.tenant.public_key}</p>
          <p>Allowed origins: {result.allowedOrigins.join(", ")}</p>
          <p>Admin email: {result.adminEmail}</p>
          <p>Temporary password: {result.temporaryPassword}</p>
          <p>Embed snippet:</p>
          <pre>{result.embedSnippet}</pre>
          <button onClick={() => setResult(null)}>Dismiss</button>
        </div>
      )}

      <form onSubmit={handleCreate}>
        <h2>Create new firm</h2>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Firm name"
          required
        />
        <input
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="Contact email"
          type="email"
          required
        />
        <input
          value={origins}
          onChange={(e) => setOrigins(e.target.value)}
          placeholder="Allowed origins, comma-separated (e.g. https://firmsite.com)"
          required
        />
        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit" disabled={creating}>
          {creating ? "Creating..." : "Create firm"}
        </button>
      </form>

      <h2>Existing firms</h2>
      {firmsLoading ? (
        <p>Loading...</p>
      ) : firmsError ? (
        <p style={{ color: "red" }}>{firmsError}</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Public key</th>
              <th>Enabled</th>
              <th>Allowed origins</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {firms.map((f) => (
              <FirmRow key={f.id} firm={f} onChanged={loadFirms} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
