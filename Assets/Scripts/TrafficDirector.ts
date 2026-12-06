/** TrafficDirector: spawns and moves proxy vehicles on two lanes.
 * Exposes current gap-rule readings and a freeze for feedback. */

import { TRAFFIC_TUNING, ROAD_Y, VEHICLE_SIZE, VEHICLE_COLOR, VehicleKind } from "./ViaTransitum/trafficTuning";
import type { VehicleReading } from "./ViaTransitum/gapRule";
import type { CheckSide } from "./ViaTransitum/checkTracker";

type Vehicle = {
  object: SceneObject;
  lane: number;
  speed: number;
  kind: VehicleKind;
  baseColor: vec3;
};

const SPOTLIGHT_BOOST: number = 0.6;

@component
export class TrafficDirector extends BaseScriptComponent {
  @input
  boxMesh: RenderMesh;

  @input
  carMaterial: Material;

  @input
  danfoMaterial: Material;

  @input
  okadaMaterial: Material;

  private vehicles: Vehicle[] = [];
  private spawnTimers: number[] = [];
  private frozen: boolean = false;

  onAwake(): void {
    for (let i = 0; i < TRAFFIC_TUNING.lanes.length; i++) {
      this.spawnTimers.push(0);
    }
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  private onUpdate(): void {
    if (this.frozen) {
      return;
    }
    const dt = getDeltaTime();
    this.updateSpawns(dt);
    this.updateMotion(dt);
  }

  private updateSpawns(dt: number): void {
    for (let lane = 0; lane < TRAFFIC_TUNING.lanes.length; lane++) {
      this.spawnTimers[lane] -= dt;
      if (this.spawnTimers[lane] <= 0) {
        this.spawnVehicle(lane);
        this.spawnTimers[lane] = TRAFFIC_TUNING.lanes[lane].spawnEvery;
      }
    }
  }

  private updateMotion(dt: number): void {
    const wrapX = TRAFFIC_TUNING.wrapX;
    for (const vehicle of this.vehicles) {
      const lane = TRAFFIC_TUNING.lanes[vehicle.lane];
      const transform = vehicle.object.getTransform();
      const pos = transform.getLocalPosition();
      pos.x += lane.direction * vehicle.speed * dt;
      if (pos.x > wrapX) {
        pos.x = -wrapX;
      } else if (pos.x < -wrapX) {
        pos.x = wrapX;
      }
      transform.setLocalPosition(pos);
    }
  }

  private spawnVehicle(laneIndex: number): void {
    const lane = TRAFFIC_TUNING.lanes[laneIndex];
    const kind = lane.kinds[Math.floor(Math.random() * lane.kinds.length)];
    const speed =
      lane.minSpeed + Math.random() * (lane.maxSpeed - lane.minSpeed);
    const size = VEHICLE_SIZE[kind];

    const vehicle = global.scene.createSceneObject("Vehicle-" + kind);
    vehicle.getTransform().setLocalPosition(
      new vec3(-lane.direction * TRAFFIC_TUNING.wrapX, ROAD_Y + size.y / 2, lane.laneZ)
    );
    vehicle.getTransform().setLocalScale(new vec3(size.x, size.y, size.z));

    const visual = vehicle.createComponent("RenderMeshVisual");
    visual.mesh = this.boxMesh;
    const tuned = VEHICLE_COLOR[kind];
    const baseColor = new vec3(tuned.r, tuned.g, tuned.b);
    const material =
      kind === "car"
        ? this.carMaterial
        : kind === "danfo"
        ? this.danfoMaterial
        : this.okadaMaterial;
    visual.mainMaterial = material;

    this.vehicles.push({ object: vehicle, lane: laneIndex, speed, kind, baseColor });
  }

  /** Gap-rule readings: distance of each approaching vehicle to x=0. */
  public currentReadings(): VehicleReading[] {
    const readings: VehicleReading[] = [];
    for (const vehicle of this.vehicles) {
      const lane = TRAFFIC_TUNING.lanes[vehicle.lane];
      const x = vehicle.object.getTransform().getLocalPosition().x;
      const approaching = lane.direction > 0 ? x < 0 : x > 0;
      if (approaching) {
        readings.push({ distanceCm: Math.abs(x), speedCmPerSec: vehicle.speed });
      }
    }
    return readings;
  }

  /** Brightens approaching vehicles on the checked side; null clears. */
  public setSpotlight(side: CheckSide | null): void {
    for (const vehicle of this.vehicles) {
      const lane = TRAFFIC_TUNING.lanes[vehicle.lane];
      const x = vehicle.object.getTransform().getLocalPosition().x;
      const approaching = lane.direction > 0 ? x < 0 : x > 0;
      const onSide =
        side !== null &&
        ((side === "left" && x < 0) || (side === "right" && x > 0));
      const visual = vehicle.object.getComponent("RenderMeshVisual");
      if (isNull(visual)) {
        continue;
      }
      if (approaching && onSide) {
        const c = vehicle.baseColor;
        const boost = (v: number) => Math.min(1, v + SPOTLIGHT_BOOST);
        visual.mainPassOverrides = {
          baseColor: new vec4(boost(c.x), boost(c.y), boost(c.z), 1),
        };
      } else if (visual.mainPassOverrides !== null) {
        visual.mainPassOverrides = null;
      }
    }
  }

  public freeze(): void {
    this.frozen = true;
  }

  public unfreeze(): void {
    this.frozen = false;
  }

  public clearVehicles(): void {
    for (const vehicle of this.vehicles) {
      vehicle.object.destroy();
    }
    this.vehicles = [];
    for (let lane = 0; lane < this.spawnTimers.length; lane++) {
      this.spawnTimers[lane] = 0;
    }
  }
}
