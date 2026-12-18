import type { ReactNode } from "react";
import {
  SoundOnIcon,
  SoundOffIcon,
  CalendarIcon,
  PaletteIcon,
  FullscreenIcon,
  ExitFullscreenIcon,
  ShareIcon,
  FeedbackIcon,
} from "./Icons";

// Phone-only menu: the top bar's buttons (except the break reminder, which
// stays visible) and the feedback button, gathered behind one ☰ button.
interface Props {
  sound: boolean;
  fullscreenActive: boolean;
  onToggleSound: () => void;
  onAgenda: () => void;
  onAppearance: () => void;
  onFullscreen: () => void;
  onExport: () => void;
  onFeedback: () => void;
}

function Item({ icon, label, onClick, on }: { icon: ReactNode; label: string; onClick: () => void; on?: boolean }) {
  return (
    <button type="button" className={"menu-item" + (on ? " on" : "")} onClick={onClick}>
      <span className="menu-item-icon">{icon}</span>
      {label}
    </button>
  );
}

export default function MenuPopover(p: Props) {
  return (
    <div id="menuPop" className="popover" role="menu">
      <Item
        icon={p.sound ? <SoundOnIcon /> : <SoundOffIcon />}
        label={p.sound ? "Sound on" : "Sound off"}
        on={p.sound}
        onClick={p.onToggleSound}
      />
      <Item icon={<CalendarIcon />} label="Today’s calendar" onClick={p.onAgenda} />
      <Item icon={<PaletteIcon />} label="Color & font" onClick={p.onAppearance} />
      <Item
        icon={p.fullscreenActive ? <ExitFullscreenIcon /> : <FullscreenIcon />}
        label={p.fullscreenActive ? "Exit fullscreen" : "Fullscreen"}
        on={p.fullscreenActive}
        onClick={p.onFullscreen}
      />
      <Item icon={<ShareIcon />} label="Export & share" onClick={p.onExport} />
      <Item icon={<FeedbackIcon />} label="Send feedback" onClick={p.onFeedback} />
    </div>
  );
}
