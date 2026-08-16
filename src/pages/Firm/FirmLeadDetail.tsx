import  { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ApiError, apiFetch } from "../../lib/api";

interface Lead {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  case_type: string | null;
  urgency: string | null;
  status: string;
  qualification: unknown;
  visitor_summary: string | null;
  created_at: string;
}
interface TranscriptMessage {
  id: string;
  role: string;
  content: string;
  created_at: string;
}

const FirmLeadDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<Lead | null>(null);
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ leads: Lead; transcript: TranscriptMessage[] }>(
      `/api/firm/leads/${id}`,
    )
      .then((res) => {
        setLead(res.leads);
        setTranscript(res.transcript);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load lead"),
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!lead) return <p>Lead not found.</p>;
  

  return (
    <div>
      <Link to="/firm/leads">← Back to leads</Link>
      <h1>{lead.name ?? "(no name)"}</h1>

      <h2>Contact</h2>
      <p>Email: {lead.email ?? "—"}</p>
      <p>Phone: {lead.phone ?? "—"}</p>

      <h2>Case</h2>
      <p>Type: {lead.case_type ?? "—"}</p>
      <p>Urgency: {lead.urgency ?? "—"}</p>
      <p>Status: {lead.status}</p>
      <p>Received: {new Date(lead.created_at).toLocaleString()}</p>

      {lead.visitor_summary && (
        <>
          <h2>Summary</h2>
          <p>{lead.visitor_summary}</p>
        </>
      )}

      <h2>Qualification data</h2>
      <pre>{JSON.stringify(lead.qualification, null, 2)}</pre>

      <h2>Conversation transcript</h2>
      {transcript.length === 0 ? (
        <p>No transcript available.</p>
      ) : (
        <div>
          {transcript.map((m) => (
            <p key={m.id}>
              <strong>{m.role}:</strong> {m.content}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

export default FirmLeadDetail;
