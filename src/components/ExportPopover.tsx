import { useEffect, useRef, useState } from "react";
import { copyText } from "../lib/clipboard";
import { CheckIcon, CodeIcon, DownloadIcon, LinkIcon } from "./Icons";

interface Props {
  link: string;
  embed: string;
  onDownload: () => void;
}

type Item = "link" | "embed";

// Last resort when the browser won't let us copy: only then is the text itself
// shown, already selected, so it can be copied by hand.
function ManualCopy({ text, label }: { text: string; label: string }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.select();
  }, [text]);
  return (
    <div className="share-manual">
      <div className="hint" role="alert">
        Your browser blocked the copy. Copy it from here instead:
      </div>
      <input ref={ref} type="text" readOnly value={text} aria-label={label} onFocus={(e) => e.target.select()} />
    </div>
  );
}

export default function ExportPopover({ link, embed, onDownload }: Props) {
  const [copied, setCopied] = useState<Item | null>(null);
  const [failed, setFailed] = useState<Item | null>(null);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (item: Item, text: string) => {
    const ok = await copyText(text);
    window.clearTimeout(timer.current);
    setCopied(ok ? item : null);
    setFailed(ok ? null : item);
    if (ok) timer.current = window.setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div id="exportPop" className="popover">
      <h3>Export &amp; Share</h3>

      <button type="button" className="btn-primary share-main" onClick={() => copy("link", link)}>
        {copied === "link" ? <CheckIcon /> : <LinkIcon />}
        {copied === "link" ? "Link copied" : "Copy link"}
      </button>
      {failed === "link" ? (
        <ManualCopy text={link} label="Shareable link" />
      ) : (
        <div className="hint">Anyone with the link sees this board.</div>
      )}

      <div className="share-more">
        <button
          type="button"
          className={"menu-item" + (copied === "embed" ? " on" : "")}
          onClick={() => copy("embed", embed)}
        >
          <span className="menu-item-icon">{copied === "embed" ? <CheckIcon /> : <CodeIcon />}</span>
          {copied === "embed" ? "Embed code copied" : "Copy embed code"}
        </button>
        {failed === "embed" && <ManualCopy text={embed} label="Embed code" />}
        <button type="button" className="menu-item" onClick={onDownload}>
          <span className="menu-item-icon">
            <DownloadIcon />
          </span>
          Download PNG
        </button>
      </div>

      <div className="sr-only" role="status">
        {copied === "link" ? "Link copied" : copied === "embed" ? "Embed code copied" : ""}
      </div>
    </div>
  );
}
