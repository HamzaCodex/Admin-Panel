import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "../../lib/api";

interface TenantDetail {
  id: string;
  name: string;
  public_key: string;
  chat_enabled: boolean;
  settings: Record<string, any>;
  adminEmail: string | null;
}

const FirmSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [chatEnabled, setChatEnabled] = useState(true);
  const [firmName, setFirmName] = useState("");
  const [firmMark, setFirmMark] = useState("");
  const [assistantName, setAssistantName] = useState("");
  const [launcherLabel, setLauncherLabel] = useState("");
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(true);
  const [primaryColor, setPrimaryColor] = useState("#2563EB");
  const [secondaryColor, setSecondaryColor] = useState("#000000");
  const [tertiaryColor, setTertiaryColor] = useState("#FFFFFF");
  const [greeting, setGreeting] = useState("");
  const [disclaimer, setDisclaimer] = useState("");
  const [starter1, setStarter1] = useState("");
  const [starter2, setStarter2] = useState("");
  const [starter3, setStarter3] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [allowedOrigins, setAllowedOrigins] = useState<string[]>([]);

  useEffect(() => {
    apiFetch<TenantDetail>("/api/firm/settings")
      .then((res) => {
        const s = res.settings ?? {};
        setAdminEmail(res.adminEmail ?? "");
        setAllowedOrigins(Array.isArray(s.allowedOrigins) ? s.allowedOrigins : []);
        setChatEnabled(res.chat_enabled);
        setFirmName(s.firmName ?? "");
        setFirmMark(s.firmMark ?? "");
        setAssistantName(s.assistantName ?? "");
        setLauncherLabel(s.launcherLabel ?? "");
        setShowWelcomeScreen(s.showWelcomeScreen ?? true);
        setPrimaryColor(s.colors?.primary ?? "#2563EB");
        setSecondaryColor(s.colors?.secondary ?? "#000000");
        setTertiaryColor(s.colors?.tertiary ?? "#FFFFFF");
        setGreeting(s.greeting ?? "");
        setDisclaimer(s.disclaimer ?? "");
        const starters = Array.isArray(s.starters) ? s.starters : [];
        setStarter1(starters[0]?.label ?? "");
        setStarter2(starters[1]?.label ?? "");
        setStarter3(starters[2]?.label ?? "");
      })
      .catch((err) =>
        setError(
          err instanceof ApiError ? err.message : "Failed to load settings",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  async function HandleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await apiFetch("/api/firm/settings", {
        method: "PATCH",
        body: JSON.stringify({
          chatEnabled,
          settings: {
            firmName,
            firmMark,
            assistantName,
            launcherLabel,
            showWelcomeScreen,
            colors: {
              primary: primaryColor,
              secondary: secondaryColor,
              tertiary: tertiaryColor,
            },
            greeting,
            disclaimer,
            starters: [
              { key: "s1", label: starter1 },
              { key: "s2", label: starter2 },
              { key: "s3", label: starter3 },
            ],
          },
        }),
      });
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to save settings",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <form onSubmit={HandleSave}>
      <h1>Branding & Settings</h1>

      <h2>Account</h2>
      <p>Email: {adminEmail}</p>
      <p>
        Allowed website(s):{" "}
        {allowedOrigins.length > 0 ? allowedOrigins.join(", ") : "Not set — contact support"}
      </p>

      <label>
        <input
          type="checkbox"
          checked={chatEnabled}
          onChange={(e) => setChatEnabled(e.target.checked)}
        />{" "}
        Bot is active on your site
      </label>

      <h2>Branding</h2>

      <input
        value={firmName}
        onChange={(e) => setFirmName(e.target.value)}
        placeholder="Firm name"
      />
      <input
        value={firmMark}
        onChange={(e) => setFirmMark(e.target.value)}
        placeholder="Avatar letter"
        maxLength={2}
      />
      <input
        value={assistantName}
        onChange={(e) => setAssistantName(e.target.value)}
        placeholder="Assistant name"
      />
      <input
        value={launcherLabel}
        onChange={(e) => setLauncherLabel(e.target.value)}
        placeholder="Launcher button text"
      />

      <h2>Colors</h2>
      <label>
        Primary{" "}
        <input
          type="color"
          value={primaryColor}
          onChange={(e) => setPrimaryColor(e.target.value)}
        />
      </label>
      <label>
        Secondary{" "}
        <input
          type="color"
          value={secondaryColor}
          onChange={(e) => setSecondaryColor(e.target.value)}
        />
      </label>
      <label>
        Tertiary{" "}
        <input
          type="color"
          value={tertiaryColor}
          onChange={(e) => setTertiaryColor(e.target.value)}
        />
      </label>

      <h2>Welcome screen</h2>
      <label>
        <input
          type="checkbox"
          checked={showWelcomeScreen}
          onChange={(e) => setShowWelcomeScreen(e.target.checked)}
        />{" "}
        Show welcome screen before chat starts
      </label>

      <h3>Common questions</h3>
      <input
        value={starter1}
        onChange={(e) => setStarter1(e.target.value)}
        placeholder="Question 1"
      />
      <input
        value={starter2}
        onChange={(e) => setStarter2(e.target.value)}
        placeholder="Question 2"
      />
      <input
        value={starter3}
        onChange={(e) => setStarter3(e.target.value)}
        placeholder="Question 3"
      />

      <h2>Greeting</h2>
      <textarea
        value={greeting}
        onChange={(e) => setGreeting(e.target.value)}
        rows={3}
      />

      <h2>Disclaimer</h2>
      <input
        value={disclaimer}
        onChange={(e) => setDisclaimer(e.target.value)}
      />

      {error && <p style={{ color: "red" }}>{error}</p>}
      {saved && <p style={{ color: "green" }}>Saved.</p>}
      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
};

export default FirmSettings;
