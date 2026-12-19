import "./village-preview.css";
// The artwork is a standalone image; the route and discoverable landmarks remain
// independent interactive layers in VillagePreview and the Village learner map (WorldLearnerMap).
export function VillageLandscape(){
 return <img className="village-landscape" src="/worlds/02-village/map/map.webp" width={1600} height={760} alt="" aria-hidden="true" draggable={false}/>;
}
