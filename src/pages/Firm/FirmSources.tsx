import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "../../lib/api";
import { UrlChipInput } from "../../components/UrlChipInput";

interface Source {
  id: string;
  kind: string;
  title: string;
  url: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
}

type Kind = "text" | "url" | "batch" | "file";
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

const FirmSources = () => {
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [kind, setKind] = useState<Kind>("text");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [batchUrls, setBatchUrls] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  async function loadSources(opts: { silent?: boolean } = {}) {
    if (!opts.silent) setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ sources: Source[] }>("/api/firm/sources");
      setSources(res.sources);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load sources",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSources();
  }, []);

  useEffect(() => {
    const hasPending = sources.some((s) => s.status === "pending");
    if (!hasPending) return;
    const timer = setTimeout(() => {
      loadSources({ silent: true });
    }, 3000);
    return () => clearTimeout(timer);
  }, [sources]);

  function resetForm() {
    setTitle("");
    setText("");
    setUrl("");
    setBatchUrls([]);
    setFile(null);
  }

  async function HandleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (kind === "text") {
        await apiFetch("/api/firm/sources", {
          method: "POST",
          body: JSON.stringify({ title, kind, text }),
        });
      } else if (kind === "url") {
        console.log("i am here");
        await apiFetch("/api/firm/sources", {
          method: "POST",
          body: JSON.stringify({ title, kind, url }),
        });
      } else if (kind === "file" && file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("title", file.name);

        const token = localStorage.getItem("dashboard_token");
        const res = await fetch(`${API_URL}/api/firm/sources`, {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? `Upload failed: ${res.status}`);
        }
      } else if (kind === "batch") {
        await apiFetch("/api/firm/sources/batch-urls", {
          method: "POST",
          body: JSON.stringify({ urls: batchUrls }),
        });
      }
      resetForm();
      loadSources();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to add source");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (
      !confirm(
        "Are you sure you want to delete this source? This action cannot be undone.",
      )
    )
      return;
    setError(null);
    try {
      await apiFetch(`/api/firm/sources/${id}`, { method: "DELETE" });
      loadSources();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to delete source",
      );
    }
  }

  return (
    <div>
      <h1>Knowledge Base</h1>

      <form onSubmit={HandleSubmit}>
        <select
          value={kind}
          onChange={(e) => {
            setKind(e.target.value as Kind);
            resetForm();
          }}
        >
          <option value="text">Text</option>
          <option value="url">Single URL</option>
          <option value="batch">Batch URLs</option>
          <option value="file">File upload</option>
        </select>

        {kind === "text" && (
          <>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              required
            />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              placeholder="Paste content here"
              required
            />
          </>
        )}

        {kind === "url" && (
          <>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              required
            />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourfirm.com/page"
              required
            />
          </>
        )}

        {kind === "batch" && (
          <UrlChipInput value={batchUrls} onChange={setBatchUrls} />
        )}

        {kind === "file" && (
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            required
          />
        )}

        {error && <p style={{ color: "red" }}>{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add"}
        </button>
      </form>

      <h2>Sources</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Kind</th>
              <th>Status</th>
              <th>Added</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id}>
                <td>{s.title}</td>
                <td>{s.kind}</td>
                <td>{s.status}</td>
                <td>{new Date(s.created_at).toLocaleDateString()}</td>
                <td>
                  <button onClick={() => handleDelete(s.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FirmSources;
