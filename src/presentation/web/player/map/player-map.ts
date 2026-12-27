import { MathUtils } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { Route } from '#domain/match/match.ts';
import { loadWorldAssets } from '../../world/loading/load-world-assets.ts';
import { loadMapFonts } from '../../world/signs/map-font.ts';
import { WorldScene, type CoveredInsets, type Framing, type MapLabels } from '../../world/world-scene.ts';
import { photographDice } from './dice-portraits.ts';
import { PlayerCamera } from './player-camera.ts';
import { RouteArrow, type ColoredRoute } from './route-arrow.ts';

export interface TerritoryState {
  readonly owner: ArmyColor | null;
  readonly armies: number;
}

export type TerritoryStates = Readonly<Record<TerritoryId, TerritoryState>>;

export interface MapFocus {
  readonly selectable: ReadonlySet<TerritoryId>;
  readonly from: TerritoryId | null;
  readonly to: TerritoryId | null;
  readonly color: ArmyColor | null;
}

export interface PlayerMapParts {
  readonly canvas: HTMLCanvasElement;
  readonly scene: WorldScene;
  readonly labels: MapLabels;
  readonly dicePortraits: string | null;
}

interface Pose {
  readonly height: number;
  readonly dimming: number;
}

const MOST_STAGED_CHANGES = 4;
const PAINTING_MS = 380;
const WITHDRAWAL_MS = 320;
const MARCH_PAINTING_SHARE = 1.1;

const RESTING: Pose = { height: 0, dimming: 0 };
const RECEDING: Pose = { height: 0, dimming: 0.62 };
const SELECTABLE: Pose = { height: 0.55, dimming: 0 };
const ON_THE_ROUTE: Pose = { height: 1.15, dimming: 0 };

const STACK_LEGIBILITY = { pixelsPerUnit: 11, largestScale: 1.6 };
const LABEL_LEGIBILITY = { pixelsPerUnit: 12.5, largestScale: 1.32 };

const scaleToRead = (legibility: typeof STACK_LEGIBILITY, pixelsPerUnit: number): number =>
  MathUtils.clamp(legibility.pixelsPerUnit / pixelsPerUnit, 1, legibility.largestScale);

function poseOf(territory: TerritoryId, { selectable, from, to }: MapFocus): Pose {
  if (territory === from || territory === to) return ON_THE_ROUTE;
  if (selectable.has(territory)) return SELECTABLE;
  return selectable.size > 0 || from ? RECEDING : RESTING;
}

export class PlayerMap {
  readonly canvas: HTMLCanvasElement;
  readonly camera: PlayerCamera;
  readonly dicePortraits: string | null;
  private readonly scene: WorldScene;
  private readonly arrow: RouteArrow;
  private readonly marches = new Map<TerritoryId, symbol>();
  private labels: MapLabels;
  private insets: CoveredInsets = { top: 0, right: 0, bottom: 0 };
  private territories: TerritoryStates | null = null;
  private battle: Route | null = null;
  private focusedRoute: ColoredRoute | null = null;

  constructor({ canvas, scene, labels, dicePortraits }: PlayerMapParts) {
    this.canvas = canvas;
    this.scene = scene;
    this.labels = labels;
    this.dicePortraits = dicePortraits;
    this.arrow = new RouteArrow(scene);
    this.camera = new PlayerCamera(
      (territory) => this.labels.territory(territory).join(' ').length,
      (framing, pixelsPerUnit) => this.look(framing, pixelsPerUnit),
    );
  }

  get covered(): CoveredInsets {
    return this.insets;
  }

  measure(covered: CoveredInsets): void {
    const { canvas, scene, camera } = this;
    this.insets = covered;
    scene.cover(covered);
    camera.measure(canvas.clientWidth - covered.right, canvas.clientHeight - covered.top - covered.bottom);
    camera.moveTo(camera.view);
  }

  territoryAt(x: number, y: number): TerritoryId | null {
    return this.scene.territoryAt(x, y + this.insets.top);
  }

  show(territories: TerritoryStates, battle: Route | null): void {
    const newBattle = battle === this.battle ? null : battle;
    this.territories = territories;
    this.battle = battle;
    const outdated = TERRITORY_IDS.filter((id) => this.isOutdated(id, territories[id]));
    for (const id of outdated) {
      if (outdated.length > MOST_STAGED_CHANGES) this.cutTo(id, territories[id]);
      else if (!this.marches.has(id)) this.stage(id, territories[id], newBattle);
    }
    this.arrow.point(this.focusedRoute);
  }

  focus(focus: MapFocus): void {
    const { from, to, color } = focus;
    this.focusedRoute = from && to && color ? { from, to, color } : null;
    for (const id of TERRITORY_IDS) {
      const { height, dimming } = poseOf(id, focus);
      this.scene.pose(id, height, dimming);
    }
    this.arrow.point(this.focusedRoute);
  }

  march(from: TerritoryId, to: TerritoryId, armies: number, color: ArmyColor, durationMs: number): void {
    const march = Symbol('march');
    this.marches.set(from, march).set(to, march);
    void this.scene.paint(to, color, { durationMs: durationMs * MARCH_PAINTING_SHARE, from });
    void this.scene.march(from, to, armies, durationMs).then(() => {
      for (const id of [from, to]) if (this.marches.get(id) === march) this.marches.delete(id);
      if (this.territories) this.show(this.territories, this.battle);
    });
  }

  relabel(labels: MapLabels): void {
    if (labels === this.labels) return;
    this.labels = labels;
    this.scene.relabel(labels);
  }

  dispose(): void {
    this.camera.stop();
    this.scene.dispose();
    this.canvas.remove();
  }

  private look(framing: Framing, pixelsPerUnit: number): void {
    this.scene.scaleStacks(scaleToRead(STACK_LEGIBILITY, pixelsPerUnit), scaleToRead(LABEL_LEGIBILITY, pixelsPerUnit));
    this.scene.jumpTo(framing);
  }

  private isOutdated(id: TerritoryId, { owner, armies }: TerritoryState): boolean {
    return owner !== this.scene.ownerOf(id) || armies !== this.scene.armiesOn(id);
  }

  private cutTo(id: TerritoryId, { owner, armies }: TerritoryState): void {
    void this.scene.paint(id, owner, { durationMs: 0 });
    this.scene.setArmies(id, armies);
  }

  private stage(id: TerritoryId, { owner, armies }: TerritoryState, battle: Route | null): void {
    const { scene } = this;
    const armiesLost = scene.armiesOn(id) - armies;
    void scene.paint(id, owner, { durationMs: PAINTING_MS });
    if (armiesLost === 0) scene.setArmies(id, armies);
    else if (armiesLost < 0) void scene.land(id, armies);
    else if (id === battle?.from) scene.lose(id, armiesLost, battle.to);
    else if (id === battle?.to) scene.lose(id, armiesLost, battle.from);
    else void scene.withdraw(id, armiesLost, WITHDRAWAL_MS);
  }
}

export async function createPlayerMap(labels: MapLabels): Promise<PlayerMap> {
  const [assets] = await Promise.all([loadWorldAssets(true), loadMapFonts()]);
  const canvas = document.createElement('canvas');
  const scene = new WorldScene(canvas, assets, { labels, lightweight: true });
  return new PlayerMap({ canvas, scene, labels, dicePortraits: await photographDice(scene) });
}
