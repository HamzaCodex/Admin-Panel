import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "../../lib/api";

interface EmbedCodeResponse {
  publicKey: string;
  snippet: string;
}

const FirmEmbedCode = () => {
  const [data, setData] = useState<EmbedCodeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiFetch<EmbedCodeResponse>("/api/firm/embed-code")
      .then(setData)
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : "Failed to load embed code",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleCopy() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(
        "Couldn't copy automatically — select the text below and copy manually.",
      );
    }
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!data) return null;

  return (
    <div>
      <h1>Embed Code</h1>
      <p>
        Paste this snippet into your website's HTML, right before the closing{" "}
        <code>&lt;/body&gt;</code> tag.
      </p>

      <pre style={{ padding: 12, background: "#f4f4f4", overflowX: "auto" }}>
        {data.snippet}
      </pre>

      <button onClick={handleCopy}>
        {copied ? "Copied!" : "Copy to clipboard"}
      </button>

      <p style={{ marginTop: 16, fontSize: 13, color: "#666" }}>
        Public key: {data.publicKey}
      </p>
    </div>
  );
};

export default FirmEmbedCode;
