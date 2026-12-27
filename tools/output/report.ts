export type Report = (message: string) => void;

const secondsSince = (start: number): string => ((performance.now() - start) / 1000).toFixed(1).padStart(5);

export function createTimedReport(): Report {
  const start = performance.now();
  return (message) => console.log(`${secondsSince(start)} s  ${message}`);
}
