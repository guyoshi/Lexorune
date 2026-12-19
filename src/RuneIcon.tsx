// Small original line icons, no font or external dependency.
const paths:Record<string,string>={
 flag:"M5 22V3 M5 4c5-4 9 4 14 0v11c-5 4-9-4-14 0",
 "speed-1":"M3 16a9 9 0 0 1 18 0 M5 16h.01 M12 7h.01 M19 16h.01 M12 16l-5-3 M12 16h.01","speed-2":"M3 16a9 9 0 0 1 18 0 M5 16h.01 M12 7h.01 M19 16h.01 M12 16V10 M12 16h.01","speed-3":"M3 16a9 9 0 0 1 18 0 M5 16h.01 M12 7h.01 M19 16h.01 M12 16l5-3 M12 16h.01",
 dice:"M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M7 7h.01 M17 7h.01 M12 12h.01 M7 17h.01 M17 17h.01", cinema:"M3 9h18v12H3z M3 9l-1-5 18-3 1 5z M7 3l3 5 M13 2l3 5",
 captions:"M3 5h18v14H3z M10.5 10.3a2 2 0 1 0 0 3.4 M16.5 10.3a2 2 0 1 0 0 3.4",
 send:"M22 2 9 15 M22 2l-7 20-6-7-7-6z",back:"M19 12H5 M11 6l-6 6 6 6",chevronback:"M15 5l-7 7 7 7",
 "mic-off":"M3 3l18 18 M9 9v1a3 3 0 0 0 5 2 M9 5a3 3 0 0 1 6 1v3 M5 10v2a7 7 0 0 0 12 5 M19 10v2a7 7 0 0 1-.2 1.7 M12 19v3 M8 22h8",
 mic:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M5 10v2a7 7 0 0 0 14 0v-2 M12 19v3 M8 22h8",stop:"M6 6h12v12H6z",
 music:"M9 18V5l12-3v13 M9 18a3 3 0 1 1-3-3h3 M21 15a3 3 0 1 1-3-3h3",
 translate:"M3 5h9 M7.5 3v2 M5 5c.5 4 3.5 7 7 8.5 M10.5 5c-.5 4-3 7-7 9 M13 21l4.5-11 4.5 11 M14.7 17h5.6",
 info:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 11v6 M12 7h.01",
 alert:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 7v6 M12 16.5h.01",
 pause:"M8 5v14 M16 5v14",moon:"M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z",auto:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 2v20 M12 6a6 6 0 0 1 0 12",
 plug:"M9 2v5 M15 2v5 M6 7h12v4a6 6 0 0 1-12 0z M12 17v5",brain:"M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4a3 3 0 0 0-3 0z M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1",
 key:"M7 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M10 11h11 M18 11v4 M14 11v3",edit:"M4 20h4L19 9l-4-4L4 16z M13 7l4 4",trash:"M4 7h16 M9 7V4h6v3 M6 7l1 14h10l1-14 M10 11v6 M14 11v6",
 globe:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10z",chat:"M4 5h16v11H9l-5 4z",list:"M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",copy:"M9 9h11v11H9z M5 15V4h11",
 reviewagain:"M20 12a8 8 0 1 1-3-6.2 M20 4v5h-5",bolt:"M13 2 4 14h7l-1 8 9-12h-7z",
 expand:"M4 9V4h5 M20 9V4h-5 M4 15v5h5 M20 15v5h-5",focus:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v4 M12 18v4 M2 12h4 M18 12h4",
 close:"M6 6l12 12 M18 6 6 18",menu:"M4 6h16 M4 12h16 M4 18h16",home:"M3 11l9-8 9 8v10h-6v-7H9v7H3z",map:"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15",bag:"M8 7V5a4 4 0 0 1 8 0v2 M5 7h14l2 14H3z M8 12h8",settings:"M10 3h4l.7 2.8 2 .9 2.5-1.5 2 3.5-2 2v2.6l2 2-2 3.5-2.5-1.5-2 .9L14 21h-4l-.7-2.8-2-.9-2.5 1.5-2-3.5 2-2v-2.6l-2-2 2-3.5 2.5 1.5 2-.9L10 3z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",play:"M8 4l12 8-12 8z",lock:"M7 10V7a5 5 0 0 1 10 0v3 M5 10h14v11H5z M12 14v3",check:"M4 12l5 5L20 6",clock:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M12 6v6l4 2",wave:"M4 12c3-4 5-4 8 0s5 4 8 0 M4 17c3-4 5-4 8 0s5 4 8 0 M6 6h12",heart:"M12 21L3 12C-2 5 7 0 12 7c5-7 14-2 9 5z",user:"M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4 21v-2a8 8 0 0 1 16 0v2z",repeat:"M5 8h14l-4-4 M19 16H5l4 4 M19 8v4 M5 16v-4",smile:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8 15q4 5 8 0 M8 9h.01 M16 9h.01",search:"M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M15 15l6 6",drop:"M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13z",pin:"M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",help:"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M9 8a3 3 0 1 1 5 2c-2 1-2 3-2 4 M12 18h.01",book:"M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1z M12 5v15",shield:"M12 2l9 4v6c0 5-5 8-9 10-4-2-9-5-9-10V6z M8 12l3 3 5-6",sound:"M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14",exit:"M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4",plus:"M12 4v16 M4 12h16",
 star:"M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z",chevronright:"M9 5l7 7-7 7",
 door:"M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17 M3 21h18 M15.5 12h.01",
 cart:"M3 4h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6 M9 21h.01 M18 21h.01",
 hand:"M8 12V6a1.5 1.5 0 0 1 3 0V5a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v6a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-4l-1.6-3.2A1.6 1.6 0 0 1 4.5 10L8 12z",
 ear:"M7 10a5 5 0 0 1 10 0c0 3-2 4-3.5 5.5S12 19 10 19a3 3 0 0 1-3-3 M10 10a2.5 2.5 0 0 1 5 0c0 2-1.5 2.5-2.5 4",
 code:"M8 6 3 12l5 6 M16 6l5 6-5 6",
 clipboard:"M7 4h10v17H7z M10 4a2 2 0 0 1 4 0 M10 11h4 M10 15h4",
 cloud:"M7 18h10a4 4 0 0 0 .5-7.97A6 6 0 0 0 6 8.5 4.5 4.5 0 0 0 7 18z",
 "face-1":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8 16q4-4 8 0 M8 9h.01 M16 9h.01 M7 6l2 1 M17 6l-2 1",
 "face-2":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8.5 16q3.5-3 7 0 M8 9h.01 M16 9h.01",
 "face-3":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8.5 15.5h7 M8 9h.01 M16 9h.01",
 "face-4":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M8.5 14q3.5 3.5 7 0 M8 9h.01 M16 9h.01",
 "face-5":"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M7.5 13.5q4.5 5 9 0 M8 9h.01 M16 9h.01",

};
const worldPaths:Record<string,string>={
 minus:"M4 12h16",tree:"M12 3 3 15h18L12 3z M12 9 6 19h12L12 9z M12 19v3",
 town:"M3 21V8l5-3 5 3v13z M13 21V4l8 3v14z M6 12h3 M6 16h3 M16 9h2 M16 13h2 M16 17h2",
 sun:"M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 1v2 M12 21v2 M1 12h2 M21 12h2",
 mountain:"M2 20 9 6l4 7 3-5 6 12H2z M7 10l2 2 2-2 M14 12l2 2 2-2",
 portal:"M12 3a8 8 0 0 0-8 8v10h16V11a8 8 0 0 0-8-8z M12 7c-5 3 4 5 0 10 M8 21h8",
 boat:"M2 15h20l-4 6H6z M12 15V3 M12 4l8 9h-8z M5 5c2-2 4-2 6 0",
 castle:"M3 21V8h4V4h3v4h4V4h3v4h4v13z M10 21v-6a2 2 0 0 1 4 0v6 M7 11h2 M16 11h2",
 crossroads:"M12 2v20 M2 12h20 M12 2l-3 3 M12 2l3 3 M22 12l-3-3 M22 12l-3 3",
 ruins:"M3 21h18 M5 19V9h3v10 M10 19V7h4v12 M16 19V9h3v10 M3 7l9-5 9 5",
 harbour:"M3 19h18 M5 19V9h3v10 M12 19V3 M12 4l8 9h-8z M3 21q4-2 8 0t10 0",
 gear:"M10 3h4l.7 2.8 2 .9 2.5-1.5 2 3.5-2 2v2.6l2 2-2 3.5-2.5-1.5-2 .9L14 21h-4l-.7-2.8-2-.9-2.5 1.5-2-3.5 2-2v-2.6l-2-2 2-3.5 2.5 1.5 2-.9L10 3z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
 debate:"M3 4h8v10H7l-4 4z M13 7h8v10h-4l-4 4z M5 8h4 M15 11h4",
 telescope:"M3 19h18 M12 18v-8 M8 19l4-9 4 9 M4 8l13-5 2 4L6 12z"
};
export function RuneIcon({name,size,className,strokeWidth=1.8}:{name:string;size?:number;className?:string;strokeWidth?:number}){
 return <svg className={"rune-icon"+(className?" "+className:"")} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]??worldPaths[name]??paths.help}/></svg>;
}
