import React, { useState } from "react";
import type { CommissionRequest, CommissionResponse } from "../types";

const currencyFormatter = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 2,
});

function sanitizeIntegerInput(value: string) {
  // Remove any non-digit characters
  return value.replace(/\D+/g, "");
}

function sanitizeDecimalInput(value: string, maxDecimals = 2) {
  // Allow digits and at most one dot, and limit decimals to maxDecimals
  // 1) Remove invalid characters (anything except digits and dot)
  let sanitized = value.replace(/[^\d.]/g, "");

  // 2) If more than one dot, keep first and remove others
  const parts = sanitized.split(".");
  if (parts.length > 1) {
    sanitized = parts[0] + "." + parts.slice(1).join("");
  }

  // 3) Limit decimal places
  if (sanitized.includes(".")) {
    const [intPart, decPart] = sanitized.split(".");
    sanitized = intPart + "." + decPart.slice(0, maxDecimals);
  }

  return sanitized;
}

export function CommissionForm() {
  // Keep UI state as strings so user can backspace/clear freely
  const [localStr, setLocalStr] = useState<string>("");
  const [foreignStr, setForeignStr] = useState<string>("");
  const [avgStr, setAvgStr] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CommissionResponse | null>(null);

  // Backend limits mirrored here
  const MAX_COUNT = 1_000_000;
  const MAX_AMOUNT = 10_000_000;

  const validateInputs = (): string | null => {
    const localNum = Number(localStr || 0);
    const foreignNum = Number(foreignStr || 0);
    const avgNum = Number(avgStr || 0);

    if (isNaN(localNum) || localNum < 0) return "Local sales must be 0 or more.";
    if (isNaN(foreignNum) || foreignNum < 0) return "Foreign sales must be 0 or more.";
    if (isNaN(avgNum) || avgNum < 0) return "Average sale amount must be 0 or more.";

    if (!Number.isInteger(localNum) || localNum > MAX_COUNT) return `Local sales must be an integer between 0 and ${MAX_COUNT}.`;
    if (!Number.isInteger(foreignNum) || foreignNum > MAX_COUNT) return `Foreign sales must be an integer between 0 and ${MAX_COUNT}.`;
    if (avgNum > MAX_AMOUNT) return `Average sale amount must be <= ${MAX_AMOUNT}.`;

    return null;
  };

  const handleLocalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const sanitized = sanitizeIntegerInput(e.target.value);
    // avoid leading zeros unless the value is "0"
    setLocalStr(sanitized.replace(/^0+(?=\d)/, ""));
  };

  const handleForeignChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const sanitized = sanitizeIntegerInput(e.target.value);
    setForeignStr(sanitized.replace(/^0+(?=\d)/, ""));
  };

  const handleAvgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const sanitized = sanitizeDecimalInput(e.target.value, 2);
    // avoid leading zeros like "000" -> "0"
    if (sanitized === "") {
      setAvgStr("");
    } else if (sanitized.startsWith("0") && !sanitized.startsWith("0.")) {
      // remove leading zeros unless it is 0.something
      setAvgStr(String(Number(sanitized)));
    } else {
      setAvgStr(sanitized);
    }
  };

  // Handle paste to ensure only allowed characters get in
  const handlePasteInteger = (e: React.ClipboardEvent<HTMLInputElement>, setter: (s: string) => void) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text");
    const sanitized = sanitizeIntegerInput(text);
    setter(sanitized);
  };

  const handlePasteDecimal = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text");
    const sanitized = sanitizeDecimalInput(text, 2);
    setAvgStr(sanitized);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const validationError = validateInputs();
    if (validationError) {
      setError(validationError);
      return;
    }

    // Convert to numbers safely (empty string => 0)
    const localNum = Number(localStr || 0);
    const foreignNum = Number(foreignStr || 0);
    const avgNum = Number(avgStr || 0);

    const body: CommissionRequest = {
      localSalesCount: localNum,
      foreignSalesCount: foreignNum,
      averageSaleAmount: avgNum,
    };

    try {
      setLoading(true);
      const res = await fetch("/api/commission/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Server error");
      } else {
        setResult(data as CommissionResponse);
      }
    } catch (err) {
      setError("Network error. Is backend running?");
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setLocalStr("");
    setForeignStr("");
    setAvgStr("");
    setResult(null);
    setError(null);
  };

  return (
    <div style={{ maxWidth: 760, margin: "12px auto", padding: 20, fontFamily: "Segoe UI, Roboto, sans-serif" }}>
      <h2>Commission Calculator</h2>

      <form onSubmit={handleSubmit} aria-describedby="form-help">
        <div style={{ marginBottom: 8 }}>
          <label htmlFor="local">Local sales count</label>
          <input
            id="local"
            inputMode="numeric"
            pattern="\d*"
            type="text"
            value={localStr}
            onChange={handleLocalChange}
            onPaste={(e) => handlePasteInteger(e, setLocalStr)}
            placeholder="e.g. 10"
            style={{ marginLeft: 8, width: 160 }}
            aria-label="Local sales count"
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label htmlFor="foreign">Foreign sales count</label>
          <input
            id="foreign"
            inputMode="numeric"
            pattern="\d*"
            type="text"
            value={foreignStr}
            onChange={handleForeignChange}
            onPaste={(e) => handlePasteInteger(e, setForeignStr)}
            placeholder="e.g. 10"
            style={{ marginLeft: 8, width: 160 }}
            aria-label="Foreign sales count"
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <label htmlFor="avg">Average sale amount</label>
          <input
            id="avg"
            inputMode="decimal"
            type="text"
            value={avgStr}
            onChange={handleAvgChange}
            onPaste={handlePasteDecimal}
            placeholder="e.g. 100.00"
            style={{ marginLeft: 8, width: 160 }}
            aria-label="Average sale amount"
          />
        </div>

        <div style={{ marginTop: 12 }}>
          <button type="submit" disabled={loading} style={{ marginRight: 8 }}>
            {loading ? "Calculating..." : "Calculate"}
          </button>

          <button type="button" onClick={clearForm} disabled={loading}>
            Clear
          </button>
        </div>

        <div id="form-help" style={{ marginTop: 8, color: "#666", fontSize: 13 }}>
          Only numbers are allowed. Local/Foreign accept whole numbers; Average allows decimals (up to 2 places).
        </div>
      </form>

      {error && (
        <div role="alert" style={{ color: "crimson", marginTop: 12 }}>
          {error}
        </div>
      )}

      {result && (
        <section aria-live="polite" style={{ marginTop: 18 }}>
          <h3>Results</h3>
          <div style={{ marginBottom: 12 }}>
            <strong>Avalpha Commission</strong>
            <div>Local: {currencyFormatter.format(result.avalpha.local)}</div>
            <div>Foreign: {currencyFormatter.format(result.avalpha.foreign)}</div>
            <div>Total: {currencyFormatter.format(result.avalpha.total)}</div>
          </div>

          <div>
            <strong>Competitor Commission</strong>
            <div>Local: {currencyFormatter.format(result.competitor.local)}</div>
            <div>Foreign: {currencyFormatter.format(result.competitor.foreign)}</div>
            <div>Total: {currencyFormatter.format(result.competitor.total)}</div>
          </div>
        </section>
      )}
    </div>
  );
}
