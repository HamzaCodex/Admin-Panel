import { useState } from "react";
import type { KeyboardEvent, ClipboardEvent } from "react";

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
}

export function UrlChipInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (urls: string[]) => void;
}) {
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function addUrls(rawList: string[]) {
    const invalid: string[] = [];
    const toAdd: string[] = [];

    for (const raw of rawList) {
      const url = raw.trim();
      if (!url) continue;
      if (value.includes(url) || toAdd.includes(url)) continue;
      if (isValidUrl(url)) toAdd.push(url);
      else invalid.push(url);
    }

    if (toAdd.length > 0) onChange([...value, ...toAdd]);
    setError(
      invalid.length > 0 ? `Not a valid URL: ${invalid.join(", ")}` : null,
    );
  }

  function HandleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (inputValue.trim()) {
        addUrls([inputValue]);
        setInputValue("");
      }
    } else if (e.key === "Backspace" && inputValue === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text");
    if (/[\n,]/.test(pasted)) {
      e.preventDefault();
      addUrls(pasted.split(/[\n,]+/));
      setInputValue("");
    }
  }

  function removeChip(url: string) {
    onChange(value.filter((u) => u !== url));
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 6,
          border: "1px solid #ccc",
          padding: 6,
          borderRadius: 4,
        }}
      >
        {value.map((url) => (
          <span
            key={url}
            style={{
              background: "#eee",
              borderRadius: 4,
              padding: "2px 6px",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {url}
            <button
              type="button"
              onClick={() => removeChip(url)}
              style={{ border: 0, background: "none", cursor: "pointer" }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={HandleKeyDown}
          onPaste={handlePaste}
          placeholder={
            value.length === 0 ? "Paste or type a URL, press Enter" : ""
          }
          style={{ border: 0, outline: "none", flex: 1, minWidth: 150 }}
        />
      </div>
      {error && <p style={{ color: "red", fontSize: 12 }}>{error}</p>}
    </div>
  );
}
