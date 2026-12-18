import type { Config, Mode } from "../lib/config";
import {
  SoundOnIcon,
  SoundOffIcon,
  PaletteIcon,
  FullscreenIcon,
  ExitFullscreenIcon,
  ShareIcon,
  BellIcon,
  PauseIcon,
  PlayIcon,
  CalendarIcon,
  MenuIcon,
} from "./Icons";
import BellCountdown from "./BellCountdown";
import CalendarPill from "./CalendarPill";
import type { CalendarApi } from "../hooks/useCalendar";

interface Props {
  config: Config;
  mode: Mode;
  sound: boolean;
  reminderOn: boolean;
  cal: CalendarApi;
  pillBeat: boolean;
  onMode: (m: Mode) => void;
  onToggleSound: () => void;
  onToggleReminders: () => void;
  onTogglePause: () => void;
  onToggleAgenda: () => void;
  onToggleAppearance: () => void;
  onFullscreen: () => void;
  fullscreenActive: boolean;
  onToggleExport: () => void;
  /** Phones only: opens the menu that holds the other buttons. */
  onToggleMenu: () => void;
  menuOpen: boolean;
}

const MODES: { key: Mode; label: string }[] = [
  { key: "clock", label: "Clock" },
  { key: "countdown", label: "Countdown" },
  { key: "message", label: "Message" },
];

export default function Toolbar({
  config,
  mode,
  sound,
  reminderOn,
  cal,
  pillBeat,
  onMode,
  onToggleSound,
  onToggleReminders,
  onTogglePause,
  onToggleAgenda,
  onToggleAppearance,
  onFullscreen,
  fullscreenActive,
  onToggleExport,
  onToggleMenu,
  menuOpen,
}: Props) {
  const calOn = cal.settings.on && !!cal.settings.url;
  // A quick pause control is only useful while the next-break countdown is
  // running (not during a pending prompt or an active break).
  const canPause = reminderOn && config.breakEnd === null && !config.breakPrompt;
  const pauseLabel = config.reminderPaused ? "Resume reminders" : "Pause reminders";
  return (
    <div id="topbar">
      <div className="seg" id="modes">
        {MODES.map((m) => (
          <button
            key={m.key}
            className={mode === m.key ? "active" : ""}
            onClick={() => onMode(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="tools">
        <button
          className={"icon-btn in-menu" + (sound ? " on" : "")}
          title={sound ? "Sound on" : "Sound off"}
          onClick={onToggleSound}
        >
          {sound ? <SoundOnIcon /> : <SoundOffIcon />}
        </button>
        <div
          className={
            "icon-btn bell-btn" +
            (reminderOn ? " on bell-on" : "") +
            (config.breakPrompt ? " bell-alert" : "") +
            (pillBeat ? " bell-collapse" : "")
          }
          data-pop-trigger
        >
          <button
            type="button"
            className="bell-face"
            title="Break reminders"
            aria-label="Break reminders"
            onClick={onToggleReminders}
          >
            <BellIcon />
            <span className="bell-cd-wrap">
              <BellCountdown config={config} events={cal.events} />
            </span>
          </button>
          {canPause && (
            <button
              type="button"
              className="bell-pause"
              title={pauseLabel}
              aria-label={pauseLabel}
              onClick={onTogglePause}
            >
              {config.reminderPaused ? <PlayIcon /> : <PauseIcon />}
            </button>
          )}
        </div>
        <button
          className={"icon-btn in-menu cal-btn" + (calOn ? " on cal-on" : "")}
          title="Today’s calendar"
          aria-label="Today’s calendar"
          data-pop-trigger
          onClick={onToggleAgenda}
        >
          <CalendarIcon />
          <span className="cal-cd-wrap">
            <CalendarPill cal={cal} />
          </span>
        </button>
        <button
          className="icon-btn in-menu"
          title="Color &amp; font"
          data-pop-trigger
          onClick={onToggleAppearance}
        >
          <PaletteIcon />
        </button>
        <button
          className={"icon-btn in-menu" + (fullscreenActive ? " on" : "")}
          title={fullscreenActive ? "Exit fullscreen" : "Fullscreen"}
          aria-label={fullscreenActive ? "Exit fullscreen" : "Fullscreen"}
          onClick={onFullscreen}
        >
          {fullscreenActive ? <ExitFullscreenIcon /> : <FullscreenIcon />}
        </button>
        <button className="icon-btn in-menu" title="Export & share" data-pop-trigger onClick={onToggleExport}>
          <ShareIcon />
        </button>
        <button
          className={"icon-btn menu-btn" + (menuOpen ? " on" : "")}
          title="Menu"
          aria-label="Menu"
          aria-expanded={menuOpen}
          data-pop-trigger
          onClick={onToggleMenu}
        >
          <MenuIcon />
        </button>

      </div>
    </div>
  );
}
