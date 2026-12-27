import { QuadraticBezierCurve3, Vector3 } from 'three';
import { TOKEN_RADIUS } from '../armies/token-geometry.ts';

export interface RibbonRoute {
  readonly start: Vector3;
  readonly end: Vector3;
  readonly stackScale: number;
  readonly lookDirection: Vector3;
}

const START_CLEARANCE = 0.12;
const LONGEST_START_GAP = 0.25;
const END_GAP_PER_RADIUS = 1.08;
const LONGEST_END_GAP = 0.22;

const ARCH = { lowest: 0.7, growth: 0.2, highest: 6, sideways: 0.07 };
const WIDTH = { narrowest: 0.9, growth: 0.03, widest: 1.6, largestShareOfLength: 0.24 };

const HEAD_LENGTH_PER_WIDTH = 1.65;
const LONGEST_HEAD_SHARE = 0.5;
const HEAD_HALF_WIDTH = 1.2;
const SHAFT_HALF_WIDTH = 0.5;
const SHAFT_START_WIDTH = 0.62;

export class RibbonShape {
  readonly sideways: Vector3;
  readonly length: number;
  readonly neck: number;
  private readonly curve: QuadraticBezierCurve3;
  private readonly width: number;
  private readonly headShare: number;
  private readonly neckPoint: Vector3;
  private readonly headDirection: Vector3;

  constructor({ start, end, stackScale }: RibbonRoute) {
    const heading = end.clone().sub(start).setY(0);
    const distance = heading.length();
    heading.normalize();
    this.sideways = new Vector3(-heading.z, 0, heading.x);
    const stackRadius = TOKEN_RADIUS * stackScale;
    const startGap = Math.min(stackRadius + START_CLEARANCE, distance * LONGEST_START_GAP);
    const endGap = Math.min(stackRadius * END_GAP_PER_RADIUS, distance * LONGEST_END_GAP);
    const from = start.clone().addScaledVector(heading, startGap);
    const to = end.clone().addScaledVector(heading, -endGap);
    const middle = from.clone().lerp(to, 0.5).addScaledVector(this.sideways, distance * ARCH.sideways);
    middle.y += Math.min(ARCH.highest, ARCH.lowest + distance * ARCH.growth);
    this.curve = new QuadraticBezierCurve3(from, middle, to);
    this.length = this.curve.getLength();
    const width = Math.min(WIDTH.widest, WIDTH.narrowest + distance * WIDTH.growth) * stackScale;
    this.width = Math.min(width, this.length * WIDTH.largestShareOfLength);
    this.headShare = Math.min(LONGEST_HEAD_SHARE, (this.width * HEAD_LENGTH_PER_WIDTH) / this.length);
    this.neck = 1 - this.headShare;
    this.neckPoint = this.curve.getPointAt(this.neck);
    this.headDirection = to.clone().sub(this.neckPoint).normalize();
  }

  centerAt(progress: number): Vector3 {
    if (!this.isHead(progress)) return this.curve.getPointAt(progress);
    return this.neckPoint.clone().lerp(this.curve.v2, (progress - 1 + this.headShare) / this.headShare);
  }

  directionAt(progress: number): Vector3 {
    return this.isHead(progress) ? this.headDirection.clone() : this.curve.getTangentAt(progress);
  }

  halfWidthAt(progress: number): number {
    if (this.isHead(progress)) return this.width * HEAD_HALF_WIDTH * ((1 - progress) / this.headShare);
    return this.width * SHAFT_HALF_WIDTH * (SHAFT_START_WIDTH + (1 - SHAFT_START_WIDTH) * progress);
  }

  private isHead(progress: number): boolean {
    return progress > this.neck;
  }
}
