export interface GridSize {
  readonly width: number;
  readonly height: number;
}

export interface Grid extends GridSize {
  readonly values: Float32Array;
}

export interface GridLine {
  readonly start: number;
  readonly stride: number;
  readonly length: number;
}

export const createGrid = ({ width, height }: GridSize): Grid => ({
  width,
  height,
  values: new Float32Array(width * height),
});

export const rowsOf = ({ width, height }: GridSize): GridLine[] =>
  Array.from({ length: height }, (_, y) => ({ start: y * width, stride: 1, length: width }));

export const columnsOf = ({ width, height }: GridSize): GridLine[] =>
  Array.from({ length: width }, (_, x) => ({ start: x, stride: width, length: height }));
