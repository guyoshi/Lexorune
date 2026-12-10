import "./village-preview.css";
// The artwork is a standalone image; the route and discoverable landmarks remain
// independent interactive layers in VillagePreview and VillageLearnerMap.
export function VillageLandscape(){
 return <img className="village-landscape" src="/worlds/02-village/map/map-rooms-v2.svg" width={1600} height={760} alt="" aria-hidden="true" draggable={false}/>;
}
