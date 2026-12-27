import { isArmyColor, type ArmyColor } from '#domain/army/army-color.ts';
import { isTerritoryId, type TerritoryId } from '#domain/board/territories.ts';
import { isCardId, type CardId } from '#domain/cards/card.ts';
import { isComputerLevel, type ComputerLevel } from '../computer/computer-level.ts';

export class MalformedMessageError extends Error {}

type Guard<Value> = (value: unknown) => value is Value;

const isString: Guard<string> = (value) => typeof value === 'string';
const isNumber: Guard<number> = (value): value is number => typeof value === 'number' && Number.isFinite(value);
const isRecord: Guard<Record<string, unknown>> = (value): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isCardList: Guard<CardId[]> = (value): value is CardId[] => Array.isArray(value) && value.every(isCardId);

export class MessageFields {
  private readonly values: Record<string, unknown>;

  constructor(value: unknown) {
    if (!isRecord(value)) throw new MalformedMessageError('Expected an object');
    this.values = value;
  }

  private read<Value>(name: string, accepts: Guard<Value>): Value {
    const value = this.values[name];
    if (!accepts(value)) throw new MalformedMessageError(`Unexpected value for "${name}"`);
    return value;
  }

  private readOptional<Value>(name: string, accepts: Guard<Value>): Value | null {
    return this.values[name] === undefined || this.values[name] === null ? null : this.read(name, accepts);
  }

  text(name: string): string {
    return this.read(name, isString);
  }

  optionalText(name: string): string | null {
    return this.readOptional(name, isString);
  }

  number(name: string): number {
    return this.read(name, isNumber);
  }

  territory(name: string): TerritoryId {
    return this.read(name, isTerritoryId);
  }

  cards(name: string): CardId[] {
    return this.read(name, isCardList);
  }

  color(name: string): ArmyColor {
    return this.read(name, isArmyColor);
  }

  optionalColor(name: string): ArmyColor | null {
    return this.readOptional(name, isArmyColor);
  }

  level(name: string): ComputerLevel {
    return this.read(name, isComputerLevel);
  }

  nested(name: string): MessageFields {
    return new MessageFields(this.values[name]);
  }
}
