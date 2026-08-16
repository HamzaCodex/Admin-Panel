import { useState } from "react";
import { apiFetch, ApiError } from "../lib/api";

interface Firm {
  id: string;
  name: string;
  public_key: string;
  chatEnabled: boolean;
  createdAt: string;
  allowedOrigins: string[];
}

export function FirmRow({
  firm,
  onChanged,
}: {
  firm: Firm;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(firm.name);
  const [savingName, setSavingName] = useState(false);
  const [origins, setOrigins] = useState(firm.allowedOrigins.join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggleChatEnabled() {
    setError(null);
    try {
      await apiFetch(`/api/super-admin/firms/${firm.id}`, {
        method: "PATCH",
        body: JSON.stringify({ chatEnabled: !firm.chatEnabled }),
      });
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update");
    }
  }

  async function saveName() {
    if (!name.trim()) {
      setError("Name can't be empty");
      return;
    }
    setSavingName(true);
    setError(null);
    try {
      await apiFetch(`/api/super-admin/firms/${firm.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim() }),
      });
      setEditingName(false);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update");
    } finally {
      setSavingName(false);
    }
  }

  async function saveOrigins() {
    const allowedOrigins = origins
      .split(",")
      .map((o) => o.trim())
      .filter(Boolean);
    if (allowedOrigins.length === 0) {
      setError("At least one allowed origin is required");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await apiFetch(`/api/super-admin/firms/${firm.id}`, {
        method: "PATCH",
        body: JSON.stringify({ allowedOrigins }),
      });
      setEditing(false);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <td>
        {editingName ? (
          <>
            <input value={name} onChange={(e) => setName(e.target.value)} />
            <button onClick={saveName} disabled={savingName}>
              Save
            </button>
            <button
              onClick={() => {
                setEditingName(false);
                setName(firm.name);
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            {firm.name}{" "}
            <button onClick={() => setEditingName(true)}>Edit</button>
          </>
        )}
      </td>
      <td>{firm.public_key}</td>
      <td>
        <input
          type="checkbox"
          checked={firm.chatEnabled}
          onChange={toggleChatEnabled}
        />
      </td>
      <td>
        {editing ? (
          <>
            <input
              value={origins}
              onChange={(e) => setOrigins(e.target.value)}
            />
            <button onClick={saveOrigins} disabled={saving}>
              Save
            </button>
            <button
              onClick={() => {
                setEditing(false);
                setOrigins(firm.allowedOrigins.join(", "));
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            {firm.allowedOrigins.join(", ") || "(none)"}{" "}
            <button onClick={() => setEditing(true)}>Edit</button>
          </>
        )}
      </td>
      <td>{new Date(firm.createdAt).toLocaleDateString()}</td>
      {error && <td style={{ color: "red" }}>{error}</td>}
    </tr>
  );
}
