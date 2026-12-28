import { messages } from '../../../shared/i18n/i18n.ts';
import { LanguageToggle } from '../../../shared/i18n/language-toggle.tsx';
import { ButtonBar } from '../../../shared/ui/button-bar.tsx';
import { classNames } from '../../../shared/ui/class-names.ts';
import type { SoundSwitch } from '../../audio/sound-switch.ts';
import './settings-panel.css';
import { useFullScreen } from './use-full-screen.ts';
import { usePointerActivity } from './use-pointer-activity.ts';
import { useShortcuts } from './use-shortcuts.ts';

export interface SettingsPanelProps {
  readonly sound: SoundSwitch;
}

export function SettingsPanel({ sound }: SettingsPanelProps) {
  const isActive = usePointerActivity();
  const fullScreen = useFullScreen();
  const toggleSound = (): void => sound.toggle();
  useShortcuts({ f: fullScreen.toggle, m: toggleSound });
  const { settings } = messages.value.board;
  const awaitsGesture = sound.awaitsGesture.value;
  return (
    <ButtonBar class={classNames('settings glass', (isActive || awaitsGesture) && 'visible')}>
      {isActive && (
        <>
          {fullScreen.isAvailable && (
            <button type="button" onClick={fullScreen.toggle}>
              {fullScreen.isOn ? settings.exitFullScreen : settings.fullScreen}
            </button>
          )}
          <LanguageToggle />
        </>
      )}
      <button type="button" class={classNames(awaitsGesture && 'primary')} onClick={toggleSound}>
        {sound.isAudible.value ? settings.turnSoundOff : settings.turnSoundOn}
      </button>
    </ButtonBar>
  );
}
