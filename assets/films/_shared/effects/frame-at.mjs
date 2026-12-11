/** Choose a transparent SVG frame using the film clock; deterministic and stateless. */
export function frameAt(effect, elapsedMs, {reducedMotion=false}={}) {
  if (!effect || !Array.isArray(effect.frames) || !effect.frames.length || !Number.isFinite(effect.durationMs) || effect.durationMs<=0) throw new TypeError("Invalid effect");
  if (!Number.isFinite(elapsedMs)) throw new TypeError("Invalid elapsedMs");
  if (elapsedMs<0 || elapsedMs>=effect.durationMs) return null;
  const index=reducedMotion?effect.reducedMotionFrame:Math.min(effect.frames.length-1,Math.floor(elapsedMs/effect.durationMs*effect.frames.length));
  if (!Number.isInteger(index)||index<0||index>=effect.frames.length) throw new TypeError("Invalid frame index");
  return {index,file:effect.frames[index],pivot:effect.pivot};
}
