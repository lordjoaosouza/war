import type { Celsius, Degrees, Path } from './units.ts';

export interface TemperatureAnomaly {
  readonly warming: Celsius;
  readonly width: Degrees;
  readonly path: Path;
}

export const TEMPERATURE_ANOMALIES: Readonly<Record<string, TemperatureAnomaly>> = {
  atlanticEurope: { warming: 6, width: 9, path: [[-4, 52], [6, 58], [14, 64], [20, 68]] },
  europe: { warming: 3, width: 8, path: [[14, 50], [28, 52]] },
  russia: { warming: -2, width: 9, path: [[60, 60], [80, 60]] },
  easternSiberia: { warming: -9, width: 11, path: [[104, 66], [126, 66], [146, 66]] },
  northernCanada: { warming: -7, width: 10, path: [[-100, 66], [-82, 64], [-72, 60]] },
  arcticArchipelago: { warming: -6, width: 7, path: [[-104, 74], [-84, 76]] },
  southernAlaska: { warming: 4, width: 5, path: [[-152, 59], [-136, 57]] },
  labrador: { warming: -4, width: 5, path: [[-66, 56]] },
  tibet: { warming: -3, width: 6, path: [[86, 33]] },
};
