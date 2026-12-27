export type Easing = (progress: number) => number;

export const linear: Easing = (progress) => progress;

export const easeInOut: Easing = (progress) => progress * progress * (3 - 2 * progress);

export const easeOut: Easing = (progress) => 1 - (1 - progress) ** 3;

export const easeIn: Easing = (progress) => progress * progress * progress;
