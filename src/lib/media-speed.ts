// Playback preferences change listening pace, never the source asset or curriculum evidence.
export const mediaSpeeds=[1,.85,.7] as const;
export type MediaSpeed=typeof mediaSpeeds[number];
export function mediaSpeed(value:unknown):MediaSpeed{return mediaSpeeds.find(x=>x===value)??1;}
export function applyMediaSpeed(media:HTMLMediaElement|null,rate:MediaSpeed){if(!media)return;media.defaultPlaybackRate=rate;media.playbackRate=rate;if("preservesPitch" in media)media.preservesPitch=true;}
