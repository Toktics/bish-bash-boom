import * as THREE from 'three';
import { MAX_PIT_CAPACITY, PIT_RADIUS } from '../game/constants';

/** Fixed gauges are shared; load changes never allocate or dispose GPU buffers. */
export function createPitGauges(): THREE.RingGeometry[] {
  return Array.from({ length: MAX_PIT_CAPACITY + 1 }, (_, count) => new THREE.RingGeometry(
    PIT_RADIUS - 0.34, PIT_RADIUS - 0.1, 48, 1, Math.PI / 2,
    Math.max(0.01, Math.min(1, count / MAX_PIT_CAPACITY) * Math.PI * 2)
  ));
}

export const FUSE_STEPS = 20;
export const FUSE_RADIAL_SEGMENTS = 10;

/** Reveal a prefix of an existing tube; keep its buffers and material intact. */
export function burnFuse(geometry: THREE.BufferGeometry, bucket: number): void {
  geometry.setDrawRange(0, Math.max(0, Math.min(FUSE_STEPS, bucket)) * FUSE_RADIAL_SEGMENTS * 6);
}
