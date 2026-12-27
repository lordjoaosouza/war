import { isArmyColor, type ArmyColor } from '#domain/army/army-color.ts';
import { deviceStorage, STORAGE_KEYS } from '../../shared/storage/browser-storage.ts';

export const rememberedName = (): string => deviceStorage.read(STORAGE_KEYS.playerName) ?? '';

export function rememberedColor(): ArmyColor | null {
  const color = deviceStorage.read(STORAGE_KEYS.armyColor);
  return isArmyColor(color) ? color : null;
}

export const rememberName = (name: string): boolean => deviceStorage.write(STORAGE_KEYS.playerName, name);

export const rememberColor = (color: ArmyColor): boolean => deviceStorage.write(STORAGE_KEYS.armyColor, color);
