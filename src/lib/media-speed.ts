// Playback preferences change listening pace, never the source asset or curriculum evidence.
export const mediaSpeeds=[1,.85,.7] as const;
export type MediaSpeed=typeof mediaSpeeds[number];
export function mediaSpeed(value:unknown):MediaSpeed{return mediaSpeeds.find(x=>x===value)??1;}
export function applyMediaSpeed(media:HTMLMediaElement|null,rate:MediaSpeed){if(!media)return;media.defaultPlaybackRate=rate;media.playbackRate=rate;if("preservesPitch" in media)media.preservesPitch=true;}

// Start at normal; one tap cycles slow, medium, normal. Keep the teaching rates unchanged.
export function nextMediaSpeed(rate:MediaSpeed):MediaSpeed{return rate===1?.7:rate===.7?.85:1;}
export function mediaSpeedLevel(rate:MediaSpeed):1|2|3{return rate===.7?1:rate===.85?2:3;}
