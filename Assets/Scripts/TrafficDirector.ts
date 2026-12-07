/** TrafficDirector: spawns and moves proxy vehicles on two lanes.
 * Exposes current gap-rule readings and a freeze for feedback. */

import { TRAFFIC_TUNING, ROAD_Y, VEHICLE_SIZE, VEHICLE_COLOR, VehicleKind } from "./ViaTransitum/trafficTuning";
import type { VehicleReading } from "./ViaTransitum/gapRule";
import type { CheckSide } from "./ViaTransitum/checkTracker";

type Vehicle = {
  object: SceneObject;
  lane: number;
  targetLane: number;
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
  carPrefab: ObjectPrefab;

  @input
  danfoMaterial: Material;

  @input
  danfoPrefab: ObjectPrefab;

  @input
  okadaMaterial: Material;

  @input
  okadaPrefab: ObjectPrefab;

  private vehicles: Vehicle[] = [];
  private spawnTimers: number[] = [];
  private frozen: boolean = false;
  private running: boolean = false;

  onAwake(): void {
    for (let i = 0; i < TRAFFIC_TUNING.lanes.length; i++) {
      this.spawnTimers.push(0);
    }
    this.createEvent("UpdateEvent").bind(() => this.onUpdate());
  }

  /** Begins spawning; called once the warning dialog is dismissed. */
  public start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.frozen = false;
    print("TrafficDirector: started");
  }

  private onUpdate(): void {
    if (!this.running || this.frozen) {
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
        if (this.spawnClear(lane)) {
          this.spawnVehicle(lane);
          this.spawnTimers[lane] = TRAFFIC_TUNING.lanes[lane].spawnEvery;
        } else {
          // Spawn blocked: retry soon instead of bunching up later.
          this.spawnTimers[lane] = 0.3;
        }
      }
    }
  }

  /** True when no vehicle near the spawn point on the lane or passing through it. */
  private spawnClear(laneIndex: number): boolean {
    const lane = TRAFFIC_TUNING.lanes[laneIndex];
    const spawnX = -lane.direction * TRAFFIC_TUNING.wrapX;
    for (const vehicle of this.vehicles) {
      // Check both home and current lanes: overtakers pass through here too.
      if (vehicle.lane !== laneIndex && vehicle.targetLane !== laneIndex) {
        continue;
      }
      const x = vehicle.object.getTransform().getLocalPosition().x;
      if (Math.abs(x - spawnX) < lane.minGapCm) {
        return false;
      }
    }
    return true;
  }

  private updateMotion(dt: number): void {
    // One-way road, no rear-ending: a blocked driver pulls into the other
    // lane to overtake, then pulls back once clear. Lane changes glide
    // sideways instead of snapping.
    const lanes = TRAFFIC_TUNING.lanes;
    for (const vehicle of this.vehicles) {
      const lane = lanes[vehicle.targetLane];
      const transform = vehicle.object.getTransform();
      const pos = transform.getLocalPosition();
      const leader = this.leaderAhead(vehicle);
      let speed = vehicle.speed;
      if (leader !== null) {
        const fx = pos.x;
        const lx = leader.object.getTransform().getLocalPosition().x;
        const bumperGap =
          Math.abs(lx - fx) -
          (VEHICLE_SIZE[vehicle.kind].x + VEHICLE_SIZE[leader.kind].x) / 2;
        if (bumperGap < lane.minGapCm) {
          const other = 1 - vehicle.targetLane;
          if (vehicle.targetLane === vehicle.lane && this.laneClearFor(vehicle, other)) {
            vehicle.targetLane = other;
          } else {
            speed = Math.min(speed, leader.speed);
          }
        }
        if (bumperGap <= 0) {
          speed = 0;
        }
      } else if (vehicle.targetLane !== vehicle.lane) {
        // Nothing ahead and we're on the passing lane: pull back home.
        if (this.laneClearFor(vehicle, vehicle.lane)) {
          vehicle.targetLane = vehicle.lane;
        }
      }
      pos.x += lane.direction * speed * dt;
      const wrapX = TRAFFIC_TUNING.wrapX;
      if (pos.x > wrapX) {
        pos.x = -wrapX;
      } else if (pos.x < -wrapX) {
        pos.x = wrapX;
      }
      // Recycled to the far end: settle back to the home lane so wrapped
      // vehicles don't pile onto the spawn area mid-overtake.
      if (Math.abs(pos.x - -lane.direction * wrapX) < lane.minGapCm) {
        vehicle.targetLane = vehicle.lane;
      }
      const passZ = lanes[vehicle.targetLane].laneZ;
      if (Math.abs(passZ - pos.z) > 1) {
        // Glide sideways toward the target lane instead of snapping.
        const glide = Math.min(Math.abs(passZ - pos.z), 120 * dt);
        pos.z += Math.sign(passZ - pos.z) * glide;
      } else {
        pos.z = passZ;
      }
      transform.setLocalPosition(pos);
    }
  }

  /** Nearest vehicle ahead of `follower` on its current target lane. */
  private leaderAhead(follower: Vehicle): Vehicle | null {
    const lane = TRAFFIC_TUNING.lanes[follower.targetLane];
    const fx = follower.object.getTransform().getLocalPosition().x;
    let best: Vehicle | null = null;
    let bestDist = Infinity;
    for (const other of this.vehicles) {
      if (other === follower || other.targetLane !== follower.targetLane) {
        continue;
      }
      const ox = other.object.getTransform().getLocalPosition().x;
      // Ahead means further along the lane direction.
      const dist = lane.direction > 0 ? ox - fx : fx - ox;
      if (dist > 0 && dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
    return best;
  }

  /** True when `vehicle` can sit on `laneIndex` without hitting anyone there. */
  private laneClearFor(vehicle: Vehicle, laneIndex: number): boolean {
    const lane = TRAFFIC_TUNING.lanes[laneIndex];
    const vx = vehicle.object.getTransform().getLocalPosition().x;
    for (const other of this.vehicles) {
      if (other === vehicle || other.targetLane !== laneIndex) {
        continue;
      }
      const ox = other.object.getTransform().getLocalPosition().x;
      const bumperGap =
        Math.abs(ox - vx) -
        (VEHICLE_SIZE[vehicle.kind].x + VEHICLE_SIZE[other.kind].x) / 2;
      if (bumperGap < lane.minGapCm) {
        return false;
      }
    }
    return true;
  }

  private spawnVehicle(laneIndex: number): void {
    const lane = TRAFFIC_TUNING.lanes[laneIndex];
    const kind = lane.kinds[Math.floor(Math.random() * lane.kinds.length)];
    const speed =
      lane.minSpeed + Math.random() * (lane.maxSpeed - lane.minSpeed);
    const size = VEHICLE_SIZE[kind];
    const tuned = VEHICLE_COLOR[kind];
    const baseColor = new vec3(tuned.r, tuned.g, tuned.b);

/** World scale: prefab models are built small; spawn at life size. */
const WORLD_SCALE = 2.0;

    if (kind === "okada" && !isNull(this.okadaPrefab)) {
      const vehicle = this.okadaPrefab.instantiate(null);
      vehicle.name = "Vehicle-okada";
      vehicle.getTransform().setLocalPosition(
        new vec3(-lane.direction * TRAFFIC_TUNING.wrapX, ROAD_Y, lane.laneZ)
      );
      vehicle.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0));
      vehicle.getTransform().setLocalScale(new vec3(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE));
      this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, kind, baseColor });
      return;
    }

    if (kind === "car" && !isNull(this.carPrefab)) {
      const vehicle = this.carPrefab.instantiate(null);
      vehicle.name = "Vehicle-car";
      vehicle.getTransform().setLocalPosition(
        new vec3(-lane.direction * TRAFFIC_TUNING.wrapX, ROAD_Y, lane.laneZ)
      );
      vehicle.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0));
      vehicle.getTransform().setLocalScale(new vec3(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE));
      this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, kind, baseColor });
      return;
    }

    if (kind === "danfo" && !isNull(this.danfoPrefab)) {
      const vehicle = this.danfoPrefab.instantiate(null);
      vehicle.name = "Vehicle-danfo";
      vehicle.getTransform().setLocalPosition(
        new vec3(-lane.direction * TRAFFIC_TUNING.wrapX, ROAD_Y, lane.laneZ)
      );
      vehicle.getTransform().setLocalRotation(quat.fromEulerAngles(0, Math.PI, 0));
      vehicle.getTransform().setLocalScale(new vec3(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE));
      this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, kind, baseColor });
      return;
    }

    const vehicle = global.scene.createSceneObject("Vehicle-" + kind);
    vehicle.getTransform().setLocalPosition(
      new vec3(-lane.direction * TRAFFIC_TUNING.wrapX, ROAD_Y + size.y / 2, lane.laneZ)
    );
    vehicle.getTransform().setLocalScale(new vec3(size.x, size.y, size.z));

    const visual = vehicle.createComponent("RenderMeshVisual");
    visual.mesh = this.boxMesh;
    const material =
      kind === "car"
        ? this.carMaterial
        : kind === "danfo"
        ? this.danfoMaterial
        : this.okadaMaterial;
    visual.mainMaterial = material;

    this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, kind, baseColor });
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
      const visuals = vehicle.object.getComponentsInDescendants("RenderMeshVisual");
      if (!visuals || visuals.length === 0) {
        continue;
      }
      for (const visual of visuals) {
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
