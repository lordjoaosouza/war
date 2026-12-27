import { useState } from 'preact/hooks';
import type { SeatView } from '#application/contracts/room-view.ts';
import { ARMY_COLORS, type ArmyColor } from '#domain/army/army-color.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { peopleIn } from '../../shared/room/seats.ts';
import { armyStyle } from '../../shared/theme/army-palette.ts';
import { FormNotice } from '../notices/form-notice.tsx';
import { useSession } from '../session/session-context.ts';
import { ColorPicker } from './color-picker.tsx';
import './join-form.css';
import { rememberColor, rememberedColor, rememberedName, rememberName } from './remembered-identity.ts';

const NAME_LIMIT = 14;

export interface JoinFormProps {
  readonly seats: readonly SeatView[];
  readonly submitLabel: string;
  readonly previous?: { readonly name: string; readonly color: ArmyColor } | null;
}

const colorsFreeFrom = (seats: readonly SeatView[]): ArmyColor[] =>
  ARMY_COLORS.filter((color) => seats.every((seat) => seat.color !== color));

function suggestedColor(seats: readonly SeatView[], wanted: ArmyColor | null): ArmyColor | null {
  const available = colorsFreeFrom(peopleIn(seats));
  if (wanted && available.includes(wanted)) return wanted;
  return colorsFreeFrom(seats)[0] ?? available[0] ?? null;
}

export function JoinForm({ seats, submitLabel, previous }: JoinFormProps) {
  const { connection } = useSession();
  const [name, setName] = useState(() => previous?.name ?? rememberedName());
  const [wantedColor, setWantedColor] = useState(() => previous?.color ?? rememberedColor());
  const { joinForm } = messages.value;
  const people = peopleIn(seats);
  const color = suggestedColor(seats, wantedColor);
  if (people.length >= MAXIMUM_PLAYERS) return <p class="room-full">{joinForm.roomFull(MAXIMUM_PLAYERS)}</p>;

  const submit = (event: SubmitEvent): void => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || !color) return;
    rememberName(trimmedName);
    rememberColor(color);
    connection.send({ type: 'join', name: trimmedName, color });
  };
  const type = (text: string): void => {
    setName(text);
    connection.dismissRejection();
  };

  return (
    <form class="join-form" style={armyStyle(color)} onSubmit={submit}>
      <label>
        {joinForm.yourName}
        <input
          name="name"
          value={name}
          onInput={({ currentTarget }) => type(currentTarget.value)}
          maxLength={NAME_LIMIT}
          autoComplete="nickname"
          autoCapitalize="words"
          enterKeyHint="go"
          spellcheck={false}
          required
        />
      </label>
      <FormNotice />
      <ColorPicker people={people} selected={color} onChoose={setWantedColor} />
      <button type="submit" class="button primary wide" disabled={!name.trim()}>
        {submitLabel}
      </button>
    </form>
  );
}
