/** TrafficDirector: spawns and moves proxy vehicles across the road lanes.
 * Exposes current gap-rule readings and a freeze for feedback. */

import { TRAFFIC_TUNING, ROAD_Y, VEHICLE_SIZE, VEHICLE_COLOR, DESIRED_PACE, PICKUP_TUNING, ONEWAY_TUNING, adjacentLaneIndexes, danfoDriftDirection, danfoMayStop, rollOnewayKind, VehicleKind } from "./ViaTransitum/trafficTuning";
import type { VehicleReading } from "./ViaTransitum/gapRule";
import type { CheckSide } from "./ViaTransitum/checkTracker";

type Vehicle = {
  object: SceneObject;
  lane: number;
  targetLane: number;
  speed: number;
  /** Pace the vehicle wants to cruise at; the lane clamps it. Danfo
   * dawdle, cars run the middle, okada push for the fast lane. */
  desiredSpeed: number;
  /** Seconds left stopped for a danfo pickup; 0 means not stopping. */
  pickupTimer: number;
  /** Lifecycle for the one-stop rule: a danfo pushes outward to lane 3+,
   * then heads back to lane 1 for its single pickup. */
  reachedOuter: boolean;
  hasStopped: boolean;
  kind: VehicleKind;
  baseColor: vec3;
  /** One-way runners: stay on lane 1 against traffic, then veer off into
   * the grass on the learner side. Never drift to lanes 2-4. */
  oneway: boolean;
  /** Seconds left on the road before veering; only read when oneway. */
  veerTimer: number;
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
    // Every run starts in an entry lane (lane 1); vehicles migrate
    // outward to faster lanes on their own. Only entry lanes spawn.
    for (let lane = 0; lane < TRAFFIC_TUNING.lanes.length; lane++) {
      if (!TRAFFIC_TUNING.lanes[lane].entry) {
        continue;
      }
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
    // The lane gives the speed: each vehicle cruises at its desired pace
    // clamped to its current lane's band, and drifts outward whenever the
    // neighbor lane is clear and fits the pace better. A slow vehicle in a
    // fast lane pulls inward; a fast vehicle stuck behind a dawdler pulls
    // outward to overtake, then keeps circulating. Lane changes glide
    // sideways instead of snapping.
    const lanes = TRAFFIC_TUNING.lanes;
    for (const vehicle of this.vehicles) {
      const lane = lanes[vehicle.targetLane];
      const transform = vehicle.object.getTransform();
      const pos = transform.getLocalPosition();
      if (this.updatePickup(vehicle, dt)) {
        continue;
      }
      if (vehicle.oneway) {
        this.updateOneway(vehicle, dt);
        continue;
      }
      let speed = this.laneClampedSpeed(vehicle, vehicle.targetLane);
      const leader = this.leaderAhead(vehicle);
      if (leader !== null) {
        const fx = pos.x;
        const lx = leader.object.getTransform().getLocalPosition().x;
        const bumperGap =
          Math.abs(lx - fx) -
          (VEHICLE_SIZE[vehicle.kind].x + VEHICLE_SIZE[leader.kind].x) / 2;
        if (bumperGap < lane.minGapCm) {
          speed = Math.min(speed, leader.speed);
          if (vehicle.targetLane === vehicle.lane) {
            // Blocked: try an adjacent lane, preferring the one that fits
            // the pace best, before settling for the leader's crawl.
            // Only lanes that allow this kind (okadas never take lane 4).
            const options = adjacentLaneIndexes(vehicle.lane, lanes.length).filter(
              (other) => this.laneFits(vehicle, other)
            );
            options.sort(
              (a, b) =>
                Math.abs(this.laneClampedSpeed(vehicle, b) - vehicle.desiredSpeed) -
                Math.abs(this.laneClampedSpeed(vehicle, a) - vehicle.desiredSpeed)
            );
            if (options.length > 0) {
              vehicle.targetLane = options[0];
            }
          }
        }
        if (bumperGap <= 0) {
          speed = 0;
        }
      } else if (vehicle.targetLane === vehicle.lane) {
        // Open road: danfo run their push-out-then-come-back lifecycle
        // until the single pickup is done; everything else drifts to the
        // adjacent lane that fits the pace best.
        const drift = danfoDriftDirection(
          vehicle.kind,
          vehicle.lane,
          vehicle.reachedOuter,
          vehicle.hasStopped
        );
        if (drift === 1) {
          // Outward: step to the further adjacent lane if it allows us.
          const options = adjacentLaneIndexes(vehicle.lane, lanes.length).filter(
            (other) => other > vehicle.lane && this.laneFits(vehicle, other)
          );
          if (options.length > 0) {
            vehicle.targetLane = Math.max(...options);
          }
        } else if (drift === -1) {
          // Inward: step to the nearer adjacent lane if it allows us.
          const options = adjacentLaneIndexes(vehicle.lane, lanes.length).filter(
            (other) => other < vehicle.lane && this.laneFits(vehicle, other)
          );
          if (options.length > 0) {
            vehicle.targetLane = Math.min(...options);
          }
        } else if (drift === null) {
          const options = adjacentLaneIndexes(vehicle.lane, lanes.length).filter(
            (other) => this.laneFits(vehicle, other)
          );
          let best = vehicle.lane;
          let bestFit = Math.abs(speed - vehicle.desiredSpeed);
          for (const other of options) {
            const fit = Math.abs(
              this.laneClampedSpeed(vehicle, other) - vehicle.desiredSpeed
            );
            if (fit < bestFit - 1) {
              best = other;
              bestFit = fit;
            }
          }
          vehicle.targetLane = best;
        }
        // drift === 0: hold lane 1 for the pickup roll below.
      } else if (this.laneClearFor(vehicle, vehicle.lane)) {
        // Mid-glide with nothing ahead: settle back before chasing a lane
        // further out, so vehicles don't skip lanes in one sweep.
        vehicle.targetLane = vehicle.lane;
      }
      vehicle.speed = speed;
      pos.x += lane.direction * speed * dt;
      const wrapX = TRAFFIC_TUNING.wrapX;
      if (pos.x > wrapX) {
        pos.x = -wrapX;
      } else if (pos.x < -wrapX) {
        pos.x = wrapX;
      }
      // Recycled to the far end: the run restarts at the entry lane, so
      // settle home instead of piling onto the spawn area mid-overtake.
      if (Math.abs(pos.x - -lane.direction * wrapX) < lane.minGapCm) {
        vehicle.targetLane = vehicle.lane;
        vehicle.lane = vehicle.targetLane;
      }
      // A finished glide becomes the new home lane: the pull-back rule is
      // gone, circulation replaces it. Record lifecycle milestones: a
      // danfo that reaches lane 3+ has been out and may come back for
      // its single pickup.
      if (vehicle.targetLane !== vehicle.lane) {
        const passZ = lanes[vehicle.targetLane].laneZ;
        if (Math.abs(passZ - pos.z) <= 1) {
          vehicle.lane = vehicle.targetLane;
          if (vehicle.kind === "danfo" && vehicle.lane >= 2) {
            vehicle.reachedOuter = true;
          }
        }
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

  /** One-way runners: lane 1 only, against traffic (+X). They wait when
   * blocked while the blocker sidesteps to lane 2, then veer into the
   * grass on the learner side and despawn. Returns nothing; removes the
   * vehicle when it leaves the road. */
  private updateOneway(vehicle: Vehicle, dt: number): void {
    const transform = vehicle.object.getTransform();
    const pos = transform.getLocalPosition();
    vehicle.veerTimer -= dt;
    if (vehicle.veerTimer <= 0) {
      // Veer into the grass: drift toward the learner past lane 1.
      pos.z += Math.min(ONEWAY_TUNING.veerOffZ - pos.z, 120 * dt);
      pos.x += 200 * dt;
      transform.setLocalPosition(pos);
      if (pos.z >= ONEWAY_TUNING.veerOffZ - 1) {
        this.removeVehicle(vehicle);
      }
      return;
    }
    let speed = this.laneClampedSpeed(vehicle, 0);
    const leader = this.leaderAheadOneway(vehicle);
    if (leader !== null) {
      const fx = pos.x;
      const lx = leader.object.getTransform().getLocalPosition().x;
      const bumperGap =
        Math.abs(lx - fx) -
        (VEHICLE_SIZE[vehicle.kind].x + VEHICLE_SIZE[leader.kind].x) / 2;
      const lane = TRAFFIC_TUNING.lanes[0];
      if (bumperGap < lane.minGapCm) {
        // Wait: hold position while the blocker moves to lane 2.
        speed = 0;
        if (!leader.oneway && leader.targetLane === leader.lane) {
          const options = adjacentLaneIndexes(leader.lane, TRAFFIC_TUNING.lanes.length).filter(
            (other) => other > leader.lane && this.laneFits(leader, other)
          );
          if (options.length > 0) {
            leader.targetLane = Math.min(...options);
          }
        }
      }
      if (bumperGap <= 0) {
        speed = 0;
      }
    }
    vehicle.speed = speed;
    pos.x += speed * dt;
    const wrapX = TRAFFIC_TUNING.wrapX;
    if (pos.x > wrapX) {
      pos.x = -wrapX;
    }
    transform.setLocalPosition(pos);
  }

  /** Nearest vehicle ahead of a one-way runner: ahead means further along
   * +X, the opposite of the lane direction. */
  private leaderAheadOneway(follower: Vehicle): Vehicle | null {
    const fx = follower.object.getTransform().getLocalPosition().x;
    let best: Vehicle | null = null;
    let bestDist = Infinity;
    for (const other of this.vehicles) {
      if (other === follower || other.targetLane !== follower.targetLane) {
        continue;
      }
      const ox = other.object.getTransform().getLocalPosition().x;
      const dist = ox - fx;
      if (dist > 0 && dist < bestDist) {
        bestDist = dist;
        best = other;
      }
    }
    return best;
  }

  /** Removes a vehicle that left the road (one-way veer-off). */
  private removeVehicle(vehicle: Vehicle): void {
    vehicle.object.destroy();
    const index = this.vehicles.indexOf(vehicle);
    if (index >= 0) {
      this.vehicles.splice(index, 1);
    }
  }

  /** Pace the vehicle would run on `laneIndex`: desired pace clamped to
   * the lane band (lanes set the ceiling, sluggish starts set the floor). */
  private laneClampedSpeed(vehicle: Vehicle, laneIndex: number): number {
    const lane = TRAFFIC_TUNING.lanes[laneIndex];
    return Math.max(lane.minSpeed, Math.min(vehicle.desiredSpeed, lane.maxSpeed));
  }

  /** Danfo pickups on lane 1: one stop per run, only after the danfo has
   * been out to lane 3+ and come back — never on the way out. Returns
   * true while stopped (caller skips the rest of motion for this frame).
   * Gating lives in danfoMayStop; the rate roll and tuning in
   * PICKUP_TUNING. */
  private updatePickup(vehicle: Vehicle, dt: number): boolean {
    // One-way danfo never stop for pickups: they run against traffic and
    // only veer off into the grass.
    if (vehicle.oneway) {
      return false;
    }
    if (vehicle.pickupTimer > 0) {
      vehicle.pickupTimer -= dt;
      vehicle.speed = 0;
      if (vehicle.pickupTimer <= 0) {
        vehicle.hasStopped = true;
      }
      return true;
    }
    if (
      danfoMayStop(
        vehicle.kind,
        vehicle.lane,
        vehicle.speed,
        vehicle.hasStopped,
        vehicle.reachedOuter
      ) &&
      Math.random() < PICKUP_TUNING.chance * dt
    ) {
      const [minStop, maxStop] = PICKUP_TUNING.stopSeconds;
      vehicle.pickupTimer = minStop + Math.random() * (maxStop - minStop);
      vehicle.speed = 0;
      return true;
    }
    return false;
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

  /** True when `vehicle` may move to `laneIndex`: the lane allows its
   * kind (okadas never take lane 4) and it can sit there clear. */
  private laneFits(vehicle: Vehicle, laneIndex: number): boolean {
    if (!TRAFFIC_TUNING.lanes[laneIndex].kinds.includes(vehicle.kind)) {
      return false;
    }
    return this.laneClearFor(vehicle, laneIndex);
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
    // One-way runners spawn opposite the lane direction so they face
    // oncoming traffic; share comes from ONEWAY_TUNING.
    const oneway = Math.random() < ONEWAY_TUNING.share;
    const kind = oneway
      ? rollOnewayKind()
      : lane.kinds[Math.floor(Math.random() * lane.kinds.length)];
    // Desired pace comes from the kind, not the spawn lane: the lane
    // clamps it (see laneClampedSpeed), and the vehicle migrates outward
    // until a lane fits.
    const pace = DESIRED_PACE[kind];
    const desiredSpeed = pace.min + Math.random() * (pace.max - pace.min);
    const speed = Math.max(
      lane.minSpeed,
      Math.min(desiredSpeed, lane.maxSpeed)
    );
    const size = VEHICLE_SIZE[kind];
    const tuned = VEHICLE_COLOR[kind];
    const baseColor = new vec3(tuned.r, tuned.g, tuned.b);
    // One-way runners face +X against traffic, starting at the far end;
    // normal traffic faces -X as before.
    const spawnX = oneway ? TRAFFIC_TUNING.wrapX : -lane.direction * TRAFFIC_TUNING.wrapX;
    const faceYaw = oneway ? 0 : Math.PI;
    const [minVeer, maxVeer] = ONEWAY_TUNING.veerAfterSeconds;
    const veerTimer = minVeer + Math.random() * (maxVeer - minVeer);

/** World scale: prefab models are built small; spawn at life size. */
const WORLD_SCALE = 2.0;

    if (kind === "okada" && !isNull(this.okadaPrefab)) {
      const vehicle = this.okadaPrefab.instantiate(null);
      vehicle.name = "Vehicle-okada";
      vehicle.getTransform().setLocalPosition(
        new vec3(spawnX, ROAD_Y, lane.laneZ)
      );
      vehicle.getTransform().setLocalRotation(quat.fromEulerAngles(0, faceYaw, 0));
      vehicle.getTransform().setLocalScale(new vec3(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE));
      this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, desiredSpeed, pickupTimer: 0, reachedOuter: false, hasStopped: false, kind, baseColor, oneway, veerTimer });
      return;
    }

    if (kind === "car" && !isNull(this.carPrefab)) {
      const vehicle = this.carPrefab.instantiate(null);
      vehicle.name = "Vehicle-car";
      vehicle.getTransform().setLocalPosition(
        new vec3(spawnX, ROAD_Y, lane.laneZ)
      );
      vehicle.getTransform().setLocalRotation(quat.fromEulerAngles(0, faceYaw, 0));
      vehicle.getTransform().setLocalScale(new vec3(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE));
      this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, desiredSpeed, pickupTimer: 0, reachedOuter: false, hasStopped: false, kind, baseColor, oneway, veerTimer });
      return;
    }

    if (kind === "danfo" && !isNull(this.danfoPrefab)) {
      const vehicle = this.danfoPrefab.instantiate(null);
      vehicle.name = "Vehicle-danfo";
      vehicle.getTransform().setLocalPosition(
        new vec3(spawnX, ROAD_Y, lane.laneZ)
      );
      vehicle.getTransform().setLocalRotation(quat.fromEulerAngles(0, faceYaw, 0));
      vehicle.getTransform().setLocalScale(new vec3(WORLD_SCALE, WORLD_SCALE, WORLD_SCALE));
      this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, desiredSpeed, pickupTimer: 0, reachedOuter: false, hasStopped: false, kind, baseColor, oneway, veerTimer });
      return;
    }

    const vehicle = global.scene.createSceneObject("Vehicle-" + kind);
    vehicle.getTransform().setLocalPosition(
      new vec3(spawnX, ROAD_Y + size.y / 2, lane.laneZ)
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

    this.vehicles.push({ object: vehicle, lane: laneIndex, targetLane: laneIndex, speed, desiredSpeed, pickupTimer: 0, reachedOuter: false, hasStopped: false, kind, baseColor, oneway, veerTimer });
  }

  /** Gap-rule readings: distance of each approaching vehicle to x=0.
   * One-way runners approach from the opposite side, so flip the check. */
  public currentReadings(): VehicleReading[] {
    const readings: VehicleReading[] = [];
    for (const vehicle of this.vehicles) {
      const lane = TRAFFIC_TUNING.lanes[vehicle.lane];
      const x = vehicle.object.getTransform().getLocalPosition().x;
      const direction = vehicle.oneway ? 1 : lane.direction;
      const approaching = direction > 0 ? x < 0 : x > 0;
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
      const direction = vehicle.oneway ? 1 : lane.direction;
      const approaching = direction > 0 ? x < 0 : x > 0;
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
          // Multiplicative highlight: preserves hue (a blue okada stays
          // blue), unlike the old additive boost that washed it to white.
          const boost = (v: number) => Math.min(1, v * (1 + SPOTLIGHT_BOOST));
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
