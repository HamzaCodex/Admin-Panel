import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ApiError, apiFetch } from "../../lib/api";
import { useState } from "react";

const SetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function HandleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) return setError("Missing or invalid link");
    if (newPassword !== confirmPassword)
      return setError("Passwords don't match");

    setSaving(true);
    try {
      await apiFetch("/api/auth/set-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });
      setDone(true);
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to set password",
      );
    } finally {
      setSaving(false);
    }
  }

  if (done) return <p>Password set. Redirecting to login...</p>;

  return (
    <form onSubmit={HandleSubmit}>
      <h1>Set your password</h1>
      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="New password"
        required
      />
      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Confirm password"
        required
      />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Set password"}
      </button>
      <p>
        <Link to="/login">Back to login</Link>
      </p>
    </form>
  );
};

export default SetPassword;
