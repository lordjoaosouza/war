import { messages } from '../../../shared/i18n/i18n.ts';
import { LanguageToggle } from '../../../shared/i18n/language-toggle.tsx';
import { classNames } from '../../../shared/ui/class-names.ts';
import type { SoundBoard } from '../../audio/sound-board.ts';
import { toggleFullScreen } from './full-screen.ts';
import './settings-panel.css';
import { usePointerActivity } from './use-pointer-activity.ts';
import { useShortcuts } from './use-shortcuts.ts';

export interface SettingsPanelProps {
  readonly sounds: SoundBoard;
}

export function SettingsPanel({ sounds }: SettingsPanelProps) {
  const isActive = usePointerActivity();
  useShortcuts({ f: toggleFullScreen, m: () => sounds.toggleMute() });
  const { settings } = messages.value.board;
  const needsClick = !sounds.isOn.value;
  return (
    <div class={classNames('settings glass', (isActive || needsClick) && 'visible')}>
      {needsClick ? (
        <button type="button" class="button primary">
          {settings.clickForSound}
        </button>
      ) : (
        <button type="button" class="button" onClick={() => sounds.toggleMute()}>
          {sounds.isMuted.value ? settings.soundOn : settings.soundOff}
        </button>
      )}
      {isActive && (
        <>
          <button type="button" class="button" onClick={toggleFullScreen}>
            {document.fullscreenElement ? settings.exitFullScreen : settings.fullScreen}
          </button>
          <LanguageToggle class="button" />
        </>
      )}
    </div>
  );
}
