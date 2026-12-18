import { useState } from "react";

// Feedback goes through Web3Forms (https://web3forms.com): the access key only
// says which inbox to deliver to, so the destination address never appears in
// this code. The key is public by design and comes from the build environment.
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || "";

type State = "idle" | "sending" | "sent" | "error";

export default function FeedbackPopover() {
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState(false); // honeypot, hidden from people
  const [state, setState] = useState<State>("idle");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || state === "sending") return;
    if (botcheck) {
      setState("sent"); // quietly drop bot submissions
      return;
    }
    setState("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: "New Flipit feedback",
          from_name: "Flipit",
          message: text,
          // Which copy of the site it came from (a preview or the live site).
          site: location.host,
          botcheck: "",
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        setState("sent");
        setMessage("");
      } else setState("error");
    } catch {
      setState("error");
    }
  };

  return (
    <div id="feedbackPop" className="popover">
      <h3>Feedback</h3>
      {!ACCESS_KEY ? (
        <div className="hint">Feedback isn’t set up on this site yet.</div>
      ) : state === "sent" ? (
        <div className="feedback-done">
          <strong>Thanks!</strong>
          <div className="hint">Your message is on its way.</div>
          <button type="button" className="btn-ghost" onClick={() => setState("idle")}>
            Send another
          </button>
        </div>
      ) : (
        <form className="field" onSubmit={send}>
          <label htmlFor="feedback-msg" className="export-label">
            Ideas, bugs, or just say hi
          </label>
          <textarea
            id="feedback-msg"
            rows={5}
            maxLength={4000}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What would make Flipit better for you?"
          />
          <input
            type="checkbox"
            name="botcheck"
            className="hp"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            checked={botcheck}
            onChange={(e) => setBotcheck(e.target.checked)}
          />
          <button type="submit" className="btn-primary" disabled={!message.trim() || state === "sending"}>
            {state === "sending" ? "Sending…" : "Send"}
          </button>
          {state === "error" && (
            <div className="hint feedback-error">Couldn’t send that. Please try again in a moment.</div>
          )}
        </form>
      )}
    </div>
  );
}
