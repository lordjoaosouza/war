import type { TerritoryId } from '#domain/board/territories.ts';
import type { PlayerMap } from '../../map/player-map.ts';
import { Momentum } from './momentum.ts';

interface Point {
  readonly x: number;
  readonly y: number;
}

const TAP_TOLERANCE_PX = 9;
const WHEEL_ZOOM = 0.0016;
const PINCH_ZOOM = 0.01;

const distanceBetween = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

const middleOf = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export class MapGestures {
  private readonly element: HTMLElement;
  private readonly map: PlayerMap;
  private readonly onTap: (territory: TerritoryId) => void;
  private readonly listening = new AbortController();
  private readonly fingers = new Map<number, Point>();
  private readonly momentum = new Momentum();
  private start: Point | null = null;
  private isDragging = false;

  constructor(element: HTMLElement, map: PlayerMap, onTap: (territory: TerritoryId) => void) {
    this.element = element;
    this.map = map;
    this.onTap = onTap;
    const { signal } = this.listening;
    element.addEventListener('pointerdown', (event) => this.press(event), { signal });
    element.addEventListener('pointermove', (event) => this.move(event), { signal });
    element.addEventListener('pointerup', (event) => this.release(event), { signal });
    element.addEventListener('pointercancel', (event) => this.release(event), { signal });
    element.addEventListener('wheel', (event) => this.roll(event), { signal, passive: false });
  }

  dispose(): void {
    this.listening.abort();
  }

  private press(event: PointerEvent): void {
    this.map.camera.stop();
    const point = this.locate(event);
    this.fingers.set(event.pointerId, point);
    this.isDragging = this.fingers.size > 1;
    if (this.isDragging) return;
    this.momentum.reset();
    this.start = point;
  }

  private move(event: PointerEvent): void {
    const previous = this.fingers.get(event.pointerId);
    if (!previous) return;
    const current = this.locate(event);
    if (!this.isDragging && this.start && distanceBetween(current, this.start) > TAP_TOLERANCE_PX) {
      this.isDragging = true;
      this.element.setPointerCapture(event.pointerId);
    }
    if (!this.isDragging) return;
    this.map.camera.lastTouchedAt = performance.now();
    const other = [...this.fingers].find(([id]) => id !== event.pointerId)?.[1];
    if (other) this.pinch(previous, current, other);
    else this.drag(previous, current);
    this.fingers.set(event.pointerId, current);
  }

  private drag(previous: Point, current: Point): void {
    this.momentum.note(current.x - previous.x, current.y - previous.y);
    this.map.camera.drag(previous.x, previous.y, current.x, current.y);
  }

  private pinch(previous: Point, current: Point, other: Point): void {
    const { camera } = this.map;
    const from = middleOf(previous, other);
    const to = middleOf(current, other);
    camera.drag(from.x, from.y, to.x, to.y);
    const factor = distanceBetween(current, other) / Math.max(1, distanceBetween(previous, other));
    camera.moveTo(camera.zoom(factor, to.x, to.y));
  }

  private release(event: PointerEvent): void {
    if (!this.fingers.delete(event.pointerId) || this.fingers.size) return;
    if (this.isDragging) this.coast();
    else if (event.type === 'pointerup') this.tap();
    this.start = null;
  }

  private coast(): void {
    const flick = this.momentum.flick();
    if (flick) this.map.camera.glide(flick.x, flick.y);
  }

  private tap(): void {
    const territory = this.start && this.map.territoryAt(this.start.x, this.start.y);
    if (territory) this.onTap(territory);
  }

  private roll(event: WheelEvent): void {
    event.preventDefault();
    const { camera } = this.map;
    camera.stop();
    camera.lastTouchedAt = performance.now();
    const { x, y } = this.locate(event);
    camera.moveTo(camera.zoom(Math.exp(-event.deltaY * (event.ctrlKey ? PINCH_ZOOM : WHEEL_ZOOM)), x, y));
  }

  private locate({ clientX, clientY }: MouseEvent): Point {
    const { left, top } = this.element.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top - this.map.covered.top };
  }
}
