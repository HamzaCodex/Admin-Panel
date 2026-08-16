import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "../../lib/api";
import { Link } from "react-router-dom";


useState;

interface Lead {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  case_type: string | null;
  urgency: string | null;
  status: string;
  created_at: string;
}
const FirmLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(()=>{
apiFetch<{leads : Lead[]}>("/api/firm/leads")
.then((res)=> setLeads(res.leads))
.catch((err) => setError(err instanceof ApiError ? err.message : "Failed to load leads"))
.finally(() => setLoading(false));
  },[]);

  if(loading) return <p>Loading...</p>;

   return (
    <div>
      <h1>Leads</h1>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {leads.length === 0 ? (
        <p>No leads yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Case type</th>
              <th>Urgency</th>
              <th>Status</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => (
              <tr key={l.id}>
                <td><Link to={`/firm/leads/${l.id}`}>{l.name ?? "(no name)"}</Link></td>
                <td>{l.email ?? "—"}</td>
                <td>{l.phone ?? "—"}</td>
                <td>{l.case_type ?? "—"}</td>
                <td>{l.urgency ?? "—"}</td>
                <td>{l.status}</td>
                <td>{new Date(l.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};



export default FirmLeads;
