export function renderBudget(width: number, height: number, deviceRatio: number, touch: boolean) {
  const ratio = Number.isFinite(deviceRatio) && deviceRatio > 0 ? deviceRatio : 1;
  const area = Math.max(1, width * height);
  return {
    pixelRatio: touch ? Math.min(ratio, 1.5, Math.max(1, Math.sqrt(1_500_000 / area))) : Math.min(ratio, 2),
    shadowSize: touch ? 1024 : 2048,
    particles: touch ? 96 : 180,
    trailDots: touch ? 3 : 6,
    bombLights: touch ? 1 : 2,
  };
}

export function currentRenderBudget() {
  return renderBudget(window.innerWidth, window.innerHeight, window.devicePixelRatio,
    window.matchMedia?.('(any-pointer: coarse)').matches === true);
}
