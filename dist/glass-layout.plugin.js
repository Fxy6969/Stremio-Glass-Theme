/**
 * @name Glass Layout [Refract]
 * @description The app around the theme: a bar at the top, bottom or side, titles as a sheet or full screen with trailers, a command bar (Cmd/Ctrl+K), a new player with a pause screen, Auto Skip for intros and recaps, and light and dark mode.
 * @version 27.0.0
 * @author Fxy
 * @updateUrl https://raw.githubusercontent.com/Fxy6969/Stremio-Glass-Theme/v27/dist/glass-layout.plugin.js
 * @source https://github.com/Fxy6969/Stremio-Glass-Theme/tree/v27
 * @license MIT
 */
"use strict";(()=>{function F(e){return`:is([class^="${e}-"], [class*=" ${e}-"])`}function vo(e,t){return Array.from(e.classList).some(a=>a.startsWith(`${t}-`)&&/^[\w-]{5}$/.test(a.slice(t.length+1)))}var _t=new Set,yt=null,Ta=!1;function Gn(){Ta=!1;for(let e of _t){for(let[t,a]of e.mounted)t.isConnected||(e.mounted.delete(t),ho(a));document.querySelectorAll(e.selector).forEach(t=>{if(e.mounted.has(t))return;let a;try{a=e.mount(t)}catch(o){console.error("[Refract] mount failed for",e.selector,o)}e.mounted.set(t,a)})}}function ho(e){try{e?.()}catch(t){console.error("[Refract] cleanup failed",t)}}function uo(){Ta||(Ta=!0,requestAnimationFrame(Gn))}function pe(e,t){let a={selector:e,mount:t,mounted:new Map};return _t.add(a),yt||(yt=new MutationObserver(uo),yt.observe(document.documentElement,{childList:!0,subtree:!0})),uo(),()=>{_t.delete(a);for(let o of a.mounted.values())ho(o);a.mounted.clear(),_t.size===0&&(yt?.disconnect(),yt=null)}}function fo(e,t){let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=t,document.head.appendChild(a)),()=>a?.remove()}var Un=`.mg-card-art > img, .mg-episode-still img, .mg-person img, .mg-hover-art img, ${F("meta-item-container")} ${F("poster-image")}`,bo=new Set;function wo(){let e=t=>{let a=t.target;!(a instanceof HTMLImageElement)||bo.has(a.src)||!a.matches(Un)||(bo.add(a.src),a.dataset.mgFresh="",a.addEventListener("animationend",()=>delete a.dataset.mgFresh,{once:!0}))};return document.addEventListener("load",e,!0),()=>document.removeEventListener("load",e,!0)}var yo=matchMedia("(prefers-color-scheme: light)"),Aa="dark",kt=()=>Aa==="auto"?yo.matches:Aa==="light";function Ft(){document.documentElement.dataset.theme=kt()&&document.documentElement.dataset.mgRoute!=="player"?"light":"dark"}yo.addEventListener("change",Ft);function ko(e){Aa=e,Ft()}var Ca=window,De=()=>Ca.core,at=(e,t,a)=>De()?.dispatch({action:e,args:t},a),Ha=new Set,xo=null;function Eo(){let e=Ca.onCoreEvent;if(!e||e===xo)return;let t=a=>(a?.name==="NewState"&&Array.isArray(a.args)&&Ha.forEach(o=>o(a.args)),e(a));xo=t,Ca.onCoreEvent=t}function ot(e,t){let a=r=>{r.some(s=>e.includes(s))&&t()};Ha.add(a),Eo();let o=window.setInterval(Eo,1e3);return()=>{clearInterval(o),Ha.delete(a)}}function So(e){if(De())return e(),()=>{};let t=window.setInterval(()=>{De()&&(clearInterval(t),e())},100);return()=>clearInterval(t)}var Lo="https://images.metahub.space",$a=e=>/^tt\d+$/.test(e),rt=`:is(.mg-card, .mg-poster, .mg-hover, ${F("meta-item-container")})`,To=new WeakMap,nt=(e,t)=>void To.set(e,t),ve=e=>e.background||($a(e.id)?`${Lo}/background/medium/${e.id}/img`:e.poster)||null,Ao=e=>e.logo||($a(e.id)?`${Lo}/logo/medium/${e.id}/img`:null),Be=(e,t)=>(e.links??[]).filter(a=>a.category===t).map(a=>a.name);function $e(e){let t=Be(e,"imdb")[0];return[e.releaseInfo,e.runtime,...Be(e,"Genres").slice(0,3),t&&`${t} / 10`].filter(Boolean).join(" \xB7 ")}var Me=e=>e.deepLinks?.metaDetailsVideos||`#/detail/${e.type}/${encodeURIComponent(e.id)}`,st=e=>e.deepLinks?.player||e.deepLinks?.metaDetailsStreams||Me(e),jt="https://v3-cinemeta.strem.io",Yn=`#/discover/${encodeURIComponent(`${jt}/manifest.json`)}`,Mo={movie:"movies",series:"shows",channel:"channels"},Qn={top:"Trending",imdbRating:"Featured",year:"New"},Jn=e=>e.addon?.manifest?.name==="Cinemeta"&&Qn[e.id]||e.name;async function Wt(){let t=(await De()?.getState("board"))?.catalogs??[];return{rows:t.flatMap(o=>o.content?.type==="Ready"&&o.content.content?.length?[{key:`${o.addon?.manifest?.name}/${o.type}/${o.id}`,type:o.type,name:`${Jn(o)}${Mo[o.type]&&!o.name.toLowerCase().includes(o.type)?` ${Mo[o.type]}`:""}`,href:o.deepLinks?.discover,titles:o.content.content}]:[]),loading:t.length===0||t.some(o=>!o.content||o.content.type==="Loading")}}var Po=()=>at("CatalogsWithExtra",{action:"LoadRange",args:{start:0,end:40}},"board");async function qt(e,t,a){let o=await fetch(`${jt}/catalog/${e}/top/search=${encodeURIComponent(t)}.json`,{signal:a});return o.ok?(await o.json()).metas??[]:[]}async function le(e,t,a,o){let r=o?`/genre=${encodeURIComponent(o)}`:"",s=await fetch(`${jt}/catalog/${e}/${t}${r}.json`);if(!s.ok)throw new Error(`Cinemeta answered ${s.status}`);let i=await s.json();return{key:`${e}/${t}/${o??""}`,name:a,href:`${Yn}/${e}/${t}?${o?`genre=${encodeURIComponent(o)}`:""}`,titles:(i.metas??[]).map(d=>({...d,links:[...(d.genres??[]).map(c=>({name:c,category:"Genres"})),...d.imdbRating?[{name:d.imdbRating,category:"imdb"}]:[]]}))}}var Pa=new Map;function Co(e){if(e.description||!$a(e.id)||!/^(movie|series)$/.test(e.type))return Promise.resolve(e);let t=`${e.type}/${e.id}`,a=Pa.get(t);return a||(a=fetch(`${jt}/meta/${t}.json`).then(async o=>(await o.json()).meta),Pa.set(t,a),a.catch(()=>Pa.delete(t))),a.then(o=>({...o,...e,description:o.description,links:o.links,runtime:o.runtime,releaseInfo:o.releaseInfo,background:o.background,logo:o.logo}),()=>e)}function Ho(){return["library_recent","library"].flatMap(e=>{try{let t=JSON.parse(localStorage.getItem(e)??"null");return Object.values(t?.items??{})}catch{return[]}})}function xt(e){let t=Math.max(1,Math.round(e/6e4));return t<60?`${t} min`:`${Math.floor(t/60)} h ${t%60} min`}function Xn(e){let[,t,a]=e?.match(/:(\d+):(\d+)$/)??[];return a?`S${t} E${a}`:""}async function it(){let e=await De()?.getState("continue_watching_preview"),t=new Map(Ho().map(a=>[a._id,a.state]));return(e?.items??[]).map(a=>{let o=t.get(a._id)??a.state,r=(o?.duration??0)-(o?.timeOffset??0),s=!!(o?.duration&&o.timeOffset);return{id:a._id,type:a.type,name:a.name,poster:a.poster,deepLinks:a.deepLinks,progress:a.progress,left:[Xn(o?.video_id),s&&r>0?`${xt(r)} left`:""].filter(Boolean).join(" \xB7 ")}})}function $o(e){return Ho().filter(t=>!t.removed&&!t.temp).sort((t,a)=>(a._mtime??"").localeCompare(t._mtime??"")).slice(0,e).map(t=>({id:t._id,type:t.type,name:t.name,poster:t.poster,inLibrary:!0}))}var Ro=async()=>await De()?.getState("player"),Io=async()=>await De()?.getState("meta_details");async function zo(){let e=await De()?.getState("ctx"),{seekTimeDuration:t=1e4,seekShortTimeDuration:a=3e3}=e?.profile?.settings??{};return{long:t/1e3,short:a/1e3}}async function Oo(){return!!(await De()?.getState("ctx"))?.profile?.auth}function Et(e){let t=To.get(e);if(t)return t;let a=Object.keys(e).find(d=>d.startsWith("__reactFiber$")),o=a?e[a]:null;for(let d=0;o&&d<4;d+=1,o=o.return){let c=o.memoizedProps;if(typeof c?.id=="string"&&typeof c.type=="string"&&typeof c.name=="string")return c}let r=e.querySelector('a[href*="#/detail/"]'),[,s,i]=r?.hash.match(/^#\/detail\/([^/]+)\/([^/?]+)/)??[];return!s||!i?null:{id:decodeURIComponent(i),type:s,name:r?.title??"",poster:e.querySelector("img")?.src}}async function Do(e,t){await at("Ctx",t?{action:"AddToLibrary",args:e}:{action:"RemoveFromLibrary",args:e.id})}var No="http://www.w3.org/2000/svg";function A(e,t=!1){let a=document.createElementNS(No,"svg");a.setAttribute("viewBox","0 0 24 24"),a.setAttribute("fill",t?"currentColor":"none"),a.setAttribute("stroke","currentColor"),a.setAttribute("stroke-width","2"),a.setAttribute("stroke-linecap","round"),a.setAttribute("stroke-linejoin","round"),a.setAttribute("aria-hidden","true");let[o,r]=e.split("|");for(let s of[o,r]){if(!s)continue;let i=document.createElementNS(No,"path");i.setAttribute("d",s),s===r&&(i.setAttribute("fill","currentColor"),i.setAttribute("stroke","none")),a.append(i)}return a}function n(e,t,a){let o=document.createElement(e);return o.className=t,a!==void 0&&(o.textContent=a),o}var u={plus:"M12 5v14M5 12h14",check:"M5 12.5l4.500 4.500L19 7.500",play:"|M7 5.600c0-1.300 1.400-2.100 2.500-1.400l9.600 6.300c1 .700 1 2.200 0 2.900l-9.600 6.400C8.400 20.500 7 19.700 7 18.400z",info:"M12 11v6M12 7.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",close:"M6 6l12 12M18 6L6 18",search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.500-3.500",account:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 18.500c1.500-2.500 3.500-3.500 6-3.500s4.500 1 6 3.500",scale:"M4 9V6.500A2.500 2.500 0 0 1 6.500 4H9M15 4h2.500A2.500 2.500 0 0 1 20 6.500V9M20 15v2.500a2.500 2.500 0 0 1-2.500 2.500H15M9 20H6.500A2.500 2.500 0 0 1 4 17.500V15",stats:"M5 19V11M12 19V5M19 19v-5",sources:"M4 7h16M4 12h16M4 17h9M17 15v5M14.500 17.500h5",more:"|M5.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM12 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM18.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z",next:"M9 5l7 7-7 7",back:"M15 5l-7 7 7 7",updown:"M8 10l4-4 4 4M8 14l4 4 4-4",out:"M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",library:"M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z",discover:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.500 5.500-2 5-5 2 2-5z",calendar:"M4 6h16v14H4zM4 11h16M8 3v4M16 3v4",addons:"M4 4h7v7H4zM13 13h7v7h-7zM4 13h7v7H4zM16.500 4v7M13 7.500h7",settings:"M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",home:"M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z",movies:"M4 5h16v14H4zM8 5v14M16 5v14M4 9.500h4M4 14.500h4M16 9.500h4M16 14.500h4",shows:"M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500",anime:"M12 3.500l2.500 5.700 6 .600-4.500 4.100 1.300 6.100L12 16.800 6.700 20l1.300-6.100-4.500-4.100 6-.600z",bar:"M4 5h16v14H4zM4 9.500h16",skip:"|M4.500 6.700c0-1.100 1.200-1.800 2.200-1.200l8.300 5.200c.900.600.900 1.900 0 2.500l-8.300 5.300c-1 .600-2.200-.100-2.200-1.200zM18 5.200h.700c.600 0 1 .400 1 1v11.600c0 .600-.400 1-1 1H18c-.600 0-1-.400-1-1V6.200c0-.600.400-1 1-1z",sound:"M16.300 9.200a4.400 4.400 0 0 1 0 5.600M18.900 6.800a8 8 0 0 1 0 10.400|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",mute:"M17 9.700l4.600 4.600M21.600 9.700L17 14.300|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",soft:"M16.300 9.200a4.400 4.400 0 0 1 0 5.600|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",pause:"|M7.200 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200H7.200c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200zM14.900 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200h-1.900c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200z",ahead:"M12 5a7.500 7.500 0 1 0 7.500 7.500|M11.700 2.100c0-.500.500-.700.900-.500l4 2.800c.400.300.400.800 0 1.100l-4 2.800c-.400.300-.900 0-.900-.500z",behind:"M12 5a7.500 7.500 0 1 1-7.500 7.500|M12.300 2.100c0-.500-.500-.700-.900-.500l-4 2.800c-.400.300-.400.800 0 1.100l4 2.800c.400.300.900 0 .900-.500z",picture:"M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9h.01",captions:"M6.500 4.500h11A3.500 3.500 0 0 1 21 8v6.500a3.500 3.500 0 0 1-3.500 3.500H12.500L9 21v-3H6.500A3.500 3.500 0 0 1 3 14.500V8a3.500 3.500 0 0 1 3.500-3.500zM7 10h3M13 10h4M7 13.500h5M15 13.500h2",episodes:"M4 7h16M4 12h10M4 17h7M17 13v6l4.500-3z",widgets:"|M6 3.500h3.200A2.300 2.300 0 0 1 11.500 5.800V9a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 9V5.800A2.300 2.300 0 0 1 6 3.500zM14.800 3.500H18a2.300 2.300 0 0 1 2.300 2.300V9a2.300 2.300 0 0 1-2.300 2.300h-3.200A2.300 2.300 0 0 1 12.500 9V5.800a2.300 2.300 0 0 1 2.300-2.300zM6 12.500h3.200a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 18v-3.200A2.300 2.300 0 0 1 6 12.500zM14.800 12.500H18a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300h-3.200a2.300 2.300 0 0 1-2.300-2.300v-3.200a2.300 2.300 0 0 1 2.300-2.300z",eye:"M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z",hide:"M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM5 4l14 16",audio:"M4 10.500v3M8 7.500v9M12 4.500v15M16 8v8M20 10.500v3",speed:"M5.800 18.200a8.800 8.800 0 1 1 12.400 0M12 13l3.500-4.500",cast:"M7 17H5.500A2.500 2.500 0 0 1 3 14.500v-7A2.500 2.500 0 0 1 5.500 5h13A2.500 2.500 0 0 1 21 7.500v7a2.500 2.500 0 0 1-2.500 2.500H17|M11.300 14.800a.9.9 0 0 1 1.400 0l4 4.700c.500.600.100 1.500-.700 1.500H8c-.800 0-1.200-.900-.700-1.500z",pip:"M21 10.500v-3A2.500 2.500 0 0 0 18.500 5h-13A2.500 2.500 0 0 0 3 7.500v8A2.500 2.500 0 0 0 5.500 18H9.500|M14 12.500h5.500c.800 0 1.500.700 1.500 1.500v3.500c0 .800-.700 1.500-1.500 1.500H14c-.800 0-1.500-.700-1.500-1.500V14c0-.800.700-1.500 1.500-1.500z",keyboard:"M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M17.500 10h.01M8 14h8",grip:"|M9 4.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 4.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9 16.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 16.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z",edit:"M4.500 19.500l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.500.500a2.100 2.100 0 0 1 0 3L9 18.500zM14 6.500l3.500 3.500",tv:"M5.500 4.500h13A2.500 2.500 0 0 1 21 7v7.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 14.500V7a2.500 2.500 0 0 1 2.500-2.500zM8.500 20.500h7",erase:"M8.500 5.500H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.500L3 12zM11.500 9.500l5 5M16.500 9.500l-5 5",down:"M6 9.500l6 6 6-6",snow:"M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2",party:"M4 20l4.500-11 6.500 6.500zM14 4v2M19 5l-1.500 1.500M20 10h-2M15 9.500c.500-1.500 1.500-2 3-2",sun:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400",moon:"|M20.300 14.300c.300-.100.600.200.500.500A9.300 9.300 0 1 1 9.200 3.200c.300-.100.600.200.500.500a8.600 8.600 0 0 0 10.600 10.600z"};function K(e,t,a,o){let r=n("button",`mg-button mg-${a}`);return r.type="button",t&&r.append(t),a==="round"?(r.setAttribute("aria-label",e),r.dataset.mgTip=e):r.append(n("span","",e)),o&&r.addEventListener("click",o),r}function Se(e,t,a=""){let o=n("img",t);return o.alt=a,o.decoding="async",o.draggable=!1,o.addEventListener("error",()=>o.remove()),e&&(o.src=e),o}var dt=e=>e?.replace("/background/medium/","/background/small/")??null;function ge(e,t,a){let o=n(t,a,e.name),r=Se(Ao(e),"",e.name);return r.addEventListener("load",()=>o.replaceChildren(r),{once:!0}),o}function ye(e,t,a){let o=n("div",t),r=ve(e);if(o.append(Se(dt(r),"mg-art")),a==="full"&&dt(r)!==r){let s=Se(r,"mg-art mg-late");s.addEventListener("load",()=>s.dataset.here="",{once:!0}),o.append(s)}return o}function Mt(e){let t=!!e.inLibrary,a=K("My List",null,"plain",()=>{t=!t,o(),Do(e,t).catch(r=>{t=!t,o(),StremioEnhancedAPI.logger.warn(`Library change failed: ${r}`)})}),o=()=>{a.querySelector("svg")?.remove(),a.prepend(A(t?u.check:u.plus)),a.setAttribute("aria-pressed",String(t))};return o(),a}function Kt(e,t,a=()=>{}){let o=s=>()=>{a(),location.hash=s},r=n("div","mg-actions");return r.append(K("Play",A(u.play,!0),"primary",o(st(e)))),t==="list"&&r.append(Mt(e)),r.append(K("Details",A(u.info),"plain",o(Me(e)))),r}var Bt=12,Zn=1200,es=200,Ra=null,Ia=(e=!1)=>Ra?.(e);function Fe(e,t,a){Ia(!0);let o=t.some(M=>M.checked!==void 0),r=n("div",`mg-menu${o?" mg-choice":""}`),s=n("div","mg-menu-face");s.setAttribute("role",o?"listbox":"menu"),s.setAttribute("aria-label",a??e.getAttribute("aria-label")??"Menu"),a&&s.append(n("div","mg-menu-heading",a));let i=t.map(M=>{let I=n("button","mg-menu-item");I.type="button",I.setAttribute("role",o?"option":"menuitem"),o&&I.setAttribute("aria-selected",String(!!M.checked));let L=n("span","mg-menu-mark"),k=o?M.checked?"M5 12.5l4.500 4.500L19 7.500":null:M.glyph;return k&&L.append(A(k)),I.append(L,n("span","",M.label)),I.addEventListener("click",()=>{_(),M.run()}),I});s.append(...i);let d=n("div","mg-menu-clip");d.append(s),r.append(d),document.body.append(r);let c=e.getBoundingClientRect(),m={width:Math.max(r.offsetWidth,c.width),height:r.offsetHeight},p=i.find((M,I)=>t[I].checked),h=p?c.top+c.height/2-p.offsetTop-p.offsetHeight/2:c.top,g=Math.min(Math.max(c.right-m.width,Bt),innerWidth-m.width-Bt),v=Math.max(Bt,Math.min(h,innerHeight-m.height-Bt));r.style.width=`${m.width}px`,r.style.left=`${Math.round(g)}px`,r.style.top=`${Math.round(v)}px`,r.dataset.from=[c.left-Math.round(g),c.top-Math.round(v),c.width,c.height].join(" "),r.dataset.side=p?"center":"bottom",e.dataset.mgOpen="",e.setAttribute("aria-expanded","true");let f=M=>{let I=i.indexOf(document.activeElement);if(M.key==="Escape"||M.key==="Tab")_();else if(M.key==="ArrowDown")i[(I+1)%i.length]?.focus();else if(M.key==="ArrowUp")i[(I+i.length-1)%i.length]?.focus();else if(M.key==="Home")i[0]?.focus();else if(M.key==="End")i.at(-1)?.focus();else return M.stopPropagation();M.preventDefault(),M.stopPropagation()},T=M=>{if(M.target instanceof Node&&r.contains(M.target))return;_();let I=L=>{L.preventDefault(),L.stopImmediatePropagation()};window.addEventListener("click",I,{capture:!0,once:!0}),setTimeout(()=>window.removeEventListener("click",I,!0),400)},H=()=>_(!0);window.addEventListener("keydown",f,!0),window.addEventListener("pointerdown",T,!0),window.addEventListener("resize",H);let _=(M=!1)=>{Ra=null,window.removeEventListener("keydown",f,!0),window.removeEventListener("pointerdown",T,!0),window.removeEventListener("resize",H),e.setAttribute("aria-expanded","false"),e.isConnected&&r.contains(document.activeElement)&&e.focus({preventScroll:!0});let I=0,L=()=>{clearTimeout(I),delete e.dataset.mgOpen,r.remove()};if(M)return L();r.dataset.closing="",r.addEventListener("mg-closed",L,{once:!0}),I=window.setTimeout(L,"mgLive"in document.documentElement.dataset?Zn:es)};Ra=_,(p??i[0])?.focus({preventScroll:!0})}function za(e,t,a,o){let r=n("button","mg-button mg-select");r.type="button",r.setAttribute("aria-haspopup","listbox");let s=a,i=n("span",""),d=()=>{let c=t.find(m=>m.value===s)?.label??"";i.textContent=c,r.setAttribute("aria-label",`${e}: ${c}`)};return r.append(i,A("M8 10l4-4 4 4M8 14l4 4 4-4")),r.addEventListener("click",()=>Fe(r,t.map(c=>({label:c.label,checked:c.value===s,run(){s=c.value,d(),o(c.value)}})),e)),d(),r}var me=e=>e,Ae=[me({key:"appearance",group:"Appearance",label:"Mode",description:"Light, dark, or whatever the system uses.",initial:"dark",options:[{value:"dark",label:"Dark"},{value:"light",label:"Light"},{value:"auto",label:"Match the system"}]}),me({key:"barPosition",group:"Appearance",label:"Bar position",description:"Names along the top, or icons at the bottom or down the side.",initial:"top",options:[{value:"top",label:"Top"},{value:"bottom",label:"Bottom"},{value:"side",label:"Side"}]}),me({key:"ambient",group:"Appearance",label:"Ambient light",description:"The featured title's colours light the page around it.",initial:!0}),me({key:"rotateFeatured",group:"Appearance",label:"Rotate featured titles",description:"The featured card moves on to the next title by itself.",initial:!0}),me({key:"titleView",group:"Titles",label:"Open titles as",description:"A sheet over the page, or a page that fills the window.",initial:"sheet",options:[{value:"sheet",label:"Sheet"},{value:"full",label:"Full screen"}]}),me({key:"trailers",group:"Titles",label:"Play trailers",description:"When a title opens, its trailer plays without sound in place of the artwork. Trailerio finds it.",initial:!0}),me({key:"hoverDetails",group:"Titles",label:"Details on hover",description:"Rest the pointer on a card to see what the title is about.",initial:!0}),me({key:"people",group:"Titles",label:"Cast and ratings",description:"Photos and lives of the cast, and more ratings. They come from Wikidata, Wikipedia and TVmaze, which are sent the title's IMDb number or the person's name.",initial:!0}),me({key:"quickLook",group:"Titles",label:"Quick Look",description:"Hold a card, or press Space on it, to preview the title.",initial:!0}),me({key:"skipIntro",group:"Player",label:"Intros and recaps",description:"Marks them on the player's bar, and skips them. The times come from introdb.app.",initial:"button",options:[{value:"button",label:"Show a skip button"},{value:"auto",label:"Skip automatically"},{value:"off",label:"Off"}]}),me({key:"pauseScreen",group:"Player",label:"Pause screen",description:"Pausing brings up the title's artwork and what is left of it.",initial:!0}),me({key:"playerWidgets",group:"Player widgets",label:"Widgets in the player",description:"Small glass tiles over the film. Off, the player shows only its controls.",initial:!1}),me({key:"widgetsPlaying",group:"Player widgets",label:"Widgets while playing",description:"They come up with the controls. Off, they wait until you pause.",initial:!0}),me({key:"widgetClock",group:"Player widgets",label:"Clock widget",description:"The day and the time.",initial:!0}),me({key:"widgetEnds",group:"Player widgets",label:"Time left widget",description:"When what you are watching ends.",initial:!0}),me({key:"widgetNext",group:"Player widgets",label:"Up next widget",description:"The next episode, or a film's rating.",initial:!0}),me({key:"widgetSleep",group:"Player widgets",label:"Sleep timer widget",description:"Pauses after a while, or at the end.",initial:!0}),me({key:"widgetWeather",group:"Player widgets",label:"Weather widget",description:"For the city you type in it. The city's name goes to open-meteo.com.",initial:!1})],St=Object.fromEntries(Ae.map(e=>[e.key,e.initial])),_o=new Set,ee=e=>St[e],je=e=>void _o.add(e);function Oa(e,t){let a=Ae.find(r=>r.key===e);!(a?.options?a.options.some(r=>r.value===t):typeof t=="boolean")||St[e]===t||(St[e]=t,_o.forEach(r=>r(e)))}function be(e,t){Oa(e,t),StremioEnhancedAPI.saveSetting(e,t)}function Fo(e){let t=e.options?.findIndex(a=>a.value===St[e.key])??-1;be(e.key,e.options?e.options[(t+1)%e.options.length].value:!St[e.key])}async function jo(){await StremioEnhancedAPI.registerSettings(Ae.map(t=>({key:t.key,type:t.options?"select":"toggle",label:t.label,description:t.description,defaultValue:t.initial,options:t.options})));let e=await Promise.all(Ae.map(t=>StremioEnhancedAPI.getSetting(t.key)));Ae.forEach((t,a)=>Oa(t.key,e[a])),StremioEnhancedAPI.onSettingsSaved(t=>{for(let[a,o]of Object.entries(t??{}))Oa(a,o)})}function Vt(e,t,a){let o=n("div",`mg-switch toggle-container-mgown${t?" checked":""}`);o.setAttribute("role","switch"),o.setAttribute("aria-label",e),o.setAttribute("aria-checked",String(t)),o.tabIndex=0,o.append(n("div","toggle-mgown"));let r=()=>{t=!t,o.classList.toggle("checked",t),o.setAttribute("aria-checked",String(t)),a(t)};return o.addEventListener("click",r),o.addEventListener("keydown",s=>{s.key!==" "&&s.key!=="Enter"||(s.preventDefault(),s.stopPropagation(),r())}),o}var Da="mg-home",ts=6,as=140,os=96,rs=900,ns=80,ss=40;function is(){let e=t=>Array.isArray(t)?t.filter(a=>typeof a=="string"):[];try{let t=JSON.parse(localStorage.getItem(Da)??"{}")??{},a=Object.entries(t.names??{}).filter(([,o])=>typeof o=="string"&&o);return{order:e(t.order),hidden:e(t.hidden),names:Object.fromEntries(a)}}catch{return{order:[],hidden:[],names:{}}}}function ds(e,t){let a=new Map(e.map(r=>[r.key,r])),o=t.filter(r=>a.has(r));return e.forEach(({key:r},s)=>{o.includes(r)||o.splice(s===0?0:o.indexOf(e[s-1].key)+1,0,r)}),o.map(r=>a.get(r))}var lt=null,Gt=!1;function Ut(){if(lt&&document.documentElement.dataset.mgRoute==="board")return lt();Gt=!0,location.hash="#/",setTimeout(()=>Gt&&lt?.())}function Wo(e){let t=is(),a=[],o=[],r=!1,s=!1,i=new Map,d=()=>localStorage.setItem(Da,JSON.stringify(t)),c=w=>t.names[w.key]||w.name,m=()=>ds(a,t.order).filter(w=>r||!w.empty&&!t.hidden.includes(w.key)),p=()=>m().map(w=>i.get(w.key).node),h=()=>e.closest(F("board-content")),g=n("p","mg-spoken");g.setAttribute("role","status");let v=w=>{let x=m(),z=x.findIndex(C=>C.key===w);x[z]&&(g.textContent=`${c(x[z])}, ${z+1} of ${x.length}`)},f=(w,x)=>{let z=x.querySelector(".mg-row-head"),C=t.hidden.includes(w.key),l=x.querySelector(".mg-row-name");l&&(l.textContent=c(w)),z.querySelector(".mg-row-grip")?.setAttribute("aria-label",`Move ${c(w)}`),x.toggleAttribute("data-hidden",r&&C);let b=x.querySelector(".mg-row-cards");b&&(b.inert=r);let E=z.querySelector(".mg-row-tools");if(!r)return E?.remove();if(E)return;let N=n("div","mg-row-tools"),$=n("input","mg-row-field");$.value=c(w),$.placeholder=w.name,$.maxLength=ss,$.setAttribute("aria-label",`Name of the row ${w.name}`),$.addEventListener("input",()=>{let W=$.value.trim();W&&W!==w.name?t.names[w.key]=W:delete t.names[w.key],d(),f(w,x)}),$.addEventListener("blur",()=>$.value=c(w));for(let W of["keydown","keyup","keypress"])$.addEventListener(W,q=>{q.stopPropagation(),W==="keydown"&&q.key==="Enter"&&$.blur()});N.append($,Vt(`Show ${w.name}`,!C,W=>{t.hidden=t.hidden.filter(q=>q!==w.key),W||t.hidden.push(w.key),d(),f(w,x)})),z.append(N)},T=w=>{let x=w.build(),z=x.querySelector(".mg-row-head"),C=n("button","mg-row-grip");return C.type="button",C.append(A(u.grip)),C.addEventListener("click",()=>D(C)),C.addEventListener("keydown",l=>{let b={ArrowUp:-1,ArrowDown:1}[l.key];b&&(l.preventDefault(),l.stopPropagation(),D(C),I(w.key,b),C.focus({preventScroll:!0}),x.scrollIntoView({block:"nearest"}))}),z.prepend(C),z.addEventListener("pointerdown",l=>{let b=l.target;l.button!==0||b.closest("input, [role='switch']")||!r&&!b.closest(".mg-row-grip")||L(w.key,x,C,l)}),x},H=()=>{if(s)return;let w=m();for(let z of w){let C=i.get(z.key);if(C?.sign!==z.sign){let l=T(z);C?.node.replaceWith(l),i.set(z.key,{node:l,sign:z.sign})}f(z,i.get(z.key).node)}let x=[...w.map(z=>i.get(z.key).node),...r?[]:[...o,G],g];for(let z of[...e.children])x.includes(z)||z.remove();x.forEach((z,C)=>{e.children[C]!==z&&e.insertBefore(z,e.children[C]??null)})},_=w=>{let x=new Map(p().map(l=>[l,l.getBoundingClientRect().top]));w(),H();let z=p();for(let l of z)l.dataset.still="",l.style.removeProperty("--mg-shift");let C=z.map(l=>(x.get(l)??l.getBoundingClientRect().top)-l.getBoundingClientRect().top);z.forEach((l,b)=>l.style.setProperty("--mg-shift",`${C[b]}px`)),e.offsetHeight;for(let l of z)delete l.dataset.still,l.style.removeProperty("--mg-shift")},M=(w,x)=>{let z=m().map(C=>C.key).filter(C=>C!==w);z.splice(x,0,w),t.order=z,d()},I=(w,x)=>{let z=m().findIndex(l=>l.key===w),C=Math.min(Math.max(z+x,0),a.length-1);C!==z&&_(()=>M(w,C)),v(w)},L=(w,x,z,C)=>{let l=C.clientY,b=0,E=0,N=()=>{},$=()=>{D(z);let B=h(),oe=p(),ae=oe.indexOf(x),te=B?.scrollTop??0,J=C.clientY,re=oe.map(ke=>ke.offsetTop+ke.offsetHeight/2),ne=oe.length>1?Math.abs(oe[ae?ae-1:1].offsetTop-x.offsetTop):0;E=ae,s=!0,x.dataset.dragging="";let he=te,Ie=performance.now();N=()=>{let ke=performance.now(),qe=xe=>Math.min(Math.max(1-xe/os,0),1),V=l>J?qe(innerHeight-l):-qe(l-ns);if(B&&V){let xe=B.scrollHeight-B.clientHeight;he=Math.min(Math.max(he+V*rs*Math.min(ke-Ie,50)/1e3,0),xe),B.scrollTop=he}Ie=ke;let de=l-J+he-te,se=re[ae]+de;E=re.filter((xe,ie)=>ie!==ae&&xe<se).length,x.style.setProperty("--mg-shift",`${de}px`),oe.forEach((xe,ie)=>{if(ie===ae)return;let ze=ie>ae&&ie<=E?-ne:ie<ae&&ie>=E?ne:0;xe.style.setProperty("--mg-shift",`${ze}px`)}),b=requestAnimationFrame(N)},b=requestAnimationFrame(N)},W=B=>{l=B.clientY,!s&&Math.abs(l-C.clientY)>=ts&&$()},q=()=>{window.removeEventListener("pointermove",W),window.removeEventListener("pointerup",q),window.removeEventListener("pointercancel",q),s&&(cancelAnimationFrame(b),s=!1,delete x.dataset.dragging,_(()=>M(w,E)),v(w))};C.preventDefault(),z.focus({preventScroll:!0}),window.addEventListener("pointermove",W),window.addEventListener("pointerup",q),window.addEventListener("pointercancel",q)},k=n("div","mg-tray mg-home-tray");k.dataset.mgGlass="panel";let P=n("div","mg-tray-face");P.append(n("span","","Drag rows into place, or type a new name"),K("Reset",null,"plain",()=>{_(()=>{t={order:[],hidden:[],names:{}},localStorage.removeItem(Da);for(let{node:w}of i.values())w.querySelector(".mg-row-tools")?.remove()})}),K("Done",null,"primary",()=>Y())),k.append(P);let R=w=>{w.key!=="Escape"||document.querySelector(".mg-menu, .mg-palette, .mg-intro")||(w.preventDefault(),w.stopPropagation(),Y())},j=()=>Y(),D=w=>{if(Gt=!1,r)return;let x=w?.getBoundingClientRect().top;r=!0,e.dataset.editing="",H(),document.body.append(k),window.addEventListener("keydown",R,!0),window.addEventListener("hashchange",j);let z=h();z&&(w&&x!==void 0?z.scrollTop+=w.getBoundingClientRect().top-x:z.scrollTop+=e.getBoundingClientRect().top-as)},Y=()=>{r&&(r=!1,delete e.dataset.editing,k.remove(),window.removeEventListener("keydown",R,!0),window.removeEventListener("hashchange",j),H())},G=K("Edit Home",A(u.edit),"plain",()=>D());G.classList.add("mg-home-edit");let Q=()=>D();return lt=Q,{show(w,x){a=w,o=x,H(),Gt&&a.length&&D()},stop(){Y(),lt===Q&&(lt=null)}}}var Ve=[{id:"home",label:"Home",hash:"#/"},{id:"movies",label:"Movies",hash:"#/?tab=movies"},{id:"shows",label:"Shows",hash:"#/?tab=shows"},{id:"anime",label:"Anime",hash:"#/?tab=anime"}],Pe=(e=location.hash)=>e.replace(/^#\/?/,"").split(/[/?]/)[0]||"board",ls=e=>e==="detail"||e==="settings";function Yt(e=location.hash){if(Pe(e)!=="board")return null;let t=new URLSearchParams(e.split("?")[1]).get("tab");return Ve.find(a=>a.id===t)?.id??"home"}var qo="#/",Qt=()=>qo;function Ko(e){let t=()=>{let a=Pe();document.documentElement.dataset.mgRoute=a,!ls(a)&&a!=="player"&&(qo=location.hash||"#/"),e()};return window.addEventListener("hashchange",t),t(),()=>{window.removeEventListener("hashchange",t),delete document.documentElement.dataset.mgRoute}}function Bo(){let e=a=>o=>{let r=o.closest(".route-container");if(r)return r.dataset.mgKind=a,()=>{delete r.dataset.mgKind}},t=[pe(`.route-content > ${F("details")}`,e("detail")),pe(`.route-content > ${F("settings-container")}`,e("settings"))];return()=>t.forEach(a=>a())}var Zt=document.documentElement,Vo=window,cs=matchMedia("(prefers-reduced-motion: reduce)"),ms=260,ps=6,gs='a[href], button:not(:disabled), input, textarea, [role="switch"], [role="radio"], [role="option"], [tabindex]:not([tabindex="-1"])',us='.mg-name, .mg-dot, .mg-row-grip, .mg-row-title *, .mg-home-edit, .mg-sheet-close, [inert] *, [aria-hidden="true"] *',vs=".mg-menu:not([data-closing]), .mg-palette-backdrop:not([data-closing]), .mg-intro, .mg-categories:not([data-closing]), .mg-peek-veil, .mg-rows[data-editing]",hs={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"},Ge=!1,Qo=new Set,ue=()=>Ge,ea=e=>void Qo.add(e);function fs(e){let t=Vo.chrome?.webview??Vo.ipc;t?t.postMessage(JSON.stringify({id:0,type:ps,args:["win-set-visibility",{fullscreen:e}]})):e?Zt.requestFullscreen?.().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen()}function ta(e){e!==Ge&&(Ge=e,Zt.toggleAttribute("data-mg-tv",Ge),fs(Ge),Qo.forEach(t=>t()),Ge?(window.addEventListener("keydown",Yo,!0),document.addEventListener("focusin",Go),setTimeout(()=>Ge&&ct(Na(Jo())[0]),80)):(window.removeEventListener("keydown",Yo,!0),document.removeEventListener("focusin",Go),delete Zt.dataset.mgTvAt))}function Go(){let e=document.activeElement;Zt.dataset.mgTvAt=e?.closest(".mg-bar")?"bar":e?.closest(".mg-hero")?"hero":"rows"}var bs=()=>document.querySelector(".mg-bar"),Xt=e=>e.getClientRects().length>0&&getComputedStyle(e).visibility!=="hidden";function Jo(){let e=[...document.querySelectorAll(`.modals-container > *, ${F("modal-dialog-container")}`)].filter(Xt),t=document.querySelector(".mg-sheet-veil:not([data-closing]) .mg-sheet"),a=document.querySelector(".mg-tv-search"),o=[...document.querySelectorAll(".route-container")].filter(Xt);return e.at(-1)??t??(a&&Xt(a)?a:null)??o.at(-1)??document.body}var Na=e=>[...e?.querySelectorAll(gs)??[]].filter(t=>!t.matches(us)&&Xt(t)),Re=e=>e.left+e.width/2;function ws(e,t,a){let o=e.top+e.height/2,r=t.map(m=>({node:m,box:m.getBoundingClientRect()})).filter(({box:m})=>(m.top+m.height/2-o)*a>Math.min(e.height,m.height)/2).map(m=>({...m,gap:a>0?m.box.top-e.bottom:e.top-m.box.bottom}));if(!r.length)return;let s=r.reduce((m,p)=>p.gap<m.gap?p:m),i=r.filter(({gap:m})=>m<=s.gap+s.box.height/2),d=i.filter(({box:m})=>Re(m)>0&&Re(m)<innerWidth),c=m=>Math.abs(Re(m)-Re(e));return(d.length?d:i).reduce((m,p)=>c(p.box)<c(m.box)?p:m).node}function ys(e,t,a){let o=t.map(r=>({node:r,box:r.getBoundingClientRect()})).filter(({box:r})=>Math.min(r.bottom,e.bottom)-Math.max(r.top,e.top)>Math.min(r.height,e.height)*.4&&(Re(r)-Re(e))*a>1);return o.length?o.reduce((r,s)=>Math.abs(Re(s.box)-Re(e))<Math.abs(Re(r.box)-Re(e))?s:r).node:void 0}var Uo=new WeakMap;function Jt(e,t,a){let o=Uo.get(e)??{};Uo.set(e,o),cancelAnimationFrame(o[t]??0);let r=t==="scrollTop"?e.scrollHeight-e.clientHeight:e.scrollWidth-e.clientWidth,s=Math.min(Math.max(a,0),r),i=e[t];if(cs.matches)return void(e[t]=s);let d=performance.now(),c=m=>{let p=Math.min(1,Math.max(0,m-d)/ms);e[t]=i+(s-i)*(1-(1-p)**3),p<1&&(o[t]=requestAnimationFrame(c))};o[t]=requestAnimationFrame(c)}function ks(e){for(let t=e.parentElement;t;t=t.parentElement)if(t.scrollHeight>t.clientHeight+1&&/auto|scroll/.test(getComputedStyle(t).overflowY))return t;return null}function xs(e){if(e.closest(".mg-bar"))return;let t=e.closest(".mg-row-cards");if(t){let s=e.getBoundingClientRect(),i=t.getBoundingClientRect(),d=parseFloat(getComputedStyle(t).paddingLeft),c=s.right-(i.right-d),m=s.left-(i.left+d);m<0?Jt(t,"scrollLeft",t.scrollLeft+m):c>0&&Jt(t,"scrollLeft",t.scrollLeft+c)}let a=ks(t??e);if(!a)return;if(e.closest(".mg-hero, .mg-tv-keys"))return Jt(a,"scrollTop",0);let o=(e.closest(".mg-row")??e).getBoundingClientRect(),r=a.getBoundingClientRect();Jt(a,"scrollTop",a.scrollTop+o.top+o.height/2-(r.top+r.height/2))}function ct(e){e&&(e.focus({preventScroll:!0}),xs(e),e.matches(".mg-tab:not(.selected)")&&e.click())}function Es(e){let t=Jo(),a=Na(t),o=t.closest(".mg-sheet, .modals-container")?[]:Na(bs()),r=document.activeElement,s=!!(r&&o.includes(r));if(!r||!(s||a.includes(r)))return ct(a[0]??o[0]);let i=r.getBoundingClientRect();if(e==="left"||e==="right")return ct(ys(i,s?o:a,e==="right"?1:-1));if(s)return e==="down"?ct(a[0]):void 0;let d=ws(i,a,e==="down"?1:-1);if(d||e==="down")return ct(d);ct(o.find(c=>c.matches("input"))??o.find(c=>c.matches(".mg-tab.selected"))??o[0])}function Yo(e){if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector(vs))return;let t=Pe(),a=()=>{e.preventDefault(),e.stopImmediatePropagation()};if(e.key==="Escape"){if(t==="detail"||t==="settings"||document.querySelector(".mg-tv-search")||t==="player"&&document.querySelector(`${F("player-container")} ${F("menu-layer")}`))return;a(),t!=="board"&&history.back();return}let o=hs[e.key];if(!o||t==="player"||t==="intro")return;let r=e.target;if(r instanceof HTMLInputElement&&r.type!=="checkbox"&&(o==="left"||o==="right")){let s=o==="left"?0:r.value.length;if(r.selectionStart!==s||r.selectionEnd!==s)return}a(),Es(o)}var Ms=16,Lt=/Mac/.test(navigator.platform)?"\u2318":"Ctrl ",Zo={top:"below",bottom:"above",side:"right"},Ue=null,Xo="",mt=e=>()=>{location.hash=e};function _a(){let e=document.documentElement.dataset.mgRoute;e!=="detail"&&e!=="settings"&&(Xo=Yt()??(e==="library"?e:"")),Ue?.querySelectorAll(".mg-tab").forEach(t=>{let a=t.dataset.tab===Xo;t.classList.toggle("selected",a),a?t.setAttribute("aria-current","page"):t.removeAttribute("aria-current")})}async function er(){let e=await Oo().catch(()=>!1);return[{label:"Library",glyph:u.library,run:mt("#/library")},{label:"Discover",glyph:u.discover,run:mt("#/discover")},{label:"Calendar",glyph:u.calendar,run:mt("#/calendar")},{label:"Add-ons",glyph:u.addons,run:mt("#/addons")},{label:kt()?"Dark mode":"Light mode",glyph:kt()?u.moon:u.sun,run:()=>be("appearance",kt()?"dark":"light")},{label:ue()?"Leave TV Mode":"TV Mode",glyph:u.tv,run:()=>ta(!ue())},...ue()?[]:[{label:"Edit Home",glyph:u.edit,run:Ut}],{label:"Settings",glyph:u.settings,run:mt("#/settings")},e?{label:"Log out",glyph:u.out,run:()=>void at("Ctx",{action:"Logout"})}:{label:"Log in",glyph:u.account,run:mt("#/intro")}]}function Ss(e){let t=n("header","mg-bar");t.dataset.mgSide=Zo.top;let a=(d,c,m,p)=>{let h=n("button",`mg-tv-key ${m}`);return h.type="button",h.setAttribute("aria-label",d),h.append(...c.map(g=>A(g))),h.addEventListener("click",p),h},o=a("Account and more",[u.account,u.down],"mg-tv-account",async()=>Fe(o,await er()));o.setAttribute("aria-haspopup","menu");let r=n("nav","mg-tv-tabs");r.setAttribute("aria-label","Main");for(let{id:d,label:c,hash:m}of[...Ve,{id:"library",label:"Library",hash:"#/library"}]){let p=n("a","mg-tab");p.href=m,p.dataset.tab=d,p.append(n("span","",c)),r.append(p)}let s=n("div","mg-tv-middle");s.append(a("Search",[u.search],"mg-tv-find",e),r);let i=tr();return i.tabIndex=-1,t.append(o,s,i),t}function tr(){let e=n("a","mg-name","Refract");return e.href="#/",e.append(" ",n("small","","for Stremio")),e}function Ls(e){if(ue())return Ss(e);let t=ee("barPosition"),a=n("header","mg-bar");a.dataset.mgSide=Zo[t];let o=tr(),r=n("nav","mg-tabs");r.setAttribute("aria-label","Main"),Ve.forEach(({id:c,label:m,hash:p},h)=>{let g=n("a","mg-tab");g.href=p,g.dataset.tab=c,t==="top"?g.append(n("span","",m)):(g.append(A(u[c])),g.setAttribute("aria-label",m),g.dataset.mgTip=m,g.dataset.mgKeys=`${Lt}${h+1}`),r.append(g)});let s=K("Search",A(u.search),"round",e);s.dataset.mgKeys=`${Lt}K`;let i=K("Account and more",A(u.account),"round",async()=>Fe(i,await er()));i.setAttribute("aria-haspopup","menu");let d=n("div","mg-bar-end");return d.append(s,i),a.append(o,r,d),a}function ar(e){let t=()=>{};je(r=>r==="barPosition"&&t()),ea(()=>t());let a=r=>{if(!(r.metaKey||r.ctrlKey)||r.altKey||r.shiftKey||document.documentElement.dataset.mgRoute==="player")return;let s=Ve[Number(r.key)-1];!s||document.querySelector(".mg-intro")||(r.preventDefault(),location.hash=s.hash)};window.addEventListener("keydown",a);let o=pe(".routes-container",r=>{let s=()=>{document.documentElement.dataset.mgBar=ue()?"top":ee("barPosition");let c=Ls(e);Ue?.remove(),Ue=c,r.prepend(c),_a()};t=s,s();let i=c=>{let m=c.target;m instanceof HTMLElement&&m.scrollHeight>m.clientHeight&&m.clientHeight>innerHeight/2&&Ue?.toggleAttribute("data-over",m.scrollTop>Ms)},d=()=>Ue?.removeAttribute("data-over");return r.addEventListener("scroll",i,{capture:!0,passive:!0}),window.addEventListener("hashchange",d),()=>{r.removeEventListener("scroll",i,!0),window.removeEventListener("hashchange",d),Ue?.remove(),Ue=null,t=()=>{}}});return()=>{window.removeEventListener("keydown",a),o()}}var or=`/* The top bar, buttons, menus and Quick Look. Every value comes from the
   Refract design system (the --ds-* and --mg-* variables). */

/* ---------- Top bar ---------- */
.mg-bar {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: var(--ds-space-24);
    align-items: center;
    height: var(--mg-top);
    padding-inline: var(--mg-gutter);
    overflow: visible;
    pointer-events: none;
}

.mg-bar > * {
    pointer-events: auto;
}

/* What scrolls under the bar fades into the page. */
.mg-bar::before {
    content: "";
    position: absolute;
    inset: 0 0 calc(-1 * var(--ds-space-24));
    background: linear-gradient(var(--mg-page) 30%, transparent);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-bar[data-over]::before {
    opacity: 1;
}

/* Pages that bring their own way back. */
html:is([data-mg-route="player"], [data-mg-route="intro"], [data-mg-plain]) .mg-bar {
    display: none;
}

.mg-name {
    position: relative;
    justify-self: start;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-lg);
    letter-spacing: -0.02em;
    line-height: 1.1;
}

.mg-name small {
    display: block;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-sm);
    font-weight: var(--ds-font-weight-body, 400);
    line-height: 1.2;
    letter-spacing: 0;
}

.mg-tabs {
    position: relative;
    display: flex;
    padding: var(--ds-space-4);
    overflow: visible;
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-full);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-floating);
}

.mg-tab {
    display: grid;
    place-items: center;
    height: var(--ds-space-40);
    padding-inline: var(--ds-space-20);
    border-radius: var(--ds-radius-full);
    font: var(--ds-text-body-lg);
    white-space: nowrap;
}

/* Named, not inherited: the glass redraws labels and hides the page's own by making inherited colours clear. */
.mg-tab span {
    color: var(--ds-color-text-primary);
}

.mg-tab.selected {
    background: var(--mg-tint-selected);
}

.mg-tab.selected span {
    color: var(--mg-accent-text);
}

/* Live, the pill is glass and colours the label it slides over. */
[data-lg-entered]:not([data-lg-fallback]) > .mg-tab.selected {
    background: transparent;
}

[data-lg-entered]:not([data-lg-fallback]) > .mg-tab.selected span {
    color: var(--ds-color-text-primary);
}

.mg-bar-end {
    position: relative;
    display: flex;
    gap: var(--ds-space-12);
    justify-self: end;
    overflow: visible;
}

/* At the bottom and down the side it is icons, which the tooltip names. */
:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-bar {
    display: flex;
    gap: var(--ds-space-12);
    justify-content: center;
    height: auto;
    padding: 0;
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-bar::before,
:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-name {
    display: none;
}

[data-mg-bar="bottom"] .mg-bar {
    inset: auto 0 var(--ds-space-24);
}

[data-mg-bar="side"] .mg-bar {
    inset: 0 auto 0 0;
    flex-direction: column;
    width: calc(var(--mg-side) + var(--ds-space-8));
}

[data-mg-bar="side"] :is(.mg-tabs, .mg-bar-end) {
    flex-direction: column;
    justify-self: center;
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-tab {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    padding: 0;
    color: var(--ds-color-text-primary);
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-tab.selected {
    color: var(--mg-accent-text);
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-tab:not(.selected):hover {
    background: var(--mg-tint-hover);
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-bar .mg-round {
    width: calc(var(--ds-space-48) + var(--ds-space-8));
    height: calc(var(--ds-space-48) + var(--ds-space-8));
}

.mg-tab svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

/* ---------- Tooltip ----------
 * One for the app: it slides from control to control while its words roll over. */
.mg-tip {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 2147483600;
    overflow: hidden;
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-neutral-dark-2);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
    font-size: var(--ds-font-size-13);
    pointer-events: none;
    opacity: 0;
    transition: opacity var(--ds-motion-duration-tooltip) var(--ds-motion-easing-hover);
}

.mg-tip[data-on] {
    opacity: 1;
}

.mg-tip[data-moving] {
    transition:
        transform var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing),
        width var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing),
        opacity var(--ds-motion-duration-tooltip) var(--ds-motion-easing-hover);
}

.mg-tip-text {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    height: var(--ds-space-32);
    padding-inline: var(--ds-space-16);
    white-space: nowrap;
}

.mg-tip kbd {
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
    color: color-mix(in srgb, var(--ds-color-white) 62%, transparent);
    font: inherit;
}

/* ---------- Confetti and snow ---------- */
.mg-effect {
    position: fixed;
    inset: 0;
    z-index: 2147483500;
    width: 100%;
    height: 100%;
    pointer-events: none;
}

/* ---------- Buttons ---------- */
.mg-button {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: var(--ds-space-8);
    height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-20);
    overflow: visible;
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-full);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    white-space: nowrap;
    cursor: pointer;
}

.mg-button svg {
    flex: none;
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-button.mg-round {
    width: var(--ds-size-target-touch);
    padding: 0;
}

.mg-bar .mg-round {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    box-shadow: var(--ds-elevation-floating);
}

/* White on this blue reads in both modes, so it does not change with them. */
.mg-button.mg-primary {
    border-color: transparent;
    background: var(--mg-action);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--ds-color-white);
}

.mg-button.mg-primary:hover {
    background: var(--mg-action-hover);
}

.mg-select {
    padding-inline: var(--ds-space-16) var(--ds-space-12);
    border-color: transparent;
    background: var(--mg-tint-hover);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
}

:is(.mg-button, .mg-tab, .mg-name, .mg-card, .mg-dot, .mg-menu-item, .mg-episode, .mg-source, .mg-row-title a, .mg-note a, .mg-switch):focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-12);
    overflow: visible;
}

/* The button has become the menu. */
[data-mg-swollen] {
    visibility: hidden !important;
}

/* ---------- Menus ---------- */
.mg-menu {
    position: fixed;
    z-index: 1100;
    min-width: calc(var(--ds-space-96) * 2.25);
    max-height: calc(100vh - 2 * var(--ds-space-12));
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-32);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
    overflow: visible;
}

/* With live glass the drop is the menu; there is nothing to see until it swells. */
[data-mg-live] .mg-menu {
    border-color: transparent;
    background: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
}

.mg-menu[data-closing] {
    pointer-events: none;
}

.mg-menu-clip {
    max-height: inherit;
    border-radius: inherit;
}

.mg-menu-face {
    position: relative;
    max-height: inherit;
    padding: var(--ds-space-12);
    border-radius: inherit;
    overflow: auto;
    scrollbar-width: none;
}

.mg-menu-heading {
    padding: var(--ds-space-6) var(--ds-space-12);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
}

.mg-menu-item {
    display: flex;
    align-items: center;
    gap: var(--ds-space-12);
    width: 100%;
    min-height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-12) var(--ds-space-20);
    border: 0;
    border-radius: var(--ds-radius-20);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-md);
    text-align: start;
    white-space: nowrap;
    cursor: pointer;
}

.mg-menu:not([data-lg-entered]) .mg-menu-item:is(:hover, :focus-visible) {
    background: var(--mg-tint-hover);
}

/* The sliding pill marks the row; a ring as well would say it twice. */
.mg-menu[data-lg-entered] .mg-menu-item:focus-visible {
    outline: none;
}

.mg-menu-mark {
    display: grid;
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-menu-mark svg {
    width: 100%;
    height: 100%;
}

/* ---------- Quick Look ---------- */
.mg-peek-veil {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
}

.mg-peek-veil::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--ds-color-overlay-scrim);
}

.mg-peek {
    position: relative;
    width: min(32rem, calc(100vw - 2 * var(--ds-space-32)));
    padding: var(--ds-space-12);
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-32);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
}

.mg-peek-art {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    border-radius: var(--ds-radius-20);
}

.mg-peek-body {
    padding: var(--ds-space-16) var(--ds-space-12) var(--ds-space-12);
    overflow: visible;
}

.mg-peek-title {
    font: var(--ds-text-title-lg);
}

.mg-peek-facts {
    margin-top: var(--ds-space-2);
    font: var(--ds-text-title-sm);
}

.mg-peek-text {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-top: var(--ds-space-8);
    font: var(--ds-text-body-md);
}

.mg-peek .mg-actions {
    margin-top: var(--ds-space-16);
}

/* ---------- Motion ---------- */
@keyframes mg-fade {
    from { opacity: 0; }
}

@keyframes mg-from-poster {
    from {
        opacity: 0;
        transform: translate(var(--mg-from-x), var(--mg-from-y)) scale(var(--mg-from-scale));
    }
}

@keyframes mg-to-poster {
    to {
        opacity: 0;
        transform: translate(var(--mg-from-x), var(--mg-from-y)) scale(var(--mg-from-scale));
    }
}

@media (prefers-reduced-motion: no-preference) {
    .mg-peek-veil[data-open]::before {
        animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
    }

    .mg-peek-veil[data-open] .mg-peek {
        animation: mg-from-poster var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
    }

    .mg-peek-veil[data-closing]::before {
        animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover) reverse forwards;
    }

    .mg-peek-veil[data-closing] .mg-peek {
        animation: mg-to-poster var(--ds-motion-duration-long) var(--ds-motion-easing-exit) forwards;
    }
}

/* Without live glass a menu fades instead of growing out of its button. */
html:not([data-mg-live]) .mg-menu {
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

html:not([data-mg-live]) .mg-menu[data-closing] {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}
`;var As=160,Ps=130,Cs=["--ds-color-action-light-9","--ds-color-decor-switch-on","--ds-color-warning-light-9","--ds-color-decor-wash-cool","--ds-color-decor-wash-teal","--ds-color-white"],Fa=e=>getComputedStyle(document.documentElement).getPropertyValue(e).trim();function rr(e){let t=n("canvas","mg-effect");t.setAttribute("aria-hidden","true");let a=t.getContext("2d"),o=Math.min(devicePixelRatio||1,2),r=()=>{t.width=innerWidth*o,t.height=innerHeight*o};r(),window.addEventListener("resize",r),document.body.append(t);let s=0,i=0,d=()=>{cancelAnimationFrame(i),window.removeEventListener("resize",r),t.remove()},c=m=>{let p=s?Math.min((m-s)/1e3,.05):0;if(s=m,!a)return d();a.setTransform(o,0,0,o,0,0),a.clearRect(0,0,innerWidth,innerHeight),e(a,p,innerWidth,innerHeight)?i=requestAnimationFrame(c):d()};return i=requestAnimationFrame(c),{canvas:t,stop:d}}function aa(){let e=Cs.map(Fa),t=Array.from({length:As},(a,o)=>{let r=o%2===0,s=(r?-62:-118)+(Math.random()-.5)*44,i=innerHeight*(1.1+Math.random()*.95);return{x:r?-10:innerWidth+10,y:innerHeight*.92,vx:Math.cos(s*Math.PI/180)*i*.75,vy:Math.sin(s*Math.PI/180)*i,size:6+Math.random()*6,long:.45+Math.random()*.9,spin:Math.random()*6,turn:(Math.random()-.5)*11,colour:e[o%e.length]}});rr((a,o,r,s)=>{let i=0;for(let d of t){let c=Math.exp(-1.5*o);d.vx*=c,d.vy=d.vy*c+s*.85*o,d.x+=d.vx*o+Math.sin(d.spin)*14*o,d.y+=d.vy*o,d.spin+=d.turn*o,!(d.y>s+20&&d.vy>0)&&(i+=1,a.save(),a.translate(d.x,d.y),a.rotate(d.spin*.6),a.scale(1,Math.cos(d.spin)),a.fillStyle=d.colour,a.fillRect(-d.size/2,-d.size*d.long/2,d.size,d.size*d.long),a.restore())}return i>0})}var Ce=null,ja=()=>!!(Ce&&!Ce.ending);function oa(){if(Ce){Ce.ending=!Ce.ending;return}let e=Array.from({length:Ps},()=>({x:Math.random(),y:-Math.random()*1.1,depth:.35+Math.random()*.65,sway:Math.random()*6.3})),t=Fa("--ds-color-white"),a=Fa("--ds-color-action-light-7"),o=rr((r,s,i,d)=>{let c=document.documentElement.dataset.theme==="light";r.fillStyle=c?a:t;let m=0;for(let p of e){if(p.y+=(.05+.1*p.depth)*s,p.sway+=s*(.5+p.depth*.6),p.y>1.03){if(Ce?.ending)continue;p.y=-.03,p.x=Math.random()}Ce?.ending&&p.y<0&&(p.y=2),m+=1,r.globalAlpha=.35+p.depth*.55,r.beginPath(),r.arc((p.x+Math.sin(p.sway)*.012)*i,p.y*d,1.2+p.depth*2.6,0,6.3),r.fill()}return m?!0:(Ce=null,!1)});Ce=Object.assign(o,{ending:!1})}function nr(){Ce?.stop(),Ce=null}var sa=/^tt\d+$/,Hs=24,$s=40;async function Tt(e,t="application/json"){let a=await fetch(e,{credentials:"omit",referrerPolicy:"no-referrer",headers:{Accept:t}});if(!a.ok)throw new Error(`${new URL(e).host} answered ${a.status}`);return a.json()}async function ra(e){let t=`https://query.wikidata.org/sparql?query=${encodeURIComponent(e)}`;return(await Tt(t,"application/sparql-results+json")).results.bindings}function ia(e){let t=new Map;return a=>{let o=t.get(a);return o||(o=e(a),t.set(a,o),o.catch(()=>t.delete(a))),o}}var Wa='SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }',dr=(e,t)=>e&&`${e.replace("http://","https://")}?width=${t}`,qa=e=>e?.match(/Q\d+$/)?.[0],sr=e=>e.normalize("NFD").replace(/[^\p{L}\p{N}]/gu,"").toLowerCase(),lr=ia(e=>Tt(`https://api.tvmaze.com/lookup/shows?imdb=${e}`));async function Rs(e){let t=await lr(e);return(await Tt(`https://api.tvmaze.com/shows/${t.id}/cast`)).map(({person:o,character:r})=>({name:o.name,role:r.name,photo:o.image?.medium}))}var Is=ia(async e=>{let t=await ra(`SELECT ?p ?pLabel ?photo ?role ?fame WHERE { ?f wdt:P345 "${e}"; p:P161 ?s. ?s ps:P161 ?p. ?p wikibase:sitelinks ?fame. OPTIONAL { ?s pq:P4633 ?said } OPTIONAL { ?s pq:P453/rdfs:label ?part FILTER(LANG(?part) = "en") } BIND(COALESCE(?said, ?part) AS ?role) OPTIONAL { ?p wdt:P18 ?photo } ${Wa} } ORDER BY DESC(?fame) LIMIT 80`),a=new Map;for(let o of t){let r=qa(o.p?.value),s=o.pLabel?.value;r&&s&&!/^Q\d+$/.test(s)&&!a.has(r)&&a.set(r,{name:s,item:r,role:o.role?.value,photo:dr(o.photo?.value,240)})}return[...a.values()]});async function cr(e){let t=Be(e,"Cast").map(s=>({name:s}));if(!sa.test(e.id))return t;let[a,o]=await Promise.all([e.type==="series"?Rs(e.id).catch(()=>[]):[],Is(e.id).catch(()=>[])]),r=new Map;for(let s of[...t,...a,...o]){let i=r.get(sr(s.name));if(!i)r.set(sr(s.name),{...s});else for(let d of["role","photo","item"])i[d]??=s[d]}return[...r.values()].slice(0,Hs)}async function zs(e){let t=`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&type=item&limit=6&search=${encodeURIComponent(e)}`;return((await Tt(t)).search.find(o=>/\b(actor|actress|comedian|film|television|voice|director|singer|presenter)\b/i.test(o.description??""))??void 0)?.id}var ir=e=>e?new Date(e).toLocaleDateString(void 0,{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}):void 0,Os=ia(async e=>{let[t,a]=await Promise.all([ra(`SELECT ?photo ?born ?died ?fromLabel ?page WHERE { VALUES ?p { wd:${e} } OPTIONAL { ?p wdt:P18 ?photo } OPTIONAL { ?p wdt:P569 ?born } OPTIONAL { ?p wdt:P570 ?died } OPTIONAL { ?p wdt:P19 ?from } OPTIONAL { ?page schema:about ?p; schema:isPartOf <https://en.wikipedia.org/> } ${Wa} } LIMIT 1`),ra(`SELECT ?imdb ?fLabel (MIN(?day) AS ?first) (SAMPLE(?seasons) AS ?show) ?fame WHERE { ?f wdt:P161 wd:${e}; wdt:P345 ?imdb; wikibase:sitelinks ?fame. OPTIONAL { ?f wdt:P577 ?day } OPTIONAL { ?f wdt:P580 ?day } OPTIONAL { ?f wdt:P2437|wdt:P1113 ?seasons } ${Wa} } GROUP BY ?imdb ?fLabel ?fame ORDER BY DESC(?fame) LIMIT ${$s}`)]),o=t[0]??{},r=o.page?.value.split("/wiki/")[1],s=r?await Tt(`https://en.wikipedia.org/api/rest_v1/page/summary/${r}`).catch(()=>null):null;return{photo:dr(o.photo?.value,480)??s?.thumbnail?.source,known:s?.description,story:s?.extract,page:o.page?.value,born:ir(o.born?.value),died:ir(o.died?.value),from:o.fromLabel?.value,work:a.flatMap(i=>{let d=i.imdb?.value??"",c=i.fLabel?.value??"";return!sa.test(d)||!c||/^Q\d+$/.test(c)?[]:[{id:d,name:c,type:i.show?"series":"movie",releaseInfo:i.first?.value.slice(0,4),poster:`https://images.metahub.space/poster/medium/${d}/img`}]})}});async function mr(e){let t=e.item??await zs(e.name);return t?Os(t):null}var Ds=ia(async e=>{let t=await ra(`SELECT ?by ?how ?score ?day ?rt ?mc WHERE { ?f wdt:P345 "${e}". OPTIONAL { ?f wdt:P1258 ?rt } OPTIONAL { ?f wdt:P1712 ?mc } ?f p:P444 ?s. ?s ps:P444 ?score; pq:P447 ?by. OPTIONAL { ?s pq:P459 ?how } OPTIONAL { ?s pq:P585 ?day } } ORDER BY DESC(?day)`),a=(i,d,c)=>t.find(m=>qa(m.by?.value)===i&&d.test(m.score?.value??"")&&(!c||qa(m.how?.value)!==c))?.score?.value,o=a("Q105584",/^\d+%$/,"Q108403540"),r=a("Q150248",/^\d+\/100$/),s=t[0]??{};return[...o?[{source:"Rotten Tomatoes",score:o,url:`https://www.rottentomatoes.com/${s.rt?.value??""}`}]:[],...r?[{source:"Metacritic",score:r.replace("/100",""),url:`https://www.metacritic.com/${s.mc?.value??""}`}]:[]]});function na(e){let t=Be(e,"imdb")[0];return t&&sa.test(e.id)?[{source:"IMDb",score:t,url:`https://www.imdb.com/title/${e.id}/`}]:[]}async function pr(e){if(!sa.test(e.id))return na(e);let[t,a]=await Promise.all([Ds(e.id).catch(()=>[]),e.type==="series"?lr(e.id).catch(()=>null):null]),o=a?.rating?.average;return[...na(e),...t,...a&&o?[{source:"TVmaze",score:String(o),url:a.url}]:[]]}var Ns={IMDb:"|M12 3.200l2.700 5.500 6 .900-4.350 4.250 1.030 6L12 17l-5.380 2.850 1.030-6L3.300 9.600l6-.900z","Rotten Tomatoes":"M12 7.500c.200-1.800 1-3 2.500-3.800|M12.700 8.100c1.500-.700 3-.600 4.600-1.500-1.400-1.300-3.600-1.300-5.200-.200-1.700-1.200-3.900-1-5.300.400 1.300.900 2.500.700 3.700 1.200C6.700 7.600 4 10 4 13.700 4 17.700 7.300 20.500 12 20.500s8-2.800 8-6.800c0-3.300-2.500-5.900-7.300-5.600z",Metacritic:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 15.500V9.200l4 4 4-4v6.300",TVmaze:"M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500"},_s=(e,t)=>{e.href=t,e.target="_blank",e.rel="noreferrer"};function Fs({source:e,score:t,url:a}){let o=n("a","mg-rating");return _s(o,a),o.dataset.source=e,o.setAttribute("aria-label",`${t} on ${e}. Opens ${e}`),o.append(A(Ns[e]),n("strong","",t),n("span","",e)),o}function da(e){let t=n("div","mg-ratings"),a=o=>t.replaceChildren(...o.map(Fs));return a(na(e)),ee("people")&&pr(e).then(a,()=>{}),t}function Ka(e){let t=n("span","mg-person-face",e.name.split(/\s+/).map(a=>a[0]).slice(0,2).join(""));if(e.photo){let a=Se(e.photo,"");a.loading="lazy",t.append(a)}return t}function gr(e,t){let a=n("section","mg-cast");return a.hidden=!0,cr(e).then(o=>{if(o.length===0)return;let r=n("div","mg-cast-list");r.append(...o.map(s=>{let i=n("button","mg-person");return i.type="button",i.append(Ka(s),n("strong","",s.name),n("span","",s.role??"")),i.addEventListener("click",()=>t(s)),i})),a.replaceChildren(n("h2","","Cast"),r),a.hidden=!1},()=>{}),a}var js=e=>{let t=n("a","mg-poster");t.href=Me(e);let a=n("span","mg-poster-art",e.name),o=Se(e.poster,"");return o.loading="lazy",a.append(o),t.append(a,n("strong","",e.name),n("span","",e.releaseInfo??"")),nt(t,e),t};function ur(e,t){let a=document.activeElement,o=n("div","mg-person-page");o.setAttribute("role","region"),o.setAttribute("aria-label",t.name);let r=K("Back to the title",A(u.back),"round",()=>h());r.classList.add("mg-person-back");let s=n("div","mg-person-head"),i=n("div","mg-person-text"),d=n("p","mg-person-known",t.role?`Plays ${t.role}`:""),c=n("p","mg-person-story");i.append(n("h1","",t.name),d,c),s.append(Ka(t),i);let m=n("section","mg-person-work");m.append(n("p","mg-note","Looking up their life and work\u2026"));let p=n("div","mg-sheet-scroll");p.append(s,m),o.append(p,r),e.append(o),r.focus({preventScroll:!0}),mr(t).then(g=>{if(!g)return m.replaceChildren(n("p","mg-note","Wikidata and Wikipedia have nothing on this person."));g.photo&&s.querySelector(".mg-person-face")?.replaceWith(Ka({...t,photo:g.photo})),g.known&&(d.textContent=[g.known,t.role&&`plays ${t.role}`].filter(Boolean).join(" \xB7 ")),c.textContent=g.story??"";let v=n("p","mg-person-facts",[g.born&&`Born ${g.born}${g.from?` in ${g.from}`:""}`,g.died&&`Died ${g.died}`].filter(Boolean).join(" \xB7 "));if(i.append(v),g.page){let T=K("Read on Wikipedia",A(u.out),"plain",()=>window.open(g.page,"_blank","noreferrer"));i.append(T)}let f=n("div","mg-posters");f.append(...g.work.map(js)),m.replaceChildren(...g.work.length?[n("h2","","Known for"),f]:[])},()=>m.replaceChildren(n("p","mg-note","Their page could not be loaded. Check the connection and open it again.")));let h=()=>{"closing"in o.dataset||(o.dataset.closing="",setTimeout(()=>o.remove(),220),a instanceof HTMLElement&&a.isConnected&&a.focus({preventScroll:!0}))};return h}var Ba=6,Ws=12e3,qs=1200,Ks="https://trailerio.plaio.cc/meta",vr=e=>(/\/mezzanine\//.test(e.trailers??"")?1:0)+(/\b(SD|240p|360p|480p)\b/.test(e.provider??"")?2:0)+(/4K/.test(e.provider??"")?1:0),Va=new Map;function Ga(e,t){if(!ee("trailers")||!/^tt\d+$/.test(t))return Promise.resolve([]);let a=Va.get(t);return a||(a=Bs(e,t),Va.set(t,a),a.catch(()=>Va.delete(t))),a}async function Bs(e,t){let a=await fetch(`${Ks}/${e==="movie"?"movie":"series"}/${t}.json`,{credentials:"omit",referrerPolicy:"no-referrer"});return a.ok?((await a.json()).meta?.links??[]).filter(r=>r.trailers?.startsWith("https://")).sort((r,s)=>vr(r)-vr(s)).map(r=>r.trailers):[]}function hr(e,t,a){let o=!1,r=null,s=0,i=[],d=new Set,c=new IntersectionObserver(([h])=>{let g=r&&e.querySelector(".mg-trailer video");g&&(h.isIntersecting?g.play().catch(()=>{}):g.pause())},{threshold:.25});c.observe(e);let m=()=>{clearTimeout(s);let h=i.shift();o||r||!h||(p(h),s=window.setTimeout(m,qs))},p=h=>{let g=n("div","mg-trailer"),v=n("video","");v.muted=!0,v.autoplay=!0,v.playsInline=!0,v.disablePictureInPicture=!0,v.setAttribute("aria-label","Trailer");let f=K("Sound on",A(u.mute),"round",()=>{v.muted=!v.muted,v.volume=.7,f.replaceChildren(A(v.muted?u.mute:u.sound)),f.dataset.mgTip=v.muted?"Sound on":"Sound off",f.setAttribute("aria-label",f.dataset.mgTip)});f.classList.add("mg-trailer-sound"),g.append(v);let T={drop(I){clearTimeout(_),d.delete(T);let L=()=>{v.pause(),v.removeAttribute("src"),v.load(),g.remove()};r===T&&(delete e.dataset.mgTrailer,f.remove()),I?setTimeout(L,700):L()}},H=()=>{let I=r===T;T.drop(I),!I&&d.size===0&&m()},_=window.setTimeout(H,Ws);v.addEventListener("error",H),v.addEventListener("ended",H),v.addEventListener("loadedmetadata",()=>{v.duration>40&&v.currentTime<Ba&&(v.currentTime=Ba)}),v.addEventListener("timeupdate",()=>{if(!(r||v.seeking||v.paused||v.currentTime===0)){r=T,clearTimeout(_),clearTimeout(s);for(let I of[...d])I!==T&&I.drop(!1);e.dataset.mgTrailer="",e.append(f)}}),d.add(T);let M=e.querySelector(".mg-sheet-picture");M?M.after(g):e.prepend(g),v.src=`${h}#t=${Ba}`};return Ga(t,a).then(h=>{i=[...h],m()},()=>{}),()=>{o=!0,clearTimeout(s),c.disconnect();for(let h of[...d])h.drop(!1)}}var Vs=480,Gs=180,la=16,Us=90;function fr(){let e=matchMedia("(hover: hover) and (pointer: fine)"),t=0,a=0,o=null,r=null,s=(g=!1)=>{clearTimeout(t),clearTimeout(a),o=null;let v=r;if(r=null,!!v){if(g)return v.remove();v.dataset.closing="",setTimeout(()=>v.remove(),Gs)}},i=async(g,v)=>{Ga(v.type,v.id);let f=await Co(v);if(o!==g||!g.isConnected||!g.matches(":hover")||document.querySelector(".mg-menu, .mg-peek, .mg-categories, .mg-palette"))return;let T=n("div","mg-hover"),H=n("a","mg-hover-art");H.href=Me(f),H.setAttribute("aria-label",`${f.name}, details`),H.append(ye(f,"mg-hover-picture","card"),ge(f,"span","mg-hover-logo"));let _=n("div","mg-hover-body"),M=n("div","mg-actions"),I=Y=>()=>{s(!0),location.hash=Y};M.append(K(f.progress?"Resume":"Play",A(u.play,!0),"primary",I(st(f))),Mt(f),K("Details",A(u.info),"round",I(Me(f))));let L=$e({...f,links:f.links?.filter(Y=>Y.category!=="imdb")});_.append(n("p","mg-hover-facts",[L,f.left].filter(Boolean).join(" \xB7 ")),da(f),n("p","mg-hover-story",f.description??""),M),T.append(H,_),nt(T,f),document.body.append(T);let k=g.getBoundingClientRect(),[P,R]=[T.offsetWidth,T.offsetHeight],j=Math.max(la,Math.min(k.x+k.width/2-P/2,innerWidth-P-la)),D=Math.max(la,Math.min(k.y+k.height/2-R/2,innerHeight-R-la));T.style.left=`${j}px`,T.style.top=`${D}px`,T.style.transformOrigin=`${k.x+k.width/2-j}px ${k.y+k.height/2-D}px`,T.style.setProperty("--mg-from-scale",String(Math.max(.8,Math.min(k.width/P,1)))),r=T},d=g=>{if(g.pointerType!=="mouse"||!e.matches||g.buttons||ue()||!(g.target instanceof Element))return;if(r?.contains(g.target))return clearTimeout(a);let v=g.target.closest(rt);if(v&&v===o)return clearTimeout(a);if(r){clearTimeout(a),a=window.setTimeout(s,Us);return}if(clearTimeout(t),o=null,!v||v.closest("[data-editing], .mg-palette"))return;let f=Et(v);f&&(o=v,t=window.setTimeout(()=>void i(v,f),Vs))},c=()=>s(!0),m=g=>{r?.contains(g.target)||(r?s():clearTimeout(t))},p=g=>g.key==="Escape"&&r&&s(),h=g=>!g.relatedTarget&&s();return document.addEventListener("pointerover",d,{passive:!0}),document.addEventListener("pointerout",h,{passive:!0}),document.addEventListener("scroll",m,{capture:!0,passive:!0}),document.addEventListener("wheel",m,{passive:!0}),window.addEventListener("keydown",p),window.addEventListener("hashchange",c),window.addEventListener("blur",c),()=>{c(),document.removeEventListener("pointerover",d),document.removeEventListener("pointerout",h),document.removeEventListener("scroll",m,{capture:!0}),document.removeEventListener("wheel",m),window.removeEventListener("keydown",p),window.removeEventListener("hashchange",c),window.removeEventListener("blur",c)}}var br=`/* The introduction. Every value comes from the Refract design system. */

.mg-intro {
    position: fixed;
    inset: 0;
    z-index: 2147483200;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding-bottom: var(--ds-space-80); /* What is at the foot. */
    overflow: hidden;
    outline: none;
    color: var(--ds-color-white);
    text-align: center;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-intro[data-closing] {
    pointer-events: none;
    animation: mg-fade-out var(--ds-motion-duration-drawer) var(--ds-motion-easing-hover) forwards;
}

/* The page stays in sight at the edges and is lost in mist behind the words. */
.mg-intro-mist {
    position: absolute;
    inset: 0;
    background: radial-gradient(
        closest-side,
        color-mix(in srgb, var(--ds-color-neutral-dark-1) 94%, transparent) 45%,
        color-mix(in srgb, var(--ds-color-neutral-dark-1) 76%, transparent)
    );
    -webkit-backdrop-filter: blur(var(--ds-space-12));
    backdrop-filter: blur(var(--ds-space-12));
}

.mg-intro-stage {
    position: relative;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-32);
    width: min(100% - 2 * var(--ds-space-32), calc(var(--ds-space-96) * 7));
    overflow: visible;
    transition:
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        filter var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-intro-stage[data-leaving] {
    opacity: 0;
    filter: blur(var(--ds-space-8));
}

.mg-intro-line em {
    font-style: italic;
}

.mg-intro-line {
    overflow: visible;
    font: var(--ds-text-display-md);
    font-family: var(--mg-font-story);
    font-weight: 400;
    letter-spacing: -0.01em;
}

.mg-intro-line > * {
    display: inline-block;
    font: inherit;
    overflow: visible;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: calc(var(--mg-turn) * var(--ds-motion-duration-micro));
}

@keyframes mg-word {
    from {
        opacity: 0;
        filter: blur(var(--ds-space-8));
        transform: translateY(var(--ds-space-8));
    }
}

/* ---------- Keys ---------- */
.mg-intro-keys {
    display: flex;
    gap: var(--ds-space-20);
    overflow: visible;
}

.mg-intro-key {
    display: grid;
    gap: var(--ds-space-12);
    overflow: visible;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-key small {
    font: var(--ds-text-label-md);
}

.mg-intro-cap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    justify-content: space-between;
    box-sizing: border-box;
    width: calc(var(--ds-space-96) * 1.5);
    height: var(--ds-space-96);
    padding: var(--ds-space-16);
    overflow: hidden;
    border: var(--ds-border-width-default) solid color-mix(in srgb, var(--ds-color-white) 12%, transparent);
    border-radius: var(--ds-radius-16);
    background: var(--ds-color-neutral-dark-3);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-white);
    transition: scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-intro-keys > :last-child .mg-intro-cap {
    align-items: end;
}

.mg-intro-cap b {
    position: relative;
    font: var(--ds-text-title-lg);
}

.mg-intro-cap span {
    position: relative;
    font: var(--ds-text-title-sm);
}

/* The keys take turns asking to be pressed. */
.mg-intro-cap::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--mg-action);
    opacity: 0;
    animation: mg-ask 2.4s var(--ds-motion-easing-hover) infinite;
}

.mg-intro-key:last-child .mg-intro-cap::before {
    animation-delay: 1.2s;
}

@keyframes mg-ask {
    0%, 50%, 100% { opacity: 0; }
    20% { opacity: 0.6; }
}

.mg-intro-key[data-down] .mg-intro-cap,
[data-done] .mg-intro-cap {
    scale: var(--ds-motion-scale-press);
}

.mg-intro-key[data-down] .mg-intro-cap::before,
[data-done] .mg-intro-cap::before {
    opacity: 1;
    animation: none;
}

.mg-intro-hint {
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
    font: var(--ds-text-body-md);
}

/* Only for who needs it: it comes when no key was pressed for a while. */
.mg-late-hint {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-late-hint[data-on] {
    opacity: 1;
}

[data-done] > .mg-late-hint {
    visibility: hidden;
}

.mg-intro-foot {
    position: absolute;
    bottom: var(--ds-space-32);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: var(--ds-space-24);
    align-items: center;
    overflow: visible;
}

.mg-intro-foot > .mg-button {
    justify-self: end;
    border-color: transparent;
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-foot > .mg-button:last-child {
    justify-self: start;
    color: var(--ds-color-white);
}

/* During the welcome there is only Skip. */
.mg-intro-foot:not([data-on]) {
    display: block;
}

.mg-intro-foot:not([data-on]) > :not(:first-child) {
    display: none;
}

.mg-intro-dots {
    display: flex;
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-intro-dots > span {
    width: var(--ds-space-6);
    height: var(--ds-space-6);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    opacity: 0.32;
    transition:
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-intro-dots > span[data-now] {
    opacity: 1;
    scale: 1.35;
}

.mg-intro:has(.mg-intro-demo) .mg-intro-foot {
    display: none;
}

/* ---------- The steps ---------- */
.mg-intro-step {
    box-sizing: border-box;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: var(--ds-motion-duration-toast);
}

.mg-intro-step ~ .mg-intro-hint {
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: calc(2 * var(--ds-motion-duration-toast));
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-intro :focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-white);
    outline-offset: var(--ds-focus-ring-offset);
}

/* Home's rows. The first one shows how it goes until one is taken. */
.mg-intro-rows {
    display: grid;
    gap: var(--ds-space-8);
    width: min(100%, calc(var(--ds-space-96) * 6));
    overflow: visible;
}

.mg-intro-row {
    position: relative;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--ds-space-8) var(--ds-space-12);
    align-items: center;
    padding: var(--ds-space-12) var(--ds-space-16);
    overflow: hidden;
    border-radius: var(--ds-radius-20);
    background: var(--ds-color-neutral-dark-3);
    font: var(--ds-text-label-lg);
    text-align: left;
    cursor: grab;
    touch-action: none;
    transform: translateY(var(--mg-shift, 0));
    transition:
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing),
        scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

[data-still] > .mg-intro-row {
    transition: none;
}

.mg-intro-row[data-held] {
    z-index: 1;
    background: var(--ds-color-neutral-dark-5);
    box-shadow: var(--ds-elevation-overlay);
    cursor: grabbing;
    scale: 1.03;
    transition: scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-intro-rows:not([data-touched]) > :first-child {
    z-index: 1;
    animation: mg-nudge 2.8s var(--ds-motion-easing-standard) 1.4s infinite;
}

@keyframes mg-nudge {
    0%, 60%, 100% { translate: 0; }
    25%, 35% { translate: 0 var(--ds-space-24); scale: 1.03; }
}

.mg-intro-grip {
    display: grid;
    place-items: center;
    width: var(--ds-space-24);
    height: var(--ds-space-24);
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-6);
    background: none;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
    cursor: inherit;
}

.mg-intro-grip svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-intro-row-cards {
    display: grid;
    grid-column: 2;
    grid-template-columns: repeat(6, 1fr);
    gap: var(--ds-space-8);
}

.mg-intro-row-cards > .mg-mode-art {
    aspect-ratio: 16 / 9;
}

/* A card, held until it opens. */
.mg-intro-hold {
    display: grid;
    place-items: center;
    width: min(100%, calc(var(--ds-space-96) * 4.5), 62vh);
    overflow: visible;
}

.mg-intro-hold > * {
    grid-area: 1 / 1;
}

.mg-intro-card {
    position: relative;
    width: 74%;
    padding: 0;
    overflow: visible;
    border: 0;
    border-radius: var(--ds-radius-16);
    background: none;
    color: inherit;
    cursor: pointer;
    touch-action: none;
    transition:
        scale var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-intro-card > .mg-mode-art {
    aspect-ratio: 16 / 9;
    border-radius: inherit;
    pointer-events: none;
}

/* It asks to be held the way the keys ask to be pressed. */
.mg-intro-card::before {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--ds-space-8));
    border: var(--ds-focus-ring-width) solid var(--mg-action);
    border-radius: var(--ds-radius-24);
    opacity: 0;
    animation: mg-ask 2.4s var(--ds-motion-easing-hover) infinite;
}

.mg-intro-card[data-held] {
    scale: 0.94;
}

.mg-intro-card[data-held]::before {
    opacity: 1;
    animation: none;
}

.mg-intro-logo {
    position: absolute;
    bottom: 9%;
    left: 7%;
    overflow: visible;
    font: var(--ds-text-title-md);
}

.mg-intro-logo img {
    display: block;
    max-width: calc(var(--ds-space-96) * 1.25);
    max-height: var(--ds-space-40);
}

.mg-intro-peek {
    width: 100%;
    overflow: hidden;
    border-radius: var(--ds-radius-24);
    background: var(--ds-color-neutral-dark-3);
    box-shadow: var(--ds-elevation-overlay);
    text-align: left;
    opacity: 0;
    pointer-events: none;
    transform: scale(0.6);
    transition:
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-intro-hold[data-open] > .mg-intro-peek {
    opacity: 1;
    transform: none;
}

.mg-intro-hold[data-open] > .mg-intro-card {
    opacity: 0;
}

.mg-intro-peek > img {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
}

.mg-intro-peek-body {
    display: grid;
    gap: var(--ds-space-4);
    padding: var(--ds-space-16) var(--ds-space-20) var(--ds-space-20);
    font: var(--ds-text-label-md);
}

.mg-intro-peek-body > b {
    font: var(--ds-text-title-md);
}

.mg-intro-peek-body > :not(b) {
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
    font: inherit;
}

.mg-intro-peek-body > p {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
}

/* The two choices from Settings. It is dark here in light mode too. */
.mg-intro-looks {
    display: grid;
    gap: var(--ds-space-20);
    width: min(100%, 88vh);
    overflow: visible;
}

.mg-intro-looks .mg-mode {
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-looks .mg-mode[aria-checked="true"] {
    color: var(--ds-color-white);
}

.mg-intro-looks .mg-mode:focus-visible {
    outline: none;
}

.mg-intro-looks .mg-mode:focus-visible .mg-mode-screen {
    outline-color: var(--ds-color-white);
}

/* A film, at its intro. */
.mg-intro-film,
.mg-intro-set {
    position: relative;
    box-sizing: border-box;
    width: min(100%, calc(var(--ds-space-96) * 6), 84vh);
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--ds-radius-24);
    background: var(--ds-color-neutral-dark-2);
    box-shadow: var(--ds-elevation-overlay);
}

.mg-intro-film > .mg-mode-art {
    position: absolute;
    inset: 0;
    border-radius: 0;
    transition: transform calc(var(--ds-motion-duration-reveal) * 3) var(--ds-motion-easing-enter);
}

.mg-intro-film[data-open] > .mg-mode-art {
    transform: scale(1.12);
}

.mg-intro-widgets {
    position: absolute;
    inset: 0;
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    justify-content: center;
}

.mg-intro-widget {
    display: grid;
    align-content: center;
    box-sizing: border-box;
    width: 21%;
    height: 34%;
    padding: var(--ds-space-12);
    border-radius: var(--ds-radius-20);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 78%, transparent);
    font: var(--ds-text-label-md);
    text-align: left;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: calc(3 * var(--ds-motion-duration-toast));
}

.mg-intro-widget:last-child {
    animation-delay: calc(3.5 * var(--ds-motion-duration-toast));
}

.mg-intro-widget > span {
    overflow: hidden;
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-intro-widget > .mg-mode-big {
    font: var(--ds-text-title-lg);
}

.mg-intro-controls {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    width: 34%;
    animation-delay: calc(2 * var(--ds-motion-duration-toast));
}

.mg-intro-controls svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-intro-film > .mg-mode-track {
    position: absolute;
    inset: auto 5% 7%;
}

.mg-intro-film > .mg-button {
    position: absolute;
    right: 5%;
    bottom: 13%;
    border-color: transparent;
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-intro-film[data-open] > .mg-button {
    opacity: 0;
    pointer-events: none;
}

/* The television, and the arrow keys. */
.mg-intro-tv {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-32);
    align-items: center;
    justify-content: center;
    width: 100%;
    overflow: visible;
}

.mg-intro-set {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--ds-space-16);
    align-content: center;
    width: min(100%, calc(var(--ds-space-96) * 4.75), 70vh);
    padding: var(--ds-space-20);
}

.mg-intro-set > .mg-mode-art {
    aspect-ratio: 16 / 9;
    overflow: visible;
    border-radius: var(--ds-radius-8);
}

.mg-intro-set > .mg-mode-art > img {
    border-radius: inherit;
}

.mg-intro-set > .mg-mode-art::after {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--ds-space-6));
    border: var(--ds-focus-ring-width) solid var(--ds-color-white);
    border-radius: var(--ds-radius-12);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-short) var(--ds-motion-easing-hover);
}

.mg-intro-set > [data-at]::after {
    opacity: 1;
}

.mg-intro-pad {
    display: grid;
    grid-template-columns: repeat(3, auto);
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-intro-pad > :first-child {
    grid-column: 1 / -1;
    justify-self: center;
}

.mg-intro-pad .mg-intro-cap {
    align-items: center;
    justify-content: center;
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    padding: 0;
    border-radius: var(--ds-radius-12);
    cursor: pointer;
}

/* ---------- The command bar, at work ---------- */
.mg-intro-demo {
    display: grid;
    justify-items: center;
    gap: var(--ds-space-24);
    width: 100%;
    overflow: visible;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: var(--ds-motion-duration-toast);
}

.mg-intro-demo-bar {
    position: relative;
    display: flex;
    gap: var(--ds-space-16);
    align-items: center;
    box-sizing: border-box;
    width: min(100%, calc(var(--ds-space-96) * 5.5));
    height: var(--ds-space-64);
    padding-inline: var(--ds-space-20);
    overflow: hidden;
    border-radius: var(--ds-radius-20);
    background: var(--ds-color-neutral-dark-2);
    box-shadow: var(--ds-elevation-overlay);
    font: var(--ds-text-body-lg);
}

/* A light goes round its edge. */
.mg-intro-demo-bar::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 120%;
    aspect-ratio: 1;
    background: conic-gradient(transparent 70%, var(--mg-accent-text), transparent);
    translate: -50% -50%;
    animation: mg-round 3.6s linear infinite;
}

.mg-intro-demo-bar::after {
    content: "";
    position: absolute;
    inset: var(--ds-border-width-default);
    border-radius: inherit;
    background: var(--ds-color-neutral-dark-2);
}

.mg-intro-demo-bar > * {
    position: relative;
    z-index: 1;
}

@keyframes mg-round {
    to { rotate: 1turn; }
}

.mg-intro-demo-icon svg {
    display: block;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: var(--mg-accent-text);
}

.mg-intro-demo-text {
    font: inherit;
}

.mg-intro-demo-text::after {
    content: "";
    display: inline-block;
    width: var(--ds-space-2);
    height: 1em;
    margin-left: var(--ds-space-2);
    background: var(--mg-accent-text);
    vertical-align: -0.12em;
}

.mg-intro-demo-icons {
    display: flex;
    gap: var(--ds-space-24);
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-demo-icons svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

@media (prefers-reduced-motion: reduce) {
    .mg-intro-line > *,
    .mg-intro-demo,
    .mg-intro-step,
    .mg-intro-step ~ .mg-intro-hint,
    .mg-intro-widget,
    .mg-intro-rows > :first-child,
    .mg-intro-card::before,
    .mg-intro-cap::before,
    .mg-intro-demo-bar::before {
        animation: none;
    }
}
`;function ca(e){let{origin:t,pathname:a,search:o}=new URL(e,location.href);return!location.pathname.startsWith("/proxy/")||t===location.origin?e:`${location.origin}/proxy/d=${encodeURIComponent(t)}${a}${o}`}var ma=96,pa=64,wr=e=>Math.min(255,Math.max(0,e));function Qs(e,t){let a=document.createElement("canvas"),o=a.getContext("2d",{willReadFrequently:!0});if(!o)return"";a.width=4,a.height=3,o.drawImage(e,0,0,4,3);let r=document.createElement("canvas");r.width=ma,r.height=pa;let s=r.getContext("2d");if(!s)return"";s.imageSmoothingQuality="high",s.drawImage(a,0,0,ma,pa);let i=s.getImageData(0,0,ma,pa),{data:d}=i,c=[0,0,0],m=0;for(let h=0;h<d.length;h+=4){let g=Math.max(d[h],d[h+1],d[h+2])-Math.min(d[h],d[h+1],d[h+2])+1;m+=g,c.forEach((v,f)=>c[f]+=d[h+f]*g)}let p=t?.35:.45;for(let h=0;h<d.length;h+=4){let[g,v,f]=c.map((I,L)=>I/m*(1-p)+d[h+L]*p),T=.3*g+.59*v+.11*f,H=Math.max(g,v,f,1);[g,v,f].forEach((I,L)=>{let k=wr(T+(I-T)*1.25)*(t?230/H:1);d[h+L]=wr(t?255-(255-k)*.5:k)});let _=Math.floor(h/4/ma)/(pa-1),M=1-Math.min(1,Math.max(0,(_-.35)/.65));d[h+3]=255*M*M*(3-2*M)}return s.putImageData(i,0,0),r.toDataURL("image/png")}function pt(){let e=n("div","mg-glow");e.setAttribute("aria-hidden","true");let t=null,a=async()=>{let r=t;if(!r)return;let s=new Image;s.crossOrigin="anonymous",s.src=ca(r);try{if(await s.decode(),r!==t)return;let i=n("img","");i.alt="",i.src=Qs(s,document.documentElement.dataset.theme==="light");let d=[...e.children];e.append(i),i.addEventListener("animationend",()=>d.forEach(c=>c.remove()),{once:!0})}catch{}};return new MutationObserver(()=>{e.isConnected&&a()}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),{node:e,light(r){t=r,a()}}}var Js=1400,Xs=3200,yr=4,Z=(e,...t)=>{let a=n("span",e);return a.append(...t),a},Le=(e,t="")=>{let a=`mg-mode-art ${t}`.trim();return e?ye(e,a,"card"):n("div",a)};function Ye(e,t=e[yr+1]??e[0]){let a=n("div","mg-mode-home"),o=n("div","mg-mode-cards");for(let r=1;r<=yr;r++)o.append(Le(e[r]));return a.append(Le(t,"mg-mode-hero"),o),a}var kr=e=>{let t=Z("mg-mode-bar",...Array.from({length:4},()=>Z("")));return t.dataset.side=e,t};function Qe(e,...t){let a=n("div","mg-mode-film");return a.append(Le(e),...t),a}var Pt=()=>Z("mg-mode-track",Z("mg-mode-head")),xr=()=>Z("mg-mode-card",Z("mg-mode-keys",A(u.behind),A(u.pause),A(u.ahead)),Pt()),Er=()=>["one","two","three","four"].map(e=>Z(`mg-mode-tile mg-mode-${e}`));function At(e,t,a,o){return Qe(e,Z("mg-mode-widget",Z("",t),Z("mg-mode-big",a),Z("",o)))}var Tr=e=>new Date(e).toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"}),Zs=e=>Tr(e).replace(/\s*[ap]\.?m\.?$/i,""),Mr={appearance:(e,t)=>{let a=o=>{let r=n("div","mg-mode-look");return r.dataset.look=o,r.append(kr("top"),Ye(e)),r};return t==="auto"?[a("dark"),a("light")]:[a(t)]},barPosition:(e,t)=>[Ye(e),kr(t)],ambient:e=>{let t=pt();return e[0]&&t.light(ve(e[0])),[t.node,Ye(e,e[0])]},rotateFeatured:e=>{let t=Ye(e,e[0]);return t.firstElementChild?.append(Le(e[5],"mg-mode-second"),Z("mg-mode-dots",Z(""),Z(""))),[t]},titleView:(e,t)=>{let a=n("div","mg-mode-title");a.dataset.view=t;let o=Le(e[0]);return e[0]&&o.append(ge(e[0],"span","mg-mode-logo")),a.append(o,Z("mg-mode-play"),Z("mg-mode-line"),Z("mg-mode-line")),[Ye(e),a]},trailers:e=>{let t=Qe(e[2],Z("mg-mode-corner",A(u.mute)),Pt());return t.classList.add("mg-mode-trailer"),[t]},quickLook:e=>[Ye(e),Z("mg-mode-peek",Le(e[2]),Z("mg-mode-line"),Z("mg-mode-line"))],hoverDetails:e=>[Ye(e),Z("mg-mode-peek",Le(e[4]),Z("mg-mode-line"),Z("mg-mode-line"))],people:e=>[Qe(e[2],Z("mg-mode-people",Z(""),Z(""),Z(""),Z("")))],skipIntro:(e,t)=>{let a=Pt();return a.dataset.skip=t,[Qe(e[4],...t==="off"?[]:[Z("mg-mode-skip",t==="auto"?"Skipped":"Skip intro")],a)]},pauseScreen:e=>{let t=Z("mg-mode-paused",Z("mg-mode-line"),Z("mg-mode-line"));return e[5]&&t.prepend(ge(e[5],"span","mg-mode-logo")),[Qe(e[5],t)]},playerWidgets:e=>[Qe(e[3],xr(),...Er())],widgetsPlaying:e=>[Qe(e[1],xr(),...Er())],widgetClock:e=>[At(e[2],new Date().toLocaleDateString(void 0,{weekday:"long"}),String(new Date().getDate()),Tr(Date.now()))],widgetEnds:e=>[At(e[3],"Ends at",Zs(Date.now()+42*6e4),"42 min left")],widgetNext:e=>[At(e[4],"Up next","E5","Season 1")],widgetSleep:e=>[At(e[5],"Sleep timer","30","min to go")],widgetWeather:e=>[At(e[1],"Weather","18\xB0","Clear")]},Sr=null,Ua=()=>Sr??=Wt().then(({rows:e})=>{let t=e.slice(0,2).flatMap(a=>a.titles.slice(0,12)).filter(ve);return t.length===0&&(Sr=null),t}),ei=4,ga=[];function Lr(e){if(ga.push(e)>1)return;let t=()=>{let a=performance.now()+ei;do ga.shift()?.();while(ga.length&&performance.now()<a);ga.length&&requestAnimationFrame(t)};requestAnimationFrame(t)}function Ar(e,t){let a=n("div","mg-mode-screen");a.setAttribute("aria-hidden","true");let o=Object.keys(Mr).indexOf(e)*3%12,r=[],s=!1,i=()=>{s=!0,a.replaceChildren(...Mr[e]([...r.slice(o),...r.slice(0,o)],t))};return Lr(i),Ua().then(d=>{r=d,s&&r.length&&Lr(i)}),a}function Pr(e){let t=0,a=o=>{e.toggleAttribute("data-open",o),t=window.setTimeout(()=>a(!o),o?Xs:Js)};new IntersectionObserver(([o])=>{clearTimeout(t),!o?.isIntersecting||matchMedia("(prefers-reduced-motion: reduce)").matches?e.dataset.open="":a(!1)}).observe(e)}function ua(e,t,a){let o=n("div","mg-modes");o.setAttribute("role","radiogroup"),o.setAttribute("aria-label",e.label);let r=(e.options??[]).map(({value:i,label:d})=>{let c=n("button","mg-mode");c.type="button",c.setAttribute("role","radio");let m=n("span","mg-mode-name");return m.append(A(u.check),d),c.append(Ar(e.key,i),m),c.addEventListener("click",()=>s(i)),{value:i,mode:c}}),s=(i,d=!0)=>{for(let{value:c,mode:m}of r)m.setAttribute("aria-checked",String(c===i)),m.tabIndex=c===i?0:-1;d&&a(i)};return s(t,!1),o.addEventListener("keydown",i=>{let d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[i.key];if(!d)return;i.preventDefault();let c=r[(r.findIndex(({mode:m})=>m===document.activeElement)+d+r.length)%r.length];c?.mode.focus(),c&&s(c.value)}),o.append(...r.map(({mode:i})=>i)),Pr(o),o}function Cr(e,t){let a=n("div","mg-shown");return a.toggleAttribute("data-on",t),a.dataset.shows=e,a.append(Ar(e,"")),Pr(a),a}var ti=420,ai=4,oi=3;function gt(e,t,a,o){let r=n("div","mg-intro-key");r.dataset.code=o;let s=n("div","mg-intro-cap");return s.append(n("b","",e)),t&&s.append(n("span","",t)),r.append(s),a&&r.append(n("small","",a)),r}function ri(e,t){let a=n("div","mg-intro-rows"),o=["Continue watching","Trending movies","Trending shows"],r=()=>[...a.children],s=(c,m)=>c.style.setProperty("--mg-shift",`${m}px`),i=(c,m)=>{let p=new Map(r().map(v=>[v,v.getBoundingClientRect().top])),h=r().indexOf(c)!==m,g=r().filter(v=>v!==c);a.dataset.still="",g.splice(m,0,c),g.slice(0,m).forEach(v=>c.before(v)),g.slice(m+1).reverse().forEach(v=>c.after(v)),r().forEach(v=>s(v,0)),r().forEach(v=>s(v,(p.get(v)??0)-v.getBoundingClientRect().top)),a.offsetHeight,delete a.dataset.still,r().forEach(v=>s(v,0)),h&&t()};return o.forEach((c,m)=>{let p=n("div","mg-intro-row"),h=n("button","mg-intro-grip");h.type="button",h.setAttribute("aria-label",`Move ${c}: up or down arrow`),h.append(A(u.grip));let g=n("div","mg-intro-row-cards");g.setAttribute("aria-hidden","true");for(let v=0;v<6;v++)g.append(Le(e[(m*6+v)%(e.length||1)]));p.append(h,n("span","",c),g),p.addEventListener("pointerdown",v=>{if(v.button!==0)return;v.preventDefault();let f=r().indexOf(p),T=r()[1].offsetTop-r()[0].offsetTop,H=f,_=I=>{let L=I.clientY-v.clientY;!("held"in p.dataset)&&Math.abs(L)<ai||(p.dataset.held=a.dataset.touched="",H=Math.min(Math.max(f+Math.round(L/T),0),o.length-1),s(p,L),r().forEach((k,P)=>{k!==p&&s(k,P>f&&P<=H?-T:P<f&&P>=H?T:0)}))},M=()=>{window.removeEventListener("pointermove",_),window.removeEventListener("pointerup",M),window.removeEventListener("pointercancel",M),"held"in p.dataset&&(delete p.dataset.held,i(p,H))};window.addEventListener("pointermove",_),window.addEventListener("pointerup",M),window.addEventListener("pointercancel",M)}),a.append(p)}),{node:a,key:c=>{let m={ArrowUp:-1,ArrowDown:1}[c.key];if(!m)return!1;let p=document.activeElement?.closest(".mg-intro-row")??r()[0],h=r().indexOf(p)+m;return a.dataset.touched="",h>=0&&h<o.length&&i(p,h),!0}}}function ni(e,t){let a=e.find(g=>g.description)??e[0],o=n("div","mg-intro-hold"),r=n("button","mg-intro-card");r.type="button",r.setAttribute("aria-label",`Look closer at ${a?.name??"this title"}`);let s=Le(a);a&&s.append(ge(a,"span","mg-intro-logo")),r.append(s);let i=n("div","mg-intro-peek");i.setAttribute("aria-hidden","true");let d=n("div","mg-intro-peek-body");d.append(n("b","",a?.name??""),n("span","",a?$e(a):""),n("p","",a?.description??"")),i.append(Se(a&&ve(a),""),d),o.append(r,i);let c=0,m=()=>{"open"in o.dataset||(o.dataset.open="",t())},p=()=>{clearTimeout(c),delete r.dataset.held};r.addEventListener("pointerdown",()=>{r.dataset.held="",c=window.setTimeout(m,ti)});for(let g of["pointerup","pointerleave","pointercancel"])r.addEventListener(g,p);return r.addEventListener("click",g=>g.detail===0&&m()),{node:o,key:g=>g.key!==" "||document.activeElement?.closest(".mg-intro-foot")?!1:(m(),!0)}}function si(){let e=n("div","mg-intro-looks");for(let t of Ae)t.key!=="appearance"&&t.key!=="barPosition"||e.append(ua(t,ee(t.key),a=>be(t.key,a)));return{node:e}}function ii(e,t){let a=new Date,o=m=>new Date(m).toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"}),r=n("div","mg-intro-film"),s=n("div","mg-intro-widgets");s.setAttribute("aria-hidden","true");let i=(m,p,h)=>Z("mg-intro-widget",Z("",m),Z("mg-mode-big",p),Z("",h));s.append(i(a.toLocaleDateString(void 0,{weekday:"long"}),String(a.getDate()),o(a.getTime())),Z("mg-intro-widget mg-intro-controls",A(u.behind),A(u.pause),A(u.ahead)),i("Up next","E2","Season 1"));let d=Pt();d.dataset.skip="auto",d.setAttribute("aria-hidden","true");let c=K("Skip intro",A(u.skip),"plain",()=>{"open"in r.dataset||(r.dataset.open="",t())});return r.append(Le(e[3]??e[0]),s,d,c),{node:r}}function di(e,t){let o=n("div","mg-intro-tv"),r=n("div","mg-intro-set");r.setAttribute("aria-hidden","true");for(let h=0;h<6;h++)r.append(Le(e[(h+6)%(e.length||1)]));let s=n("div","mg-intro-pad"),i=[["\u2191","ArrowUp"],["\u2190","ArrowLeft"],["\u2193","ArrowDown"],["\u2192","ArrowRight"]].map(([h,g])=>{let v=gt(h,"","",g);return v.addEventListener("click",()=>p(g)),v});s.append(...i),o.append(r,s);let d=0,c=0,m=()=>[...r.children].forEach((h,g)=>h.toggleAttribute("data-at",g===d)),p=h=>{let g=d%3,v={ArrowLeft:g?d-1:d,ArrowRight:g<2?d+1:d,ArrowUp:d-3,ArrowDown:d+3}[h];return v===void 0?!1:(v!==d&&v>=0&&v<r.children.length&&(d=v,m(),++c===oi&&t()),!0)};return m(),{node:o,key:h=>p(h.key)}}var va=[{words:"Put Home in your *order*",praise:"Just like *that*",hint:"Drag a row. On Home, the dots show when you point at one.",build:ri},{words:"Hold a card for a *closer* *look*",praise:"No need to *leave* *the* *page*",hint:"Or press Space on it.",build:ni},{words:"Make it *yours*",hint:"Go on, pick. The app changes right away, and Settings has the rest.",build:si},{words:"Never sit through an *intro*",praise:"Straight to the *good* *part*",hint:"In the player, drag the clock and the other widgets wherever you want them.",build:ii},{words:"Lean back with *TV* *Mode*",praise:"Made for the *sofa*",hint:"Move with the arrow keys. TV Mode is in the account menu.",build:di}];var ha=e=>()=>{location.hash=e},li=[...Ve.map(e=>[e.label,e.hash,u[e.id]]),["Library","#/library",u.library,"saved my list"],["Discover","#/discover",u.discover,"browse catalogs"],["Calendar","#/calendar",u.calendar,"upcoming episodes"],["Add-ons","#/addons",u.addons,"addons extensions"],["Settings","#/settings",u.settings,"preferences options"]],ci=[["Player settings","#/settings/player"],["Streaming settings","#/settings/streaming"],["Shortcuts","#/settings/shortcuts"]],mi=[["Themes","themes"],["Plugins","plugins"],["Marketplace","marketplace"]],pi={appearance:u.moon,barPosition:u.bar,rotateFeatured:u.next,ambient:u.sun,quickLook:u.info,titleView:u.picture,trailers:u.movies,skipIntro:u.skip,pauseScreen:u.pause,playerWidgets:u.widgets,hoverDetails:u.info,people:u.account,widgetsPlaying:u.widgets,widgetClock:u.calendar,widgetEnds:u.pause,widgetNext:u.episodes,widgetSleep:u.moon,widgetWeather:u.sun},gi={appearance:"light dark theme appearance",barPosition:"top bottom side dock navigation tabs",titleView:"full screen sheet details",trailers:"video autoplay preview",skipIntro:"auto skip intro recap credits",ambient:"glow colours",playerWidgets:"video player widgets clock sleep timer weather",people:"actors cast ratings imdb rotten tomatoes metacritic",hoverDetails:"card hover preview"},Hr=[];async function $r(){Hr=(await it().catch(()=>[])).slice(0,3).map(e=>({section:"Continue watching",title:e.name,subtitle:e.left,poster:e.poster??"",verb:"Resume",run:ha(e.deepLinks?.player||e.deepLinks?.metaDetailsStreams||Me(e))}))}var Rr=()=>Hr;function Ya(){return[{section:"Do",title:ue()?"Leave TV Mode":"TV Mode",glyph:u.tv,words:"television full screen couch remote big",verb:ue()?"Leave":"Start",run:()=>ta(!ue())},...ue()?[]:[{section:"Do",title:"Edit Home",glyph:u.edit,words:"layout rows order customize rearrange hide rename",verb:"Edit",run:Ut}],...Ae.map(e=>{let t=ee(e.key);return{section:"Settings",title:e.label,glyph:pi[e.key],words:gi[e.key],state:e.options?e.options.find(a=>a.value===t)?.label??"":t,verb:e.options?"Change":t?"Turn off":"Turn on",stays:!0,run:()=>Fo(e)}}),...li.map(([e,t,a,o])=>({section:"Go to",title:e,glyph:a,words:o,verb:"Open",run:ha(t)})),...ci.map(([e,t])=>({section:"Go to",title:e,glyph:u.settings,words:"settings",verb:"Open",run:ha(t)})),...("__STREMIO_SHELL__"in window?mi:[]).map(([e,t])=>({section:"Go to",title:e,glyph:u.addons,words:"settings enhanced",verb:"Open",run:ha(`#/settings/enhanced/${t}`)})),{section:"Fun",title:"Confetti",glyph:u.party,words:"party celebrate",verb:"Throw",run:aa},{section:"Fun",title:ja()?"Stop the snow":"Let it snow",glyph:u.snow,words:"winter christmas snow",verb:ja()?"Stop":"Start",run:oa},{section:"Help",title:"Show the introduction",glyph:u.keyboard,words:"tutorial onboarding shortcut help",verb:"Show",run:()=>Ct()}]}function Ir(e,t){let a=t.trim().toLowerCase(),o=e.title.toLowerCase();return!a||o.startsWith(a)?3:` ${o}`.includes(` ${a}`)?2:o.includes(a)||a.length>1&&` ${e.words??""}`.includes(` ${a}`)?1:0}var zr=["Search titles, pages and settings","Try \u201CDune\u201D","Try \u201Clight mode\u201D","Try \u201Clet it snow\u201D","Try \u201Cbar position\u201D","Try \u201Cconfetti\u201D"];function Or(e,t){let a=0;if(e.placeholder=t[0],matchMedia("(prefers-reduced-motion: reduce)").matches)return()=>{};let o=0,r=window.setInterval(()=>{e.value||(e.dataset.turning="",o=window.setTimeout(()=>{a=(a+1)%t.length,e.placeholder=t[a],delete e.dataset.turning},180))},2600);return()=>{clearInterval(r),clearTimeout(o)}}var ui=180,Dr=4,Je=e=>()=>{location.hash=e},ut=null;var vi=()=>ut?.();function Ht(){if(ut)return;let e=document.activeElement,t=[],a=[],o=0,r=0,s,i=n("div","mg-palette-backdrop"),d=n("div","mg-palette");d.setAttribute("role","dialog"),d.setAttribute("aria-modal","true"),d.setAttribute("aria-label","Command bar");let c=n("label","mg-palette-field"),m=n("span","mg-palette-lead");m.append(A(u.search));let p=n("span","mg-palette-entry"),h=n("span","mg-palette-ghost");h.setAttribute("aria-hidden","true");let g=n("input","mg-palette-input");g.type="text",g.setAttribute("aria-label","Search titles, pages and settings"),g.setAttribute("role","combobox"),g.setAttribute("aria-expanded","true"),g.setAttribute("aria-autocomplete","both"),g.setAttribute("aria-controls","mg-palette-list"),g.autocomplete="off",g.spellcheck=!1,p.append(h,g),c.append(m,p);let v=n("div","mg-palette-chips");for(let[w,x,z]of[["Home",u.home,Je("#/")],["Movies",u.movies,Je("#/?tab=movies")],["Shows",u.shows,Je("#/?tab=shows")],["Library",u.library,Je("#/library")],["Settings",u.settings,Je("#/settings")],["Confetti",u.party,aa],["Snow",u.snow,oa]]){let C=n("button","mg-palette-chip");C.type="button",C.tabIndex=-1,C.setAttribute("aria-label",w),C.dataset.mgTip=w,C.append(A(x)),C.addEventListener("click",()=>{Q(),z()}),v.append(C)}let f=n("ul","mg-palette-list");f.id="mg-palette-list",f.setAttribute("role","listbox"),f.setAttribute("aria-label","Results");let T=w=>Number(w.target.closest?.('[role="option"]')?.id.replace("mg-palette-item-","")??-1);f.addEventListener("pointermove",w=>{let x=T(w);x>=0&&x!==o&&P(x)}),f.addEventListener("click",w=>R(T(w)));let H=n("div","mg-palette-footer"),_=(w,x)=>{let z=n("span","");return z.append(x,n("kbd","",w)),z},M=()=>{let w=g.value;if(w)return[t[o],...t].find(x=>x?.title.toLowerCase().startsWith(w.toLowerCase())&&x.title.length>w.length)},I=()=>{let w=M()?.title.slice(g.value.length)??"",x=n("span","",g.value);h.replaceChildren(...w?[x,w]:[]);let z=t[o];H.replaceChildren(...w?[_("\u21E5","Fill in")]:[],_("esc","Close"),...z?[_("\u21B5",z.verb)]:[])},L=()=>{let w=g.value.trim();if(!w)return[...Rr(),...Ya()];let x=Ya().map(C=>({c:C,score:Ir(C,w)})).filter(C=>C.score>0).sort((C,l)=>l.score-C.score),z=w.length>1?x.filter(C=>C.score===3):[];return[...z.map(({c:C})=>({...C,section:"Best match"})),...a,...x.filter(C=>!z.includes(C)).map(({c:C})=>C),{section:"Search",title:`Search Stremio for \u201C${w}\u201D`,glyph:u.search,verb:"Search",run:Je(`#/search?search=${encodeURIComponent(w)}`)}]},k=()=>{t=L(),o=Math.min(o,Math.max(t.length-1,0)),f.replaceChildren();let w="";t.forEach((x,z)=>{if(x.section!==w){w=x.section;let b=n("li","mg-palette-section",w);b.setAttribute("role","presentation"),f.append(b)}let C=n("li","mg-palette-item");if(C.id=`mg-palette-item-${z}`,C.setAttribute("role","option"),C.setAttribute("aria-selected",String(z===o)),x.poster!==void 0){let b=n("img","mg-palette-poster");b.alt="",b.loading="lazy",x.poster&&(b.src=x.poster),C.append(b)}else if(x.glyph){let b=n("span","mg-palette-glyph");b.append(A(x.glyph)),C.append(b)}let l=n("span","mg-palette-text");if(l.append(n("span","mg-palette-title",x.title)),x.subtitle&&l.append(n("span","mg-palette-subtitle",x.subtitle)),C.append(l),typeof x.state=="boolean"){let b=n("span","mg-palette-switch");b.toggleAttribute("data-on",x.state),b.setAttribute("role","img"),b.setAttribute("aria-label",x.state?"On":"Off"),C.append(b)}else x.state&&C.append(n("span","mg-palette-state",x.state));f.append(C)}),g.setAttribute("aria-activedescendant",`mg-palette-item-${o}`),v.hidden=g.value!=="",I()},P=w=>{t.length!==0&&(o=(w+t.length)%t.length,f.querySelectorAll('[role="option"]').forEach(x=>x.setAttribute("aria-selected",String(x.id===`mg-palette-item-${o}`))),g.setAttribute("aria-activedescendant",`mg-palette-item-${o}`),document.getElementById(`mg-palette-item-${o}`)?.scrollIntoView({block:"nearest"}),I())},R=w=>{let x=t[w];if(x){if(x.stays){x.run();let z=f.scrollTop;k(),f.scrollTop=z;return}Q(),x.run()}},j=()=>{clearTimeout(r),s?.abort();let w=g.value.trim();w.length<2||(r=window.setTimeout(async()=>{let x=s=new AbortController;try{let[z,C]=await Promise.all(["movie","series"].map(l=>qt(l,w,x.signal)));if(x.signal.aborted)return;a=[...z.slice(0,Dr),...C.slice(0,Dr)].map(l=>({section:"Titles",title:l.name,subtitle:[l.type==="series"?"Show":"Movie",l.releaseInfo,l.imdbRating&&`IMDb ${l.imdbRating}`].filter(Boolean).join(" \xB7 "),poster:l.poster??"",verb:"Open",run:Je(`#/detail/${l.type}/${encodeURIComponent(l.id)}`)})),k()}catch(z){x.signal.aborted||StremioEnhancedAPI.logger.warn(`Search failed: ${z}`)}},ui))},D=()=>{let w=M();return w?(g.value=w.title,Y(),!0):!1},Y=()=>{o=0,a=[],k(),f.scrollTop=0,j()};g.addEventListener("input",Y),g.addEventListener("keydown",w=>{let x=g.selectionStart===g.value.length&&g.selectionEnd===g.value.length;if(w.key==="ArrowDown")P(o+1);else if(w.key==="ArrowUp")P(o-1);else if(w.key==="Enter"&&!w.isComposing)R(o);else if(w.key==="Escape")Q();else if(w.key==="Tab")D();else if(!(w.key==="ArrowRight"&&x&&D()))return w.stopPropagation();w.preventDefault(),w.stopPropagation()}),i.addEventListener("mousedown",w=>{w.target===i&&Q()}),d.append(c,v,f,H),i.append(d),document.body.append(i);let G=Or(g,zr),Q=()=>{ut=null,clearTimeout(r),s?.abort(),G(),i.dataset.closing="",setTimeout(()=>i.remove(),160),e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})};ut=Q,k(),g.focus(),$r().then(()=>ut===Q&&g.value===""&&o===0&&k())}function Nr(){let e=new Set,t=()=>ut?vi():Ht(),a=()=>document.querySelector(".mg-intro")!==null;window.addEventListener("keydown",o=>{if(o.code==="MetaLeft"||o.code==="MetaRight"){e.add(o.code),e.size===2&&!o.repeat&&!a()&&t();return}(o.metaKey||o.ctrlKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="k"&&!a()&&(o.preventDefault(),o.stopPropagation(),t())},!0),window.addEventListener("keyup",o=>void e.delete(o.code),!0),window.addEventListener("blur",()=>e.clear())}var Fr="mg-introduced",jr="2",hi=2e3,fi=3e3,Qa=Lt==="\u2318",Xe=e=>new Promise(t=>setTimeout(t,e));function vt(e){let t=n("h1","mg-intro-line");return t.setAttribute("aria-label",e.replace(/\*/g,"")),e.split(" ").forEach((a,o)=>{let r=n(a.startsWith("*")?"em":"span","",a.replace(/\*/g,""));r.setAttribute("aria-hidden","true"),r.style.setProperty("--mg-turn",String(o)),t.append(r," ")}),t}var _r=[[u.search,"Dune: Part Two"],[u.moon,"Light mode"],[u.bar,"Bar position"],[u.snow,"Let it snow"]],Ja=!1;function Ct(){if(Ja)return;Ja=!0;let e=document.activeElement,t=n("div","mg-intro");t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Introduction"),t.tabIndex=-1;let a=n("div","mg-intro-stage");a.setAttribute("aria-live","polite");let o=n("div","mg-intro-foot"),r=n("div","mg-intro-dots");r.setAttribute("role","img"),r.append(...Array.from({length:va.length+1},()=>n("span",""))),o.append(K("Skip",null,"plain",()=>_()),r,K("Next",null,"plain",()=>d(!1))),t.append(n("div","mg-intro-mist"),a,o),document.body.append(t),t.focus({preventScroll:!0});let s=!1,i=()=>{},d=()=>{},c,m=L=>{o.dataset.on="",r.setAttribute("aria-label",`Step ${L+1} of ${r.childElementCount}`),[...r.children].forEach((k,P)=>k.toggleAttribute("data-now",P===L))},p=async(...L)=>{a.childElementCount&&(a.dataset.leaving="",await Xe(360),delete a.dataset.leaving),!s&&(a.replaceChildren(...L),t.contains(document.activeElement)||t.focus({preventScroll:!0}))},h=async(L,k)=>{a.dataset.done="",a.firstElementChild?.replaceWith(vt(L)),await Xe(k),delete a.dataset.done},g=Qa?[gt("\u2318","command","Left","MetaLeft"),gt("\u2318","command","Right","MetaRight")]:[gt("\u2303","ctrl","Hold","Control"),gt("K","","Press","KeyK")],v=(L,k)=>{for(let P of t.querySelectorAll(".mg-intro-key"))L.code.startsWith(P.dataset.code??"-")&&P.toggleAttribute("data-down",k)},f=L=>{if(v(L,!0),((L.metaKey||L.ctrlKey)&&L.key.toLowerCase()==="k"||g.every(R=>R.hasAttribute("data-down")))&&i(),L.key.startsWith("Arrow")&&document.activeElement?.closest(".mg-modes"))return;let P=document.activeElement instanceof HTMLButtonElement;if(L.key==="Escape")_();else if(!c?.(L)){if(L.key==="Enter"&&!P&&!a.querySelector(".mg-intro-demo"))d(!1);else if(L.key==="Enter"&&!P)M();else if(L.key==="Tab"){let R=[...t.querySelectorAll("button")].filter(D=>D.tabIndex>=0&&D.checkVisibility({visibilityProperty:!0})),j=R.indexOf(document.activeElement);R[(j+(L.shiftKey?R.length-1:1)+(j<0&&L.shiftKey?1:0))%R.length]?.focus()}else if(P&&(L.key==="Enter"||L.key===" "))return L.stopPropagation()}L.preventDefault(),L.stopPropagation()},T=L=>v(L,!1),H=()=>t.querySelectorAll(".mg-intro-key").forEach(L=>L.removeAttribute("data-down"));t.addEventListener("keydown",L=>L.stopPropagation()),window.addEventListener("keydown",f,!0),window.addEventListener("keyup",T,!0),window.addEventListener("blur",H);let _=()=>{s||(s=!0,Ja=!1,localStorage.setItem(Fr,jr),window.removeEventListener("keydown",f,!0),window.removeEventListener("keyup",T,!0),window.removeEventListener("blur",H),t.dataset.closing="",setTimeout(()=>t.remove(),500),e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0}))},M=()=>{_(),Ht()},I=()=>{let L=n("div","mg-intro-demo"),k=n("span","mg-intro-demo-icon"),P=n("span","mg-intro-demo-text"),R=n("div","mg-intro-demo-bar");R.setAttribute("aria-hidden","true"),R.append(k,P);let j=n("div","mg-intro-demo-icons");j.setAttribute("aria-hidden","true"),j.append(...[u.home,u.movies,u.shows,u.library,u.settings,u.party,u.snow].map(Y=>A(Y)));let D=n("div","mg-actions");return D.append(K("Try it",null,"primary",M),K("Start watching",null,"plain",_)),L.append(R,j,n("p","mg-intro-hint",`Titles, pages and settings, always ${Lt}K away.`),D),(async()=>{let Y=matchMedia("(prefers-reduced-motion: reduce)").matches;for(let G=0;!s;G=(G+1)%_r.length){let[Q,w]=_r[G];k.replaceChildren(A(Q));for(let x=Y?w.length:1;x<=w.length&&!s;x+=1)P.textContent=w.slice(0,x),await Xe(55);await Xe(1500)}})(),L};(async()=>{await Xe(500),await p(vt("Welcome to *Refract*"));let[L]=await Promise.all([Ua().catch(()=>[]),Xe(1900)]);for(let[j,D]of va.entries()){if(s)return;let Y=new Promise(x=>d=x),{node:G,key:Q}=D.build(L,()=>d(!0));G.classList.add("mg-intro-step"),m(j),await p(vt(D.words),G,n("p","mg-intro-hint",D.hint)),c=Q,await Y&&D.praise&&await h(D.praise,hi),c=void 0}d=()=>{},m(va.length),await p(vt("One last *thing*")),await Xe(1700);let k=n("div","mg-intro-keys");k.append(...g);let P=n("p","mg-intro-hint mg-late-hint",Qa?"Or \u2318K, if yours has only one.":"Together.");if(setTimeout(()=>P.dataset.on="",fi),await p(vt(Qa?"Press both *command* keys":"Press *ctrl* and K"),k,P),s)return;let R=await new Promise(j=>{d=j,i=()=>j(!0)});s||(i=d=()=>{},R&&await h("Perfect",1200),await p(vt("Meet the *command* *bar*"),I()))})()}function Wr(){if(localStorage.getItem(Fr)===jr)return;let e=window.setInterval(()=>{document.documentElement.dataset.mgRoute!=="board"||!document.querySelector(".mg-hero-slide")||document.querySelector(".modals-container > *, .modal-container")||(clearInterval(e),Ct())},500)}var bi=200;function qr(e,t,a){let o=document.activeElement,r=n("div","mg-categories");r.setAttribute("role","dialog"),r.setAttribute("aria-modal","true"),r.setAttribute("aria-label","Categories");let s=n("div","mg-categories-list"),i=["",...e].map(h=>{let g=n("button","mg-category",h||"All categories");return g.type="button",h===t&&(g.setAttribute("aria-current","true"),g.append(A(u.check))),g.addEventListener("click",()=>{p(),h!==t&&a(h)}),g});s.append(...i);let d=K("Close",A(u.close),"round",()=>p());r.append(s,d),r.addEventListener("click",h=>h.target===r&&p());let c=[...i,d],m=h=>{let g=c.indexOf(document.activeElement),v=f=>c[(f+c.length)%c.length].focus();if(h.key==="Escape")p();else if(h.key==="ArrowDown"||h.key==="Tab"&&!h.shiftKey)v(g+1);else if(h.key==="ArrowUp"||h.key==="Tab")v(g<0?-1:g-1);else return h.stopPropagation();h.preventDefault(),h.stopPropagation()};window.addEventListener("keydown",m,!0),document.body.append(r),(i.find(h=>h.hasAttribute("aria-current"))??i[0]).focus();let p=()=>{window.removeEventListener("keydown",m,!0),r.dataset.closing="",setTimeout(()=>r.remove(),bi),o instanceof HTMLElement&&o.isConnected&&o.focus({preventScroll:!0})}}var Vr=7,wi=9e3,Gr=24,yi=matchMedia("(prefers-reduced-motion: reduce)");function ki(e,t=!1){let a=n("a","mg-card");a.href=t?st(e):Me(e),a.setAttribute("aria-label",[e.name,t&&e.left].filter(Boolean).join(", "));let o=ye(e,"mg-card-art","card");o.querySelector("img")?.setAttribute("loading","lazy");let r=n("div","mg-card-foot");if(r.append(ge(e,"span","mg-card-logo")),t){e.left&&r.append(n("span","mg-card-left",e.left));let s=n("span","mg-progress");s.style.setProperty("--mg-progress",`${e.progress??0}%`),r.append(s)}return o.append(r),a.append(o),nt(a,e),a}function $t(e,t=!1){let a=n("section","mg-row");a.dataset.key=e.key;let o=n("div","mg-row-head"),r=n("h2","mg-row-title"),s=n("span","mg-row-name",e.name);if(e.href){let d=n("a","");d.href=e.href,d.append(s,A(u.next)),r.append(d)}else r.append(s);o.append(r);let i=n("div","mg-row-cards");return i.append(...e.titles.slice(0,Gr).map(d=>ki(d,t))),e.titles.length===0&&i.append(n("p","mg-row-none","Nothing here yet")),a.append(o,i),a}function fa(e){let t=n("section","mg-row mg-loading");t.append(n("h2","mg-row-title",e));let a=n("div","mg-row-cards");return a.append(...Array.from({length:6},()=>n("div","mg-card"))),t.append(a),t}function xi(){let e=n("section","mg-hero mg-loading");e.setAttribute("aria-label","Featured");let t=n("div","mg-hero-art"),a=n("div","mg-hero-lead"),o=n("div","mg-dots");e.append(t,a,o);let r=pt(),s=[],i=-1,d=!1,c=p=>{if(p===i||!s[p])return;i=p;let h=s[p],g=[...t.children],v=ye(h,"mg-hero-slide","full"),f=()=>{if(i!==p)return v.remove();v.dataset.on="",v.addEventListener("animationend",()=>g.forEach(I=>I.remove()),{once:!0})},T=[...v.querySelectorAll("img")].at(-1);T?.addEventListener("load",f,{once:!0}),T?.addEventListener("error",f,{once:!0}),t.append(v);let H=n("div","mg-hero-text"),_=n("p","mg-hero-facts",$e(h));_.dataset.kind=h.type==="movie"?"Movie":"Show",H.append(ge(h,"h1","mg-hero-logo"),_,n("p","mg-hero-story",h.description??""),Kt(h,"details"));let M=[...a.querySelectorAll("button")].indexOf(document.activeElement);a.replaceChildren(H),H.querySelectorAll("button")[M]?.focus({preventScroll:!0}),[...o.children].forEach((I,L)=>I.setAttribute("aria-pressed",String(L===p))),ee("ambient")&&r.light(ve(h))},m=window.setInterval(()=>{let p=e.getBoundingClientRect();!ee("rotateFeatured")||d||yi.matches||document.hidden||!e.offsetParent||p.bottom<p.height/2||location.hash.startsWith("#/detail")||location.hash.startsWith("#/settings")||e.matches(ue()?":hover":":hover, :focus-within")||c((i+1)%s.length)},wi);return{node:e,glow:r.node,show(p){p.length===0||s.length>0||(s=p,e.classList.remove("mg-loading"),o.append(...s.map((h,g)=>{let v=n("button","mg-dot");return v.type="button",v.setAttribute("aria-label",h.name),v.addEventListener("click",()=>{d=!0,c(g)}),v})),c(0))},stop:()=>clearInterval(m)}}var Ur=e=>e.filter(t=>ve(t)&&t.description).slice(0,Vr),Kr=String(new Date().getFullYear()),Br=(e,t)=>t.map(a=>[a,()=>le(e,"top",a,a)]),Ei={movies:[["Trending",()=>le("movie","top","Trending")],["New",()=>le("movie","year","New",Kr)],["Featured",()=>le("movie","imdbRating","Featured")],...Br("movie",["Action","Comedy","Drama","Sci-Fi","Thriller","Animation","Documentary"])],shows:[["Trending",()=>le("series","top","Trending")],["New",()=>le("series","year","New",Kr)],["Featured",()=>le("series","imdbRating","Featured")],...Br("series",["Drama","Comedy","Crime","Sci-Fi","Mystery","Animation","Documentary"])],anime:[["Trending",()=>le("series","top","Trending","Anime")],["Movies",()=>le("movie","top","Movies","Anime")],["Featured",()=>le("series","imdbRating","Featured","Anime")]]},Mi=Object.fromEntries(["home","movies","shows"].map(e=>[e,["Action","Adventure","Animation","Comedy","Crime","Documentary","Drama","Family","Fantasy","History","Horror","Mystery","Romance","Sci-Fi","Thriller","War","Western"]])),Si=(e,t)=>{if(e==="home")return[[`${t} movies`,()=>le("movie","top",`${t} movies`,t)],[`${t} shows`,()=>le("series","top",`${t} shows`,t)],[`Featured ${t} movies`,()=>le("movie","imdbRating",`Featured ${t} movies`,t)],[`Featured ${t} shows`,()=>le("series","imdbRating",`Featured ${t} shows`,t)]];let a=e==="movies"?"movie":"series";return[[`Trending in ${t}`,()=>le(a,"top",`Trending in ${t}`,t)],[`Featured in ${t}`,()=>le(a,"imdbRating",`Featured in ${t}`,t)]]},Xa=new Map;function wa(e,t){let a=Xa.get(e);return a||(a=t(),Xa.set(e,a),a.catch(()=>Xa.delete(e))),a}function Li(e,t,a,o){let r=new Map,s=new IntersectionObserver(i=>i.forEach(({isIntersecting:d,target:c})=>{d&&(s.unobserve(c),r.get(c)?.())}),{rootMargin:"600px"});return(t||e==="home"?Si(e,t):Ei[e]).forEach(([i,d],c)=>{let m=fa(i);o.append(m),r.set(m,async()=>{try{let p=await wa(`${e}/${i}`,d);if(!m.isConnected)return;c===0&&a.show(Ur(p.titles)),p.titles.length===0?m.remove():m.replaceWith($t(p))}catch(p){m.remove(),StremioEnhancedAPI.logger.warn(`${i} did not load: ${p}`)}}),s.observe(m)}),()=>s.disconnect()}function Ti(e,t){let a=Wo(t),o=[fa("Trending movies"),fa("Trending shows")],r=[fa("Loading")];a.show([],o);let s=!1,i=async()=>{let[p,h]=await Promise.all([it().catch(()=>[]),Wt().catch(()=>null)]);if(s)return;let g=$o(Gr),v=(M,I,L=!1)=>({key:M.key,name:M.name,empty:M.titles.length===0,sign:JSON.stringify(I),build:()=>$t(M,L)}),f=new Map,T=(h?.rows??[]).map(M=>{let I=(f.get(M.key)??0)+1;return f.set(M.key,I),v(I>1?{...M,key:`${M.key}/${I}`}:M,"")});if(a.show([v({key:"watching",name:"Continue watching",titles:p},p.map(M=>[M.id,M.progress,M.left]),!0),v({key:"list",name:"My list",href:"#/library",titles:g},g.map(M=>M.id)),...T],h&&!h.loading?[]:T.length?r:o),!h)return;let[H,_]=["movie","series"].map(M=>Ur(h.rows.find(I=>I.type===M)?.titles??[]));H.length&&_.length?e.show(_.flatMap((M,I)=>H[I]?[H[I],M]:[M]).slice(0,Vr)):h.loading||e.show([...H,..._])},d=0,c=()=>{d||=window.setTimeout(()=>{d=0,i()},120)},m=[So(()=>{Po(),c()}),ot(["board","ctx","continue_watching_preview","library_items"],c)];return()=>{s=!0,clearTimeout(d),a.stop(),m.forEach(p=>p())}}var ba=()=>{},Yr=()=>ba();function Qr(){return pe(F("board-content"),e=>{if(!vo(e,"board-content"))return;let t=n("main","mg-page");e.prepend(t);let a=null,o="",r=()=>{},s=()=>{let d=Yt()??a??"home";d!==a&&(a=d,o="",i(d))},i=d=>{r();let c=xi(),m=Mi[d];if(m){let g=K(o||"Categories",null,"plain",()=>qr(m,o,v=>{o=v,i(d),t.querySelector(".mg-hero-pick")?.focus({preventScroll:!0})}));g.classList.add("mg-hero-pick"),g.append(A(u.down)),g.setAttribute("aria-haspopup","dialog"),c.node.append(g)}let p=n("div","mg-rows");t.replaceChildren(c.glow,c.node,p),e.scrollTop=0;let h=d==="home"&&!o?Ti(c,p):Li(d,o,c,p);r=()=>{c.stop(),h()}};return ba=s,s(),()=>{r(),t.remove(),ba===s&&(ba=()=>{})}})}var Jr=`/* Home, Movies, Shows and Anime. Every value comes from the Refract
   design system (the --ds-* and --mg-* variables). */

/* Our pages stand in for Stremio's own Home. */
[data-mg-bar="side"] [class*="nav-content-container-"]:has(> [class*="board-content-"]),
[data-mg-bar="side"] [class*="nav-content-container-"] > [class*="board-content-"] {
    overflow: visible;
}

[class*="nav-content-container-"] > [class*="board-content-"] > :not(.mg-page) {
    display: none !important;
}

.mg-page {
    position: relative;
    display: block;
    width: 100%;
    min-height: 100%;
    padding: var(--mg-top) 0 max(var(--ds-space-64), var(--floating-nav-clearance, 0px));
    overflow: visible;
    color: var(--ds-color-text-primary);
}

/* ---------- Ambient ---------- */
.mg-glow {
    position: absolute;
    inset: 0 0 auto calc(-1 * var(--mg-side));
    height: min(110vh, calc(var(--mg-top) + var(--mg-hero-height) + var(--ds-space-96) * 2));
    overflow: hidden;
    pointer-events: none;
    opacity: var(--mg-ambient-strength);
}

.mg-glow img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

[data-mg-no-ambient] .mg-glow {
    display: none;
}

/* ---------- The featured card ---------- */
.mg-hero {
    position: relative;
    height: var(--mg-hero-height);
    margin-inline: var(--mg-gutter);
    overflow: hidden;
    border-radius: var(--ds-radius-32);
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
}

.mg-hero-art,
.mg-hero-slide,
.mg-hero-slide img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

.mg-hero-slide {
    opacity: 0;
}

.mg-hero-slide[data-on] {
    opacity: 1;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-hero-slide img {
    object-fit: cover;
    object-position: 50% 20%;
}

/* Words stand on the artwork's darkened corner in either mode. */
.mg-hero-slide::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
        linear-gradient(80deg, color-mix(in srgb, var(--ds-color-neutral-dark-1) 78%, transparent), transparent 62%),
        linear-gradient(transparent 45%, color-mix(in srgb, var(--ds-color-neutral-dark-1) 55%, transparent));
}

.mg-hero-lead {
    position: absolute;
    inset: auto auto 0 0;
    width: min(100%, 46rem);
    padding: var(--ds-space-40);
    overflow: visible;
}

.mg-hero-text {
    overflow: visible;
    animation: mg-hero-in var(--ds-motion-spring-spatial-slow-duration) var(--ds-motion-spring-spatial-slow-easing);
}

@keyframes mg-hero-in {
    from {
        opacity: 0;
        transform: translateX(var(--ds-space-24));
    }
}

.mg-hero-logo {
    font: var(--ds-text-headline-md);
}

.mg-hero-logo img {
    display: block;
    max-width: clamp(calc(var(--ds-space-96) * 3), 32vw, calc(var(--ds-space-96) * 6));
    max-height: clamp(var(--ds-space-96), 17vh, calc(var(--ds-space-96) * 2));
    object-fit: contain;
    object-position: 0 100%;
}

.mg-hero-facts {
    margin-top: var(--ds-space-16);
    font: var(--ds-text-title-md);
}

.mg-hero-story {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-block: var(--ds-space-8) var(--ds-space-20);
    font: var(--ds-text-body-lg);
}

.mg-hero .mg-button {
    height: var(--ds-size-control-md);
    padding-inline: var(--ds-space-24);
    font: var(--ds-text-title-md);
}

/* On artwork the glass is dark in either mode. */
.mg-hero .mg-plain {
    border-color: transparent;
    background: color-mix(in srgb, var(--ds-color-white) 22%, transparent);
    color: var(--ds-color-white);
}

.mg-dots {
    position: absolute;
    inset: auto var(--ds-space-24) var(--ds-space-24) auto;
    display: flex;
}

.mg-dot {
    display: grid;
    place-items: center;
    min-width: var(--ds-size-target-pointer);
    height: var(--ds-size-target-pointer);
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    cursor: pointer;
}

.mg-dot::before {
    content: "";
    width: var(--ds-space-8);
    height: var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    opacity: 0.5;
    transition:
        width var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing),
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-dot[aria-pressed="true"]::before {
    width: var(--ds-space-24);
    margin-inline: var(--ds-space-4);
    opacity: 1;
}

/* ---------- Rows ---------- */
.mg-rows {
    position: relative;
    overflow: visible;
}

.mg-row {
    margin-top: var(--ds-space-32);
    overflow: visible;
    content-visibility: auto;
    contain-intrinsic-size: auto calc(var(--mg-card-width) * 9 / 16 + var(--ds-space-80));
}

.mg-row-title {
    padding-inline: var(--mg-gutter);
    font: var(--ds-text-title-lg);
}

.mg-row-title a {
    font: inherit;
    display: inline-flex;
    align-items: center;
    gap: var(--ds-space-4);
    border-radius: var(--ds-radius-control-sm);
    color: inherit;
}

.mg-row-title svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    color: var(--ds-color-text-secondary);
    transition: translate var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-row-title a:hover svg {
    translate: var(--ds-space-4) 0;
}

/* The block padding is room for a card to grow and throw its shadow. */
.mg-row-cards {
    display: flex;
    gap: var(--mg-card-gap);
    padding: var(--ds-space-16) var(--mg-gutter) var(--ds-space-32);
    margin-bottom: calc(-1 * var(--ds-space-32));
    overflow: auto hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    scroll-padding-inline: var(--mg-gutter);
    scrollbar-width: none;
}

.mg-card {
    position: relative;
    display: block;
    flex: none;
    width: var(--mg-card-width);
    aspect-ratio: 16 / 9;
    overflow: visible;
    border-radius: var(--ds-radius-20);
    scroll-snap-align: start;
    -webkit-touch-callout: none;
}

.mg-card-art {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
    transition: scale var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-card-art > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-card:is(:hover, :focus-visible) .mg-card-art {
    scale: 1.03;
    box-shadow: var(--ds-elevation-overlay);
}

.mg-card:active .mg-card-art {
    scale: var(--ds-motion-scale-press);
}

.mg-card-foot {
    position: absolute;
    inset: auto 0 0;
    display: grid;
    gap: var(--ds-space-8);
    padding: var(--ds-space-48) var(--ds-space-16) var(--ds-space-16);
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent));
}

.mg-card-logo {
    font: var(--ds-text-title-md);
}

.mg-card-logo img {
    display: block;
    max-width: 66%;
    max-height: calc(var(--mg-card-width) * 0.2);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-card-left {
    font: var(--ds-text-label-md);
}

.mg-progress {
    display: block;
    height: var(--ds-space-4);
    overflow: hidden;
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 35%, transparent);
}

.mg-progress::before {
    content: "";
    display: block;
    width: var(--mg-progress);
    height: 100%;
    border-radius: inherit;
    background: var(--ds-color-white);
}

.mg-late {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-late[data-here] {
    opacity: 1;
}

/* ---------- Loading ---------- */
.mg-row.mg-loading .mg-card {
    background: var(--mg-placeholder);
}

@media (prefers-reduced-motion: no-preference) {
    .mg-loading:is(.mg-hero, .mg-sheet-art),
    .mg-row.mg-loading .mg-row-cards {
        animation: mg-wait 1.6s var(--ds-motion-easing-hover) infinite alternate;
    }
}

@keyframes mg-wait {
    to { opacity: 0.55; }
}

/* ---------- Editing Home ---------- */
.mg-row-head {
    position: relative;
    overflow: visible;
}

/* In the gutter, beside the name; there for the mouse that comes near and for the keyboard. */
.mg-row-grip {
    position: absolute;
    top: 50%;
    left: calc(var(--mg-gutter) - var(--ds-size-target-pointer) - var(--ds-space-4));
    display: grid;
    place-items: center;
    width: var(--ds-size-target-pointer);
    height: var(--ds-space-32);
    margin-top: calc(var(--ds-space-32) / -2);
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-8);
    background: transparent;
    color: var(--ds-color-text-secondary);
    opacity: 0;
    cursor: grab;
    touch-action: none;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-row-grip svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-row:hover .mg-row-grip,
.mg-row-grip:focus-visible,
[data-editing] .mg-row-grip {
    opacity: 1;
}

.mg-row-grip:focus-visible,
.mg-row-field:focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-home-edit {
    margin: var(--ds-space-48) auto 0;
    display: flex;
}

/* Said, not shown. */
.mg-spoken {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
}

.mg-row-none {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-md);
}

.mg-rows[data-editing] {
    --mg-card-width: calc(var(--ds-space-96) + var(--ds-space-32));
    --mg-card-gap: var(--ds-space-8);
    padding: var(--ds-space-24) var(--mg-gutter) calc(var(--ds-space-96) * 1.5);
}

[data-editing] > .mg-row {
    position: relative;
    margin-top: var(--ds-space-8);
    padding: var(--ds-space-12) var(--ds-space-16);
    border-radius: var(--ds-radius-24);
    background: var(--mg-sheet-fill);
    content-visibility: visible;
    transform: translateY(var(--mg-shift, 0px));
    transition: transform var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

[data-editing] > .mg-row[data-still],
[data-editing] > .mg-row[data-dragging] {
    transition: none;
}

[data-editing] > .mg-row[data-dragging] {
    z-index: 1;
    background: var(--ds-color-surface-overlay);
    box-shadow: var(--ds-elevation-overlay);
}

[data-editing] .mg-row-head {
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    cursor: grab;
    touch-action: none;
}

[data-editing] [data-dragging] :is(.mg-row-head, .mg-row-grip) {
    cursor: grabbing;
}

[data-editing] .mg-row-grip {
    position: static;
    flex: none;
    margin: 0;
}

[data-editing] .mg-row-title {
    display: none;
}

.mg-row-tools {
    display: flex;
    flex: 1;
    gap: var(--ds-space-16);
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    overflow: visible;
}

.mg-row-field {
    flex: 0 1 calc(var(--ds-space-96) * 4);
    min-width: 0;
    height: var(--ds-space-40);
    padding: 0 var(--ds-space-12);
    border: 0;
    border-radius: var(--ds-radius-12);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-md);
    cursor: text;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-row-field:is(:hover, :focus) {
    background: var(--mg-tint-hover);
}

[data-editing] .mg-row-cards {
    margin: 0;
    padding: var(--ds-space-8) 0 0 var(--ds-space-32);
    overflow: hidden;
}

[data-editing] .mg-card {
    border-radius: var(--ds-radius-12);
}

[data-editing] .mg-card-foot {
    padding: var(--ds-space-8);
}

[data-editing] .mg-card-left {
    display: none;
}

[data-editing] [data-hidden] :is(.mg-row-cards, .mg-row-field) {
    opacity: 0.4;
}

.mg-home-tray {
    position: fixed;
    bottom: max(var(--ds-space-32), var(--floating-nav-clearance, 0px));
    z-index: 800;
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 82%, transparent);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
}
`;var Xr=`/* The command bar. Every value comes from the Refract design system
   (the --ds-* and --mg-* variables the theme defines). */

.mg-palette-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding-top: calc(var(--ds-space-96) + var(--ds-space-48));
    background: var(--ds-color-overlay-scrim);
    animation: mg-palette-fade var(--ds-motion-duration-modal) var(--ds-motion-easing-enter);
}

.mg-palette {
    width: min(calc(var(--ds-space-96) * 7), calc(100vw - 2 * var(--ds-space-32)));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: var(--ds-radius-28);
    background: var(--mg-glass-fill-dense);
    backdrop-filter: var(--mg-glass-blur);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    box-shadow: var(--mg-glass-highlight), var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
    font-family: var(--ds-font-family-text);
    animation: mg-palette-enter var(--ds-motion-spring-sheet-duration) var(--ds-motion-spring-sheet-easing);
}

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    .mg-palette {
        background: var(--ds-color-surface-glass-fallback);
    }
}

.mg-palette-backdrop[data-closing] {
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-short) var(--ds-motion-easing-exit);
}

.mg-palette-field {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ds-space-16);
    height: calc(var(--ds-space-64) + var(--ds-space-8));
    padding-inline: var(--ds-space-24);
    color: var(--mg-accent-text);
}

.mg-palette-lead svg {
    display: block;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-palette-entry {
    position: relative;
    flex: 1;
    min-width: 0;
}

.mg-palette-input,
.mg-palette-ghost {
    box-sizing: border-box;
    width: 100%;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-lg);
    letter-spacing: 0;
}

.mg-palette-input {
    position: relative;
    caret-color: var(--mg-accent-text);
}

/* The rest of the word, waiting to be taken with Tab. */
.mg-palette-ghost {
    position: absolute;
    inset: 0;
    overflow: hidden;
    color: var(--ds-color-text-secondary);
    white-space: pre;
}

.mg-palette-ghost span {
    font: inherit;
    visibility: hidden;
}

.mg-palette-input::placeholder {
    color: var(--ds-color-text-secondary);
    opacity: 1;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-palette-input[data-turning]::placeholder {
    opacity: 0;
}

.mg-palette-chips:not([hidden]) {
    display: flex;
    flex: none;
    gap: var(--ds-space-4);
    padding: 0 var(--ds-space-16) var(--ds-space-12);
}

.mg-palette-chip {
    display: grid;
    place-items: center;
    width: var(--ds-size-target-touch);
    height: var(--ds-space-40);
    border: 0;
    border-radius: var(--ds-radius-control);
    background: transparent;
    color: var(--ds-color-text-secondary);
    cursor: pointer;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-palette-chip:hover {
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-primary);
}

.mg-palette-chip svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-palette-list {
    list-style: none;
    margin: 0;
    padding: 0 var(--ds-space-8) var(--ds-space-8);
    border-top: var(--ds-border-width-default) solid var(--mg-tint-hover);
    scrollbar-width: none;
    max-height: min(calc(var(--ds-space-96) * 5), 60vh);
    overflow-y: auto;
}

.mg-palette-section {
    padding: var(--ds-space-12) var(--ds-space-12) var(--ds-space-4);
    font: var(--ds-text-label-sm);
    color: var(--ds-color-text-secondary);
}

.mg-palette-item {
    display: flex;
    align-items: center;
    gap: var(--ds-space-12);
    min-height: var(--ds-size-target-touch);
    padding: var(--ds-space-8) var(--ds-space-12);
    border-radius: var(--ds-radius-control);
    cursor: pointer;
}

.mg-palette-item[aria-selected="true"] {
    background: var(--mg-tint-selected);
}

.mg-palette-poster {
    width: var(--ds-space-32);
    aspect-ratio: 2 / 3;
    flex: none;
    border-radius: var(--ds-radius-6);
    object-fit: cover;
    background: var(--mg-tint-hover);
}

.mg-palette-glyph {
    width: var(--ds-space-32);
    height: var(--ds-space-32);
    flex: none;
    display: grid;
    place-items: center;
    border-radius: var(--ds-radius-8);
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-secondary);
}

.mg-palette-glyph svg {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
}

.mg-palette-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
}

.mg-palette-title {
    font: var(--ds-text-title-sm);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-palette-subtitle {
    font: var(--ds-text-body-sm);
    color: var(--ds-color-text-secondary);
}

/* A setting's state, turned from here. */
.mg-palette-switch {
    position: relative;
    flex: none;
    width: var(--ds-space-40);
    height: var(--ds-space-24);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-selected);
    transition: background-color var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-palette-switch::before {
    content: "";
    position: absolute;
    inset: var(--ds-space-2) auto var(--ds-space-2) var(--ds-space-2);
    width: var(--ds-space-20);
    border-radius: inherit;
    background: var(--ds-color-white);
}

.mg-palette-switch[data-on] {
    background: var(--ds-color-decor-switch-on);
}

.mg-palette-switch[data-on]::before {
    left: calc(100% - var(--ds-space-20) - var(--ds-space-2));
}

.mg-palette-state {
    flex: none;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-palette-footer {
    display: flex;
    flex: none;
    justify-content: end;
    gap: var(--ds-space-16);
    padding: var(--ds-space-12) var(--ds-space-20);
    border-top: var(--ds-border-width-default) solid var(--mg-glass-edge);
    font: var(--ds-text-label-sm);
    color: var(--ds-color-text-secondary);
}

.mg-palette-footer kbd {
    font: inherit;
    margin-left: var(--ds-space-8);
    padding: var(--ds-space-2) var(--ds-space-8);
    border-radius: var(--ds-radius-6);
    background: var(--mg-tint-hover);
}

@keyframes mg-palette-fade {
    from {
        opacity: 0;
    }
}

@keyframes mg-palette-enter {
    from {
        opacity: 0;
        transform: scale(var(--ds-motion-scale-enter-modal));
    }
}

@media (prefers-reduced-motion: reduce) {
    .mg-palette-backdrop,
    .mg-palette {
        animation: none;
    }
}
`;var Zr=1600,ht=.5,Ci=5,Hi=50,$i=400,Ri=480,Ii=100,en=260,Za=1e3,Te=window,tn=e=>(Te.chrome?.webview??Te.ipc)?.postMessage(JSON.stringify(e)),zi=e=>tn({action:"requestThumbnail",time:e,maxWidth:$i});function an(e,t,a){let o=n("div","mg-film");o.setAttribute("aria-hidden","true"),e.querySelector(":scope > [class*='video-layer-']")?.after(o),o.isConnected||e.prepend(o);let r=new Map,s=null,i=0,d=-Zr,c=(k,P,R)=>{let j=k.getContext("2d");if(!j||!s)return;let{clientWidth:D,clientHeight:Y}=e,G=Math.min(D/s.naturalWidth,Y/s.naturalHeight),Q=s.naturalWidth*G,w=s.naturalHeight*G;j.globalAlpha=R,R===1&&j.fillRect(0,0,k.width,k.height),j.drawImage(s,((D-Q)/2-P.x)*ht,((Y-w)/2-P.y)*ht,Q*ht,w*ht)},m=()=>document.dispatchEvent(new CustomEvent("mg-film",{detail:o})),p=()=>{if(!s||f)return;let k=[...e.querySelectorAll("[data-mg-glass='panel'], [data-mg-glass='tile']"),...document.querySelectorAll("body > .mg-menu")].filter(D=>!D.closest(".mg-pause")&&!D.parentElement?.closest("[data-mg-glass]")),P=new Set(k);for(let[D,Y]of r)P.has(D)||(Y.remove(),r.delete(D));let R=k.map(D=>D.getBoundingClientRect()),j=!1;k.forEach((D,Y)=>{let G=R[Y],Q=r.get(D);Q||r.set(D,Q=n("canvas",D.closest(".mg-widgets")?"mg-film-widget":""));let w=[G.x,G.y,G.width,G.height].map(Math.round).join(" ");if(Q.dataset.at===w||(Q.dataset.at=w,j=!0,Q.hidden=!G.width,!G.width))return;let[x,z]=[Math.ceil(G.width*ht),Math.ceil(G.height*ht)];(Q.width!==x||Q.height!==z)&&(Q.width=x,Q.height=z,Object.assign(Q.style,{width:`${G.width-2}px`,height:`${G.height-2}px`,borderRadius:getComputedStyle(D).borderRadius})),Q.style.left=`${G.x+1}px`,Q.style.top=`${G.y+1}px`,c(Q,G,1),Q.isConnected||o.append(Q)}),j&&m()},h=k=>{let P=!s;if(s=k,clearInterval(i),p(),P)return;let R=Ci;i=window.setInterval(()=>{R-=1;for(let[j,D]of r)D.hidden||c(D,j.getBoundingClientRect(),R?1/(R+1):1);m(),R||clearInterval(i)},Hi)},g=Te.__receiveThumbnailPreview,v=k=>{g?.(k);let P=t()?.currentTime??-1;if(!k?.dataUrl||Math.abs(k.time-P)>12||!a())return;let R=new Image;R.src=k.dataUrl,R.decode().then(()=>o.isConnected&&h(R),()=>{})};Te.__receiveThumbnailPreview=v;let f=null,T=!1,H=async k=>{if(!(T||!a())){T=!0;try{let P=Uint8Array.from(atob(k),j=>j.charCodeAt(0)),R=await createImageBitmap(new Blob([P],{type:"image/jpeg"}));o.isConnected&&(f||(clearInterval(i),r.forEach(j=>j.remove()),r.clear(),f=n("canvas","mg-film-live"),o.append(f),document.documentElement.dataset.mgFilm="live"),(f.width!==R.width||f.height!==R.height)&&(f.width=R.width,f.height=R.height),f.getContext("2d")?.drawImage(R,0,0),m()),R.close()}finally{T=!1}}};Te.__receiveLiveFrame=H;let _=()=>{if(f)for(let k of e.querySelectorAll("canvas[data-lg-canvas]"))k.nextElementSibling?.matches("[data-mg-glass='panel'], [data-mg-glass='tile']")||k.closest(".mg-widgets")||k.animate([{opacity:0},{opacity:0,offset:Ii/en},{}],en)};Te.__receiveLiveCut=_;let M=-Za,I=()=>{f&&(f.remove(),f=null,m(),M=-Za,delete document.documentElement.dataset.mgFilm)},L=window.setInterval(()=>{if(!a())return I();if(Date.now()-M>=Za&&(M=Date.now(),tn({action:"requestLiveFrames",maxWidth:Ri})),f)return;p();let k=t();!k||!(k.duration>0)||Date.now()-d<Zr||k.paused&&s||(d=Date.now(),zi(k.currentTime))},200);return{place:p,stop(){clearInterval(L),clearInterval(i),Te.__receiveLiveFrame===H&&delete Te.__receiveLiveFrame,Te.__receiveLiveCut===_&&delete Te.__receiveLiveCut,delete document.documentElement.dataset.mgFilm,Te.__receiveThumbnailPreview===v&&(Te.__receiveThumbnailPreview=g),o.remove()}}}var Oi=1100,Di=matchMedia("(prefers-reduced-motion: reduce)");function Ni(e){let t=Math.max(0,Math.round(e)),a=[Math.floor(t/60)%60,t%60].map(o=>String(o).padStart(2,"0")).join(":");return t>=3600?`${Math.floor(t/3600)}:${a}`:a.replace(/^0/,"")}function on(e){let t=n("div","mg-flash");t.setAttribute("role","status");let a=n("div","mg-flash-pill");a.dataset.mgGlass="capsule";let o=n("span","mg-flash-mark"),r=n("strong",""),s=n("span","mg-flash-small"),i=n("span","mg-flash-track"),d=n("div","mg-flash-face");d.append(o,r,s,i),a.append(d),t.append(a);let c=0,m="",p=0,h=0,g=()=>"on"in t.dataset,v=(f,T,H,_,M)=>{t.dataset.kind!==f&&(t.dataset.kind=f),m!==T&&o.replaceChildren(A(m=T)),r.textContent=H,s.textContent=_,M&&!Di.matches&&o.animate([{transform:`translateX(${M*7}px) rotate(${M*24}deg)`},{transform:"none"}],{duration:380,easing:"cubic-bezier(0.23, 1, 0.32, 1)"}),t.dataset.on="",e(),clearTimeout(c),c=window.setTimeout(()=>delete t.dataset.on,Oi)};return{node:t,skip(f,T,H){(!g()||t.dataset.kind!=="skip"||Math.sign(p)!==Math.sign(f))&&(p=0,h=T-f),p+=f;let _=Math.min(Math.max(h+p,0),H);i.style.setProperty("--mg-progress",`${H>0?_/H*100:0}%`),v("skip",f<0?u.behind:u.ahead,`${f<0?"\u2212":"+"}${Math.abs(p)} s`,Ni(_),Math.sign(f))},volume(f,T,H){i.style.setProperty("--mg-progress",`${H?0:f*100}%`),v("volume",H||f===0?u.mute:f<.5?u.soft:u.sound,H?"Muted":T,"",0)},speed(f){v("speed",u.speed,`${f}\xD7`,"Speed",0)},stop(){clearTimeout(c),t.remove()}}}var eo={recap:"recap",intro:"intro",outro:"credits"},_i="https://api.introdb.app/segments",Fi=10080*60*1e3,ji="mg-skip:",Wi=8e3;function qi(e){return["recap","intro","outro"].flatMap(t=>{let a=Number(e[t]?.start_ms??NaN)/1e3,o=Number(e[t]?.end_ms??NaN)/1e3;return Number.isFinite(a)&&Number.isFinite(o)&&a>=0&&o-a>=2?[{kind:t,from:a,to:o}]:[]})}function Ki(e){try{let{until:t,segments:a}=JSON.parse(localStorage.getItem(e)??"null")??{};if(t>Date.now()&&Array.isArray(a))return a}catch{}return localStorage.removeItem(e),null}async function rn(e){let[,t,a,o]=e.match(/^(tt\d+):(\d+):(\d+)$/)??[];if(!t)return[];let r=ji+e,s=Ki(r);if(s)return s;let i=await fetch(ca(`${_i}?imdb_id=${t}&season=${a}&episode=${o}`),{signal:AbortSignal.timeout(Wi)});if(!i.ok&&i.status!==404)throw new Error(`introdb.app answered ${i.status}`);let d=i.ok?qi(await i.json()):[];try{localStorage.setItem(r,JSON.stringify({until:Date.now()+Fi,segments:d}))}catch{}return d}var Bi=700,Vi=700,Gi=5e3;function Ui(e,t){let a=new Image;a.onload=()=>{let o=n("canvas","");[o.width,o.height]=[20,11],o.getContext("2d")?.drawImage(a,0,0,20,11),[t.width,t.height]=[240,135];let r=t.getContext("2d");r&&(r.imageSmoothingQuality="high",r.drawImage(o,0,0,240,135),t.dataset.here="")},a.src=e}function nn(e){let t=n("div","mg-splash");t.setAttribute("role","status");let a=n("canvas","mg-splash-soft"),o=n("div","mg-splash-face"),r=n("div","mg-splash-logo"),s=n("p","mg-splash-line"),i=n("p","mg-splash-words","Loading");o.append(r,s,i),t.append(a,o);let d=e.querySelector(`:scope > ${F("nav-bar-layer")}`);d?d.before(t):e.append(t);let c=performance.now(),m="",p=0,h=!1,g=v=>{p=Math.max(p,Math.min(v,1)),r.style.setProperty("--mg-filled",`${(p*100).toFixed(1)}%`)};return{tell(v,f){let T=`${v.id}/${f?.id}`;if(m===T)return;m=T;let H=dt(ve(v));t.querySelector(".mg-splash-art")?.remove(),t.prepend(ye(v,"mg-splash-art","full")),H&&Ui(H,a);let _=ge(v,"span","mg-splash-lit");_.setAttribute("aria-hidden","true"),r.replaceChildren(ge(v,"span","mg-splash-dim"),_),s.textContent=f?[f.season!=null&&`Season ${f.season}, episode ${f.episode}`,f.title].filter(Boolean).join(" \xB7 "):v.releaseInfo??""},tick(){if(h)return;let v=e.querySelector(`:scope > ${F("buffering-layer")}`),[f,T]=[...v?.querySelectorAll(F("stat"))??[]].map(M=>parseFloat(M.textContent??""));if(f===void 0){g(.95*(1-Math.exp((c-performance.now())/Gi))),i.textContent=performance.now()-c>12e3?"Still loading. This source is slow.":"Loading";return}let H=[...v?.querySelectorAll("img")??[]].map(M=>M.style.clipPath).find(Boolean),_=H?100-parseFloat(H.split(/\s+/)[1]):0;g(_/100),i.textContent=f?[`${Math.round(_)}%`,`${f} ${f===1?"peer":"peers"}`,T?`${T} MB/s`:""].filter(Boolean).join(" \xB7 "):"Finding peers"},leave(v=!1){if(!h){if(h=!0,v)return t.remove();g(1),setTimeout(()=>{t.dataset.closing="",setTimeout(()=>t.remove(),Vi)},Math.max(0,Bi-(performance.now()-c)))}}}}var to="mg-city";var Yi=[[0,"Clear"],[2,"Partly cloudy"],[3,"Cloudy"],[48,"Fog"],[57,"Drizzle"],[67,"Rain"],[77,"Snow"],[82,"Showers"],[86,"Snow showers"],[99,"Thunderstorm"]],Rt=()=>localStorage.getItem(to)??"";function dn(e){e.trim()?localStorage.setItem(to,e.trim()):localStorage.removeItem(to)}var ft=null,sn=async(e,t)=>{let a=await fetch(`${e}?${new URLSearchParams(t)}`,{credentials:"omit",referrerPolicy:"no-referrer"});if(!a.ok)throw new Error(`Open-Meteo answered ${a.status}`);return a.json()};async function Qi(e){let t=(await sn("https://geocoding-api.open-meteo.com/v1/search",{name:e,count:"1"})).results?.[0];if(!t)return null;let a=await sn("https://api.open-meteo.com/v1/forecast",{latitude:String(t.latitude),longitude:String(t.longitude),timezone:"auto",forecast_days:"1",current:"temperature_2m,weather_code",daily:"temperature_2m_max,temperature_2m_min",temperature_unit:t.country_code==="US"?"fahrenheit":"celsius"});return{city:t.name,now:Math.round(a.current.temperature_2m),high:Math.round(a.daily.temperature_2m_max[0]),low:Math.round(a.daily.temperature_2m_min[0]),sky:Yi.find(([o])=>a.current.weather_code<=o)?.[1]??""}}function ln(){let e=Rt();if(!ft||ft.city!==e||Date.now()-ft.at>18e5){let t=Qi(e);ft={city:e,at:Date.now(),weather:t},t.catch(()=>ft=null)}return ft.weather}var It={clock:"widgetClock",ends:"widgetEnds",next:"widgetNext",sleep:"widgetSleep",weather:"widgetWeather"},ao={clock:"Clock",ends:"Time left",next:"Up next",sleep:"Sleep timer",weather:"Weather"},cn=Object.keys(It),Ji={clock:[-2,0],ends:[-1,0],next:[1,0],sleep:[2,0],weather:[0,1]},Xi={clock:[-1,-.5],ends:[-1,.5],next:[1,-.5],sleep:[1,.5],weather:[0,1.13]},Zi=1008,pn=128,mn=pn+16,ed=400,td=160,oo="mg-widgets",Ze=16,ad=10,od=6,ya=[15,30,45,60],rd={sleep:u.moon},nd=()=>{try{return JSON.parse(localStorage.getItem(oo)??"{}")}catch{return{}}};function gn(e){let{container:t}=e,a=n("div","mg-widgets"),o=new Map,r=[],s=nd(),i=!1,d=l=>{let b=(innerWidth>=Zi?Ji:Xi)[l];if(!b)return[0,0];let[E,N]=b;return[E&&Math.sign(E)*(ed/2+Ze+pn/2+(Math.abs(E)-1)*mn),N===1||N>1?N*td:N*mn]},c=(l,b,[E,N])=>{let $=Math.max(0,t.clientWidth/2-l.offsetWidth/2-Ze),W=Math.max(0,t.clientHeight/2-l.offsetHeight/2-Ze),q=[Math.min(Math.max(E,-$),$),Math.min(Math.max(N,-W),W)];return l.style.setProperty("--mg-x",`${Math.round(q[0])}px`),l.style.setProperty("--mg-y",`${Math.round(q[1])}px`),l.dataset.mgAt=q.map(Math.round).join(" "),l.dataset.mgWidget=b,q},m=()=>{for(let[l,b]of o)c(b,l,s[l]??d(l)),b.toggleAttribute("data-free",!s[l]);e.moved()},p=(l,b)=>{s[l]=b.map(Math.round),o.get(l)?.removeAttribute("data-free"),localStorage.setItem(oo,JSON.stringify(s))},h=l=>(l.dataset.mgAt??"0 0").split(" ").map(Number),g=(l,[b,E])=>{let N=[...o.values()].filter(W=>W!==l),$=(W,q,B)=>{let oe=[0];for(let te of N){let J=h(te)[B],re=(B?te.offsetHeight:te.offsetWidth)/2;oe.push(J,J-re+q,J+re-q,J-re-Ze-q,J+re+Ze+q)}let ae=oe.reduce((te,J)=>Math.abs(J-W)<Math.abs(te-W)?J:te);return Math.abs(ae-W)<=ad?ae:W};return[$(b,l.offsetWidth/2,0),$(E,l.offsetHeight/2,1)]},v=(l,b)=>{let E=$=>{if($.button!==0||$.target.closest('button, input, [class*="slider-"], [class*="button-container-"]'))return;let W=h(l),q=!1,B=0,oe=[0,0],ae=()=>{B=0,c(l,b,g(l,[W[0]+oe[0],W[1]+oe[1]])),e.moved()},te=re=>{let[ne,he]=[re.clientX-$.clientX,re.clientY-$.clientY];!q&&Math.hypot(ne,he)<od||(q=!0,l.dataset.mgDragging="",oe=[ne,he],B||=requestAnimationFrame(ae))},J=()=>{if(window.removeEventListener("pointermove",te),window.removeEventListener("pointerup",J),window.removeEventListener("pointercancel",J),delete l.dataset.mgDragging,B&&(cancelAnimationFrame(B),ae()),!q)return;p(b,h(l));let re=ne=>{ne.stopPropagation(),ne.preventDefault()};window.addEventListener("click",re,{capture:!0,once:!0}),setTimeout(()=>window.removeEventListener("click",re,!0))};window.addEventListener("pointermove",te),window.addEventListener("pointerup",J),window.addEventListener("pointercancel",J)},N=$=>{let q={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[$.key];if(!i||!q||$.target!==l)return;$.preventDefault(),$.stopPropagation();let[B,oe]=h(l);p(b,c(l,b,[B+q[0]*Ze,oe+q[1]*Ze])),e.moved()};return l.addEventListener("pointerdown",E),l.addEventListener("keydown",N),()=>{l.removeEventListener("pointerdown",E),l.removeEventListener("keydown",N)}},f=0,T=!1,H=-1,_=()=>{H=H+1>ya.length?-1:H+1,T=H===ya.length,f=ya[H]?Date.now()+ya[H]*6e4:0,D()},M=()=>{let l=e.film();return l&&l.duration>0?(l.duration-l.currentTime)*1e3/(l.playbackRate||1):null},I=l=>new Date(l).toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"}),L=l=>new Intl.DateTimeFormat(void 0,{hour:"numeric",minute:"2-digit"}).formatToParts(l).filter(b=>b.type!=="dayPeriod").map(b=>b.value).join("").trim(),k={label:"Weather",big:"\u2013",line:""},P={clock:()=>{let l=new Date;return{label:l.toLocaleDateString(void 0,{weekday:"long"}),big:String(l.getDate()),line:I(Date.now()),small:l.toLocaleDateString(void 0,{month:"long"})}},ends:()=>{let l=M(),b=e.film();return l===null||!b?{label:"Ends at",big:"\u2013",line:""}:{label:"Ends at",big:L(Date.now()+l),line:`${xt(l)} left`,progress:b.currentTime/b.duration*100}},next:()=>{let{meta:l,next:b}=e.now();if(b)return{label:"Up next",big:b.episode!=null?`E${b.episode}`:"Next",line:b.title,small:b.season!=null?`Season ${b.season}`:"",picture:b.thumbnail,act:e.playNext,says:`Play the next episode, ${b.title}`};let E=l?.links?.find(N=>N.category==="imdb")?.name;return{label:E?"IMDb rating":"Now playing",big:E??l?.releaseInfo??"\u2013",line:l?.name??"",small:l?.links?.find(N=>N.category==="Genres")?.name}},sleep:()=>({label:"Sleep timer",big:f?`${Math.max(1,Math.ceil((f-Date.now())/6e4))}`:T?"End":"Off",line:f?"minutes to go":T?"then it pauses":"Click to set",small:f?`Pauses at ${I(f)}`:"",glyph:rd.sleep,act:_,says:"Change the sleep timer"}),weather:()=>k},R=()=>{let l=Rt();l?ln().then(b=>{k=b?{label:b.city,big:`${b.now}\xB0`,line:b.sky,small:`H: ${b.high}\xB0  L: ${b.low}\xB0`}:{label:l,big:"\u2013",line:"City not found"},D()}).catch(()=>{k={label:l,big:"\u2013",line:"No weather now"},D()}):k={label:"Weather",big:"\u2013",line:""}},j=()=>{let l=n("input","mg-tile-city");l.placeholder="Your city",l.setAttribute("aria-label","City for the weather"),l.value=Rt();for(let b of["keydown","keyup","keypress"])l.addEventListener(b,E=>E.stopPropagation());return l.addEventListener("change",()=>{dn(l.value),R(),o.get("weather")?.removeAttribute("data-key"),D()}),l.addEventListener("keydown",b=>b.key==="Enter"&&l.blur()),l},D=()=>{for(let[l,b]of o){let E=P[l](),N=l==="weather"&&(i||!Rt()),$=JSON.stringify([E.label,E.big,E.line,E.small,E.picture,Math.round(E.progress??0),!!E.act,N,i]);if(b.dataset.key===$||N&&b.contains(document.activeElement))continue;b.dataset.key=$;let W=b.firstElementChild,q=n("div","mg-tile-face"),B=n("strong","mg-tile-big",E.big);if(E.glyph&&B.append(A(E.glyph)),q.append(n("span","mg-tile-label",E.label),B),N?q.append(j()):q.append(n("span","mg-tile-line",E.line),n("span","mg-tile-small",E.small??"")),E.progress!==void 0){let ae=n("span","mg-tile-track");ae.style.setProperty("--mg-progress",`${E.progress}%`),q.append(ae)}if(E.picture){let ae=n("div","mg-tile-picture");ae.append(Se(E.picture,"")),q.prepend(ae)}W.querySelector(".mg-tile-face")?.remove(),W.append(q);let oe=!!E.act&&!i;W.toggleAttribute("data-acts",oe);for(let[ae,te]of Object.entries({role:"button",tabindex:"0","aria-label":`${E.says}. ${E.label}: ${E.big} ${E.line}`}))oe?W.setAttribute(ae,te):W.removeAttribute(ae)}},Y=l=>{let b=n("div","mg-spot"),E=n("div","mg-tile");E.dataset.mgGlass="tile",E.addEventListener("click",()=>!i&&P[l]().act?.()),E.addEventListener("keydown",$=>{i||$.target!==E||$.key!=="Enter"&&$.key!==" "||($.preventDefault(),$.stopPropagation(),P[l]().act?.())});let N=K(`Remove ${ao[l].toLowerCase()}`,A("M6 12h12"),"round",()=>be(It[l],!1));N.classList.add("mg-tile-remove"),b.append(E,N),a.append(b),o.set(l,b),r.push(v(b,l))},G=n("div","mg-tray");G.dataset.mgGlass="panel";let Q=()=>{let l=cn.filter(E=>!ee(It[E]));G.querySelector(".mg-tray-face")?.remove();let b=n("div","mg-tray-face");b.append(n("span","",l.length?"Drag to move":"Drag to move. Every widget is on."),...l.map(E=>K(ao[E],A(u.plus),"plain",()=>be(It[E],!0))),K(ee("widgetsPlaying")?"Hide while playing":"Show while playing",A(ee("widgetsPlaying")?u.hide:u.eye),"plain",()=>be("widgetsPlaying",!ee("widgetsPlaying"))),K("Reset",null,"plain",()=>{s={},localStorage.removeItem(oo),m()}),K("Done",null,"primary",()=>x(!1))),G.append(b)},w=l=>{l.key==="Escape"&&(l.preventDefault(),l.stopPropagation(),x(!1))},x=l=>{i=l,t.toggleAttribute("data-mg-arranging",l);for(let[b,E]of o)l?(E.tabIndex=0,E.setAttribute("aria-label",`${ao[b]}. Move it with the arrow keys.`),E.setAttribute("role","group")):["tabindex","aria-label","role"].forEach(N=>E.removeAttribute(N));l?(Q(),a.append(G),window.addEventListener("keydown",w,!0)):(G.remove(),window.removeEventListener("keydown",w,!0)),D(),e.moved()},z=()=>{if(t.isConnected){for(let l of cn){let b=ee("playerWidgets")&&!!ee(It[l]);b&&!o.has(l)?Y(l):!b&&o.has(l)&&(o.get(l)?.remove(),o.delete(l))}o.has("weather")&&R(),D(),m(),i&&x(!0)}};je(l=>(l.startsWith("widget")||l==="playerWidgets")&&z()),t.append(a);for(let l of["mousedown","click","dblclick"])a.addEventListener(l,b=>b.stopPropagation());let C=new ResizeObserver(m);return C.observe(t),z(),{arrange:()=>x(!i),tick(){D();let l=M();(f&&Date.now()>=f||T&&l!==null&&l<1500)&&(f=0,T=!1,H=-1,e.pause())},stop(){window.removeEventListener("keydown",w,!0),C.disconnect(),r.forEach(l=>l()),a.remove()}}}var un=250,He=10,sd=900,vn=6e3,id=4e3,dd=[[/^(play|pause)$/,"play"],[/^next$/,"next"],[/^volume/,"volume"],[/^network$/,"stats"],[/^speed$/,"speed"],[/^cast$/,"cast"],[/^subtitles$/,"subtitles"],[/^audio-tracks$/,"audio"],[/^episodes$/,"episodes"],[/^video-scale/,"scale"],[/^pip/,"pip"],[/^more-horizontal$/,"options"]],ka={play:"Play or pause",next:"Next episode",volume:"Sound on or off",stats:"Statistics",speed:"Playback speed",cast:"Play on another device",subtitles:"Subtitles",audio:"Audio",episodes:"Episodes",scale:"Picture size",pip:"Picture in picture",options:"More options"},hn={play:"Space",next:"\u21E7N",volume:"M",subtitles:"S",audio:"A",episodes:"I"},ld={next:u.skip,subtitles:u.captions,audio:u.audio,episodes:u.episodes,speed:u.speed,cast:u.cast,pip:u.pip},cd={scale:u.scale,cast:u.cast,pip:u.pip,stats:u.stats,options:u.settings};function md(e){let t=Object.keys(e).find(r=>r.startsWith("__reactProps$"));return[t?e[t]?.children:void 0].flat(3).find(r=>typeof r?.props?.name=="string")?.props?.name??""}function fn(e){let a=(e.querySelector(F("thumb"))?.style.marginLeft.match(/[\d.]+/g)??["0"]).map(Number);return Math.min(1,Math.max(0,a.reduce((o,r)=>o*r,1)/100))}function pd(e){let t=n("canvas","mg-pause-mist"),a=new Image;a.onload=()=>{let r=n("canvas","");[r.width,r.height]=[12,7],r.getContext("2d")?.drawImage(a,0,0,12,7),[t.width,t.height]=[192,108];let s=t.getContext("2d");if(s){s.imageSmoothingQuality="high",s.drawImage(r,0,0,192,108),s.globalAlpha=.5,s.fillRect(0,0,192,108),s.globalCompositeOperation="destination-out";for(let i=0;i<108;i++){let d=Math.min(1,Math.max(0,(i/108-.34)/.34));s.globalAlpha=1-d*d*(3-2*d),s.fillRect(0,i,192,1)}}};let o=dt(ve(e));return o&&(a.src=o),t}var bn=e=>e?.season!=null&&e.episode!=null?`S${e.season} E${e.episode}`:"",we=()=>document.querySelector(`#stremio-shell-bridge-video, ${F("player-container")} video`);function gd(e){let t=[],a=null,o,r,s,i="",d=[],c=new Set,m=y=>a?.querySelector(`[data-mg-part="${y}"]`)??null,p=y=>{let S=m(y);return S&&!S.classList.contains("disabled")?S:null},h=y=>{let S=we();S&&Number.isFinite(S.duration)&&(S.currentTime=Math.max(0,Math.min(y,S.duration-1)))},g=y=>{let S=we();if(!S)return;let U=Math.max(0,Math.min(S.currentTime+y,S.duration||0));D.skip(y,U,S.duration||0),h(U)},v=n("div","mg-now"),f=n("div","mg-now-text");v.append(f);let T=K(`Back ${He} seconds`,A(u.behind),"round",()=>g(-He)),H=K(`Ahead ${He} seconds`,A(u.ahead),"round",()=>g(He));for(let y of[T,H])y.append(n("span","mg-ten",String(He)));T.dataset.mgPart="behind",H.dataset.mgPart="ahead";let _=K("More",A(u.more),"round",()=>{let y=["scale","cast","pip","stats","options"].flatMap(O=>{let X=p(O);return!X||X.getClientRects().length?[]:[{label:ka[O],glyph:cd[O],run:()=>X.click()}]}),S=ee("playerWidgets"),U=M();Fe(_,[...U?[{label:"Change source",glyph:u.sources,run:()=>void(location.hash=U)}]:[],...y,...S?[{label:"Edit widgets",glyph:u.edit,run:()=>z.arrange()}]:[],{label:S?"Hide widgets":"Show widgets",glyph:u.widgets,run:()=>be("playerWidgets",!S)}])});_.dataset.mgPart="more",_.setAttribute("aria-haspopup","menu");let M=()=>{let y=o?.selected?.streamRequest?.path;return y&&r?`#/detail/${y.type}/${encodeURIComponent(r.id)}/${encodeURIComponent(y.id)}`:""},I=n("span","mg-level-fill"),L=n("span","mg-level-value"),k=(y,S)=>{if(!y||!S||y.dataset.mgLook===S)return;y.dataset.mgLook=S,y.querySelector(":scope > .mg-look")?.remove();let U=A(S);U.classList.add("mg-look"),y.append(U)},P=()=>{let y=we();k(m("play"),y?.paused===!1?u.pause:u.play);for(let[X,ce]of Object.entries(ld))k(m(X),ce);let S=m("level");if(!S)return;let U=fn(S);k(m("volume"),U===0||y?.muted?u.mute:U<.5?u.soft:u.sound),I.parentElement!==S&&S.append(I,L);let O=String(Math.round(U*(S.querySelector(F("audio-boost"))?200:100)));S.dataset.mgLevel===U.toFixed(3)&&L.textContent===O||(S.dataset.mgLevel=U.toFixed(3),I.style.setProperty("--mg-level",U.toFixed(3)),L.textContent=O)};for(let y of["play","pause","volumechange"])e.addEventListener(y,P,!0),t.push(()=>e.removeEventListener(y,P,!0));let R=y=>{for(let U of y.querySelectorAll(F("control-bar-button"))){let O=dd.find(([X])=>X.test(md(U)))?.[1];!O||O==="level"||(U.dataset.mgPart=O,U.dataset.mgTip=ka[O],U.setAttribute("aria-label",ka[O]),U.removeAttribute("title"),hn[O]&&(U.dataset.mgKeys=hn[O]))}let S=y.querySelector(F("volume-slider"));S&&(S.dataset.mgPart="level"),P()},j=()=>h(0),D=on(()=>x.place());e.append(D.node),t.push(D.stop);let Y=n("div","mg-chips"),G=["tools","words"].map(y=>{let S=n("div","mg-capsule");return S.dataset.for=y,S.dataset.mgGlass="capsule",S}),Q=()=>!te&&(!e.className.includes("overlayHidden")||"mgArranging"in e.dataset||e.querySelector("[data-mg-open]")!==null||N.hasAttribute("data-on")||D.node.hasAttribute("data-on")),w=()=>{let y={tools:["pip","cast"],words:["subtitles","audio","speed","more"]};for(let S of G){let O=y[S.dataset.for].map(X=>{let ce=X==="more"?_:m(X);return ce?.toggleAttribute("data-mg-off",S.dataset.for==="tools"&&!p(X)),ce}).filter(X=>X!==null&&!X.hasAttribute("data-mg-off"));O.forEach((X,ce)=>X.style.setProperty("--mg-at",String(ce))),S.hidden=O.length===0;for(let X of[S,...O])X.style.setProperty("--mg-count",String(O.length))}},x=an(e,we,Q),z=gn({container:e,film:we,now:()=>({meta:r,next:o?.nextVideo??void 0}),playNext:()=>p("next")?.click(),pause:()=>{we()?.paused||m("play")?.click()},moved:()=>x.place()});t.push(x.stop,z.stop);let C=(y,S)=>{y instanceof HTMLElement&&(y.dataset.mgGlass??null)!==S&&(S?y.dataset.mgGlass=S:delete y.dataset.mgGlass)},l=()=>{e.toggleAttribute("data-mg-tiles-wait",!ee("widgetsPlaying")),C(m("level"),"level");for(let S of[T,H,m("play")])C(S,"orb");for(let S of e.querySelectorAll(`${F("nav-bar-layer")} ${F("player-button")}, ${F("nav-bar-layer")} ${F("back-button-container")}`))C(S,"orb");w();let y=`${!!p("episodes")} ${!!p("next")}`;if(Y.dataset.has!==y){Y.dataset.has=y,Y.replaceChildren(...[K("From the start",A(u.behind),"plain",j),p("episodes")&&K("Episodes",A(u.episodes),"plain",()=>p("episodes")?.click()),p("next")&&K("Next episode",A(u.skip,!0),"plain",()=>p("next")?.click())].filter(S=>S instanceof HTMLElement));for(let S of Y.children)C(S,"orb")}x.place()},b=n("div","mg-marks"),E=()=>{let y=we()?.duration??0,S=a?.querySelector(`${F("seek-bar-container")} ${F("slider-container")}`);if(!S||!(y>0)||ee("skipIntro")==="off")return b.remove();let U=`${y}|${d.map(O=>[O.kind,O.from,O.to])}`;b.parentElement!==S&&S.append(b),b.dataset.key!==U&&(b.dataset.key=U,b.replaceChildren(...d.filter(O=>O.from<y).map(O=>{let X=n("span","mg-mark");return X.dataset.kind=O.kind,X.style.left=`${O.from/y*100}%`,X.style.width=`${(Math.min(O.to,y)-O.from)/y*100}%`,X.append(n("span","mg-mark-name",eo[O.kind])),X})))},N=n("div","mg-skip"),$=null,W=0,q=0,B=()=>{W&&(clearTimeout(W),W=0,oe(null))},oe=(y,S="",U=()=>{})=>{if($===y||($=y,N.toggleAttribute("data-on",!!y),N.inert=!y,!y))return;let O=K(S,A(u.skip,!0),"plain",()=>{U(),oe(null)});O.dataset.mgGlass="orb",N.replaceChildren(O)},ae=y=>{let S=ee("skipIntro");if(W&&$&&y>=$.from&&y-$.to<vn/500&&(y>=$.to-2||Date.now()-q<id))return;B();let U=e.querySelector(F("intro-outro-popup")),O=S==="off"||U?void 0:d.find(Ke=>y>=Ke.from&&y<Ke.to-1);if(!O)return oe(null);let X=eo[O.kind];if(O.kind!=="outro"&&S==="auto"&&!c.has(O)){c.add(O),q=Date.now(),h(O.to),oe(O,`Skipped the ${X} \xB7 Undo`,()=>h(O.from)),W=window.setTimeout(B,vn);return}let ce=O.kind==="outro"?p("next"):null;oe(O,ce?"Next episode":`Skip ${X}`,()=>ce?ce.click():h(O.to))},te=null,J=!1,re=()=>{ne(),we()?.paused&&m("play")?.click()},ne=()=>{let y=te;y&&(te=null,delete e.dataset.mgPaused,y.dataset.closing="",setTimeout(()=>y.remove(),420))},he=()=>{let y=we();if(te||!y||!r)return;let S=n("div","mg-pause");S.setAttribute("role","region"),S.setAttribute("aria-label","Paused"),S.dataset.mgSide="above";let U=ye(r,"mg-pause-art","full"),O=pt();O.node.className="mg-pause-glow",O.light(U.querySelector("img")?.src??null);let X=n("div","mg-pause-face"),ce=n("div","mg-pause-pill"),Ke=s?n("h1","mg-pause-title",s.title):ge(r,"h1","mg-pause-title");ce.append(A(u.shows),n("span","",s?[r.name,bn(s)].filter(Boolean).join(" \xB7 "):"Paused"));let go=n("div","mg-pause-controls"),Ot=(Ee,_e,tt,Vn=!1)=>{let La=K(Ee,A(_e,Vn),"round",tt);return La.dataset.mgGlass="orb",(_e===u.behind||_e===u.ahead)&&La.append(n("span","mg-ten",String(He))),La},Dt=(Ee,_e)=>{let tt=p(Ee);return!tt||Ee==="level"?null:Ot(ka[Ee],_e,()=>{Ee!=="volume"&&(J=!0,ne()),tt.click()})},Ma=(...Ee)=>{let _e=n("div","mg-pause-side");return _e.append(...Ee.filter(tt=>tt!==null)),_e},Sa=Ot("Play",u.play,re,!0);Sa.classList.add("mg-pause-play"),Sa.dataset.mgKeys="Space",go.append(Ma(Dt("episodes",u.episodes),Dt("subtitles",u.captions)),Ma(Ot(`Back ${He} seconds`,u.behind,()=>g(-He)),Sa,Ot(`Ahead ${He} seconds`,u.ahead,()=>g(He))),Ma(Dt("next",u.skip),Dt("volume",u.sound)));let Kn=n("p","mg-pause-note"),Bn=n("div","mg-pause-line");X.append(ce,Ke,go,Bn,Kn);let Nt=K("Show the picture",A(u.picture),"round",()=>{J=!0,ne()});Nt.classList.add("mg-pause-look"),Nt.dataset.mgGlass="orb",Nt.dataset.mgSide="below",S.append(O.node,U,pd(r),X,Nt),S.addEventListener("click",Ee=>{Ee.stopPropagation(),Ee.target instanceof Element&&Ee.target.closest("button")||re()}),e.append(S),e.dataset.mgPaused="",te=S,Ie()},Ie=()=>{let y=we(),S=te?.querySelector(".mg-pause-note"),U=te?.querySelector(".mg-pause-line");if(!y||!S||!U||!(y.duration>0))return;let O=Math.max(0,y.duration-y.currentTime),X=new Date(Date.now()+O*1e3/(y.playbackRate||1)).toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"}),ce=`${xt(O*1e3)} left`;S.firstChild?.textContent!==ce&&S.replaceChildren(n("strong","",ce),n("span","",`Ends at ${X} if you go on now.`)),U.style.setProperty("--mg-progress",`${y.currentTime/y.duration*100}%`)},ke={long:He,short:3};zo().then(y=>ke=y,()=>{});let qe=1,V=y=>{let S=we();if(y.metaKey||y.ctrlKey||y.altKey||!S||!(S.duration>0)||se()||y.target instanceof Element&&y.target.closest("input, textarea, [contenteditable]"))return;let U=y.shiftKey?ke.short:ke.long;y.key==="ArrowLeft"?D.skip(-U,S.currentTime-U,S.duration):y.key==="ArrowRight"?D.skip(U,S.currentTime+U,S.duration):(y.key==="ArrowUp"||y.key==="ArrowDown"||y.key.toLowerCase()==="m")&&setTimeout(()=>{P();let O=m("level");O&&D.volume(fn(O),L.textContent??"",we()?.muted??!1)},60)};window.addEventListener("keydown",V,!0);let de=()=>{let y=we()?.playbackRate??1;y!==qe&&(qe=y,D.speed(y))};e.addEventListener("ratechange",de,!0),t.push(()=>window.removeEventListener("keydown",V,!0),()=>e.removeEventListener("ratechange",de,!0));let se=()=>"mgArranging"in e.dataset||!!(e.querySelector(`${F("menu-layer")}:not(${F("next-video-popup-container")}), ${F("side-drawer")}:not(${F("side-drawer-button")}):not(${F("side-drawer-button-layer")})`)||document.querySelector(".mg-menu, .mg-palette, .mg-intro")),xe=async()=>{o=await Ro().catch(()=>{});let y=o?.metaItem;r=y?.type==="Ready"?y.content:void 0;let S=o?.selected?.streamRequest?.path.id??"";s=r?.type==="series"?r.videos?.find(O=>O.id===S):void 0;let U=JSON.stringify([r?.id,S]);if(v.dataset.key!==U){v.dataset.key=U;let O=r?.name??o?.title??"";f.replaceChildren(n("strong","",O),n("span","",s?[bn(s),s.title].filter(Boolean).join(" \xB7 "):r?.releaseInfo??""))}if(r&&ie?.tell(r,s),S!==i){i=S,d=[],c=new Set,J=!1,ne();try{let O=await rn(S);i===S&&(d=O)}catch(O){StremioEnhancedAPI.logger.warn(`No skip times: ${O}`)}}};t.push(ot(["player"],()=>void xe())),xe();let ie=null,ze=-1,fe=!1,Oe=0,Ne=()=>{let y=we(),S=!(y&&y.duration>0);e.toggleAttribute("data-mg-waiting",S);let U=e.querySelector(`:scope > ${F("error-layer")}`)!==null;if(S&&!U&&!ie&&(ie=nn(e),r&&ie.tell(r,s)),ie?.tick(),ie&&(U||!S&&!e.querySelector(`:scope > ${F("buffering-layer")}`))&&(ie.leave(U),ie=null),!y||!(y.duration>0))return;e.toggleAttribute("data-mg-still",y.paused),P();let O=y.currentTime;!y.paused&&O!==ze&&ze>=0&&(fe=!0),ae(O),E(),z.tick();let X=y.paused&&fe&&!se()&&!y.ended&&y.duration-O>1;Oe=X?Oe+un:0,y.paused||(J=!1),X?!J&&ee("pauseScreen")&&Oe>=sd&&he():ne(),te&&Ie(),ze=O},wt=window.setInterval(Ne,un);return je(()=>{e.isConnected&&(E(),l())}),Ne(),t.push(pe(`${F("player-container")} > ${F("menu-layer")}`,y=>C(y,"panel"))),t.push(pe(`${F("player-container")} > ${F("side-drawer-layer")}`,y=>C(y,"panel"))),e.append(N),N.inert=!0,t.push(pe(`${F("player-container")} ${F("control-bar-container")}`,y=>{a=y,y.dataset.mgSide="above",R(y),y.append(...G,v,T,H,_,Y),l();let S=new MutationObserver(X=>{X.every(ce=>[...ce.addedNodes,...ce.removedNodes].every(Ke=>!(Ke instanceof HTMLElement)||Ke.matches("canvas, [class^='mg-']")))||(R(y),l())});S.observe(y,{childList:!0,subtree:!0});let U=new MutationObserver(P),O=m("level");return O&&U.observe(O,{subtree:!0,attributes:!0,attributeFilter:["style"]}),()=>{S.disconnect(),U.disconnect(),[...G,v,T,H,_,Y].forEach(X=>X.remove()),a===y&&(a=null)}})),()=>{clearInterval(wt),clearTimeout(W),t.forEach(y=>y()),ie?.leave(!0),[N,b,te].forEach(y=>y?.remove())}}var wn=()=>pe(`${F("player-container")}:has(${F("control-bar-container")})`,gd);var yn=`/* The player: its controls over the picture, what a key just did, the loading
 * screen, Stremio's menus and drawer, widgets and the pause screen. Every value
 * comes from the Refract design system. */

/* ---------- The controls ----------
 * Stremio's buttons and seek bar, each sent to its place over the picture. */
[class*="player-container-"] [class*="control-bar-layer-"][class]::before {
    content: none;
}

[class*="control-bar-container-"] > [class*="control-bar-buttons-container-"],
[class*="control-bar-container-"] [class*="control-bar-buttons-menu-container-"][class] {
    display: contents;
}

[class*="control-bar-container-"] :is([class*="spacing-"], [class*="control-bar-buttons-menu-button-"]),
[class*="control-bar-container-"] :is([data-mg-part="scale"], [data-mg-part="stats"], [data-mg-part="options"]) {
    display: none !important;
}

[class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round)[class] {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--ds-size-target-touch);
    height: var(--ds-size-target-touch);
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--ds-color-white);
    transition:
        background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        scale var(--ds-motion-duration-micro) var(--ds-motion-easing-hover);
}

[class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round)[class]:not([data-mg-glass]):hover {
    background: color-mix(in srgb, var(--ds-color-white) 14%, transparent);
}

[class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round):not([data-mg-glass]):active {
    scale: var(--ds-motion-scale-press);
}

[class*="control-bar-container-"] [class*="control-bar-button-"][class] > svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: inherit;
}

/* Glass that is not live, or not there yet, is a tint. */
[class*="player-container-"] [data-mg-glass]:not([data-lg-entered]),
[class*="player-container-"] [data-mg-glass][data-lg-fallback] {
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 62%, transparent);
}

[class*="player-container-"] [data-mg-glass][data-lg-entered]:not([data-lg-fallback])[class] {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
}

/* Clear glass over a bright film: the symbols and words on it bring their own shade. */
:is([class*="control-bar-container-"], [class*="player-container-"] [data-mg-glass]:not([data-mg-glass="panel"], [data-mg-glass="tile"])) svg {
    filter: drop-shadow(0 0 var(--ds-space-2) var(--ds-color-shadow-key));
}

[class*="player-container-"] [data-mg-glass]:not([data-mg-glass="panel"], [data-mg-glass="tile"]) {
    text-shadow: 0 0 var(--ds-space-4) var(--ds-color-shadow-key);
}

/* The film again, under each piece of glass. */
.mg-film,
.mg-widgets {
    position: absolute;
    inset: 0;
    overflow: visible;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-film .mg-film-live {
    inset: 0;
    width: 100%;
    height: 100%;
}

.mg-film canvas {
    position: absolute;
    /* For the glass, which reads it all the same; the eye gets the film itself. */
    clip-path: inset(50%);
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

/* Asked to keep out of the way of the film, the widgets wait for a pause. */
[data-mg-tiles-wait]:not([data-mg-still], [data-mg-arranging]) > .mg-widgets,
[data-mg-tiles-wait]:not([data-mg-still], [data-mg-arranging]) > .mg-film .mg-film-widget {
    opacity: 0;
}

[data-mg-tiles-wait]:not([data-mg-still], [data-mg-arranging]) > .mg-widgets * {
    pointer-events: none;
}

html:not([class*="active-slider-within-"]) [class*="overlayHidden-"]:not([data-mg-paused], [data-mg-arranging], :has([data-mg-open])) > :is(.mg-film, .mg-widgets) {
    opacity: 0;
}

html:not([class*="active-slider-within-"]) [class*="overlayHidden-"]:not([data-mg-paused], [data-mg-arranging], :has([data-mg-open])) > .mg-widgets * {
    pointer-events: none;
}

/* A menu lies outside the player, so Stremio takes the pointer for gone: its controls stay while it is open. */
[class*="overlayHidden-"]:has([data-mg-open]) > [class*="control-bar-layer-"] {
    opacity: 1 !important;
}

[class*="player-container-"][data-mg-waiting] > :is([class*="control-bar-layer-"], .mg-film, .mg-widgets)[class] {
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
}

[class*="player-container-"][data-mg-waiting] > :is([class*="control-bar-layer-"], .mg-widgets) * {
    pointer-events: none !important;
}

[data-mg-paused] > .mg-film {
    display: none;
}

[data-mg-paused] > .mg-widgets {
    z-index: 5;
}

/* Stremio's buttons in the player's own icons. */
[class*="control-bar-container-"] [data-mg-look] > svg:not(.mg-look) {
    display: none;
}

/* ---------- Volume ----------
 * Stremio's slider, unseen, over a glass capsule that fills up; its button is the speaker in it. */
[class*="control-bar-container-"] [data-mg-part="level"][class] {
    display: block !important;
    width: calc(var(--ds-space-96) + var(--ds-space-16));
    height: var(--ds-space-32);
    margin: 0;
    border-radius: var(--ds-radius-full);
}

[data-mg-part="level"] > [class*="layer-"] {
    opacity: 0;
}

.mg-level-fill {
    position: absolute;
    inset-block: var(--ds-space-2);
    left: var(--ds-space-2);
    width: max(var(--ds-space-32) - 2 * var(--ds-space-2), var(--mg-level, 0) * 100% - 2 * var(--ds-space-2));
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 26%, transparent);
    pointer-events: none;
}

/* The Glass Engine draws the fill as a lens. */
[data-lg-entered]:not([data-lg-fallback]) > .mg-level-fill {
    visibility: hidden;
}

.mg-level-value {
    position: absolute;
    inset-block: 0;
    left: calc(var(--ds-space-32) + var(--ds-space-2));
    display: grid;
    align-items: center;
    font: var(--ds-text-label-lg);
    font-variant-numeric: tabular-nums;
    pointer-events: none;
}

[class*="control-bar-container-"] [data-mg-part="volume"][class] {
    z-index: 2;
    width: var(--ds-space-32);
    height: var(--ds-space-32);
}

[class*="control-bar-container-"] [data-mg-part="volume"][class]:not([data-mg-glass]):hover {
    background: transparent;
}

[class*="control-bar-container-"] [data-mg-part="volume"][class] > svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

[class*="control-bar-container-"] [class*="slider-container-"] [class*="track-"]:not([class*="track-before-"], [class*="track-after-"]) {
    background: var(--ds-color-white);
    opacity: 0.28;
}

[class*="control-bar-container-"] .mg-round svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

/* How many seconds, inside the arrow. */
.mg-ten {
    position: absolute;
    inset: var(--ds-space-2) 0 0;
    display: grid;
    place-items: center;
    font: var(--ds-text-label-sm);
    pointer-events: none;
}

[class*="player-container-"] :is(.mg-round, [data-mg-part]):has(> .mg-ten) svg {
    width: calc(var(--ds-size-icon-lg) + var(--ds-space-12));
    height: calc(var(--ds-size-icon-lg) + var(--ds-space-12));
}

/* The episodes button opens the same drawer. */
[class*="player-container-"] > [class*="side-drawer-button-layer-"] {
    display: none;
}

/* What is loaded ahead, under what has been played. */
[class*="control-bar-container-"] [class*="seek-bar-container-"] [class*="track-before-"] {
    background: color-mix(in srgb, var(--ds-color-white) 30%, transparent);
}

[class*="control-bar-container-"] [class*="slider-container-"] [class*="track-after-"][class] {
    background: var(--ds-color-white);
}

/* Held, the handle lifts into a lens (Glass Engine) and its face gives way. */
[class*="control-bar-container-"] [class*="slider-container-"] [class*="thumb-"][class] {
    overflow: visible;
    background: color-mix(in srgb, var(--ds-color-white) calc((1 - var(--mg-lift, 0)) * 100%), transparent);
    transform: translateX(-50%);
}

[class*="control-bar-container-"] [class*="slider-container-"] > [class*="layer-"] {
    overflow: visible;
}

/* The handle passes over the marks. */
[class*="control-bar-container-"] [class*="slider-container-"] > [class*="layer-"]:has(> [class*="thumb-"]) {
    z-index: 4;
}

[class*="control-bar-container-"] [class*="slider-container-"] [class*="thumb-"][class]::after {
    content: none;
    box-shadow: none;
}

[class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
    --track-size: var(--ds-space-6);
    --thumb-size: var(--ds-space-20);
    z-index: 1;
    overflow: visible;
}

[class*="control-bar-container-"] [class*="seek-bar-container-"][class*="seek-bar-container-"] [class*="label-"][class] {
    width: auto;
    min-width: 0;
    padding: 0;
    color: var(--ds-color-white);
    font: var(--ds-text-body-md);
    font-variant-numeric: tabular-nums;
    opacity: 1;
}

.mg-now-text {
    min-width: 0;
}

.mg-now-text :is(strong, span) {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-now-text strong {
    font: var(--ds-text-headline-sm);
}

.mg-now-text span {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    font: var(--ds-text-body-md);
}

/* ---------- The card ---------- */
.mg-spot {
    position: absolute;
    top: 50%;
    right: auto;
    bottom: auto;
    left: 50%;
    translate: calc(-50% + var(--mg-x, 0px)) calc(-50% + var(--mg-y, 0px));
    touch-action: none;
}


/* ---------- Widgets ---------- */
.mg-spot {
    overflow: visible;
    pointer-events: auto;
}

/* Paused, the title takes the middle, so what was never moved makes way for it. */
[data-mg-paused] .mg-spot[data-free] {
    top: 24%;
}

.mg-tile {
    position: relative;
    box-sizing: border-box;
    width: calc(var(--ds-space-96) + var(--ds-space-32));
    aspect-ratio: 1;
    overflow: visible;
    border-radius: var(--ds-radius-28);
    color: var(--ds-color-white);
    cursor: grab;
}

.mg-tile[data-acts] {
    cursor: pointer;
}

.mg-tile:focus-visible,
.mg-spot:focus-visible {
    border-radius: var(--ds-radius-28);
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

[data-mg-dragging][class] {
    z-index: 1;
    cursor: grabbing;
}

.mg-tile-face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: var(--ds-space-12) var(--ds-space-16);
    overflow: hidden;
    border-radius: inherit;
}

.mg-tile-face > span {
    position: relative;
    flex: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-tile-label {
    font: var(--ds-text-label-md);
    color: color-mix(in srgb, var(--ds-color-white) 80%, transparent);
}

.mg-tile-big {
    position: relative;
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    margin-bottom: auto;
    font: var(--ds-text-display-md);
    font-size: calc(var(--ds-space-24) + var(--ds-space-4));
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.mg-tile-big svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-tile-line {
    font: var(--ds-text-title-sm);
}

.mg-tile-small {
    font: var(--ds-text-body-sm);
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
}

.mg-tile-track {
    height: var(--ds-space-4);
    margin-top: var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: linear-gradient(to right, var(--ds-color-white) var(--mg-progress, 0%), color-mix(in srgb, var(--ds-color-white) 28%, transparent) 0);
}

/* The next episode's picture, fading in from the right so the words stay clear. */
.mg-tile-picture {
    position: absolute;
    inset: 0;
    opacity: 0.55;
    -webkit-mask-image: linear-gradient(200deg, var(--ds-color-neutral-dark-1), transparent 72%);
    mask-image: linear-gradient(200deg, var(--ds-color-neutral-dark-1), transparent 72%);
}

.mg-tile-picture img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-tile-city {
    width: 100%;
    height: var(--ds-space-32);
    padding: 0 var(--ds-space-8);
    border: 0;
    border-radius: var(--ds-radius-8);
    background: color-mix(in srgb, var(--ds-color-white) 18%, transparent);
    color: var(--ds-color-white);
    font: var(--ds-text-body-md);
}

.mg-tile-city::placeholder {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
}

.mg-spot .mg-tile-remove {
    position: absolute;
    top: calc(-1 * var(--ds-space-8));
    left: calc(-1 * var(--ds-space-8));
    z-index: 2;
    width: var(--ds-space-32);
    height: var(--ds-space-32);
    background: var(--ds-color-neutral-dark-5);
    color: var(--ds-color-white);
}

[class*="player-container-"]:not([data-mg-arranging]) .mg-tile-remove {
    display: none;
}

[data-mg-arranging] > .mg-widgets {
    z-index: 5;
    pointer-events: auto;
}

[data-mg-arranging] [class*="control-bar-layer-"][class] {
    z-index: 6;
    opacity: 1;
}


.mg-tray {
    position: absolute;
    bottom: var(--ds-space-32);
    left: 50%;
    width: max-content;
    max-width: calc(100% - 2 * var(--ds-space-32));
    overflow: visible;
    border-radius: calc(var(--ds-radius-24) + var(--ds-space-8));
    translate: -50% 0;
    color: var(--ds-color-white);
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-tray-face {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-8);
    align-items: center;
    justify-content: center;
    padding: var(--ds-space-12);
    font: var(--ds-text-body-md);
}

.mg-tray-face > span {
    padding-inline: var(--ds-space-12);
    font: inherit;
}

.mg-tray .mg-plain {
    border-color: transparent;
    background: color-mix(in srgb, var(--ds-color-white) 16%, transparent);
    color: var(--ds-color-white);
}

/* ---------- Where the controls stand ---------- */
[class*="player-container-"] {
    --mg-side: var(--ds-space-40);
    --mg-slot: var(--ds-size-target-touch);
}

[class*="player-container-"] [class*="control-bar-container-"][class] {
    position: absolute;
    inset: 0;
    display: block;
    padding: 0;
    overflow: visible;
    border: 0;
    border-radius: 0;
    background: linear-gradient(color-mix(in srgb, var(--ds-color-neutral-dark-1) 42%, transparent), transparent 22%, transparent 58%, color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent));
    box-shadow: none;
    color: var(--ds-color-white);
    pointer-events: none;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part], .mg-chips, [class*="seek-bar-container-"]) {
    pointer-events: auto;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part], .mg-capsule)[class] {
    position: absolute;
}

[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part][class*="disabled"] {
    opacity: 0.4;
}

[class*="control-bar-container-"] [data-mg-part] {
    z-index: 1;
}

.mg-capsule {
    z-index: 0;
    box-sizing: border-box;
    height: var(--ds-space-48);
    border-radius: var(--ds-radius-full);
}

[class*="player-container-"] :is(.mg-capsule[data-for="tools"], [data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="volume"], [data-mg-part="level"]) {
    top: var(--ds-space-24);
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    margin-block: calc((var(--ds-space-48) - var(--mg-slot)) / 2);
}

/* As wide as the buttons in it (--mg-count, player.ts); one alone sits in a circle. */
.mg-capsule {
    width: calc(var(--mg-slot) * var(--mg-count, 1) + 2 * var(--ds-space-8));
}

.mg-capsule[style*="--mg-count: 1"] {
    width: var(--ds-space-48);
}

.mg-capsule[data-for="tools"] {
    left: calc(var(--mg-side) + var(--ds-space-64));
}

[class*="player-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"]) {
    left: calc(var(--mg-side) + var(--ds-space-64) + var(--ds-space-8) + var(--mg-slot) * var(--mg-at, 0));
}

[class*="player-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"])[style*="--mg-count: 1"] {
    left: calc(var(--mg-side) + var(--ds-space-64) + (var(--ds-space-48) - var(--mg-slot)) / 2);
}

[class*="control-bar-container-"] :is([data-mg-off], .mg-capsule[hidden])[class] {
    display: none;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part="volume"], [data-mg-part="level"])[class] { height: var(--ds-space-48); }
[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="level"][class] { right: calc(var(--mg-side) + var(--ds-space-64)); width: calc(var(--ds-space-96) + var(--ds-space-64)); }
[class*="player-container-"] [data-mg-part="volume"] { right: calc(var(--mg-side) + var(--ds-space-96) * 2 - var(--ds-space-6)); }
[class*="player-container-"] .mg-level-value { left: var(--ds-space-48); }
[class*="player-container-"] .mg-level-fill { width: max(var(--ds-space-48) - 2 * var(--ds-space-2), var(--mg-level, 0) * 100% - 2 * var(--ds-space-2)); }

[class*="player-container-"] :is([data-mg-part="behind"], [data-mg-part="play"], [data-mg-part="ahead"]) {
    top: 50%;
    left: 50%;
    translate: -50% -50%;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part="behind"], [data-mg-part="ahead"])[class] {
    width: var(--ds-space-64);
    height: var(--ds-space-64);
}

[class*="player-container-"] :is([data-mg-part="behind"], [data-mg-part="ahead"])[class]:has(> .mg-ten) svg {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
}

[class*="player-container-"] [data-mg-part="behind"] { margin-left: calc(-1 * (var(--ds-space-96) + var(--ds-space-40))); }
[class*="player-container-"] [data-mg-part="ahead"] { margin-left: calc(var(--ds-space-96) + var(--ds-space-40)); }

[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="play"][class] {
    width: var(--ds-space-96);
    height: var(--ds-space-96);
}

[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="play"][class] > svg {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
}

[class*="player-container-"] :is([data-mg-part="next"], [data-mg-part="episodes"]) {
    display: none !important;
}

[class*="player-container-"] .mg-now {
    position: absolute;
    bottom: calc(var(--ds-space-96) + var(--ds-space-40));
    left: var(--mg-side);
    width: 50%;
}

[class*="player-container-"] .mg-now-text {
    display: flex;
    flex-direction: column-reverse;
}

.mg-capsule[data-for="words"],
[class*="player-container-"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    bottom: calc(var(--ds-space-96) + var(--ds-space-40));
}

.mg-capsule[data-for="words"] {
    right: var(--mg-side);
}

[class*="player-container-"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    right: calc(var(--mg-side) + var(--ds-space-8) + var(--mg-slot) * (var(--mg-count, 4) - 1 - var(--mg-at, 0)));
}

[class*="player-container-"] [class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
    position: absolute;
    right: var(--mg-side);
    bottom: calc(var(--ds-space-96) - var(--ds-space-4));
    left: var(--mg-side);
    height: var(--ds-space-24);
    margin: 0;
}

.mg-chips {
    position: absolute;
    bottom: var(--ds-space-32);
    left: var(--ds-space-40);
    display: flex;
    gap: var(--ds-space-12);
    overflow: visible;
}

.mg-chips .mg-button {
    height: var(--ds-size-target-touch);
    border-color: transparent;
    color: var(--ds-color-white);
}

/* Back and full screen, in either. */
[class*="player-container-"] [class*="nav-bar-layer-"] [data-mg-glass][class] {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    margin: var(--ds-space-12) var(--ds-space-20);
    border-radius: var(--ds-radius-full);
    opacity: 1;
}

/* ---------- Intros, recaps and credits ---------- */
.mg-marks {
    position: absolute;
    inset: 0;
    z-index: 3;
    overflow: visible;
    pointer-events: none;
}

.mg-mark {
    position: absolute;
    top: calc(50% - var(--ds-space-8) / 2);
    height: var(--ds-space-8);
    min-width: var(--ds-space-4);
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-warning-dark-9);
}

.mg-mark[data-kind="recap"] {
    background: var(--ds-color-decor-wash-teal);
}

.mg-mark[data-kind="outro"] {
    background: var(--ds-color-decor-wash-cool);
}

.mg-mark-name {
    position: absolute;
    bottom: calc(100% + var(--ds-space-2));
    left: 50%;
    translate: -50% 0;
    padding-inline: var(--ds-space-6);
    border-radius: var(--ds-radius-6);
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
    font: var(--ds-text-label-md);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-mark-name::first-letter {
    text-transform: uppercase;
}

[class*="slider-wrapper-"]:hover .mg-mark-name {
    opacity: 1;
}

.mg-skip {
    position: absolute;
    right: var(--ds-space-40);
    bottom: calc(var(--ds-space-96) * 2 + var(--ds-space-16));
    z-index: 2;
    overflow: visible;
    opacity: 0;
    transform: translateY(var(--ds-space-12));
    pointer-events: none;
    transition:
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

/* A menu opens in the same corner. */
[class*="player-container-"]:has([class*="menu-layer-"]) > .mg-skip {
    visibility: hidden;
}

.mg-skip[data-on] {
    opacity: 1;
    transform: none;
    pointer-events: auto;
}

.mg-skip .mg-button {
    height: var(--ds-space-48);
    border-color: color-mix(in srgb, var(--ds-color-white) 32%, transparent);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 84%, transparent);
    color: var(--ds-color-white);
}

.mg-skip .mg-button:hover {
    background: var(--ds-color-neutral-dark-5);
}

/* ---------- What a key just did ---------- */
[class*="volume-change-indicator-"][class] {
    display: none;
}

.mg-flash {
    position: absolute;
    top: var(--ds-space-32);
    left: 50%;
    z-index: 3;
    overflow: visible;
    translate: -50% 0;
    opacity: 0;
    transform: translateY(calc(-1 * var(--ds-space-24))) scale(var(--ds-motion-scale-enter));
    pointer-events: none;
    transition:
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-flash[data-on] {
    opacity: 1;
    transform: none;
}

.mg-flash-pill {
    position: relative;
    overflow: visible;
    border-radius: var(--ds-radius-full);
    color: var(--ds-color-white);
}

.mg-flash-face {
    position: relative;
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    height: var(--ds-space-48);
    padding-inline: var(--ds-space-16) var(--ds-space-20);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.mg-flash-mark {
    display: grid;
    place-items: center;
}

.mg-flash-mark svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-flash strong {
    min-width: var(--ds-space-48);
    font: var(--ds-text-title-md);
}

.mg-flash-small {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    font: var(--ds-text-body-md);
}

.mg-flash-small:empty,
.mg-flash[data-kind="speed"] .mg-flash-track {
    display: none;
}

.mg-flash-track {
    width: var(--ds-space-96);
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: linear-gradient(to right, var(--ds-color-white) var(--mg-progress, 0%), color-mix(in srgb, var(--ds-color-white) 28%, transparent) 0);
}

/* ---------- Until the film starts ---------- */
[class*="player-container-"]:has(> .mg-splash) > :is([class*="background-layer-"], [class*="buffering-layer-"]) {
    visibility: hidden;
}

.mg-splash {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
    text-align: center;
}

.mg-splash > :is(.mg-splash-art, .mg-splash-soft),
.mg-splash-art img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-splash-art {
    opacity: 0.8;
    animation:
        mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover),
        mg-splash-near 14s var(--ds-motion-easing-enter) both;
}

/* The picture sinks into its own colours. */
.mg-splash-soft {
    opacity: 0;
}

.mg-splash-soft[data-here] {
    opacity: 0.86;
    animation: mg-splash-sink 1.8s var(--ds-motion-easing-hover) both; /* od-ignore: a slow, illustrative move behind the logo */
}

.mg-splash::after {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(color-mix(in srgb, var(--ds-color-neutral-dark-1) 30%, transparent), color-mix(in srgb, var(--ds-color-neutral-dark-1) 78%, transparent));
}

.mg-splash-face {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-12);
    width: min(80%, calc(var(--ds-space-96) * 6));
    overflow: visible;
    animation: mg-page-in var(--ds-motion-spring-spatial-slow-duration) var(--ds-motion-spring-spatial-slow-easing);
}

.mg-splash-logo {
    display: grid;
    justify-items: center;
    margin-bottom: var(--ds-space-12);
    font: var(--ds-text-display-lg);
    letter-spacing: -0.035em;
}

.mg-splash-logo > * {
    grid-area: 1 / 1;
    font: inherit;
}

.mg-splash-logo img {
    display: block;
    max-width: min(100%, calc(var(--ds-space-96) * 4.5));
    max-height: calc(var(--ds-space-96) * 1.6);
    object-fit: contain;
}

.mg-splash-dim {
    opacity: 0.24;
}

/* The light runs in with a soft edge. */
@property --mg-filled {
    syntax: "<percentage>";
    inherits: true;
    initial-value: 0%;
}

.mg-splash-logo {
    transition: --mg-filled var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-splash-lit {
    -webkit-mask-image: linear-gradient(to right, var(--ds-color-neutral-dark-1) calc(var(--mg-filled) * 1.15 - 15%), transparent calc(var(--mg-filled) * 1.15));
    mask-image: linear-gradient(to right, var(--ds-color-neutral-dark-1) calc(var(--mg-filled) * 1.15 - 15%), transparent calc(var(--mg-filled) * 1.15));
}

.mg-splash-line {
    font: var(--ds-text-title-sm);
    text-wrap: balance;
}

.mg-splash-words {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    font: var(--ds-text-body-md);
    font-variant-numeric: tabular-nums;
}

.mg-splash[data-closing] {
    pointer-events: none;
    animation: mg-fade-out var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover) forwards;
}

.mg-splash[data-closing] .mg-splash-face {
    transform: scale(1.06);
    opacity: 0;
    transition:
        transform var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter),
        opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

@keyframes mg-splash-near {
    from { transform: scale(1.08); }
}

@keyframes mg-splash-sink {
    from { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
    .mg-splash :is(.mg-splash-art, .mg-splash-soft, .mg-splash-face),
    .mg-splash > * {
        animation: none;
    }

    .mg-flash:not([data-on]) {
        transform: none;
    }
}

/* ---------- Panels over the film ----------
 * Stremio's own menus, the next episode and the drawer, on the same glass as the controls. */
[class*="player-container-"] > :is([class*="menu-layer-"], [class*="side-drawer-layer-"])[class] {
    --mg-soft: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    --mg-tint: color-mix(in srgb, var(--ds-color-white) 12%, transparent);
    --mg-tint-strong: color-mix(in srgb, var(--ds-color-white) 20%, transparent);
    color: var(--ds-color-white);
    font: var(--ds-text-body-md);
}

[class*="player-container-"] > [class*="menu-layer-"][class] {
    right: var(--mg-side);
    max-height: calc(100% - var(--ds-space-96) * 3);
    overflow: hidden;
    border-radius: var(--ds-radius-28);
    transform-origin: 100% 100%;
    animation: mg-panel-in var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

@keyframes mg-panel-in {
    from {
        opacity: 0;
        transform: translateY(var(--ds-space-12)) scale(var(--ds-motion-scale-enter));
    }
}

/* The next episode */
[class*="next-video-popup-container-"][class][class] {
    display: flex;
    gap: var(--ds-space-16);
    align-items: stretch;
    width: calc(var(--ds-space-96) * 5);
    max-width: calc(100% - 2 * var(--mg-side));
    min-height: 0;
    padding: var(--ds-space-12);
}

[class*="next-video-popup-container-"][class] [class*="poster-container-"] {
    position: relative;
    flex: none;
    width: calc(var(--ds-space-96) * 1.9);
    aspect-ratio: 16 / 9;
    align-self: center;
    overflow: hidden;
    border-radius: var(--ds-radius-16);
    background: var(--mg-tint);
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--ds-space-12);
    justify-content: center;
    min-width: 0;
    padding-right: var(--ds-space-4);
    overflow: visible;
}

[class*="next-video-popup-container-"][class] [class*="details-container-"] {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ds-space-2);
    padding: 0;
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="details-container-"] > [class],
[class*="next-video-popup-container-"][class] [class*="details-container-"] [class*="label-"] {
    display: block;
    max-height: none;
    overflow: hidden;
    color: var(--mg-soft);
    font: var(--ds-text-label-md);
    text-overflow: ellipsis;
    white-space: nowrap;
}

[class*="next-video-popup-container-"][class] [class*="details-container-"] [class*="label-"] {
    display: inline;
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="details-container-"] > [class*="title-"][class] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    color: var(--ds-color-white);
    font: var(--ds-text-title-md);
    white-space: normal;
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] {
    display: flex;
    flex-direction: row-reverse;
    gap: var(--ds-space-8);
    justify-content: flex-end;
    padding: 0;
    overflow: visible;
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class] {
    flex: none;
    gap: var(--ds-space-6);
    height: var(--ds-space-40);
    padding: 0 var(--ds-space-16);
    border: 0;
    border-radius: var(--ds-radius-full);
    outline-offset: calc(-1 * var(--ds-focus-ring-width));
    background: var(--mg-tint);
    opacity: 1;
    transition:
        background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        scale var(--ds-motion-duration-micro) var(--ds-motion-easing-hover);
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class]:hover {
    background: var(--mg-tint-strong);
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class]:active {
    scale: var(--ds-motion-scale-press);
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="buttons-container-"] [class*="button-container-"] :is([class*="label-"], [class*="icon-"]) {
    display: block;
    max-height: none;
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
    opacity: 1;
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="icon-"] {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="buttons-container-"] [class*="dismiss-"][class] [class*="icon-"] {
    display: none;
}

/* Stremio puts the focus on it, which is no reason to look different. */
[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="play-button-"][class][class]:is(*, :hover, :focus) {
    background: var(--ds-color-white);
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class]:focus:not(:focus-visible) {
    outline: none;
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="buttons-container-"] [class*="play-button-"][class][class] :is([class*="label-"], [class*="icon-"]) {
    color: var(--ds-color-neutral-dark-1);
}

/* Episodes */
[class*="player-container-"] > [class*="side-drawer-layer-"][class] {
    box-sizing: border-box;
    top: var(--ds-space-20);
    right: var(--ds-space-20);
    bottom: var(--ds-space-20);
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-16);
    width: min(calc(var(--ds-space-96) * 4.4), calc(100% - 2 * var(--ds-space-20)));
    height: auto;
    margin: 0;
    padding: var(--ds-space-24) 0 0;
    overflow: hidden;
    border-radius: var(--ds-radius-32);
    transition:
        transform var(--ds-motion-spring-sheet-duration) var(--ds-motion-spring-sheet-easing),
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[class*="side-drawer-layer-"][class] [class*="info-"][class*="meta-preview-"] {
    flex: none;
    padding: 0 var(--ds-space-80) 0 var(--ds-space-24);
}

[class*="side-drawer-layer-"][class] [class*="meta-preview-"] [class*="body-"] {
    display: grid;
    gap: var(--ds-space-8);
    justify-items: start;
    padding: 0;
}

[class*="side-drawer-layer-"][class] [class*="meta-preview-"] [class*="logo-"] {
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: var(--ds-space-64);
    margin: 0;
    object-fit: contain;
    object-position: 0 50%;
}

[class*="side-drawer-layer-"][class] [class*="facts-"] {
    display: flex;
    gap: var(--ds-space-12);
    justify-content: flex-start;
    margin: 0;
    padding: 0;
    color: var(--mg-soft);
}

[class*="side-drawer-layer-"][class] [class*="fact-"] {
    padding: 0;
    color: inherit;
    font: var(--ds-text-label-lg);
}

/* What it is about is on the title's own page; here the episodes need the room. */
[class*="side-drawer-layer-"][class]:has([class*="videos-"]) [class*="meta-preview-"] [class*="description-"] {
    display: none;
}

[class*="side-drawer-layer-"][class] > [class*="close-button-"] {
    top: var(--ds-space-20);
    right: var(--ds-space-20);
    display: grid;
    place-items: center;
    width: var(--ds-size-target-touch);
    height: var(--ds-size-target-touch);
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] > [class*="close-button-"]:hover {
    background: var(--mg-tint-strong);
}

[class*="side-drawer-layer-"][class] > [class*="close-button-"] [class*="icon-"] {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: var(--ds-color-white);
    opacity: 1;
}

[class*="side-drawer-layer-"][class] > [class*="seasons-bar-"] {
    display: flex;
    flex: none;
    gap: var(--ds-space-8);
    max-width: none;
    margin: 0;
    padding: 0 var(--ds-space-24);
    overflow: visible;
}

[class*="side-drawer-layer-"][class] [class*="seasons-bar-"] [class*="step-"][class] {
    width: var(--ds-size-target-touch);
    height: var(--ds-size-target-touch);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] [class*="seasons-bar-"] > [class*="multiselect-menu-"] {
    position: relative;
    flex: 1;
    height: var(--ds-size-target-touch);
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] [class*="seasons-bar-"] > [class*="multiselect-menu-"] > [class*="button-"] {
    height: 100%;
    padding-inline: var(--ds-space-20) var(--ds-space-16);
    border-radius: inherit;
    background: transparent;
    font: var(--ds-text-title-sm);
}

[class*="side-drawer-layer-"][class] [class*="multiselect-menu-"] > [role="listbox"] {
    padding: var(--ds-space-8);
    border: 0;
    border-radius: var(--ds-radius-24);
    background: var(--ds-color-neutral-dark-4);
    box-shadow: var(--ds-elevation-overlay);
}

[class*="side-drawer-layer-"][class] > [class*="videos-"] {
    flex: 1;
    min-height: 0;
    padding: var(--ds-space-12) var(--ds-space-12) var(--ds-space-32);
    scrollbar-width: none;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="row-"] {
    margin: 0;
    padding: 0;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="video-"][class*="button-container-"] {
    display: flex;
    gap: var(--ds-space-16);
    align-items: center;
    padding: var(--ds-space-8) var(--ds-space-12);
    border-radius: var(--ds-radius-20);
    background: transparent;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="video-"][class*="button-container-"]:hover {
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="video-"][class*="selected-"][class] {
    background: var(--mg-tint-strong);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="thumbnail-"]:not([class*="thumbnail-empty"]) {
    flex: none;
    width: calc(var(--ds-space-96) * 1.4);
    border-radius: var(--ds-radius-12);
}

/* The one that is on */
[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="selected-"] [class*="thumbnail-"]:not([class*="thumbnail-empty"])::after {
    content: "Playing";
    position: absolute;
    inset: auto auto var(--ds-space-6) var(--ds-space-6);
    padding: var(--ds-space-2) var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
    font: var(--ds-text-label-sm);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="info-"] {
    display: grid;
    flex: 1;
    gap: var(--ds-space-2);
    min-width: 0;
    padding: 0;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="info-"] > [class*="title-"] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
    white-space: normal;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="meta-"] {
    color: var(--mg-soft);
    font: var(--ds-text-body-sm);
    opacity: 1;
}

/* Subtitles */
[class*="subtitles-menu-container-"][class][class] {
    display: grid;
    grid-template-columns: calc(var(--ds-space-96) * 2.1) calc(var(--ds-space-96) * 2.5) calc(var(--ds-space-96) * 2.6);
    height: min(calc(var(--ds-space-96) * 4.4), calc(100% - var(--ds-space-96) * 3));
    padding: var(--ds-space-8);
}

[class*="subtitles-menu-container-"][class] > * {
    width: auto;
    min-width: 0;
    background: transparent;
}

[class*="subtitles-menu-container-"][class] > * + * {
    border-left: var(--ds-border-width-default) solid var(--mg-tint);
}

[class*="subtitles-menu-container-"][class] :is([class*="languages-header-"], [class*="variants-header-"], [class*="settings-header-"]) {
    padding: var(--ds-space-12) var(--ds-space-20) var(--ds-space-8);
    color: var(--mg-soft);
    font: var(--ds-text-label-lg);
}

[class*="subtitles-menu-container-"][class] :is([class*="languages-list-"], [class*="variants-list-"], [class*="settings-list-"]) {
    padding: 0 var(--ds-space-8) var(--ds-space-8);
    scrollbar-width: none;
}

[class*="subtitles-menu-container-"][class] :is([class*="language-option-"], [class*="variant-option-"])[class] {
    position: relative;
    height: auto;
    min-height: var(--ds-size-target-touch);
    margin: 0;
    padding: var(--ds-space-8) var(--ds-space-12) var(--ds-space-8) var(--ds-space-40);
    border-radius: var(--ds-radius-16);
    background: transparent;
    font: var(--ds-text-body-md);
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

[class*="subtitles-menu-container-"][class] :is([class*="language-option-"], [class*="variant-option-"])[class]:is(:hover, :focus-visible) {
    background: var(--mg-tint);
}

[class*="subtitles-menu-container-"][class] :is([class*="language-label-"], [class*="variant-label-"], [class*="variant-title-"]) {
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
}

[class*="subtitles-menu-container-"][class] :is([class*="variant-origin-"], [class*="variant-source-"]) {
    color: var(--mg-soft);
    font: var(--ds-text-body-sm);
}

/* Stremio's dot becomes a tick, before the name. */
[class*="subtitles-menu-container-"][class] :is([class*="language-option-"], [class*="variant-option-"]) > [class*="icon-"][class] {
    position: absolute;
    top: 50%;
    left: var(--ds-space-12);
    width: var(--ds-space-6);
    height: var(--ds-space-12);
    margin: 0;
    border: solid var(--ds-color-white);
    border-width: 0 var(--ds-space-2) var(--ds-space-2) 0;
    border-radius: 0;
    background: transparent;
    transform: translateY(-62%) rotate(42deg);
}

/* Steppers, wherever a player menu has them */
[class*="player-container-"] > [class*="menu-layer-"] [class*="stepper-"][class] {
    margin: 0;
}

[class*="player-container-"] > [class*="menu-layer-"] [class*="stepper-"] > [class*="header-"] {
    padding: 0 var(--ds-space-8);
    color: var(--mg-soft);
    font: var(--ds-text-label-md);
}

/* Speed */
[class*="speed-menu-container-"][class][class] {
    width: calc(var(--ds-space-96) * 4);
    padding: var(--ds-space-8);
}

[class*="speed-menu-container-"][class] > [class*="title-"] {
    padding: var(--ds-space-12) var(--ds-space-12) 0;
    color: var(--mg-soft);
    font: var(--ds-text-label-lg);
    text-align: left;
}

[class*="speed-menu-container-"][class] [class*="main-container-"] {
    padding: 0;
}

[class*="speed-menu-container-"][class] [class*="top-container-"] {
    align-items: stretch;
    padding: 0 var(--ds-space-12) var(--ds-space-8);
    overflow: visible;
}

[class*="speed-menu-container-"][class] [class*="speed-title-"] {
    color: var(--ds-color-white);
    font: var(--ds-text-headline-md);
    font-variant-numeric: tabular-nums;
    text-align: left;
}

[class*="speed-menu-container-"][class] [class*="slider-container-"] [class*="track-"] {
    background: var(--ds-color-white);
}

[class*="speed-menu-container-"][class] [class*="slider-container-"] [class*="track-"]:not([class*="track-after-"], [class*="track-before-"]) {
    opacity: 0.28;
}

[class*="speed-menu-container-"][class] [class*="options-container-"] {
    display: flex;
    flex-wrap: nowrap;
    gap: 0;
    padding: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="speed-menu-container-"][class] [class*="speed-button-"][class] {
    flex: 1;
    display: grid;
    place-items: center;
    height: var(--ds-space-32);
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-white);
    font: var(--ds-text-label-md);
    font-variant-numeric: tabular-nums;
}

[class*="speed-menu-container-"][class] [class*="speed-button-"][class]:hover {
    background: var(--mg-tint);
}

[class*="speed-menu-container-"][class] [class*="speed-button-"][class*="active-"][class] {
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
}

@media (prefers-reduced-motion: reduce) {
    [class*="player-container-"] > [class*="menu-layer-"][class] {
        animation: mg-fade var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }
}

/* ---------- Around it ---------- */
/* The bar names what is playing. */
[class*="player-container-"] [class*="nav-bar-layer-"] [class*="title-"] {
    visibility: hidden;
}

[class*="player-container-"] > [class*="menu-layer-"][class*="layer-"][class] {
    bottom: calc(var(--ds-space-96) * 2 + var(--ds-space-8));
}

/* ---------- The pause screen ----------
 * The artwork, steeped in its own colour and lost in mist towards the foot. */
.mg-pause {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: grid;
    align-items: end;
    justify-items: center;
    overflow: hidden;
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
    text-align: center;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-pause[data-closing] {
    pointer-events: none;
    animation: mg-fade-out var(--ds-motion-duration-toast) var(--ds-motion-easing-hover) forwards;
}

[data-mg-paused] > :is([class*="control-bar-layer-"], .mg-skip) {
    visibility: hidden;
}

.mg-pause > :is(.mg-pause-art, .mg-pause-mist, .mg-pause-glow) {
    position: absolute;
    inset: 0;
}

.mg-pause :is(.mg-pause-art, .mg-pause-glow) img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-pause-art {
    animation: mg-settle calc(var(--ds-motion-duration-reveal) * 2) var(--ds-motion-easing-enter);
}

/* One colour over all of it: the artwork's own. */
.mg-pause > .mg-pause-glow {
    z-index: 1;
    mix-blend-mode: color;
    opacity: 0.72;
}

.mg-pause > .mg-pause-mist {
    z-index: 1;
    width: 100%;
    height: 100%;
}

.mg-pause-face {
    position: relative;
    z-index: 2;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-24);
    width: min(100% - 2 * var(--ds-space-32), calc(var(--ds-space-96) * 9));
    padding-bottom: 9vh;
    overflow: visible;
    animation: mg-page-in var(--ds-motion-spring-spatial-slow-duration) var(--ds-motion-spring-spatial-slow-easing);
}

.mg-pause-pill {
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    padding: var(--ds-space-8) var(--ds-space-16);
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 22%, transparent);
    font: var(--ds-text-title-sm);
}

.mg-pause-pill span {
    font: inherit;
}

.mg-pause-pill svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-pause-title {
    max-width: calc(var(--ds-space-96) * 8);
    font: var(--ds-text-display-lg);
    letter-spacing: -0.035em;
    text-wrap: balance;
}

.mg-pause-title img {
    display: block;
    max-width: min(100%, calc(var(--ds-space-96) * 5));
    max-height: calc(var(--ds-space-96) * 1.6);
    object-fit: contain;
}

.mg-pause-controls {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: var(--ds-space-40);
    align-items: center;
    overflow: visible;
}

.mg-pause-side {
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    overflow: visible;
}

.mg-pause-side:first-child {
    justify-content: end;
}

.mg-pause .mg-round {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    border: 0;
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--ds-color-white);
}

.mg-pause .mg-round:hover {
    background: color-mix(in srgb, var(--ds-color-white) 16%, transparent);
}

.mg-pause .mg-round svg {
    width: calc(var(--ds-size-icon-lg) + var(--ds-space-2));
    height: calc(var(--ds-size-icon-lg) + var(--ds-space-2));
}

.mg-pause .mg-pause-play {
    width: var(--ds-space-64);
    height: var(--ds-space-64);
}

.mg-pause .mg-pause-play svg {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
}

.mg-pause .mg-pause-look {
    position: absolute;
    top: var(--ds-space-24);
    right: var(--ds-space-24);
    z-index: 2;
}

.mg-pause-line {
    width: min(100%, calc(var(--ds-space-96) * 4));
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: linear-gradient(to right, var(--ds-color-white) var(--mg-progress, 0%), color-mix(in srgb, var(--ds-color-white) 28%, transparent) 0);
}

.mg-pause-note {
    display: grid;
    font: var(--ds-text-body-md);
}

.mg-pause-note strong {
    font: var(--ds-text-title-sm);
}

.mg-pause-note span {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
}

@keyframes mg-settle {
    from { transform: scale(1.06); }
}

/* A picture in a corner: only what moves the film. */
@media (max-height: 400px) {
    .mg-chips,
    .mg-spot,
    .mg-capsule[data-for],
    [class*="control-bar-container-"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"], [data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="level"], [data-mg-part="volume"])[class] {
        display: none !important;
    }

    [class*="player-container-"] .mg-now {
        bottom: var(--ds-space-64);
        width: 70%;
    }

    [class*="player-container-"] [class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
        bottom: var(--ds-space-24);
    }

    [class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="play"][class] {
        width: var(--ds-space-64);
        height: var(--ds-space-64);
    }
}

/* No room beside the card. */
@media (max-width: 880px) {
    .mg-spot,
    .mg-capsule[data-for="tools"],
    [class*="player-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"]) {
        display: none !important;
    }
}

@media (prefers-reduced-motion: reduce) {
    .mg-pause :is(.mg-pause-art, .mg-pause-face),
    .mg-pause-art,
    .mg-pause-face {
        animation: none;
    }
}
`;var vd=420,hd=8,We=null;function kn(e,t){We?.(!0);let a=document.activeElement,o=n("div","mg-peek-veil"),r=n("div","mg-peek");r.setAttribute("role","dialog"),r.setAttribute("aria-modal","true"),r.setAttribute("aria-label",e.name);let s=n("img","mg-peek-art");s.alt="",s.addEventListener("error",()=>s.remove());let i=ve(e);i&&(s.src=i);let d=n("div","mg-peek-body");d.append(n("h2","mg-peek-title",e.name),n("p","mg-peek-facts",$e(e)),n("p","mg-peek-text",e.description??""),Kt(e,"list",()=>We?.(!0))),r.append(s,d),o.append(r),document.body.append(o);let c=t.getBoundingClientRect(),m=r.getBoundingClientRect();r.style.setProperty("--mg-from-x",`${c.x+c.width/2-m.x-m.width/2}px`),r.style.setProperty("--mg-from-y",`${c.y+c.height/2-m.y-m.height/2}px`),r.style.setProperty("--mg-from-scale",String(Math.min(c.width/m.width,1))),o.dataset.open="";let p=h=>{if(h.key==="Escape"||h.key===" "&&!h.target.closest(".mg-peek button"))We?.();else if(h.key==="Tab"){let g=[...r.querySelectorAll("button")],v=g.indexOf(document.activeElement);g[(v+(h.shiftKey?g.length-1:1))%g.length]?.focus()}else return h.stopPropagation();h.preventDefault(),h.stopPropagation()};window.addEventListener("keydown",p,!0),o.addEventListener("click",h=>{h.target===o&&We?.()}),r.querySelector("button")?.focus({preventScroll:!0}),We=(h=!1)=>{if(We=null,window.removeEventListener("keydown",p,!0),a instanceof HTMLElement&&a.isConnected&&a.focus({preventScroll:!0}),h)return o.remove();delete o.dataset.open,o.dataset.closing="",r.addEventListener("animationend",()=>o.remove(),{once:!0}),r.getAnimations().length===0&&o.remove()}}function xn(){let e=0,t={x:0,y:0},a=()=>clearTimeout(e),o=c=>{a();let m=c.button===0&&c.target instanceof Element&&!c.target.closest("button")?c.target.closest(rt):null,p=m&&Et(m);!m||!p||(t={x:c.clientX,y:c.clientY},e=window.setTimeout(()=>{let h=v=>{v.preventDefault(),v.stopImmediatePropagation()};window.addEventListener("click",h,!0);let g=()=>{window.removeEventListener("pointerup",g,!0),window.removeEventListener("pointercancel",g,!0),setTimeout(()=>window.removeEventListener("click",h,!0))};window.addEventListener("pointerup",g,!0),window.addEventListener("pointercancel",g,!0),kn(p,m)},vd))},r=c=>{Math.hypot(c.clientX-t.x,c.clientY-t.y)>hd&&a()},s=c=>{c.target instanceof Element&&c.target.closest(rt)&&c.preventDefault()},i=c=>{if(c.key!==" "||c.repeat||We||!(c.target instanceof Element))return;let m=c.target.closest(rt),p=m&&Et(m);!m||!p||(c.preventDefault(),c.stopPropagation(),kn(p,m))},d=()=>We?.(!0);return document.addEventListener("pointerdown",o,!0),document.addEventListener("pointermove",r,{capture:!0,passive:!0}),document.addEventListener("pointerup",a,!0),document.addEventListener("pointercancel",a,!0),document.addEventListener("dragstart",s,!0),window.addEventListener("keydown",i,!0),window.addEventListener("hashchange",d),()=>{a(),d(),document.removeEventListener("pointerdown",o,!0),document.removeEventListener("pointermove",r,{capture:!0}),document.removeEventListener("pointerup",a,!0),document.removeEventListener("pointercancel",a,!0),document.removeEventListener("dragstart",s,!0),window.removeEventListener("keydown",i,!0),window.removeEventListener("hashchange",d)}}var fd=260,En=document.documentElement,ro=!1;function Mn(){ro||(ro=!0,En.dataset.mgLeaving="",setTimeout(()=>{location.hash=Qt(),setTimeout(()=>{ro=!1,delete En.dataset.mgLeaving},120)},fd))}function bd(e){let t=n("section","mg-choices"),a=n("div","mg-choices-card");for(let o of Ae.filter(r=>r.group===e)){let r=n("div","mg-choice-row"),s=n("div","mg-choice-text");s.append(n("span","",o.label),n("p","",o.description));let i=ee(o.key);if(o.options)r.classList.add("mg-choice-shown"),r.append(s,ua(o,i,d=>be(o.key,d)));else{let d=Cr(o.key,i),c=m=>{d.toggleAttribute("data-on",m),be(o.key,m)};r.append(d,s,Vt(o.label,i,c))}a.append(r)}return t.append(n("h2","mg-choices-title",e),a),t}function wd(){let e=n("div","mg-choices-all"),t=()=>e.replaceChildren(...["Appearance","Titles","Player","Player widgets"].map(bd),a),a=K("Show the introduction",A(u.keyboard),"plain",()=>Ct());return t(),e}function Sn(){let e=[pe(`${F("settings-container")} > ${F("nav-content-container")}`,a=>{let o=n("div","mg-settings-head");return o.append(n("h1","","Settings"),K("Close",A(u.close),"round",Mn)),a.prepend(o),()=>o.remove()}),pe(`${F("settings-container")} ${F("page-container")}`,a=>{let o=wd(),r=()=>{let i=[...document.querySelectorAll(`${F("settings-container")} ${F("group")} > ${F("item")}`)],d=document.querySelector(`${F("settings-content")} > ${F("menu")}`);o.hidden=d?i.findIndex(c=>c.matches(F("selected")))!==0:!location.hash.startsWith("#/settings/interface")};a.prepend(o),r();let s=new MutationObserver(r);return s.observe(a,{childList:!0,subtree:!0}),window.addEventListener("hashchange",r),()=>{s.disconnect(),window.removeEventListener("hashchange",r),o.remove()}})],t=a=>{a.key!=="Escape"||Pe()!=="settings"||document.querySelector(".mg-menu, .mg-palette, .mg-intro")||document.querySelector(F("menu-container"))||document.querySelector(F("modal-dialog-container"))||(a.preventDefault(),a.stopPropagation(),Mn())};return window.addEventListener("keydown",t,!0),()=>{window.removeEventListener("keydown",t,!0),e.forEach(a=>a())}}var Ln=`/* Titles and settings, as sheets over the page. Every value comes from the
   Refract design system (the --ds-* and --mg-* variables). */

/* ---------- The page underneath ----------
 * Stremio keeps it mounted but hidden; show it under the page a sheet stands for.
 * Never under the player: the app makes every page see-through there, and the
 * film would play behind this one. */
html:not([data-mg-route="player"]) .routes-container .route-container:has(+ [data-mg-kind="settings"]):not(:last-child),
html:not([data-mg-plain], [data-mg-route="player"]) .routes-container .route-container:has(+ [data-mg-kind="detail"]):not(:last-child) {
    display: block;
}

html:not([data-mg-plain]) .route-container[data-mg-kind="detail"] {
    display: none;
}

.route-container[data-mg-kind="settings"] {
    z-index: 2 !important;
}

/* ---------- The sheet ---------- */
.mg-sheet-veil {
    position: fixed;
    inset: 0;
    z-index: 900;
    display: grid;
    justify-items: center;
    align-items: end;
    overflow: hidden;
}

.mg-sheet-veil::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--mg-scrim);
    pointer-events: none;
}

.mg-sheet {
    position: relative;
    width: var(--mg-sheet-width);
    height: calc(100vh - var(--ds-space-48));
    overflow: hidden;
    border-radius: var(--ds-radius-32) var(--ds-radius-32) 0 0;
    outline: none;
    background: var(--mg-sheet-fill);
    box-shadow: var(--ds-elevation-shadow-6);
    color: var(--ds-color-text-primary);
}

.mg-sheet-scroll {
    height: 100%;
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    padding-bottom: var(--ds-space-64);
}

.mg-sheet-close {
    position: absolute;
    top: var(--ds-space-32);
    right: var(--ds-space-32);
    z-index: 1;
}

.mg-sheet-art {
    position: relative;
    margin: var(--ds-space-16) var(--ds-space-16) 0;
    aspect-ratio: 16 / 8;
    overflow: hidden;
    border-radius: var(--ds-radius-24);
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
}

.mg-sheet-picture,
.mg-sheet-picture img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-sheet-picture {
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-sheet-picture::after {
    content: "";
    position: absolute;
    inset: 50% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 65%, transparent));
}

.mg-sheet-logo {
    position: absolute;
    left: var(--ds-space-32);
    right: var(--ds-space-32);
    bottom: var(--ds-space-32);
    font: var(--ds-text-headline-md);
}

.mg-sheet-logo img {
    display: block;
    max-width: 50%;
    max-height: calc(var(--ds-space-96) * 1.2);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-sheet-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ds-space-12);
    padding: var(--ds-space-24) var(--ds-space-40) 0;
    overflow: visible;
}

.mg-sheet-facts,
.mg-sheet-cast {
    color: var(--ds-color-text-secondary);
}

.mg-sheet-facts {
    margin-top: var(--ds-space-8);
    font: var(--ds-text-title-sm);
}

.mg-sheet-story,
.mg-sheet-cast {
    font: var(--ds-text-body-md);
}

.mg-sheet .mg-button:not(.mg-primary, .mg-select, .mg-sheet-close) {
    border-color: var(--ds-color-border-default);
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
}

/* ---------- Episodes and sources ---------- */
.mg-sheet-list {
    padding: var(--ds-space-32) var(--ds-space-24) 0;
    overflow: visible;
}

.mg-sheet-list:empty {
    display: none;
}

.mg-list-head {
    display: flex;
    align-items: center;
    gap: var(--ds-space-12);
    min-height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-16);
    margin-bottom: var(--ds-space-8);
    overflow: visible;
}

.mg-list-head h2 {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font: var(--ds-text-title-lg);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-episode,
.mg-source {
    display: flex;
    align-items: center;
    gap: var(--ds-space-20);
    padding: var(--ds-space-12) var(--ds-space-16);
    border-radius: var(--ds-radius-24);
    color: inherit;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-episode {
    content-visibility: auto;
    contain-intrinsic-size: auto calc(var(--ds-space-96) * 1.4);
}

:is(.mg-episode, .mg-source):hover {
    background: var(--mg-tint-hover);
}

.mg-episode-still {
    position: relative;
    flex: none;
    width: 34%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--ds-radius-16);
    background: var(--mg-placeholder);
}

.mg-episode-still img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-episode-still .mg-progress {
    position: absolute;
    inset: auto var(--ds-space-12) var(--ds-space-12);
}

.mg-episode-seen {
    position: absolute;
    top: var(--ds-space-8);
    right: var(--ds-space-8);
    display: grid;
    place-items: center;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    padding: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--mg-action);
    color: var(--ds-color-white);
}

.mg-episode-text,
.mg-source-text {
    flex: 1;
    min-width: 0;
}

:is(.mg-episode-text, .mg-source-text) h3 {
    font: var(--ds-text-title-sm);
}

:is(.mg-episode-text, .mg-source-text) p {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-top: var(--ds-space-4);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
    white-space: pre-line;
}

.mg-source > svg {
    flex: none;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: var(--mg-accent-text);
}

.mg-note {
    padding: var(--ds-space-16);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-md);
}

.mg-note a {
    color: var(--mg-accent-text);
}

/* ---------- A title that fills the window ---------- */
.mg-sheet-veil[data-mg-view="full"] {
    --mg-sheet-width: 100vw;
}

[data-mg-view="full"] .mg-sheet {
    height: 100dvh;
    border-radius: 0;
    background: var(--mg-page);
}

[data-mg-view="full"] .mg-sheet-art {
    height: 82dvh;
    margin: 0;
    aspect-ratio: auto;
    border-radius: 0;
}

/* The picture runs out into the page, under what is written on it. */
[data-mg-view="full"] .mg-sheet-picture::after {
    inset: 20% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--mg-page) 78%, transparent) 62%, var(--mg-page));
}

[data-mg-view="full"] .mg-sheet-logo {
    left: var(--mg-gutter);
    bottom: calc(var(--ds-space-96) * 2.4);
    color: var(--ds-color-text-primary);
}

[data-mg-view="full"] .mg-sheet-logo img {
    max-width: min(50%, calc(var(--ds-space-96) * 5));
    max-height: calc(var(--ds-space-96) * 1.8);
}

[data-mg-view="full"] .mg-sheet-body {
    position: relative;
    margin-top: calc(var(--ds-space-96) * -2.2);
    padding-inline: var(--mg-gutter);
}

[data-mg-view="full"] :is(.mg-sheet-story, .mg-sheet-cast) {
    max-width: 44rem;
}

/* Its rows have room of their own around them, which starts at the gutter. */
[data-mg-view="full"] .mg-sheet-list {
    padding-inline: calc(var(--mg-gutter) - var(--ds-space-16));
}

[data-mg-view="full"] .mg-episodes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 32rem), 1fr));
    column-gap: var(--ds-space-16);
}

/* ---------- Its trailer, in place of the artwork ---------- */
.mg-trailer {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

[data-mg-trailer] > .mg-trailer {
    opacity: 1;
}

.mg-trailer video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-trailer::after {
    content: "";
    position: absolute;
    inset: 40% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 65%, transparent));
}

[data-mg-view="full"] .mg-trailer::after {
    inset: 20% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--mg-page) 78%, transparent) 62%, var(--mg-page));
}

.mg-trailer-sound {
    position: absolute;
    right: var(--ds-space-16);
    bottom: var(--ds-space-16);
    z-index: 1;
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

[data-mg-view="full"] .mg-trailer-sound {
    right: var(--mg-gutter);
    bottom: calc(var(--ds-space-96) * 1.5);
}

/* ---------- Settings: Stremio's page, filling the window ---------- */
[class*="settings-container-"] {
    background: var(--mg-page);
}

[data-mg-route] [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
    inset: 0;
    display: block;
    background: var(--mg-page);
}

.mg-settings-head {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--ds-space-96);
    padding-inline: var(--ds-space-32);
    overflow: visible;
    pointer-events: none;
}

.mg-settings-head > * {
    pointer-events: auto;
}

.mg-settings-head h1 {
    font: var(--ds-text-title-lg);
    letter-spacing: -0.02em;
}

[class*="settings-container-"] [class*="settings-content-"][class*="settings-content-"] {
    height: 100%;
    padding: 0;
    animation: none;
}

/* Every page has its place in the list, however many the app adds. */
[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] {
    display: flex;
    flex: none;
    flex-direction: column;
    box-sizing: border-box;
    width: calc(var(--ds-space-96) * 3);
    max-width: 34vw;
    height: 100%;
    margin: 0;
    padding: var(--ds-space-96) var(--ds-space-16) var(--ds-space-32);
    overflow: hidden auto;
    scrollbar-width: none;
    border-right: var(--ds-border-width-default) solid var(--mg-tint-hover);
    background: var(--mg-tint-hover);
}

[class*="settings-content-"] > [class*="menu-"] > [class*="group-"][class] {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ds-space-2);
    margin: 0 0 var(--ds-space-20);
    padding: 0;
    overflow: visible;
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] > [class*="search-"] {
    margin-bottom: var(--ds-space-24);
}

[class*="settings-content-"] > [class*="menu-"] [class*="label-"]:not([class*="item-label-"]) {
    min-height: 0;
    padding: var(--ds-space-4) var(--ds-space-16);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    letter-spacing: 0;
    text-transform: none;
    opacity: 1;
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] [class*="group-"] > [class*="item-"] {
    flex: none;
    gap: var(--ds-space-12);
    height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-16);
    border-radius: var(--ds-radius-control);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-md);
    opacity: 1;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

[class*="settings-content-"] > [class*="menu-"] [class*="item-"] > svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    opacity: 0.7;
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] [class*="group-"] > [class*="item-"]:hover {
    background: var(--mg-tint-hover);
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] [class*="group-"] > [class*="item-"][class*="selected-"] {
    background: var(--mg-action);
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
}

[class*="settings-content-"] > [class*="menu-"] [class*="item-"][class*="selected-"] > svg {
    opacity: 1;
}

[class*="settings-container-"] [class*="settings-content-"] > [class*="pane-"] {
    padding: var(--ds-space-32) calc(var(--ds-space-80) + var(--ds-space-24)) var(--ds-space-64) var(--ds-space-64);
    scrollbar-width: none;
}

[class*="settings-container-"] [class*="settings-content-"] [class*="pane-"] [class*="page-container-"][class] {
    max-width: calc(var(--ds-space-96) * 8);
    margin: 0 auto;
}

[class*="settings-content-"] [class*="page-"] > [class*="head-"] h1 {
    font: var(--ds-text-headline-sm);
    letter-spacing: -0.02em;
}

[class*="settings-content-"] [class*="card-"]:has(> [class*="row-"]),
.mg-choices-card {
    border-radius: var(--ds-radius-24);
    background: var(--mg-tint-hover);
}

[class*="settings-content-"] [class*="group-"] > [class*="heading-"] h2,
.mg-choices-title {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-title-sm);
}

/* The app's cards and switches, as the others. !important: its cards are styled inline. */
#enhanced [class*="addon-container-"] {
    border-color: transparent !important;
    border-radius: var(--ds-radius-24) !important;
    background: var(--mg-tint-hover) !important;
}

#enhanced .plugin-toggle.checked > [class*="toggle-"] {
    background-color: var(--ds-color-decor-switch-on);
}

/* Ours open the first page. Hidden along with it when the app shows one of its own. */
.mg-choices-all:not([hidden]) {
    display: grid;
    justify-items: start;
    gap: var(--ds-space-24);
    margin: var(--ds-space-48) auto var(--ds-space-32);
    max-width: calc(var(--ds-space-96) * 8);
    overflow: visible;
}

.mg-choices {
    justify-self: stretch;
    overflow: visible;
}

.mg-choices-title {
    padding-bottom: var(--ds-space-8);
}

.mg-choices-card {
    overflow: visible;
}

.mg-choice-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ds-space-24);
    min-height: var(--ds-size-row-lg);
    padding: var(--ds-space-12) var(--ds-space-20);
    overflow: visible;
    font: var(--ds-text-body-md);
}

.mg-choice-text p {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-choice-row + .mg-choice-row {
    border-top: var(--ds-border-width-default) solid var(--mg-tint-hover);
}

.mg-switch {
    flex: none;
    border-radius: var(--ds-radius-full);
    cursor: pointer;
}

/* In a narrow window Stremio shows the list and its pages one at a time, under the title. */
[class*="settings-container-"] [class*="settings-content-"]:not(:has(> [class*="menu-"])) > [class*="pane-"] {
    padding: var(--ds-space-96) var(--ds-space-32) var(--ds-space-32);
}

@media (max-width: 860px) {
    [class*="settings-container-"] [class*="settings-content-"] > [class*="pane-"] {
        padding-inline: var(--ds-space-24);
    }

    [class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] {
        width: calc(var(--ds-space-96) * 2.2);
    }
}

/* ---------- Motion ---------- */
@keyframes mg-rise {
    from { transform: translateY(100%); }
}

@keyframes mg-forward {
    from { opacity: 0; transform: scale(var(--ds-motion-scale-enter-modal)); }
}

@keyframes mg-sink {
    to { transform: translateY(100%); }
}

@keyframes mg-fade-out {
    to { opacity: 0; }
}

.mg-sheet-veil[data-closing] {
    pointer-events: none;
}

.mg-sheet-veil::before {
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-sheet-veil[data-closing]::before {
    animation: mg-fade-out var(--ds-motion-duration-long) var(--ds-motion-easing-hover) forwards;
}

[class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
    animation: mg-forward var(--ds-motion-duration-toast) var(--ds-motion-easing-drawer);
}

.mg-sheet {
    animation: mg-rise var(--ds-motion-duration-drawer) var(--ds-motion-easing-drawer);
}

[data-mg-leaving] [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
    animation: mg-fade-out var(--ds-motion-duration-long) var(--ds-motion-easing-hover) forwards;
}

.mg-sheet-veil[data-closing] .mg-sheet {
    animation: mg-sink var(--ds-motion-duration-long) var(--ds-motion-easing-drawer) forwards;
}

@media (prefers-reduced-motion: reduce) {
    .mg-sheet,
    [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
        animation: mg-fade var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }

    .mg-sheet-veil[data-closing] .mg-sheet,
    [data-mg-leaving] [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
        animation: mg-fade-out var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear) forwards;
    }
}
`;var Tn=`/* The choices in Settings, each shown in a small window. Every value comes
   from the Refract design system (the --ds-* and --mg-* variables). */
.mg-choice-shown {
    flex-direction: column;
    align-items: stretch;
    gap: var(--ds-space-16);
    padding-bottom: var(--ds-space-20);
}

.mg-modes {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: var(--ds-space-20);
    overflow: visible;
}

.mg-mode {
    display: grid;
    gap: var(--ds-space-12);
    justify-items: center;
    padding: 0;
    overflow: visible;
    border: 0;
    border-radius: var(--ds-radius-24);
    background: none;
    color: var(--ds-color-text-secondary);
    cursor: pointer;
}

.mg-mode:focus-visible {
    outline: none;
}

.mg-mode-screen {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    isolation: isolate;
    border-radius: var(--ds-radius-16);
    background: var(--mg-page);
    outline: var(--ds-border-width-default) solid var(--ds-color-border-default);
    transition: outline-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-mode[aria-checked="true"] .mg-mode-screen {
    outline: var(--ds-focus-ring-width) solid var(--mg-action);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-mode:focus-visible .mg-mode-screen {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-mode-name {
    display: flex;
    align-items: center;
    gap: var(--ds-space-6);
    overflow: visible;
    font: var(--ds-text-label-md);
}

.mg-mode-name svg {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
    font: inherit;
}

.mg-mode:not([aria-checked="true"]) .mg-mode-name svg {
    display: none;
}

.mg-mode[aria-checked="true"] {
    color: var(--ds-color-text-primary);
}

.mg-mode-art {
    position: relative;
    overflow: hidden;
    border-radius: var(--ds-radius-6);
    background: var(--mg-placeholder);
}

.mg-mode-art > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-mode-home {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    gap: 5%;
    padding: 4%;
}

.mg-mode-home::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--mg-scrim);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-mode-hero {
    border-radius: var(--ds-radius-8);
}

.mg-mode-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 3%;
}

.mg-mode-cards > .mg-mode-art {
    aspect-ratio: 16 / 9;
}

/* The same rise, at the same speed, as the real thing. */
.mg-mode-title {
    position: absolute;
    inset: 7% 17% 0;
    display: grid;
    grid-template-rows: auto auto auto auto 1fr;
    align-content: start;
    gap: 4%;
    padding: 2%;
    border-radius: var(--ds-radius-12) var(--ds-radius-12) 0 0;
    background: var(--mg-sheet-fill);
    transform: translateY(105%);
    transition: transform var(--ds-motion-duration-drawer) var(--ds-motion-easing-drawer);
}

.mg-modes[data-open] .mg-mode-title {
    transform: none;
}

.mg-modes[data-open] .mg-mode-home::after {
    opacity: 1;
}

.mg-mode-title > .mg-mode-art {
    aspect-ratio: 16 / 8;
}

.mg-mode-title > .mg-mode-art::after {
    content: "";
    position: absolute;
    inset: 40% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 65%, transparent));
}

.mg-mode-logo {
    position: absolute;
    left: 5%;
    bottom: 8%;
    z-index: 1;
    width: 34%;
    color: var(--ds-color-white);
    font: var(--ds-text-label-sm);
    text-align: left;
}

.mg-mode-logo img {
    display: block;
    max-width: 100%;
    max-height: var(--ds-space-32);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-mode-play,
.mg-mode-line {
    position: relative;
    display: block;
    margin-left: 5%;
    border-radius: var(--ds-radius-full);
}

.mg-mode-play {
    width: 18%;
    height: var(--ds-space-8);
    background: var(--mg-action);
}

.mg-mode-line {
    width: 62%;
    height: var(--ds-space-4);
    background: var(--mg-tint-selected);
}

.mg-mode-line + .mg-mode-line {
    width: 44%;
}

.mg-mode-title[data-view="full"] {
    inset: 0;
    padding: 0;
    border-radius: 0;
    background: var(--mg-page);
}

.mg-mode-title[data-view="full"] > .mg-mode-art {
    margin-bottom: -4%;
    aspect-ratio: 16 / 7.4;
    border-radius: 0;
}

.mg-mode-title[data-view="full"] > .mg-mode-art::after {
    inset: 20% 0 0;
    background: linear-gradient(transparent, var(--mg-page));
}

@media (prefers-reduced-motion: reduce) {
    .mg-mode-title,
    .mg-mode-home::after {
        transition: none;
    }
}


/* ---------- Beside a switch ---------- */
.mg-shown {
    flex: none;
    width: calc(var(--ds-space-96) * 1.75);
    overflow: visible;
}

.mg-choice-row > .mg-choice-text {
    flex: 1;
}

.mg-shown .mg-mode-screen {
    border-radius: var(--ds-radius-12);
}

/* Off, the window shows how it is without: nothing opens. */
.mg-shown:not([data-on]) .mg-mode-screen {
    opacity: 0.7;
}

/* ---------- Light, dark, or half of each ---------- */
.mg-mode-look {
    position: absolute;
    inset: 0;
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
}

.mg-mode-look[data-look="light"] {
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
}

.mg-mode-look + .mg-mode-look {
    clip-path: polygon(62% 0, 100% 0, 100% 100%, 38% 100%);
}

.mg-mode-look .mg-mode-home,
.mg-mode-screen > .mg-mode-home:has(+ .mg-mode-bar[data-side="top"]) {
    padding-top: 15%;
}

.mg-mode-screen > .mg-mode-home:has(+ .mg-mode-bar[data-side="side"]) {
    padding-left: 14%;
}

.mg-mode-bar {
    position: absolute;
    z-index: 1;
    display: flex;
    gap: var(--ds-space-4);
    padding: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-neutral-dark-5);
}

/* Outside "Mode", the small bar follows the app's own light or dark. */
.mg-mode-screen > .mg-mode-bar {
    background: color-mix(in srgb, var(--ds-color-text-primary) 18%, var(--ds-color-surface-overlay));
}

.mg-mode-look[data-look="light"] .mg-mode-bar {
    background: var(--ds-color-neutral-light-4);
}

.mg-mode-bar > span {
    width: var(--ds-space-12);
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-neutral-dark-9);
}

.mg-mode-bar > span:first-child {
    background: var(--mg-action);
}

.mg-mode-bar[data-side="top"] {
    top: 5%;
    left: 4%;
}

.mg-mode-bar[data-side="bottom"] {
    bottom: 5%;
    left: 50%;
    translate: -50% 0;
}

.mg-mode-bar[data-side="side"] {
    top: 50%;
    left: 3%;
    flex-direction: column;
    translate: 0 -50%;
}

.mg-mode-bar:not([data-side="top"]) > span {
    width: var(--ds-space-6);
    height: var(--ds-space-6);
}

/* ---------- Home ---------- */
.mg-mode-screen .mg-glow {
    inset: 0;
    display: block;
    height: 100%;
    opacity: 0;
    transition: opacity var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-glow {
    opacity: 1;
}

[data-shows="ambient"] .mg-mode-home {
    padding: 9% 9% 5%;
}

.mg-mode-second {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-mode-second {
    opacity: 1;
}

.mg-mode-dots {
    position: absolute;
    right: var(--ds-space-6);
    bottom: var(--ds-space-6);
    display: flex;
    gap: var(--ds-space-4);
}

.mg-mode-dots > span {
    width: var(--ds-space-4);
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    opacity: 0.45;
}

.mg-shown:not([data-on][data-open]) .mg-mode-dots > :first-child,
.mg-shown[data-on][data-open] .mg-mode-dots > :last-child {
    opacity: 1;
}

.mg-mode-peek {
    position: absolute;
    inset: 12% 24%;
    display: grid;
    grid-template-rows: 1fr auto auto;
    gap: var(--ds-space-4);
    padding: var(--ds-space-4) var(--ds-space-4) var(--ds-space-8);
    border-radius: var(--ds-radius-8);
    background: var(--ds-color-surface-overlay);
    opacity: 0;
    transform: translate(-12%, 34%) scale(0.4);
    transition:
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-shown[data-on][data-open] .mg-mode-peek {
    opacity: 1;
    transform: none;
}

/* Only what opens over Home dims it. */
.mg-shown .mg-mode-home::after,
.mg-mode-screen > .mg-mode-home:last-child::after,
.mg-mode-look .mg-mode-home::after,
.mg-mode-home:has(+ .mg-mode-bar)::after {
    content: none;
}

/* ---------- The player ---------- */
.mg-mode-film {
    position: absolute;
    inset: 0;
    overflow: hidden;
    color: var(--ds-color-white);
}

.mg-mode-film > .mg-mode-art {
    position: absolute;
    inset: 0;
    border-radius: 0;
}

.mg-mode-film svg {
    width: var(--ds-space-12);
    height: var(--ds-space-12);
}

.mg-mode-track {
    position: relative;
    display: block;
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 35%, transparent);
}

.mg-mode-film > .mg-mode-track {
    position: absolute;
    inset: auto 7% 9%;
}

/* What has played: a full line, held back to where the film is. */
.mg-mode-track {
    overflow: hidden;
}

.mg-mode-head {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--ds-color-white);
    transform: translateX(-66%);
    transition: transform var(--ds-motion-duration-drawer) var(--ds-motion-easing-drawer);
}

.mg-mode-card,
.mg-mode-tile,
.mg-mode-widget {
    position: absolute;
    border-radius: var(--ds-radius-8);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 72%, transparent);
}

.mg-mode-card {
    inset: 34% 31%;
    display: grid;
    gap: var(--ds-space-4);
    align-content: center;
    padding: var(--ds-space-4) var(--ds-space-8);
}

.mg-mode-keys {
    display: flex;
    justify-content: space-between;
}

.mg-mode-tile {
    top: 34%;
    width: 12%;
    height: 32%;
}

.mg-mode-one { left: 3%; }
.mg-mode-two { left: 17%; }
.mg-mode-three { right: 17%; }
.mg-mode-four { right: 3%; }

[data-shows="widgetsPlaying"] .mg-mode-tile {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-shows="widgetsPlaying"][data-on][data-open] .mg-mode-tile {
    opacity: 1;
}

.mg-mode-foot {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    padding: var(--ds-space-24) var(--ds-space-12) var(--ds-space-12);
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 78%, transparent));
}

.mg-mode-foot > .mg-mode-track {
    flex: 1;
}

/* The intro is the yellow stretch; the button takes the film past it. */
.mg-mode-track[data-skip]:not([data-skip="off"])::before {
    content: "";
    position: absolute;
    inset: 0 60% 0 12%;
    z-index: 1;
    background: var(--ds-color-bg-warning-bold);
}

.mg-mode-track[data-skip] .mg-mode-head {
    transform: translateX(-88%);
}

[data-open] .mg-mode-track[data-skip="button"] .mg-mode-head {
    transform: translateX(-80%);
}

[data-open] .mg-mode-track[data-skip="auto"] .mg-mode-head {
    transform: translateX(-58%);
}

.mg-mode-skip {
    position: absolute;
    right: 7%;
    bottom: 20%;
    padding: var(--ds-space-4) var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
    font: var(--ds-text-label-sm);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-open] .mg-mode-skip {
    opacity: 1;
}

/* A trailer: the picture comes alive. */
.mg-mode-trailer > .mg-mode-art {
    transition: transform calc(var(--ds-motion-duration-reveal) * 5) var(--ds-motion-easing-linear);
}

.mg-mode-trailer > :not(.mg-mode-art) {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-mode-trailer > .mg-mode-art {
    transform: scale(1.18) translateX(-4%);
}

.mg-shown[data-on][data-open] .mg-mode-trailer > :not(.mg-mode-art) {
    opacity: 1;
}

.mg-mode-corner {
    position: absolute;
    top: 9%;
    right: 7%;
}

.mg-mode-paused {
    position: absolute;
    inset: 0;
    display: grid;
    gap: var(--ds-space-6);
    align-content: end;
    padding: 9% 7%;
    background: var(--ds-color-overlay-scrim);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-mode-paused {
    opacity: 1;
}

.mg-mode-paused .mg-mode-logo {
    position: static;
}

.mg-mode-paused .mg-mode-line {
    margin: 0;
    background: color-mix(in srgb, var(--ds-color-white) 55%, transparent);
}

.mg-mode-widget {
    inset: 12% 24%;
    display: grid;
    align-content: center;
    padding: var(--ds-space-8);
    overflow: hidden;
    font: var(--ds-text-label-sm);
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-mode-widget > span {
    overflow: hidden;
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-mode-widget > .mg-mode-big {
    font: var(--ds-text-title-lg);
}

.mg-shown:not([data-on]) .mg-mode-widget {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .mg-mode-screen * {
        transition: none;
    }
}

/* ---------- Faces ---------- */
.mg-mode-people {
    position: absolute;
    inset: auto 0 14%;
    display: flex;
    gap: var(--ds-space-8);
    justify-content: center;
}

.mg-mode-people > * {
    width: 14%;
    aspect-ratio: 1;
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 70%, transparent);
}
`;var An=["4K","1080p","720p","SD"],xd=[["Remux",/\bremux\b/i],["BluRay",/\b(blu-?ray|bdrip|brrip)\b/i],["WEB",/\bweb(-?(dl|rip))?\b/i],["Dolby Vision",/\b(dv|dovi|dolby.?vision)\b/i],["HDR10+",/\bhdr10(\+|plus)/i],["HDR",/\bhdr(10)?\b(?!\+)/i],["H.265",/\b(hevc|[xh].?265)\b/i],["H.264",/\b(avc|[xh].?264)\b/i],["AV1",/\bav1\b/i],["Atmos",/\batmos\b/i],["TrueHD",/\btrue-?hd\b/i],["DTS-HD",/\bdts.?(hd|x)\b/i],["7.1",/\b7\.1\b/],["5.1",/\b(5\.1|ddp?5\.1)\b/i],["Cached",/⚡|\[(rd|ad|tb|pm|dl)\+\]/i]];function Pn(e){let t=[e.name,e.title,e.description].filter(Boolean).join(`
`),a=/\b(2160p?|4k|uhd)\b/i.test(t)?"4K":/\b1080[pi]?\b/i.test(t)?"1080p":/\b720p?\b/i.test(t)?"720p":/\b(480|576|360)p\b|\bsd\b|dvdrip/i.test(t)?"SD":void 0,o=t.match(/(?:👤|👥|🌱|seed(?:er)?s?:?)\s*(\d+)/iu)?.[1];return{quality:a,badges:xd.filter(([,r])=>r.test(t)).map(([r])=>r).filter((r,s,i)=>r!=="HDR"||!i.includes("HDR10+")),size:t.match(/\b(\d+(?:[.,]\d+)?\s?[GM]i?B)\b/i)?.[1],seeders:o===void 0?void 0:Number(o),flags:[...new Set(t.match(/[\u{1F1E6}-\u{1F1FF}]{2}/gu)??[])].slice(0,5).join(" "),poor:/\b(cam|hdcam|telesync|hdts|ts|telecine|scr)\b/i.test(t.replace(/\n/g," ")),line:(e.description||e.title||"").split(`
`).find(r=>r.trim())??""}}function Cn(e){let a=screen.height*devicePixelRatio>=1800?["4K","1080p","720p",void 0,"SD"]:["1080p","4K","720p",void 0,"SD"],o=r=>a.indexOf(r.quality)+(r.poor?20:0)+(r.seeders!==void 0&&r.seeders<3&&!r.badges.includes("Cached")?10:0);return e.reduce((r,s,i)=>o(s)<o(e[r])?i:r,0)}var so="mgPlain";function io(){let[,e,t,a]=location.hash.match(/^#\/detail\/([^/?]+)\/([^/?]+)(?:\/([^/?]+))?/)??[];return e&&t?{type:decodeURIComponent(e),id:decodeURIComponent(t),video:a?decodeURIComponent(a):null}:null}var Ed=e=>e===0?"Specials":`Season ${e}`,Hn=e=>e?new Date(e).toLocaleDateString(void 0,{day:"numeric",month:"short",year:"numeric"}):"",zt=e=>e.season!=null&&e.episode!=null?`S${e.season}E${e.episode}`:"";function no(e){let t=e.released?new Date(e.released):null;if(t?t.getTime()<=Date.now():!e.upcoming)return"";if(!t||Number.isNaN(t.getTime()))return"Coming up";let a=r=>new Date(r.getFullYear(),r.getMonth(),r.getDate()).getTime(),o=Math.round((a(t)-a(new Date))/864e5);return o===0?`Today, ${t.toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"})}`:o===1?"Tomorrow":o<7?t.toLocaleDateString(void 0,{weekday:"long"}):Hn(e.released)}function Md(e){let t=[...document.querySelectorAll('.route-container a[href*="#/player/"]')].find(a=>a.getAttribute("href")===e);t?t.click():location.hash=e}var et=null;function Sd(e){let t=document.activeElement,a=n("div","mg-sheet-veil");a.dataset.mgView=ee("titleView");let o=n("div","mg-sheet mg-title-sheet");o.setAttribute("role","dialog"),o.setAttribute("aria-modal","true"),o.tabIndex=-1;let r=n("div","mg-sheet-scroll"),s=n("div","mg-sheet-art mg-loading"),i=n("div","mg-sheet-body"),d=n("section","mg-sheet-list"),c=K("Close",A(u.close),"round",()=>et?.());c.classList.add("mg-sheet-close"),r.append(s,i,d),o.append(r,c),a.append(o),document.body.append(a),o.focus({preventScroll:!0});let m=!1,p=null,h=null,g="",v="",f=null,T="",H,_,M,I=()=>{},L=(l,b)=>{o.setAttribute("aria-label",l.name),s.classList.remove("mg-loading"),s.querySelector(".mg-sheet-picture")||s.replaceChildren(ye(l,"mg-sheet-picture","full"),ge(l,"h1","mg-sheet-logo"));let E=n("div","mg-actions"),N=l.type==="series"?R(l,b.libraryItem?.state?.video_id):void 0,$=M?.deepLinks?.player,W=l.videos?.find(J=>J.id===b.libraryItem?.state?.video_id),q=!!M?.progress;$?E.append(K(`Resume${W&&zt(W)?` ${zt(W)}`:""}`,A(u.play,!0),"primary",()=>location.hash=$)):N?E.append(K([q?"Resume":"Play",zt(N)].filter(Boolean).join(" "),A(u.play,!0),"primary",()=>{N.deepLinks?.metaDetailsStreams&&io()?.video!==N.id&&(location.hash=N.deepLinks.metaDetailsStreams),k()})):E.append(K(q?"Resume":"Play",A(u.play,!0),"primary",()=>k())),E.append(Mt(l));let B=K("More",A(u.more),"round",()=>Fe(B,P(l)));B.setAttribute("aria-haspopup","menu"),E.append(B);let oe=l.videos?.find(J=>J.season!==0&&no(J)),ae=$e({...l,links:l.links?.filter(J=>J.category!=="imdb")}),te=Be(l,"Cast").slice(0,4);i.replaceChildren(E,n("p","mg-sheet-facts",ae),H??=da(l)),oe&&i.append(n("p","mg-sheet-next",`Next episode: ${[zt(oe),no(oe)].filter(Boolean).join(" \xB7 ")}`)),i.append(n("p","mg-sheet-story",l.description??"")),ee("people")?i.append(_??=gr(l,J=>f=ur(o,J))):te.length&&i.append(n("p","mg-sheet-cast",`With ${te.join(", ")}`))},k=()=>{let l=r.scrollTop,b=d.getBoundingClientRect().top-r.getBoundingClientRect().top;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return void(r.scrollTop=l+b);let E=performance.now(),N=$=>{let W=Math.min(1,Math.max(0,$-E)/500);r.scrollTop=l+b*(1-(1-W)**4),W<1&&requestAnimationFrame(N)};requestAnimationFrame(N)},P=l=>{let b=l.trailerStreams?.[0]?.deepLinks?.player,E=l.links?.find(N=>N.category==="share")?.url;return[...b?[{label:"Watch the trailer",glyph:u.play,run:()=>void(location.hash=b)}]:[],{label:l.watched?"Mark as not watched":"Mark as watched",glyph:u.check,run:()=>void at("MetaDetails",{action:"MarkAsWatched",args:!l.watched},"meta_details")},...E?[{label:"Copy link",glyph:u.out,run:()=>void navigator.clipboard.writeText(E)}]:[],{label:"Stremio's own page",glyph:u.info,run:()=>{document.documentElement.dataset[so]="",et?.(!1)}}]},R=(l,b)=>{let E=(l.videos??[]).filter($=>!$.upcoming),N=E.filter($=>$.season!==0);return N.find($=>$.id===b&&!$.watched)??N.find($=>$.progress)??N.find($=>!$.watched)??N[0]??E[0]??l.videos?.[0]},j=(l,b,E,N)=>{let $=n("div","mg-list-head");E&&$.append(K("All episodes",A(u.back),"round",()=>location.hash=E));let W=n("div","mg-list-words");return W.append(n("h2","",l)),N&&W.append(n("p","",N)),$.append(W),b&&$.append(b),$},D=l=>{let b=l.videos??[],E=[...new Set(b.map(q=>q.season??0))].sort((q,B)=>(q||1/0)-(B||1/0));h??=R(l)?.season??E[0]??null;let N=E.length>1?za("Season",E.map(q=>({value:String(q),label:Ed(q)})),String(h),q=>{h=Number(q),W()}):void 0,$=n("div","mg-episodes"),W=()=>{let q=E.length>1?b.filter(B=>(B.season??0)===h):b;$.replaceChildren(...q.map(B=>{let oe=n("a","mg-episode");B.deepLinks?.metaDetailsStreams&&(oe.href=B.deepLinks.metaDetailsStreams);let ae=n("div","mg-episode-still"),te=Se(B.thumbnail,"");if(te.loading="lazy",ae.append(te),B.progress){let ne=n("span","mg-progress");ne.style.setProperty("--mg-progress",`${B.progress}%`),ae.append(ne)}else if(B.watched){let ne=n("span","mg-episode-seen");ne.title="Watched",ne.append(A(u.check)),ae.append(ne)}let J=n("div","mg-episode-text"),re=no(B);return re&&(oe.dataset.coming="",ae.append(n("span","mg-episode-when",re))),J.append(n("h3","",B.episode!=null?`${B.episode}. ${B.title}`:B.title),n("p","",B.overview||(re?"Not out yet by its date. Sources can be there sooner.":Hn(B.released)))),oe.append(ae,J),oe}))};W(),d.replaceChildren(j("Episodes",N),$)},Y=(l,b,E)=>{let N=l.videos?.find(V=>V.id===E),$=b.streams.filter(V=>V.content?.type==="Ready"&&V.content.content?.length),W=b.streams.some(V=>!V.content||V.content.type==="Loading"),q=[...new Set($.map(V=>V.addon.manifest.name))];q.includes(g)||(g="");let B=q.length>1?za("Source",[{value:"",label:"All sources"},...q.map(V=>({value:V,label:V}))],g,V=>{g=V,Y(l,b,E)}):void 0,oe=N&&l.type==="series"?[zt(N),N.title].filter(Boolean).join(" \xB7 "):"Sources",ae=l.type==="series"&&(l.videos?.length??0)>1?l.deepLinks?.metaDetailsVideos??void 0:void 0,te=n("div","mg-sources"),J=$.filter(V=>!g||V.addon.manifest.name===g).flatMap(V=>(V.content?.content??[]).map(de=>({stream:de,from:V.addon.manifest.name,facts:Pn(de)}))),re=An.filter(V=>J.some(de=>de.facts.quality===V));v&&!re.includes(v)&&(v="");let ne=J.filter(V=>!v||V.facts.quality===v),he=ne.filter(V=>V.stream.deepLinks?.player&&!V.stream.deepLinks.externalPlayer?.web),Ie=he.length>1&&he.some(V=>V.facts.quality)?he[Cn(he.map(V=>V.facts))]:null,ke=({stream:V,from:de,facts:se},xe=!1)=>{let ie=V.deepLinks?.externalPlayer?.web,ze=V.deepLinks?.player,fe=n("a","mg-source");fe.toggleAttribute("data-best",xe);let Oe=n("div","mg-source-text");if(se.quality){let Ne=n("div","mg-source-badges");Ne.append(...se.badges.map(y=>n("span","",y))),se.flags&&Ne.append(n("span","mg-source-flags",se.flags)),Oe.append(Ne,n("p","",[de,se.line].filter(Boolean).join(" \xB7 "))),Oe.title=V.description||V.title||"",fe.append(n("strong","mg-source-quality",se.quality),Oe);let wt=n("div","mg-source-end");se.size&&wt.append(n("span","",se.size)),se.seeders!==void 0&&wt.append(n("span","",`${se.seeders} ${se.seeders===1?"seeder":"seeders"}`)),fe.append(wt)}else Oe.append(n("h3","",V.name||de),n("p","",V.description||V.title||"")),fe.append(Oe);return fe.append(A(ie?u.out:u.play,!ie)),ie?(fe.href=ie,fe.target="_blank",fe.rel="noreferrer"):ze&&(fe.href=ze,fe.addEventListener("click",Ne=>{Ne.preventDefault(),Md(ze)})),fe};if(re.length>1){let V=n("div","mg-segments");V.setAttribute("role","group"),V.setAttribute("aria-label","Quality"),V.append(...["",...re].map(de=>{let se=n("button","mg-segment",de||"All");return se.type="button",se.classList.toggle("selected",de===v),se.setAttribute("aria-pressed",String(de===v)),se.addEventListener("click",()=>{v=de,Y(l,b,E),d.querySelector(".mg-segment.selected")?.focus({preventScroll:!0})}),se})),te.append(V)}if(Ie&&te.append(n("h3","mg-source-heading","Best match"),ke(Ie,!0),n("h3","mg-source-heading","Other sources")),te.append(...ne.filter(V=>V!==Ie).map(V=>ke(V))),W)te.append(n("p","mg-note","Looking for sources\u2026"));else if($.length===0){let V=n("p","mg-note","None of your add-ons has a source for this. "),de=n("a","","Find more add-ons");de.href="#/addons",V.append(de),te.append(V)}let qe=J.length>1?`${J.length} sources`:"";d.replaceChildren(j(oe,B,ae,qe),te)},G=async()=>{let l=io();if(m||!l)return;let b=await Io().catch(()=>{});if(m||!b||b.selected?.metaPath?.id!==l.id)return;let E=b.metaItem?.content;if(E?.type==="Err"){s.classList.remove("mg-loading"),i.replaceChildren(n("p","mg-note","None of your add-ons knows this title."));return}if(E?.type!=="Ready"||!E.content)return;let N=!p;p=E.content,N&&ee("trailers")&&(I=hr(s,p.type,p.id)),N&&(M=(await it().catch(()=>[])).find(B=>B.id===l.id));let $=JSON.stringify([p.id,p.inLibrary,p.watched,M?.deepLinks?.player]);$!==T&&(T=$,L(p,b)),l.video!==e.video&&(e=l,f?.());let W=l.video??(p.videos?.length?null:p.id),q=JSON.stringify(W?[W,b.streams.map(B=>[B.content?.type,B.content?.type==="Ready"?B.content.content?.length:0])]:[p.id,(p.videos??[]).map(B=>[B.watched,B.progress])]);d.dataset.key!==q&&(d.dataset.key=q,W?Y(p,b,W):D(p))},Q=ot(["meta_details"],()=>void G());G();let w=window.setInterval(()=>void G(),1500),x=l=>{if(!document.querySelector(".mg-menu, .mg-palette, .mg-intro")){if(l.key==="Escape")l.preventDefault(),l.stopPropagation(),o.querySelector(".mg-person-page:not([data-closing])")?f?.():et?.();else if(l.key==="Tab"){let E=[...(o.querySelector(".mg-person-page:not([data-closing])")??o).querySelectorAll("button, a[href]")],N=E.length-1,$=E.indexOf(document.activeElement);(l.shiftKey?$<=0:$===N)&&(l.preventDefault(),E[l.shiftKey?N:0]?.focus())}}};window.addEventListener("keydown",x,!0),a.addEventListener("click",l=>{l.target===a&&et?.()});let z=!1,C=()=>{if(z)return;z=!0,m=!0,Q(),clearInterval(w),I(),Ia(!0),window.removeEventListener("keydown",x,!0),a.dataset.closing="";let l=()=>a.remove();o.addEventListener("animationend",b=>b.target===o&&l()),window.setTimeout(l,600),t instanceof HTMLElement&&t.isConnected&&t.focus({preventScroll:!0})};return et=(l=!0)=>{et=null,C(),l&&(location.hash=Qt())},C}var bt=null;function $n(){let e=Pe()==="detail"?io():null;e||delete document.documentElement.dataset[so];let t=so in document.documentElement.dataset;bt&&(bt.id!==e?.id||t)&&(bt.vanish(),bt=null,et=null),e&&!t&&!bt&&(bt={id:e.id,vanish:Sd(e)})}var Ld=260,Td=matchMedia("(prefers-reduced-motion: reduce)");function Rn(){return pe(F("toasts-container"),e=>{let t=new Map,a=()=>{t.clear();for(let r of e.children){if(!(r instanceof HTMLElement))continue;let s=e.getBoundingClientRect();t.set(r,new DOMRect(s.x+r.offsetLeft-e.scrollLeft,s.y+r.offsetTop-e.scrollTop,r.offsetWidth,r.offsetHeight))}},o=new MutationObserver(r=>{let s=new Map(t);for(let i of r.flatMap(d=>[...d.removedNodes])){let d=i instanceof HTMLElement?s.get(i):void 0;!(i instanceof HTMLElement)||!d||i.isConnected||(i.style.cssText=`position:fixed;left:${d.x}px;top:${d.y}px;width:${d.width+1}px;box-sizing:border-box;margin:0;transition:none`,i.inert=!0,document.body.append(i),i.offsetWidth,i.style.transition="",i.dataset.mgLeaving="",setTimeout(()=>i.remove(),Ld))}if(a(),!Td.matches)for(let[i,d]of t){let c=(s.get(i)?.y??d.y)-d.y;c&&i.animate([{translate:`0 ${c}px`},{translate:"0 0"}],{duration:400,easing:"cubic-bezier(0.23, 1, 0.32, 1)"})}});return o.observe(e,{childList:!0}),a(),()=>o.disconnect()})}var Ad=350,Pd=120,lo=10,xa=8,In="[data-mg-tip]",Cd=e=>e.closest("[data-mg-side]")?.dataset.mgSide??"below";function zn(){let e=n("div","mg-tip");e.setAttribute("aria-hidden","true");let t=null,a=null,o=0,r={x:0,y:0},s=m=>{clearTimeout(o);let p=matchMedia("(prefers-reduced-motion: reduce)").matches,h=e.hasAttribute("data-on"),g=n("span","mg-tip-text",m.dataset.mgTip);m.dataset.mgKeys&&g.append(n("kbd","",m.dataset.mgKeys)),e.isConnected||document.body.append(e),e.append(g);let v=m.getBoundingClientRect(),{offsetWidth:f,offsetHeight:T}=g,H=Cd(m),_=H==="right"?v.right+lo:v.left+v.width/2-f/2,M=H==="right"?v.top+v.height/2-T/2:H==="above"?v.top-lo-T:v.bottom+lo,I={x:Math.round(Math.max(xa,Math.min(_,innerWidth-f-xa))),y:Math.round(Math.max(xa,Math.min(M,innerHeight-T-xa)))};e.toggleAttribute("data-moving",h&&!p),e.style.width=`${f}px`,e.style.height=`${T}px`,e.style.transform=`translate(${I.x}px, ${I.y}px)`,e.dataset.on="";let L=a;if(h&&!p&&L){let k=H==="right"?I.y>=r.y:I.x>=r.x,P={duration:320,easing:"cubic-bezier(0.32, 0.72, 0, 1)",fill:"both"},R=k?100:-100;g.animate([{transform:`translateY(${R}%)`,opacity:0},{transform:"none",opacity:1}],P),L.animate([{transform:"none",opacity:1},{transform:`translateY(${-R}%)`,opacity:0}],P).finished.then(()=>L.remove(),()=>L.remove())}else L?.remove();a=g,r=I,t=m},i=()=>{clearTimeout(o),t=null,delete e.dataset.on},d=m=>{if(m.pointerType==="touch")return;let p=m.target instanceof Element?m.target.closest(In):null;if(p===t)return clearTimeout(o);clearTimeout(o),p?t?s(p):o=window.setTimeout(()=>p.isConnected&&s(p),Ad):t?o=window.setTimeout(i,Pd):o=0},c=m=>{let p=m.target instanceof Element?m.target.closest(In):null;p?.matches(":focus-visible")&&s(p)};return window.addEventListener("pointerover",d,{passive:!0}),window.addEventListener("focusin",c),window.addEventListener("focusout",i),window.addEventListener("pointerdown",i,{capture:!0,passive:!0}),window.addEventListener("hashchange",i),document.documentElement.addEventListener("pointerleave",i),()=>{window.removeEventListener("pointerover",d),window.removeEventListener("focusin",c),window.removeEventListener("focusout",i),window.removeEventListener("pointerdown",i,!0),window.removeEventListener("hashchange",i),document.documentElement.removeEventListener("pointerleave",i),i(),e.remove()}}var On=`/* What a title is and who is in it: details on hover, ratings, the cast, a
   person's page and the sources; and toasts. Every value comes from the Refract
   design system (the --ds-* and --mg-* variables). */

/* ---------- Pictures arriving ---------- */
[data-mg-fresh] {
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

:is(.mg-card-logo, .mg-hero-logo, .mg-sheet-logo) img {
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

/* ---------- Details on hover ---------- */
.mg-hover {
    position: fixed;
    z-index: 950;
    width: min(calc(var(--ds-space-96) * 3.9), calc(100vw - 2 * var(--ds-space-16)));
    padding: var(--ds-space-8);
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-28);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
    animation: mg-hover-in var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-hover[data-closing] {
    pointer-events: none;
    animation: mg-hover-out var(--ds-motion-duration-medium) var(--ds-motion-easing-exit) forwards;
}

@keyframes mg-hover-in {
    from {
        opacity: 0;
        transform: scale(var(--mg-from-scale));
    }
}

@keyframes mg-hover-out {
    to {
        opacity: 0;
        transform: scale(var(--ds-motion-scale-enter));
    }
}

.mg-hover-art {
    position: relative;
    display: block;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--ds-radius-20);
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
}

.mg-hover-picture,
.mg-hover-picture img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-hover-picture::after {
    content: "";
    position: absolute;
    inset: 40% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent));
}

.mg-hover-logo {
    position: absolute;
    inset: auto var(--ds-space-16) var(--ds-space-16);
    font: var(--ds-text-title-lg);
}

.mg-hover-logo img {
    display: block;
    max-width: 66%;
    max-height: var(--ds-space-64);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-hover-body {
    display: grid;
    gap: var(--ds-space-8);
    padding: var(--ds-space-12) var(--ds-space-8) var(--ds-space-8);
    overflow: visible;
}

.mg-hover-facts {
    font: var(--ds-text-label-lg);
}

.mg-hover-story {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-hover .mg-actions {
    flex-wrap: nowrap;
    gap: var(--ds-space-8);
    margin-top: var(--ds-space-4);
}

/* Glass on glass would be mud: on the panel its buttons are a tint. */
:is(.mg-hover, .mg-peek) .mg-button:not(.mg-primary) {
    border-color: transparent;
    background: var(--mg-tint-hover);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
}

.mg-hover .mg-round {
    margin-left: auto;
}

/* ---------- Ratings ---------- */
.mg-ratings {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-ratings:empty {
    display: none;
}

.mg-rating {
    display: inline-flex;
    gap: var(--ds-space-6);
    align-items: center;
    min-height: var(--ds-space-32);
    padding-inline: var(--ds-space-8) var(--ds-space-12);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    white-space: nowrap;
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-rating:hover {
    background: var(--mg-tint-selected);
}

.mg-rating strong {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    font-variant-numeric: tabular-nums;
}

.mg-rating svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    color: var(--ds-color-text-warning);
}

.mg-rating[data-source="Rotten Tomatoes"] svg {
    color: var(--ds-color-text-danger);
}

.mg-rating[data-source="Metacritic"] svg {
    color: var(--ds-color-text-success);
}

.mg-rating[data-source="TVmaze"] svg {
    color: var(--ds-color-text-info);
}

/* In the small card the mark says whose it is; the name is still read out. */
.mg-hover .mg-rating > span {
    display: none;
}

.mg-hover .mg-rating {
    min-height: var(--ds-size-target-pointer);
    padding-inline: var(--ds-space-6) var(--ds-space-8);
}

/* ---------- The cast ---------- */
.mg-cast {
    margin-top: var(--ds-space-16);
    overflow: visible;
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-cast h2,
.mg-person-work h2 {
    font: var(--ds-text-title-lg);
}

.mg-cast-list {
    display: flex;
    gap: var(--ds-space-8);
    margin-inline: calc(-1 * var(--ds-space-8));
    padding-block: var(--ds-space-12);
    overflow: auto hidden;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
}

.mg-person {
    display: grid;
    flex: none;
    gap: var(--ds-space-2);
    justify-items: center;
    align-content: start;
    width: calc(var(--ds-space-96) + var(--ds-space-24));
    padding: var(--ds-space-8);
    border: 0;
    border-radius: var(--ds-radius-20);
    background: transparent;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    text-align: center;
    cursor: pointer;
    transition:
        background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        scale var(--ds-motion-duration-micro) var(--ds-motion-easing-hover);
}

.mg-person:hover {
    background: var(--mg-tint-hover);
}

.mg-person:active {
    scale: var(--ds-motion-scale-press);
}

.mg-person strong {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
}

.mg-person > :is(strong, span:last-child) {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    max-width: 100%;
    overflow: hidden;
}

.mg-person-face {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: var(--ds-space-80);
    height: var(--ds-space-80);
    margin-bottom: var(--ds-space-6);
    overflow: hidden;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-selected);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-title-lg);
}

.mg-person-face img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 15%;
}

/* ---------- One person ---------- */
.mg-person-page {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: hidden;
    border-radius: inherit;
    background: var(--mg-sheet-fill);
    animation: mg-person-in var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

[data-mg-view="full"] .mg-person-page {
    background: var(--mg-page);
}

.mg-person-page[data-closing] {
    pointer-events: none;
    animation: mg-person-out var(--ds-motion-duration-long) var(--ds-motion-easing-exit) forwards;
}

@keyframes mg-person-in {
    from {
        opacity: 0;
        transform: translateX(var(--ds-space-48));
    }
}

@keyframes mg-person-out {
    to {
        opacity: 0;
        transform: translateX(var(--ds-space-48));
    }
}

.mg-person-back {
    position: absolute;
    top: var(--ds-space-32);
    left: var(--ds-space-32);
}

.mg-person-head {
    display: flex;
    gap: var(--ds-space-32);
    align-items: flex-start;
    max-width: calc(var(--ds-space-96) * 10);
    margin-inline: auto;
    padding: calc(var(--ds-space-96) + var(--ds-space-8)) var(--ds-space-40) var(--ds-space-32);
}

.mg-person-head .mg-person-face {
    width: calc(var(--ds-space-96) * 2);
    height: calc(var(--ds-space-96) * 2.6);
    border-radius: var(--ds-radius-28);
    font: var(--ds-text-display-lg);
}

.mg-person-text {
    display: grid;
    gap: var(--ds-space-8);
    justify-items: start;
    min-width: 0;
    overflow: visible;
}

.mg-person-text h1 {
    font: var(--ds-text-headline-md);
    letter-spacing: -0.02em;
}

.mg-person-known {
    font: var(--ds-text-title-sm);
}

.mg-person-story {
    max-width: 44rem;
    font: var(--ds-text-body-md);
}

.mg-person-facts {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-person-text .mg-button {
    margin-top: var(--ds-space-8);
}

.mg-person-work {
    max-width: calc(var(--ds-space-96) * 10);
    margin-inline: auto;
    padding-inline: var(--ds-space-40);
}

.mg-posters {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(calc(var(--ds-space-96) * 1.4), 1fr));
    gap: var(--ds-space-20) var(--ds-space-16);
    padding-block: var(--ds-space-16) var(--ds-space-32);
    overflow: visible;
}

.mg-poster {
    display: grid;
    gap: var(--ds-space-2);
    align-content: start;
    border-radius: var(--ds-radius-16);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
}

.mg-poster strong {
    overflow: hidden;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-poster-art {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 2 / 3;
    margin-bottom: var(--ds-space-4);
    padding: var(--ds-space-8);
    overflow: hidden;
    border-radius: inherit;
    background: var(--mg-tint-hover);
    text-align: center;
}

.mg-poster-art img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: scale var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-poster:hover img {
    scale: 1.04;
}

:is(.mg-rating, .mg-person, .mg-poster, .mg-hover-art, .mg-segment):focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: calc(-1 * var(--ds-focus-ring-width));
}

@media (max-width: 720px) {
    .mg-person-head {
        flex-direction: column;
    }
}

/* ---------- Episodes to come ---------- */
.mg-episode-when {
    position: absolute;
    inset: auto auto var(--ds-space-8) var(--ds-space-8);
    padding: var(--ds-space-4) var(--ds-space-12);
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent);
    color: var(--ds-color-white);
    font: var(--ds-text-label-md);
}

[data-coming] .mg-episode-still img {
    opacity: 0.6;
}

.mg-sheet-next {
    color: var(--mg-accent-text);
    font: var(--ds-text-title-sm);
}

/* ---------- Sources ---------- */
.mg-list-words {
    flex: 1;
    min-width: 0;
}

.mg-list-words p {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-segments {
    position: relative;
    display: flex;
    width: fit-content;
    margin: 0 var(--ds-space-16) var(--ds-space-8);
    padding: var(--ds-space-4);
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-hover);
}

.mg-segment {
    height: var(--ds-space-32);
    padding-inline: var(--ds-space-16);
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    cursor: pointer;
}

.mg-segment.selected {
    background: var(--mg-tint-selected);
}

.mg-source-heading {
    padding: var(--ds-space-16) var(--ds-space-16) var(--ds-space-8);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-lg);
}

.mg-source {
    content-visibility: auto;
    contain-intrinsic-size: auto var(--ds-space-80);
}

.mg-source-quality {
    flex: none;
    width: var(--ds-space-80);
    font: var(--ds-text-title-lg);
    font-variant-numeric: tabular-nums;
}

.mg-source-badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-4) var(--ds-space-6);
    align-items: center;
}

.mg-source-badges > span:not(.mg-source-flags) {
    padding: var(--ds-space-2) var(--ds-space-8);
    border-radius: var(--ds-radius-8);
    background: var(--mg-tint-selected);
    font: var(--ds-text-label-sm);
}

.mg-source .mg-source-badges + p {
    -webkit-line-clamp: 1;
    word-break: break-all;
}

.mg-source-end {
    display: grid;
    flex: none;
    justify-items: end;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    font-variant-numeric: tabular-nums;
}

.mg-source-end > :first-child {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
}

.mg-source[data-best],
.mg-source[data-best]:hover {
    background: var(--mg-action);
}

.mg-source[data-best]:hover {
    background: var(--mg-action-hover);
}

.mg-source[data-best] :is(strong, p, span, div, svg) {
    color: var(--ds-color-white);
}

.mg-source[data-best] .mg-source-badges > span:not(.mg-source-flags) {
    background: color-mix(in srgb, var(--ds-color-white) 20%, transparent);
}

/* ---------- Toasts ---------- */
[class*="toast-item-container-"][class] {
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    width: fit-content;
    min-width: calc(var(--ds-space-96) * 2.5);
    max-width: calc(var(--ds-space-96) * 4);
    min-height: calc(var(--ds-space-48) + var(--ds-space-8));
    margin: 0 0 var(--ds-space-12) auto;
    padding: var(--ds-space-8) var(--ds-space-12) var(--ds-space-8) var(--ds-space-8);
    border-radius: var(--ds-radius-28);
    transform-origin: 100% 0;
    transition:
        opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-toast),
        transform var(--ds-motion-duration-toast) var(--ds-motion-easing-toast);
}

@starting-style {
    [class*="toast-item-container-"][class] {
        opacity: 0;
        transform: translateX(var(--ds-space-64)) scale(var(--ds-motion-scale-enter));
    }
}

/* It goes back the way it came. */
[class*="toast-item-container-"][class][data-mg-leaving] {
    z-index: 1200;
    opacity: 0;
    transform: translateX(var(--ds-space-64)) scale(var(--ds-motion-scale-enter));
    transition-duration: var(--ds-motion-duration-drawer);
}

[class*="toast-item-container-"] > [class*="icon-container-"][class] {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--ds-space-40);
    height: var(--ds-space-40);
    margin: 0;
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--mg-toast, var(--ds-color-text-info)) 20%, transparent);
}

[class*="toast-item-container-"] > [class*="icon-container-"] [class*="icon-"] {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    color: var(--mg-toast, var(--ds-color-text-info));
}

/* The mark lands a moment after its toast. */
[class*="toast-item-container-"] > [class*="icon-container-"] > [class*="icon-"] {
    transition: transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing) var(--ds-motion-duration-micro);
}

@starting-style {
    [class*="toast-item-container-"] > [class*="icon-container-"] > [class*="icon-"] {
        transform: scale(0.4);
    }
}

[class*="toast-item-container-"][class*="success-"] {
    --mg-toast: var(--ds-color-text-success);
}

[class*="toast-item-container-"][class*="error-"] {
    --mg-toast: var(--ds-color-text-danger);
}

[class*="toast-item-container-"][class*="alert-"] {
    --mg-toast: var(--ds-color-text-warning);
}

[class*="toast-item-container-"] > [class*="info-container-"][class] {
    display: grid;
    flex: 1;
    gap: var(--ds-space-2);
    min-width: 0;
    padding: 0;
}

[class*="toast-item-container-"] [class*="title-container-"][class] {
    font: var(--ds-text-title-sm);
}

[class*="toast-item-container-"] [class*="message-container-"][class] {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
    opacity: 1;
}

[class*="toast-item-container-"] > [class*="close-button-container-"][class] {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--ds-space-32);
    height: var(--ds-space-32);
    margin: 0;
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
}

[class*="toast-item-container-"] > [class*="close-button-container-"]:is(:hover, :focus-visible) {
    background: var(--mg-tint-selected);
}

[class*="toast-item-container-"] > [class*="close-button-container-"] [class*="icon-"] {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
}

@media (prefers-reduced-motion: reduce) {
    .mg-hover,
    .mg-person-page {
        animation: mg-fade var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }

    .mg-hover[data-closing],
    .mg-person-page[data-closing] {
        animation: mg-fade-out var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear) forwards;
    }

    [class*="toast-item-container-"][class] {
        transition: opacity var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }
}
`;var Dn=`/* TV Mode: larger, and led by the arrow keys. What is in focus is white, and
   the rest steps back. Every value comes from the Refract design system. */

:root:root[data-mg-tv] {
    font-size: 125%;
    --mg-top: calc(var(--ds-space-96) + var(--ds-space-48));
    --mg-hero-height: 66vh;
    --mg-card-gap: calc(var(--ds-space-24) + var(--ds-space-4));
    --mg-card-width: calc((100vw - 2 * var(--mg-gutter) - 3 * var(--mg-card-gap)) / 4);
    --mg-sheet-width: min(60rem, 57vw);
    /* What has the focus, on any page. */
    --mg-tv-focus: var(--ds-color-white);
    --mg-tv-on-focus: var(--ds-color-neutral-dark-1);
    --mg-tv-control: color-mix(in srgb, var(--ds-color-neutral-dark-3) 72%, transparent);
}

/* ---------- Bar ---------- */
[data-mg-tv] .mg-bar {
    grid-template-columns: 1fr auto 1fr;
    z-index: 2;
}

[data-mg-tv] .mg-name {
    justify-self: end;
}

/* Over the fade the bar lays on a page that has moved. */
[data-mg-tv] .mg-bar > * {
    position: relative;
}

.mg-tv-middle,
.mg-tv-tabs {
    display: flex;
    gap: var(--ds-space-4);
    align-items: center;
    overflow: visible;
}

.mg-tv-key,
[data-mg-tv] .mg-tab {
    display: flex;
    gap: var(--ds-space-4);
    align-items: center;
    justify-content: center;
    min-width: calc(var(--ds-space-48) + var(--ds-space-8));
    height: calc(var(--ds-space-48) + var(--ds-space-8));
    padding: 0 var(--ds-space-24);
    border: var(--ds-border-width-default) solid transparent;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    cursor: pointer;
}

.mg-tv-key {
    padding: 0;
}

.mg-tv-key svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-tv-account {
    justify-self: start;
    padding-inline: var(--ds-space-12);
}

.mg-tv-account svg:last-child {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
}

[data-mg-tv] .mg-tab span,
[data-mg-tv] .mg-tab.selected span {
    color: inherit;
    font: inherit;
}

[data-mg-tv] .mg-tab.selected {
    background: var(--mg-tint-selected);
    border-color: var(--mg-glass-edge);
}

[data-mg-tv] [data-searching] .mg-tab.selected:not(:focus) {
    border-color: transparent;
    background: transparent;
}

/* ---------- Focus ---------- */
[data-mg-tv] :is(.mg-tab, .mg-tv-key, .mg-button, .mg-tv-cap, .mg-tv-word, .mg-tv-forget, .mg-category):focus:focus {
    border-color: transparent;
    outline: none;
    background: var(--mg-tv-focus);
    box-shadow: var(--ds-elevation-floating);
    color: var(--mg-tv-on-focus);
}

[data-mg-tv] .mg-card:focus {
    outline: calc(var(--ds-border-width-2) + var(--ds-border-width-1)) solid var(--mg-tv-focus);
    outline-offset: calc(var(--ds-border-width-2) + var(--ds-border-width-1));
}

/* A white ring is lost on a white page. */
[data-mg-tv][data-theme="light"] {
    --mg-tv-ring: var(--ds-color-text-primary);
}

[data-mg-tv][data-theme="light"] :is(.mg-card):focus {
    outline-color: var(--mg-tv-ring);
}

[data-mg-tv][data-theme="light"] :is(.mg-tab, .mg-tv-key, .mg-tv-cap, .mg-tv-word, .mg-tv-forget, .mg-category, .mg-sheet .mg-button):focus:focus {
    background: var(--ds-color-bg-inverse);
    color: var(--ds-color-text-inverse);
}

/* The ring says it; a card that grew as well would push into it. */
[data-mg-tv] .mg-card:is(:hover, :focus-visible) .mg-card-art {
    scale: 1;
    box-shadow: none;
}

/* A row cuts off what leaves its box: the ring needs some of the room below. */
[data-mg-tv] .mg-row-cards {
    margin-bottom: calc(-1 * var(--ds-space-20));
    scroll-snap-type: none;
}

[data-mg-tv] .mg-row {
    margin-top: var(--ds-space-20);
}

[data-mg-tv] :is(.mg-row-grip, .mg-home-edit) {
    display: none;
}

/* ---------- Home ---------- */
[data-mg-tv] .mg-hero {
    border-radius: calc(var(--ds-radius-32) + var(--ds-space-8));
}

[data-mg-tv] .mg-hero::after {
    content: "";
    position: absolute;
    inset: 0;
    border: var(--ds-border-width-default) solid var(--ds-color-white);
    border-radius: inherit;
    opacity: 0.22;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-mg-tv][data-mg-tv-at="hero"] .mg-hero::after {
    opacity: 0.6;
}

[data-mg-tv] .mg-hero-facts::before {
    content: attr(data-kind) " \xB7 ";
}

[data-mg-tv] .mg-hero .mg-button {
    height: calc(var(--ds-space-64) - var(--ds-space-2));
    padding-inline: var(--ds-space-24);
    border-color: var(--mg-glass-edge);
    background: var(--mg-tv-control);
    color: var(--ds-color-white);
}

[data-mg-tv] .mg-rows {
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-mg-tv]:is([data-mg-tv-at="hero"], [data-mg-tv-at="bar"]) .mg-rows {
    opacity: 0.5;
}

/* ---------- Titles: a sheet in the middle ---------- */
[data-mg-tv] .mg-sheet-veil:not([data-mg-view="full"]) {
    align-items: center;
}

[data-mg-tv] .mg-sheet-veil:not([data-mg-view="full"])::before {
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
}

[data-mg-tv] .mg-sheet-veil:not([data-mg-view="full"]) .mg-sheet {
    height: 84vh;
    border-radius: var(--ds-radius-32);
}

/* ---------- Search ---------- */
.mg-tv-field {
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    width: 24rem;
    height: calc(var(--ds-space-48) + var(--ds-space-8));
    margin-right: var(--ds-space-12);
    padding: 0 var(--ds-space-8) 0 var(--ds-space-20);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-selected);
    color: var(--ds-color-text-primary);
}

.mg-tv-field:focus-within {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-text-primary);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-tv-field > svg {
    flex: none;
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-tv-field input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    font: var(--ds-text-body-md);
}

.mg-tv-field input::placeholder {
    color: var(--ds-color-text-secondary);
}

.mg-tv-field .mg-tv-clear {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
    padding: 0;
    border-color: transparent;
    background: transparent;
}

.mg-tv-field .mg-tv-clear[hidden] {
    display: none;
}

.mg-tv-search {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: block;
    padding: var(--mg-top) 0 var(--ds-space-96);
    overflow: hidden auto;
    scrollbar-width: none;
    background: var(--mg-page);
    color: var(--ds-color-text-primary);
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-mg-route="player"] .mg-tv-search {
    display: none;
}

.mg-tv-keys {
    display: grid;
    gap: var(--ds-space-8);
    justify-content: center;
    padding-block: var(--ds-space-16);
    overflow: visible;
}

.mg-tv-line {
    display: flex;
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-tv-cap {
    display: grid;
    place-items: center;
    width: calc(var(--ds-space-64) + var(--ds-space-8));
    height: calc(var(--ds-space-48) + var(--ds-space-8));
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-16);
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-md);
    cursor: pointer;
}

.mg-tv-wide {
    flex: 1;
    width: auto;
}

.mg-tv-cap svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-tv-found,
.mg-tv-recent {
    overflow: visible;
}

.mg-tv-recent {
    margin-top: var(--ds-space-24);
}

.mg-tv-chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-12);
    padding: var(--ds-space-16) var(--mg-gutter) 0;
    overflow: visible;
}

.mg-tv-chip {
    display: flex;
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-hover);
}

.mg-tv-word,
.mg-tv-forget {
    height: var(--ds-space-48);
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-md);
    cursor: pointer;
}

.mg-tv-word {
    padding: 0 var(--ds-space-20);
}

.mg-tv-forget {
    display: grid;
    place-items: center;
    width: var(--ds-space-48);
    padding: 0;
}

.mg-tv-forget svg {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
}

.mg-tv-none {
    display: grid;
    gap: var(--ds-space-8);
    justify-items: center;
    padding-top: var(--ds-space-64);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-md);
    text-align: center;
}

.mg-tv-none svg {
    width: var(--ds-space-64);
    height: var(--ds-space-64);
    stroke-width: 1;
}

.mg-tv-none h2 {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-lg);
}

/* ---------- Categories (in and out of TV Mode) ---------- */
.mg-hero .mg-hero-pick {
    position: absolute;
    top: var(--ds-space-32);
    left: var(--ds-space-40);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 72%, transparent);
}

.mg-categories {
    position: fixed;
    inset: 0;
    z-index: 950;
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: var(--ds-space-24);
    justify-items: center;
    padding-block: var(--ds-space-32);
    background: var(--ds-color-surface-glass);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    color: var(--ds-color-text-primary);
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-categories[data-closing] {
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-exit);
}

.mg-categories-list {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-4);
    align-items: center;
    width: 100%;
    padding-block: 12vh;
    overflow: hidden auto;
    scrollbar-width: none;
}

.mg-category {
    display: flex;
    flex: none;
    gap: var(--ds-space-12);
    align-items: center;
    min-height: calc(var(--ds-space-48) + var(--ds-space-8));
    padding: 0 var(--ds-space-32);
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-title-lg);
    cursor: pointer;
}

.mg-category:is(:hover, [aria-current]) {
    color: var(--ds-color-text-primary);
}

.mg-category:focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
    color: var(--ds-color-text-primary);
}

.mg-category svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}
`;var Rd=220,Id=20,Fn="mg-searches",zd=8,Nn=["ABCDEFGHIJKLM","NOPQRSTUVWXYZ","0123456789"];function co(){try{let e=JSON.parse(localStorage.getItem(Fn)??"[]");return Array.isArray(e)?e.filter(t=>typeof t=="string"):[]}catch{return[]}}var _n=e=>localStorage.setItem(Fn,JSON.stringify(e.slice(0,zd))),Ea=null,jn=()=>Ea?.();function Wn(){let e=document.querySelector(".mg-bar"),t=e?.querySelector(".mg-tv-find");if(Ea||!e||!t)return;let a=n("label","mg-tv-field"),o=n("input","");o.type="text",o.placeholder="Films, shows, anime",o.autocomplete="off",o.spellcheck=!1,o.setAttribute("aria-label","Search titles");let r=K("Clear",A(u.close),"round",()=>T(""));r.classList.replace("mg-round","mg-tv-clear"),a.append(A(u.search),o,r);let s=n("main","mg-tv-search");s.setAttribute("aria-label","Search");let i=n("div","mg-tv-keys");i.setAttribute("role","group"),i.setAttribute("aria-label","Keyboard");let d=(k,P,R)=>{let j=n("button","mg-tv-cap",R?void 0:k);return j.type="button",j.setAttribute("aria-label",k),R&&j.append(A(R)),j.addEventListener("click",P),j};Nn.forEach((k,P)=>{let R=n("div","mg-tv-line");if(R.append(...[...k].map(j=>d(j,()=>T(o.value+j.toLowerCase())))),P===Nn.length-1){let j=d("Space",()=>T(`${o.value} `));j.classList.add("mg-tv-wide"),R.append(j,d("Delete",()=>T(o.value.slice(0,-1)),u.erase))}i.append(R)});let c=n("div","mg-tv-found");s.append(i,c);let m=0,p=new AbortController,h=()=>{let k=co();if(!k.length)return[];let P=n("section","mg-tv-recent");P.append(n("h2","mg-row-title","Recent searches"));let R=n("div","mg-tv-chips");for(let j of k){let D=n("span","mg-tv-chip"),Y=d(j,()=>T(j));Y.className="mg-tv-word";let G=d(`Forget ${j}`,()=>{let Q=D.nextElementSibling??D.previousElementSibling;_n(co().filter(w=>w!==j)),(Q?.querySelector(".mg-tv-word")??i.querySelector("button"))?.focus(),R.children.length===1?P.remove():D.remove()},u.close);G.className="mg-tv-forget",D.append(Y,G),R.append(D)}return P.append(R),[P]},g=async k=>{c.replaceChildren(...h());let P=await Promise.allSettled([wa("movies/Trending",()=>le("movie","top","Trending")),wa("shows/Trending",()=>le("series","top","Trending"))]);k.aborted||P.forEach((R,j)=>{R.status==="fulfilled"&&c.append($t({...R.value,name:j?"Trending shows":"Trending movies",href:null}))})},v=async(k,P)=>{try{let[R,j]=await Promise.all(["movie","series"].map(G=>qt(G,k,P)));if(P.aborted)return;let D=[["Movies",R],["Shows",j]].filter(([,G])=>G.length);if(c.replaceChildren(...D.map(([G,Q])=>$t({key:G,name:G,titles:Q.slice(0,Id)}))),D.length)return;let Y=n("div","mg-tv-none");Y.setAttribute("role","status"),Y.append(A(u.search),n("h2","","No matches"),n("p","",`Nothing found for \u201C${k}\u201D`)),c.replaceChildren(Y)}catch(R){if(P.aborted)return;c.replaceChildren(n("p","mg-tv-none","Search did not answer. Try again in a moment.")),StremioEnhancedAPI.logger.warn(`Search failed: ${R}`)}},f=()=>{clearTimeout(m),p.abort(),p=new AbortController;let{signal:k}=p,P=o.value.trim();if(r.hidden=!o.value,!P)return void g(k);m=window.setTimeout(()=>void v(P,k),Rd)},T=k=>{o.value=k,f()},H=location.hash,_=k=>{let P=Pe();if(k.metaKey||k.ctrlKey||k.altKey||P==="detail"||P==="player"||document.querySelector(".mg-menu, .mg-palette"))return;let R=k.target===o;if(k.key==="Escape")L();else if(R&&k.key==="Enter")c.querySelector(".mg-card")?.focus();else{if(R)return k.stopPropagation();if(k.key==="Backspace")T(o.value.slice(0,-1));else if(k.key.length===1&&(k.key!==" "||!k.target.closest("button, a")))T(o.value+k.key);else return}k.preventDefault(),k.stopPropagation()},M=()=>{let k=Pe();k!=="detail"&&k!=="player"&&location.hash!==H&&L(!1)},I=k=>k.target.closest(".mg-tab")&&L(!1);c.addEventListener("click",k=>{let P=o.value.trim();P&&k.target.closest(".mg-card")&&_n([P,...co().filter(R=>R!==P)])}),o.addEventListener("input",f),window.addEventListener("keydown",_,!0),window.addEventListener("hashchange",M),e.addEventListener("click",I),t.replaceWith(a),e.dataset.searching="",e.after(s),f(),o.focus({preventScroll:!0});let L=(k=!0)=>{Ea=null,clearTimeout(m),p.abort(),window.removeEventListener("keydown",_,!0),window.removeEventListener("hashchange",M),e.removeEventListener("click",I),delete e.dataset.searching,a.replaceWith(t),s.remove(),k&&t.focus({preventScroll:!0})};Ea=L}var Od={controls:or,pages:Jr,sheets:Ln,previews:Tn,palette:Xr,player:yn,introduction:br,titles:On,tv:Dn},mo=null,po=null;function qn(){ko(ee("appearance")),document.documentElement.toggleAttribute("data-mg-no-ambient",!ee("ambient")),ee("quickLook")?mo??=xn():(mo?.(),mo=null),ee("hoverDetails")?po??=fr():(po?.(),po=null)}async function Dd(){await jo();for(let[e,t]of Object.entries(Od))fo(`mg-${e}-style`,t);qn(),je(qn),Ko(()=>{Ft(),_a(),Yr(),$n(),document.documentElement.dataset.mgRoute==="player"&&nr()}),Nr(),ea(jn),ar(()=>ue()?Wn():Ht()),Bo(),Qr(),Sn(),wn(),Rn(),wo(),zn(),Wr()}Dd().catch(e=>StremioEnhancedAPI.logger.error(`Glass Layout failed to start: ${e}`));})();
