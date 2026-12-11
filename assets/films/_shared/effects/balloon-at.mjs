import {frameAt} from "./frame-at.mjs";
/** Place a frame balloon above a rig head pivot and transform its separate payload in lockstep. */
export function balloonAt(effect, elapsedMs, headPivot, {viewport=[1280,720],reducedMotion=false}={}) {
  if (!effect?.id?.startsWith("balloon-") || !Array.isArray(effect.contentBox) || !Array.isArray(effect.poseByFrame) || !Array.isArray(headPivot) || headPivot.length!==2 || !headPivot.every(Number.isFinite)) throw new TypeError("Invalid balloon or head pivot");
  const frame=frameAt(effect,elapsedMs,{reducedMotion});
  if (!frame) return null;
  const pose=effect.poseByFrame[frame.index];
  if (!pose || !Number.isFinite(pose.scale) || !Number.isFinite(pose.opacity)) throw new TypeError("Invalid balloon pose");
  const x=Math.max(0,Math.min(viewport[0]-256,headPivot[0]+effect.headAnchorOffset[0]-effect.pivot[0]));
  const y=Math.max(0,Math.min(viewport[1]-256,headPivot[1]+effect.headAnchorOffset[1]-effect.pivot[1]));
  return {file:frame.file,index:frame.index,origin:[x,y],contentBox:effect.contentBox,contentTransform:`translate(${x+effect.pivot[0]} ${y+effect.pivot[1]}) scale(${pose.scale}) translate(${-effect.pivot[0]} ${-effect.pivot[1]})`,contentOpacity:pose.opacity};
}
