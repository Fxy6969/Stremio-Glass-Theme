/**
 * @name Glass Layout [Refract]
 * @description The app around the theme: a bar at the top, bottom or side, titles as a sheet or full screen with trailers, a command bar (Cmd/Ctrl+K), a new player with a pause screen, Auto Skip for intros and recaps, and light and dark mode.
 * @version 27.0.0
 * @author Fxy
 * @updateUrl https://raw.githubusercontent.com/Fxy6969/Stremio-Glass-Theme/v27/dist/glass-layout.plugin.js
 * @source https://github.com/Fxy6969/Stremio-Glass-Theme/tree/v27
 * @license MIT
 */
"use strict";(()=>{function _(e){return`:is([class^="${e}-"], [class*=" ${e}-"])`}function ca(e,t){return Array.from(e.classList).some(a=>a.startsWith(`${t}-`)&&/^[\w-]{5}$/.test(a.slice(t.length+1)))}var nt=new Set,Be=null,Rt=!1;function Yo(){Rt=!1;for(let e of nt){for(let[t,a]of e.mounted)t.isConnected||(e.mounted.delete(t),ma(a));document.querySelectorAll(e.selector).forEach(t=>{if(e.mounted.has(t))return;let a;try{a=e.mount(t)}catch(o){console.error("[Refract] mount failed for",e.selector,o)}e.mounted.set(t,a)})}}function ma(e){try{e?.()}catch(t){console.error("[Refract] cleanup failed",t)}}function da(){Rt||(Rt=!0,requestAnimationFrame(Yo))}function re(e,t){let a={selector:e,mount:t,mounted:new Map};return nt.add(a),Be||(Be=new MutationObserver(da),Be.observe(document.documentElement,{childList:!0,subtree:!0})),da(),()=>{nt.delete(a);for(let o of a.mounted.values())ma(o);a.mounted.clear(),nt.size===0&&(Be?.disconnect(),Be=null)}}function pa(e,t){let a=document.getElementById(e);return a||(a=document.createElement("style"),a.id=e,a.textContent=t,document.head.appendChild(a)),()=>a?.remove()}var ga=matchMedia("(prefers-color-scheme: light)"),Ot="dark",qe=()=>Ot==="auto"?ga.matches:Ot==="light";function rt(){document.documentElement.dataset.theme=qe()&&document.documentElement.dataset.mgRoute!=="player"?"light":"dark"}ga.addEventListener("change",rt);function ua(e){Ot=e,rt()}var Dt=window,we=()=>Dt.core,He=(e,t,a)=>we()?.dispatch({action:e,args:t},a),_t=new Set,ha=null;function va(){let e=Dt.onCoreEvent;if(!e||e===ha)return;let t=a=>(a?.name==="NewState"&&Array.isArray(a.args)&&_t.forEach(o=>o(a.args)),e(a));ha=t,Dt.onCoreEvent=t}function Ie(e,t){let a=n=>{n.some(s=>e.includes(s))&&t()};_t.add(a),va();let o=window.setInterval(va,1e3);return()=>{clearInterval(o),_t.delete(a)}}function ba(e){if(we())return e(),()=>{};let t=window.setInterval(()=>{we()&&(clearInterval(t),e())},100);return()=>clearInterval(t)}var wa="https://images.metahub.space",ya=e=>/^tt\d+$/.test(e),it=`:is(.mg-card, ${_("meta-item-container")})`,ka=new WeakMap,xa=(e,t)=>void ka.set(e,t),me=e=>e.background||(ya(e.id)?`${wa}/background/medium/${e.id}/img`:e.poster)||null,Ea=e=>e.logo||(ya(e.id)?`${wa}/logo/medium/${e.id}/img`:null),st=(e,t)=>(e.links??[]).filter(a=>a.category===t).map(a=>a.name);function $e(e){let t=st(e,"imdb")[0];return[e.releaseInfo,e.runtime,...st(e,"Genres").slice(0,3),t&&`${t} / 10`].filter(Boolean).join(" \xB7 ")}var Me=e=>e.deepLinks?.metaDetailsVideos||`#/detail/${e.type}/${encodeURIComponent(e.id)}`,lt=e=>e.deepLinks?.player||e.deepLinks?.metaDetailsStreams||Me(e),Ma="https://v3-cinemeta.strem.io",Jo=`#/discover/${encodeURIComponent(`${Ma}/manifest.json`)}`,fa={movie:"movies",series:"shows",channel:"channels"},Xo={top:"Trending",imdbRating:"Featured",year:"New"},Qo=e=>e.addon?.manifest?.name==="Cinemeta"&&Xo[e.id]||e.name;async function dt(){let t=(await we()?.getState("board"))?.catalogs??[];return{rows:t.flatMap(o=>o.content?.type==="Ready"&&o.content.content?.length?[{key:`${o.addon?.manifest?.name}/${o.type}/${o.id}`,type:o.type,name:`${Qo(o)}${fa[o.type]&&!o.name.toLowerCase().includes(o.type)?` ${fa[o.type]}`:""}`,href:o.deepLinks?.discover,titles:o.content.content}]:[]),loading:t.length===0||t.some(o=>!o.content||o.content.type==="Loading")}}var Sa=()=>He("CatalogsWithExtra",{action:"LoadRange",args:{start:0,end:40}},"board");async function pe(e,t,a,o){let n=o?`/genre=${encodeURIComponent(o)}`:"",s=await fetch(`${Ma}/catalog/${e}/${t}${n}.json`);if(!s.ok)throw new Error(`Cinemeta answered ${s.status}`);let d=await s.json();return{key:`${e}/${t}/${o??""}`,name:a,href:`${Jo}/${e}/${t}?${o?`genre=${encodeURIComponent(o)}`:""}`,titles:(d.metas??[]).map(l=>({...l,links:[...(l.genres??[]).map(p=>({name:p,category:"Genres"})),...l.imdbRating?[{name:l.imdbRating,category:"imdb"}]:[]]}))}}function La(){return["library_recent","library"].flatMap(e=>{try{let t=JSON.parse(localStorage.getItem(e)??"null");return Object.values(t?.items??{})}catch{return[]}})}function Ge(e){let t=Math.max(1,Math.round(e/6e4));return t<60?`${t} min`:`${Math.floor(t/60)} h ${t%60} min`}function Zo(e){let[,t,a]=e?.match(/:(\d+):(\d+)$/)??[];return a?`S${t} E${a}`:""}async function ze(){let e=await we()?.getState("continue_watching_preview"),t=new Map(La().map(a=>[a._id,a.state]));return(e?.items??[]).map(a=>{let o=t.get(a._id)??a.state,n=(o?.duration??0)-(o?.timeOffset??0),s=!!(o?.duration&&o.timeOffset);return{id:a._id,type:a.type,name:a.name,poster:a.poster,deepLinks:a.deepLinks,progress:a.progress,left:[Zo(o?.video_id),s&&n>0?`${Ge(n)} left`:""].filter(Boolean).join(" \xB7 ")}})}function Ta(e){return La().filter(t=>!t.removed&&!t.temp).sort((t,a)=>(a._mtime??"").localeCompare(t._mtime??"")).slice(0,e).map(t=>({id:t._id,type:t.type,name:t.name,poster:t.poster,inLibrary:!0}))}var Aa=async()=>await we()?.getState("player"),Pa=async()=>await we()?.getState("meta_details");async function Ca(){return!!(await we()?.getState("ctx"))?.profile?.auth}function Nt(e){let t=ka.get(e);if(t)return t;let a=Object.keys(e).find(l=>l.startsWith("__reactFiber$")),o=a?e[a]:null;for(let l=0;o&&l<4;l+=1,o=o.return){let p=o.memoizedProps;if(typeof p?.id=="string"&&typeof p.type=="string"&&typeof p.name=="string")return p}let n=e.querySelector('a[href*="#/detail/"]'),[,s,d]=n?.hash.match(/^#\/detail\/([^/]+)\/([^/?]+)/)??[];return!s||!d?null:{id:decodeURIComponent(d),type:s,name:n?.title??"",poster:e.querySelector("img")?.src}}async function Ha(e,t){await He("Ctx",t?{action:"AddToLibrary",args:e}:{action:"RemoveFromLibrary",args:e.id})}var Ia="http://www.w3.org/2000/svg";function I(e,t=!1){let a=document.createElementNS(Ia,"svg");a.setAttribute("viewBox","0 0 24 24"),a.setAttribute("fill",t?"currentColor":"none"),a.setAttribute("stroke","currentColor"),a.setAttribute("stroke-width","2"),a.setAttribute("stroke-linecap","round"),a.setAttribute("stroke-linejoin","round"),a.setAttribute("aria-hidden","true");let[o,n]=e.split("|");for(let s of[o,n]){if(!s)continue;let d=document.createElementNS(Ia,"path");d.setAttribute("d",s),s===n&&(d.setAttribute("fill","currentColor"),d.setAttribute("stroke","none")),a.append(d)}return a}function r(e,t,a){let o=document.createElement(e);return o.className=t,a!==void 0&&(o.textContent=a),o}var m={plus:"M12 5v14M5 12h14",check:"M5 12.5l4.500 4.500L19 7.500",play:"|M7 5.600c0-1.300 1.400-2.100 2.500-1.400l9.600 6.300c1 .700 1 2.200 0 2.900l-9.600 6.400C8.400 20.500 7 19.700 7 18.400z",info:"M12 11v6M12 7.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",close:"M6 6l12 12M18 6L6 18",search:"M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.500-3.500",account:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 18.500c1.500-2.500 3.500-3.500 6-3.500s4.500 1 6 3.500",more:"|M5.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM12 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM18.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z",next:"M9 5l7 7-7 7",back:"M15 5l-7 7 7 7",updown:"M8 10l4-4 4 4M8 14l4 4 4-4",out:"M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",library:"M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z",discover:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.500 5.500-2 5-5 2 2-5z",calendar:"M4 6h16v14H4zM4 11h16M8 3v4M16 3v4",addons:"M4 4h7v7H4zM13 13h7v7h-7zM4 13h7v7H4zM16.500 4v7M13 7.500h7",settings:"M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",home:"M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z",movies:"M4 5h16v14H4zM8 5v14M16 5v14M4 9.500h4M4 14.500h4M16 9.500h4M16 14.500h4",shows:"M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500",anime:"M12 3.500l2.500 5.700 6 .600-4.500 4.100 1.300 6.100L12 16.800 6.700 20l1.300-6.100-4.500-4.100 6-.600z",bar:"M4 5h16v14H4zM4 9.500h16",skip:"|M4.500 6.700c0-1.100 1.200-1.800 2.200-1.200l8.300 5.200c.900.600.900 1.900 0 2.500l-8.300 5.300c-1 .600-2.200-.100-2.200-1.200zM18 5.200h.700c.600 0 1 .400 1 1v11.600c0 .600-.400 1-1 1H18c-.600 0-1-.400-1-1V6.200c0-.600.400-1 1-1z",sound:"M16.300 9.200a4.400 4.400 0 0 1 0 5.600M18.900 6.800a8 8 0 0 1 0 10.400|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",mute:"M17 9.700l4.600 4.600M21.600 9.700L17 14.300|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",soft:"M16.300 9.200a4.400 4.400 0 0 1 0 5.600|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",pause:"|M7.200 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200H7.200c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200zM14.900 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200h-1.900c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200z",ahead:"M12 5a7.500 7.500 0 1 0 7.500 7.500|M11.700 2.100c0-.500.500-.700.900-.500l4 2.800c.400.300.400.800 0 1.100l-4 2.800c-.400.300-.900 0-.900-.500z",behind:"M12 5a7.500 7.500 0 1 1-7.500 7.500|M12.300 2.100c0-.500-.500-.700-.900-.500l-4 2.800c-.400.300-.400.800 0 1.100l4 2.800c.400.300.900 0 .900-.500z",picture:"M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9h.01",captions:"M6.500 4.500h11A3.500 3.500 0 0 1 21 8v6.500a3.500 3.500 0 0 1-3.500 3.500H12.500L9 21v-3H6.500A3.500 3.500 0 0 1 3 14.500V8a3.500 3.500 0 0 1 3.500-3.500zM7 10h3M13 10h4M7 13.500h5M15 13.500h2",episodes:"M4 7h16M4 12h10M4 17h7M17 13v6l4.500-3z",widgets:"|M6 3.500h3.200A2.300 2.300 0 0 1 11.500 5.800V9a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 9V5.800A2.300 2.300 0 0 1 6 3.500zM14.800 3.500H18a2.300 2.300 0 0 1 2.300 2.300V9a2.300 2.300 0 0 1-2.300 2.300h-3.200A2.300 2.300 0 0 1 12.500 9V5.800a2.300 2.300 0 0 1 2.300-2.300zM6 12.500h3.200a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 18v-3.200A2.300 2.300 0 0 1 6 12.500zM14.800 12.500H18a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300h-3.200a2.300 2.300 0 0 1-2.300-2.300v-3.200a2.300 2.300 0 0 1 2.300-2.300z",eye:"M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z",hide:"M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM5 4l14 16",audio:"M4 10.500v3M8 7.500v9M12 4.500v15M16 8v8M20 10.500v3",speed:"M5.800 18.200a8.800 8.800 0 1 1 12.400 0M12 13l3.500-4.500",cast:"M7 17H5.500A2.500 2.500 0 0 1 3 14.500v-7A2.500 2.500 0 0 1 5.500 5h13A2.500 2.500 0 0 1 21 7.500v7a2.500 2.500 0 0 1-2.500 2.500H17|M11.300 14.800a.9.9 0 0 1 1.400 0l4 4.700c.500.600.100 1.500-.700 1.500H8c-.800 0-1.200-.900-.700-1.500z",pip:"M21 10.500v-3A2.500 2.500 0 0 0 18.500 5h-13A2.500 2.500 0 0 0 3 7.500v8A2.500 2.500 0 0 0 5.500 18H9.500|M14 12.500h5.500c.800 0 1.500.700 1.500 1.500v3.500c0 .800-.700 1.500-1.500 1.500H14c-.800 0-1.500-.700-1.500-1.500V14c0-.800.700-1.500 1.500-1.500z",keyboard:"M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M17.500 10h.01M8 14h8",snow:"M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2",party:"M4 20l4.500-11 6.500 6.500zM14 4v2M19 5l-1.500 1.500M20 10h-2M15 9.500c.500-1.500 1.500-2 3-2",sun:"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400",moon:"|M20.300 14.300c.300-.100.600.200.500.500A9.300 9.300 0 1 1 9.200 3.200c.300-.100.600.200.500.500a8.600 8.600 0 0 0 10.600 10.600z"};function j(e,t,a,o){let n=r("button",`mg-button mg-${a}`);return n.type="button",t&&n.append(t),a==="round"?(n.setAttribute("aria-label",e),n.dataset.mgTip=e):n.append(r("span","",e)),o&&n.addEventListener("click",o),n}function Se(e,t,a=""){let o=r("img",t);return o.alt=a,o.decoding="async",o.draggable=!1,o.addEventListener("error",()=>o.remove()),e&&(o.src=e),o}var ct=e=>e?.replace("/background/medium/","/background/small/")??null;function ve(e,t,a){let o=r(t,a,e.name),n=Se(Ea(e),"",e.name);return n.addEventListener("load",()=>o.replaceChildren(n),{once:!0}),o}function de(e,t,a){let o=r("div",t),n=me(e);if(o.append(Se(ct(n),"mg-art")),a==="full"&&ct(n)!==n){let s=Se(n,"mg-art mg-late");s.addEventListener("load",()=>s.dataset.here="",{once:!0}),o.append(s)}return o}function Kt(e){let t=!!e.inLibrary,a=j("My List",null,"plain",()=>{t=!t,o(),Ha(e,t).catch(n=>{t=!t,o(),StremioEnhancedAPI.logger.warn(`Library change failed: ${n}`)})}),o=()=>{a.querySelector("svg")?.remove(),a.prepend(I(t?m.check:m.plus)),a.setAttribute("aria-pressed",String(t))};return o(),a}function mt(e,t,a=()=>{}){let o=s=>()=>{a(),location.hash=s},n=r("div","mg-actions");return n.append(j("Play",I(m.play,!0),"primary",o(lt(e)))),t==="list"&&n.append(Kt(e)),n.append(j("Details",I(m.info),"plain",o(Me(e)))),n}var pt=12,en=1200,tn=200,Wt=null,jt=(e=!1)=>Wt?.(e);function ye(e,t,a){jt(!0);let o=t.some(M=>M.checked!==void 0),n=r("div",`mg-menu${o?" mg-choice":""}`),s=r("div","mg-menu-face");s.setAttribute("role",o?"listbox":"menu"),s.setAttribute("aria-label",a??e.getAttribute("aria-label")??"Menu"),a&&s.append(r("div","mg-menu-heading",a));let d=t.map(M=>{let E=r("button","mg-menu-item");E.type="button",E.setAttribute("role",o?"option":"menuitem"),o&&E.setAttribute("aria-selected",String(!!M.checked));let R=r("span","mg-menu-mark"),D=o?M.checked?"M5 12.5l4.500 4.500L19 7.500":null:M.glyph;return D&&R.append(I(D)),E.append(R,r("span","",M.label)),E.addEventListener("click",()=>{C(),M.run()}),E});s.append(...d);let l=r("div","mg-menu-clip");l.append(s),n.append(l),document.body.append(n);let p=e.getBoundingClientRect(),g={width:Math.max(n.offsetWidth,p.width),height:n.offsetHeight},u=d.find((M,E)=>t[E].checked),v=u?p.top+p.height/2-u.offsetTop-u.offsetHeight/2:p.top,c=Math.min(Math.max(p.right-g.width,pt),innerWidth-g.width-pt),L=Math.max(pt,Math.min(v,innerHeight-g.height-pt));n.style.width=`${g.width}px`,n.style.left=`${Math.round(c)}px`,n.style.top=`${Math.round(L)}px`,n.dataset.from=[p.left-Math.round(c),p.top-Math.round(L),p.width,p.height].join(" "),n.dataset.side=u?"center":"bottom",e.dataset.mgOpen="",e.setAttribute("aria-expanded","true");let P=M=>{let E=d.indexOf(document.activeElement);if(M.key==="Escape"||M.key==="Tab")C();else if(M.key==="ArrowDown")d[(E+1)%d.length]?.focus();else if(M.key==="ArrowUp")d[(E+d.length-1)%d.length]?.focus();else if(M.key==="Home")d[0]?.focus();else if(M.key==="End")d.at(-1)?.focus();else return M.stopPropagation();M.preventDefault(),M.stopPropagation()},T=M=>{if(M.target instanceof Node&&n.contains(M.target))return;C();let E=R=>{R.preventDefault(),R.stopImmediatePropagation()};window.addEventListener("click",E,{capture:!0,once:!0}),setTimeout(()=>window.removeEventListener("click",E,!0),400)},k=()=>C(!0);window.addEventListener("keydown",P,!0),window.addEventListener("pointerdown",T,!0),window.addEventListener("resize",k);let C=(M=!1)=>{Wt=null,window.removeEventListener("keydown",P,!0),window.removeEventListener("pointerdown",T,!0),window.removeEventListener("resize",k),e.setAttribute("aria-expanded","false"),e.isConnected&&n.contains(document.activeElement)&&e.focus({preventScroll:!0});let E=0,R=()=>{clearTimeout(E),delete e.dataset.mgOpen,n.remove()};if(M)return R();n.dataset.closing="",n.addEventListener("mg-closed",R,{once:!0}),E=window.setTimeout(R,"mgLive"in document.documentElement.dataset?en:tn)};Wt=C,(u??d[0])?.focus({preventScroll:!0})}function Ue(e,t,a,o){let n=r("button","mg-button mg-select");n.type="button",n.setAttribute("aria-haspopup","listbox");let s=a,d=r("span",""),l=()=>{let p=t.find(g=>g.value===s)?.label??"";d.textContent=p,n.setAttribute("aria-label",`${e}: ${p}`)};return n.append(d,I("M8 10l4-4 4 4M8 14l4 4 4-4")),n.addEventListener("click",()=>ye(n,t.map(p=>({label:p.label,checked:p.value===s,run(){s=p.value,l(),o(p.value)}})),e)),l(),n}var ae=e=>e,fe=[ae({key:"appearance",group:"Appearance",label:"Mode",description:"Light, dark, or whatever the system uses.",initial:"dark",options:[{value:"dark",label:"Dark"},{value:"light",label:"Light"},{value:"auto",label:"Match the system"}]}),ae({key:"barPosition",group:"Appearance",label:"Bar position",description:"Names along the top, or icons at the bottom or down the side.",initial:"top",options:[{value:"top",label:"Top"},{value:"bottom",label:"Bottom"},{value:"side",label:"Side"}]}),ae({key:"ambient",group:"Appearance",label:"Ambient light",description:"The featured title's colours light the page around it.",initial:!0}),ae({key:"rotateFeatured",group:"Appearance",label:"Rotate featured titles",description:"The featured card moves on to the next title by itself.",initial:!0}),ae({key:"titleView",group:"Titles",label:"Open titles as",description:"A sheet over the page, or a page that fills the window.",initial:"sheet",options:[{value:"sheet",label:"Sheet"},{value:"full",label:"Full screen"}]}),ae({key:"trailers",group:"Titles",label:"Play trailers",description:"A few seconds after a title opens, its trailer plays without sound in place of the artwork. Trailerio finds it.",initial:!0}),ae({key:"quickLook",group:"Titles",label:"Quick Look",description:"Hold a card, or press Space on it, to preview the title.",initial:!0}),ae({key:"playerControls",group:"Player",label:"Player controls",description:"A card in the middle with widgets around it, or the traditional buttons over the picture.",initial:"widgets",options:[{value:"widgets",label:"Card and widgets"},{value:"traditional",label:"Traditional"}]}),ae({key:"skipIntro",group:"Player",label:"Intros and recaps",description:"Marks them on the player's bar, and skips them. The times come from introdb.app.",initial:"button",options:[{value:"button",label:"Show a skip button"},{value:"auto",label:"Skip automatically"},{value:"off",label:"Off"}]}),ae({key:"pauseScreen",group:"Player",label:"Pause screen",description:"Pausing brings up the title's artwork and what is left of it.",initial:!0}),ae({key:"widgetsPlaying",group:"Player widgets",label:"Widgets while playing",description:"They come up with the controls. Off, they wait until you pause.",initial:!0}),ae({key:"widgetClock",group:"Player widgets",label:"Clock widget",description:"The day and the time.",initial:!0}),ae({key:"widgetEnds",group:"Player widgets",label:"Time left widget",description:"When what you are watching ends.",initial:!0}),ae({key:"widgetNext",group:"Player widgets",label:"Up next widget",description:"The next episode, or a film's rating.",initial:!0}),ae({key:"widgetSleep",group:"Player widgets",label:"Sleep timer widget",description:"Pauses after a while, or at the end.",initial:!0}),ae({key:"widgetWeather",group:"Player widgets",label:"Weather widget",description:"For the city you type in it. The city's name goes to open-meteo.com.",initial:!1})],Ye=Object.fromEntries(fe.map(e=>[e.key,e.initial])),$a=new Set,V=e=>Ye[e],ke=e=>void $a.add(e);function Ft(e,t){let a=fe.find(n=>n.key===e);!(a?.options?a.options.some(n=>n.value===t):typeof t=="boolean")||Ye[e]===t||(Ye[e]=t,$a.forEach(n=>n(e)))}function ie(e,t){Ft(e,t),StremioEnhancedAPI.saveSetting(e,t)}function za(e){let t=e.options?.findIndex(a=>a.value===Ye[e.key])??-1;ie(e.key,e.options?e.options[(t+1)%e.options.length].value:!Ye[e.key])}async function Ra(){await StremioEnhancedAPI.registerSettings(fe.map(t=>({key:t.key,type:t.options?"select":"toggle",label:t.label,description:t.description,defaultValue:t.initial,options:t.options})));let e=await Promise.all(fe.map(t=>StremioEnhancedAPI.getSetting(t.key)));fe.forEach((t,a)=>Ft(t.key,e[a])),StremioEnhancedAPI.onSettingsSaved(t=>{for(let[a,o]of Object.entries(t??{}))Ft(a,o)})}var Re=[{id:"home",label:"Home",hash:"#/"},{id:"movies",label:"Movies",hash:"#/?tab=movies"},{id:"shows",label:"Shows",hash:"#/?tab=shows"},{id:"anime",label:"Anime",hash:"#/?tab=anime"}],Oe=(e=location.hash)=>e.replace(/^#\/?/,"").split(/[/?]/)[0]||"board",an=e=>e==="detail"||e==="settings";function gt(e=location.hash){if(Oe(e)!=="board")return null;let t=new URLSearchParams(e.split("?")[1]).get("tab");return Re.find(a=>a.id===t)?.id??"home"}var Oa="#/",ut=()=>Oa;function Da(e){let t=()=>{let a=Oe();document.documentElement.dataset.mgRoute=a,!an(a)&&a!=="player"&&(Oa=location.hash||"#/"),e()};return window.addEventListener("hashchange",t),t(),()=>{window.removeEventListener("hashchange",t),delete document.documentElement.dataset.mgRoute}}function _a(){let e=a=>o=>{let n=o.closest(".route-container");if(n)return n.dataset.mgKind=a,()=>{delete n.dataset.mgKind}},t=[re(`.route-content > ${_("details")}`,e("detail")),re(`.route-content > ${_("settings-container")}`,e("settings"))];return()=>t.forEach(a=>a())}var on=16,Je=/Mac/.test(navigator.platform)?"\u2318":"Ctrl ",nn={top:"below",bottom:"above",side:"right"},Le=null,Na="",De=e=>()=>{location.hash=e};function Vt(){let e=document.documentElement.dataset.mgRoute;e!=="detail"&&e!=="settings"&&(Na=gt()??""),Le?.querySelectorAll(".mg-tab").forEach(t=>{let a=t.dataset.tab===Na;t.classList.toggle("selected",a),a?t.setAttribute("aria-current","page"):t.removeAttribute("aria-current")})}async function rn(){let e=await Ca().catch(()=>!1);return[{label:"Library",glyph:m.library,run:De("#/library")},{label:"Discover",glyph:m.discover,run:De("#/discover")},{label:"Calendar",glyph:m.calendar,run:De("#/calendar")},{label:"Add-ons",glyph:m.addons,run:De("#/addons")},{label:qe()?"Dark mode":"Light mode",glyph:qe()?m.moon:m.sun,run:()=>ie("appearance",qe()?"dark":"light")},{label:"Settings",glyph:m.settings,run:De("#/settings")},e?{label:"Log out",glyph:m.out,run:()=>void He("Ctx",{action:"Logout"})}:{label:"Log in",glyph:m.account,run:De("#/intro")}]}function sn(e){let t=V("barPosition"),a=r("header","mg-bar");a.dataset.mgSide=nn[t];let o=r("a","mg-name","Stremio");o.href="#/";let n=r("nav","mg-tabs");n.setAttribute("aria-label","Main"),Re.forEach(({id:p,label:g,hash:u},v)=>{let c=r("a","mg-tab");c.href=u,c.dataset.tab=p,t==="top"?c.append(r("span","",g)):(c.append(I(m[p])),c.setAttribute("aria-label",g),c.dataset.mgTip=g,c.dataset.mgKeys=`${Je}${v+1}`),n.append(c)});let s=j("Search",I(m.search),"round",e);s.dataset.mgKeys=`${Je}K`;let d=j("Account and more",I(m.account),"round",async()=>ye(d,await rn()));d.setAttribute("aria-haspopup","menu");let l=r("div","mg-bar-end");return l.append(s,d),a.append(o,n,l),a}function Ka(e){let t=()=>{};ke(n=>n==="barPosition"&&t());let a=n=>{if(!(n.metaKey||n.ctrlKey)||n.altKey||n.shiftKey||document.documentElement.dataset.mgRoute==="player")return;let s=Re[Number(n.key)-1];!s||document.querySelector(".mg-intro")||(n.preventDefault(),location.hash=s.hash)};window.addEventListener("keydown",a);let o=re(".routes-container",n=>{let s=()=>{document.documentElement.dataset.mgBar=V("barPosition");let p=sn(e);Le?.remove(),Le=p,n.prepend(p),Vt()};t=s,s();let d=p=>{let g=p.target;g instanceof HTMLElement&&g.scrollHeight>g.clientHeight&&g.clientHeight>innerHeight/2&&Le?.toggleAttribute("data-over",g.scrollTop>on)},l=()=>Le?.removeAttribute("data-over");return n.addEventListener("scroll",d,{capture:!0,passive:!0}),window.addEventListener("hashchange",l),()=>{n.removeEventListener("scroll",d,!0),window.removeEventListener("hashchange",l),Le?.remove(),Le=null,t=()=>{}}});return()=>{window.removeEventListener("keydown",a),o()}}var Wa=`/* The top bar, buttons, menus and Quick Look. Every value comes from the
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

:is(.mg-button, .mg-tab, .mg-name, .mg-card, .mg-dot, .mg-menu-item, .mg-episode, .mg-source, .mg-row-title a, .mg-note a, .mg-choices [role="switch"]):focus-visible {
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
`;var dn=160,cn=130,mn=["--ds-color-action-light-9","--ds-color-decor-switch-on","--ds-color-warning-light-9","--ds-color-decor-wash-cool","--ds-color-decor-wash-teal","--ds-color-white"],Bt=e=>getComputedStyle(document.documentElement).getPropertyValue(e).trim();function ja(e){let t=r("canvas","mg-effect");t.setAttribute("aria-hidden","true");let a=t.getContext("2d"),o=Math.min(devicePixelRatio||1,2),n=()=>{t.width=innerWidth*o,t.height=innerHeight*o};n(),window.addEventListener("resize",n),document.body.append(t);let s=0,d=0,l=()=>{cancelAnimationFrame(d),window.removeEventListener("resize",n),t.remove()},p=g=>{let u=s?Math.min((g-s)/1e3,.05):0;if(s=g,!a)return l();a.setTransform(o,0,0,o,0,0),a.clearRect(0,0,innerWidth,innerHeight),e(a,u,innerWidth,innerHeight)?d=requestAnimationFrame(p):l()};return d=requestAnimationFrame(p),{canvas:t,stop:l}}function ht(){let e=mn.map(Bt),t=Array.from({length:dn},(a,o)=>{let n=o%2===0,s=(n?-62:-118)+(Math.random()-.5)*44,d=innerHeight*(1.1+Math.random()*.95);return{x:n?-10:innerWidth+10,y:innerHeight*.92,vx:Math.cos(s*Math.PI/180)*d*.75,vy:Math.sin(s*Math.PI/180)*d,size:6+Math.random()*6,long:.45+Math.random()*.9,spin:Math.random()*6,turn:(Math.random()-.5)*11,colour:e[o%e.length]}});ja((a,o,n,s)=>{let d=0;for(let l of t){let p=Math.exp(-1.5*o);l.vx*=p,l.vy=l.vy*p+s*.85*o,l.x+=l.vx*o+Math.sin(l.spin)*14*o,l.y+=l.vy*o,l.spin+=l.turn*o,!(l.y>s+20&&l.vy>0)&&(d+=1,a.save(),a.translate(l.x,l.y),a.rotate(l.spin*.6),a.scale(1,Math.cos(l.spin)),a.fillStyle=l.colour,a.fillRect(-l.size/2,-l.size*l.long/2,l.size,l.size*l.long),a.restore())}return d>0})}var ge=null,qt=()=>!!(ge&&!ge.ending);function vt(){if(ge){ge.ending=!ge.ending;return}let e=Array.from({length:cn},()=>({x:Math.random(),y:-Math.random()*1.1,depth:.35+Math.random()*.65,sway:Math.random()*6.3})),t=Bt("--ds-color-white"),a=Bt("--ds-color-action-light-7"),o=ja((n,s,d,l)=>{let p=document.documentElement.dataset.theme==="light";n.fillStyle=p?a:t;let g=0;for(let u of e){if(u.y+=(.05+.1*u.depth)*s,u.sway+=s*(.5+u.depth*.6),u.y>1.03){if(ge?.ending)continue;u.y=-.03,u.x=Math.random()}ge?.ending&&u.y<0&&(u.y=2),g+=1,n.globalAlpha=.35+u.depth*.55,n.beginPath(),n.arc((u.x+Math.sin(u.sway)*.012)*d,u.y*l,1.2+u.depth*2.6,0,6.3),n.fill()}return g?!0:(ge=null,!1)});ge=Object.assign(o,{ending:!1})}function Fa(){ge?.stop(),ge=null}var Va=`/* The introduction. Every value comes from the Refract design system. */

.mg-intro {
    position: fixed;
    inset: 0;
    z-index: 2147483200;
    display: grid;
    place-items: center;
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
        color-mix(in srgb, var(--ds-color-neutral-dark-1) 58%, transparent)
    );
    -webkit-backdrop-filter: blur(var(--ds-space-12));
    backdrop-filter: blur(var(--ds-space-12));
}

.mg-intro-stage {
    position: relative;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-40);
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

.mg-intro-key:last-child .mg-intro-cap {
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

.mg-intro-skip {
    position: absolute;
    bottom: var(--ds-space-32);
    border-color: transparent;
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro:has(.mg-intro-demo) .mg-intro-skip {
    display: none;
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
    .mg-intro-cap::before,
    .mg-intro-demo-bar::before {
        animation: none;
    }
}
`;var ft=e=>()=>{location.hash=e},gn=[...Re.map(e=>[e.label,e.hash,m[e.id]]),["Library","#/library",m.library,"saved my list"],["Discover","#/discover",m.discover,"browse catalogs"],["Calendar","#/calendar",m.calendar,"upcoming episodes"],["Add-ons","#/addons",m.addons,"addons extensions"],["Settings","#/settings",m.settings,"preferences options"]],un=[["Player settings","#/settings/player"],["Streaming settings","#/settings/streaming"],["Shortcuts","#/settings/shortcuts"]],hn=[["Themes","themes"],["Plugins","plugins"],["Marketplace","marketplace"]],vn={appearance:m.moon,barPosition:m.bar,rotateFeatured:m.next,ambient:m.sun,quickLook:m.info,titleView:m.picture,trailers:m.movies,skipIntro:m.skip,pauseScreen:m.pause,playerControls:m.addons,widgetsPlaying:m.widgets,widgetClock:m.calendar,widgetEnds:m.pause,widgetNext:m.episodes,widgetSleep:m.moon,widgetWeather:m.sun},fn={appearance:"light dark theme appearance",barPosition:"top bottom side dock navigation tabs",titleView:"full screen sheet details",trailers:"video autoplay preview",skipIntro:"auto skip intro recap credits",ambient:"glow colours",playerControls:"video player widgets traditional layout"},Ba=[];async function qa(){Ba=(await ze().catch(()=>[])).slice(0,3).map(e=>({section:"Continue watching",title:e.name,subtitle:e.left,poster:e.poster??"",verb:"Resume",run:ft(e.deepLinks?.player||e.deepLinks?.metaDetailsStreams||Me(e))}))}var Ga=()=>Ba;function Gt(){return[...fe.map(e=>{let t=V(e.key);return{section:"Settings",title:e.label,glyph:vn[e.key],words:fn[e.key],state:e.options?e.options.find(a=>a.value===t)?.label??"":t,verb:e.options?"Change":t?"Turn off":"Turn on",stays:!0,run:()=>za(e)}}),...gn.map(([e,t,a,o])=>({section:"Go to",title:e,glyph:a,words:o,verb:"Open",run:ft(t)})),...un.map(([e,t])=>({section:"Go to",title:e,glyph:m.settings,words:"settings",verb:"Open",run:ft(t)})),...("__STREMIO_SHELL__"in window?hn:[]).map(([e,t])=>({section:"Go to",title:e,glyph:m.addons,words:"settings enhanced",verb:"Open",run:ft(`#/settings/enhanced/${t}`)})),{section:"Fun",title:"Confetti",glyph:m.party,words:"party celebrate",verb:"Throw",run:ht},{section:"Fun",title:qt()?"Stop the snow":"Let it snow",glyph:m.snow,words:"winter christmas snow",verb:qt()?"Stop":"Start",run:vt},{section:"Help",title:"Show the introduction",glyph:m.keyboard,words:"tutorial onboarding shortcut help",verb:"Show",run:()=>Xe()}]}function Ua(e,t){let a=t.trim().toLowerCase(),o=e.title.toLowerCase();return!a||o.startsWith(a)?3:` ${o}`.includes(` ${a}`)?2:o.includes(a)||a.length>1&&` ${e.words??""}`.includes(` ${a}`)?1:0}var Ya=["Search titles, pages and settings","Try \u201CDune\u201D","Try \u201Clight mode\u201D","Try \u201Clet it snow\u201D","Try \u201Cbar position\u201D","Try \u201Cconfetti\u201D"];function Ja(e,t){let a=0;if(e.placeholder=t[0],matchMedia("(prefers-reduced-motion: reduce)").matches)return()=>{};let o=0,n=window.setInterval(()=>{e.value||(e.dataset.turning="",o=window.setTimeout(()=>{a=(a+1)%t.length,e.placeholder=t[a],delete e.dataset.turning},180))},2600);return()=>{clearInterval(n),clearTimeout(o)}}var bn="https://v3-cinemeta.strem.io/catalog",wn=180,yn=4;async function Xa(e,t,a){let o=await fetch(`${bn}/${e}/top/search=${encodeURIComponent(t)}.json`,{signal:a});return o.ok?((await o.json()).metas??[]).slice(0,yn):[]}var Te=e=>()=>{location.hash=e},_e=null;var kn=()=>_e?.();function Qe(){if(_e)return;let e=document.activeElement,t=[],a=[],o=0,n=0,s,d=r("div","mg-palette-backdrop"),l=r("div","mg-palette");l.setAttribute("role","dialog"),l.setAttribute("aria-modal","true"),l.setAttribute("aria-label","Command bar");let p=r("label","mg-palette-field"),g=r("span","mg-palette-lead");g.append(I(m.search));let u=r("span","mg-palette-entry"),v=r("span","mg-palette-ghost");v.setAttribute("aria-hidden","true");let c=r("input","mg-palette-input");c.type="text",c.setAttribute("aria-label","Search titles, pages and settings"),c.setAttribute("role","combobox"),c.setAttribute("aria-expanded","true"),c.setAttribute("aria-autocomplete","both"),c.setAttribute("aria-controls","mg-palette-list"),c.autocomplete="off",c.spellcheck=!1,u.append(v,c),p.append(g,u);let L=r("div","mg-palette-chips");for(let[h,w,A]of[["Home",m.home,Te("#/")],["Movies",m.movies,Te("#/?tab=movies")],["Shows",m.shows,Te("#/?tab=shows")],["Library",m.library,Te("#/library")],["Settings",m.settings,Te("#/settings")],["Confetti",m.party,ht],["Snow",m.snow,vt]]){let x=r("button","mg-palette-chip");x.type="button",x.tabIndex=-1,x.setAttribute("aria-label",h),x.dataset.mgTip=h,x.append(I(w)),x.addEventListener("click",()=>{ee(),A()}),L.append(x)}let P=r("ul","mg-palette-list");P.id="mg-palette-list",P.setAttribute("role","listbox"),P.setAttribute("aria-label","Results");let T=h=>Number(h.target.closest?.('[role="option"]')?.id.replace("mg-palette-item-","")??-1);P.addEventListener("pointermove",h=>{let w=T(h);w>=0&&w!==o&&N(w)}),P.addEventListener("click",h=>q(T(h)));let k=r("div","mg-palette-footer"),C=(h,w)=>{let A=r("span","");return A.append(w,r("kbd","",h)),A},M=()=>{let h=c.value;if(h)return[t[o],...t].find(w=>w?.title.toLowerCase().startsWith(h.toLowerCase())&&w.title.length>h.length)},E=()=>{let h=M()?.title.slice(c.value.length)??"",w=r("span","",c.value);v.replaceChildren(...h?[w,h]:[]);let A=t[o];k.replaceChildren(...h?[C("\u21E5","Fill in")]:[],C("esc","Close"),...A?[C("\u21B5",A.verb)]:[])},R=()=>{let h=c.value.trim();if(!h)return[...Ga(),...Gt()];let w=Gt().map(x=>({c:x,score:Ua(x,h)})).filter(x=>x.score>0).sort((x,z)=>z.score-x.score),A=h.length>1?w.filter(x=>x.score===3):[];return[...A.map(({c:x})=>({...x,section:"Best match"})),...a,...w.filter(x=>!A.includes(x)).map(({c:x})=>x),{section:"Search",title:`Search Stremio for \u201C${h}\u201D`,glyph:m.search,verb:"Search",run:Te(`#/search?search=${encodeURIComponent(h)}`)}]},D=()=>{t=R(),o=Math.min(o,Math.max(t.length-1,0)),P.replaceChildren();let h="";t.forEach((w,A)=>{if(w.section!==h){h=w.section;let i=r("li","mg-palette-section",h);i.setAttribute("role","presentation"),P.append(i)}let x=r("li","mg-palette-item");if(x.id=`mg-palette-item-${A}`,x.setAttribute("role","option"),x.setAttribute("aria-selected",String(A===o)),w.poster!==void 0){let i=r("img","mg-palette-poster");i.alt="",i.loading="lazy",w.poster&&(i.src=w.poster),x.append(i)}else if(w.glyph){let i=r("span","mg-palette-glyph");i.append(I(w.glyph)),x.append(i)}let z=r("span","mg-palette-text");if(z.append(r("span","mg-palette-title",w.title)),w.subtitle&&z.append(r("span","mg-palette-subtitle",w.subtitle)),x.append(z),typeof w.state=="boolean"){let i=r("span","mg-palette-switch");i.toggleAttribute("data-on",w.state),i.setAttribute("role","img"),i.setAttribute("aria-label",w.state?"On":"Off"),x.append(i)}else w.state&&x.append(r("span","mg-palette-state",w.state));P.append(x)}),c.setAttribute("aria-activedescendant",`mg-palette-item-${o}`),L.hidden=c.value!=="",E()},N=h=>{t.length!==0&&(o=(h+t.length)%t.length,P.querySelectorAll('[role="option"]').forEach(w=>w.setAttribute("aria-selected",String(w.id===`mg-palette-item-${o}`))),c.setAttribute("aria-activedescendant",`mg-palette-item-${o}`),document.getElementById(`mg-palette-item-${o}`)?.scrollIntoView({block:"nearest"}),E())},q=h=>{let w=t[h];if(w){if(w.stays){w.run();let A=P.scrollTop;D(),P.scrollTop=A;return}ee(),w.run()}},oe=()=>{clearTimeout(n),s?.abort();let h=c.value.trim();h.length<2||(n=window.setTimeout(async()=>{let w=s=new AbortController;try{let[A,x]=await Promise.all([Xa("movie",h,w.signal),Xa("series",h,w.signal)]);if(w.signal.aborted)return;a=[...A,...x].map(z=>({section:"Titles",title:z.name,subtitle:[z.type==="series"?"Show":"Movie",z.releaseInfo,z.imdbRating&&`IMDb ${z.imdbRating}`].filter(Boolean).join(" \xB7 "),poster:z.poster??"",verb:"Open",run:Te(`#/detail/${z.type}/${encodeURIComponent(z.id)}`)})),D()}catch(A){w.signal.aborted||StremioEnhancedAPI.logger.warn(`Search failed: ${A}`)}},wn))},te=()=>{let h=M();return h?(c.value=h.title,X(),!0):!1},X=()=>{o=0,a=[],D(),P.scrollTop=0,oe()};c.addEventListener("input",X),c.addEventListener("keydown",h=>{let w=c.selectionStart===c.value.length&&c.selectionEnd===c.value.length;if(h.key==="ArrowDown")N(o+1);else if(h.key==="ArrowUp")N(o-1);else if(h.key==="Enter"&&!h.isComposing)q(o);else if(h.key==="Escape")ee();else if(h.key==="Tab")te();else if(!(h.key==="ArrowRight"&&w&&te()))return h.stopPropagation();h.preventDefault(),h.stopPropagation()}),d.addEventListener("mousedown",h=>{h.target===d&&ee()}),l.append(p,L,P,k),d.append(l),document.body.append(d);let se=Ja(c,Ya),ee=()=>{_e=null,clearTimeout(n),s?.abort(),se(),d.dataset.closing="",setTimeout(()=>d.remove(),160),e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0})};_e=ee,D(),c.focus(),qa().then(()=>_e===ee&&c.value===""&&o===0&&D())}function Qa(){let e=new Set,t=()=>_e?kn():Qe(),a=()=>document.querySelector(".mg-intro")!==null;window.addEventListener("keydown",o=>{if(o.code==="MetaLeft"||o.code==="MetaRight"){e.add(o.code),e.size===2&&!o.repeat&&!a()&&t();return}(o.metaKey||o.ctrlKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="k"&&!a()&&(o.preventDefault(),o.stopPropagation(),t())},!0),window.addEventListener("keyup",o=>void e.delete(o.code),!0),window.addEventListener("blur",()=>e.clear())}var eo="mg-introduced",xn=3e3,Ut=Je==="\u2318",Ne=e=>new Promise(t=>setTimeout(t,e));function bt(e){let t=r("h1","mg-intro-line");return t.setAttribute("aria-label",e.replace(/\*/g,"")),e.split(" ").forEach((a,o)=>{let n=r(a.startsWith("*")?"em":"span","",a.replace(/\*/g,""));n.setAttribute("aria-hidden","true"),n.style.setProperty("--mg-turn",String(o)),t.append(n," ")}),t}var Za=[[m.search,"Dune: Part Two"],[m.moon,"Light mode"],[m.bar,"Bar position"],[m.snow,"Let it snow"]],Yt=!1;function Xe(){if(Yt)return;Yt=!0;let e=document.activeElement,t=r("div","mg-intro");t.setAttribute("role","dialog"),t.setAttribute("aria-modal","true"),t.setAttribute("aria-label","Introduction"),t.tabIndex=-1;let a=r("div","mg-intro-stage");a.setAttribute("aria-live","polite");let o=j("Skip",null,"plain",()=>L());o.classList.add("mg-intro-skip"),t.append(r("div","mg-intro-mist"),a,o),document.body.append(t),t.focus({preventScroll:!0});let n=!1,s=()=>{},d=async(...k)=>{a.childElementCount&&(a.dataset.leaving="",await Ne(360),delete a.dataset.leaving),n||a.replaceChildren(...k)},l=Ut?[p("\u2318","command","Left","MetaLeft"),p("\u2318","command","Right","MetaRight")]:[p("\u2303","ctrl","Hold","Control"),p("K","","Press","KeyK")];function p(k,C,M,E){let R=r("div","mg-intro-key");R.dataset.code=E;let D=r("div","mg-intro-cap");return D.append(r("b","",k),r("span","",C)),R.append(D,r("small","",M)),R}let g=(k,C)=>{for(let M of l)k.code.startsWith(M.dataset.code??"-")&&M.toggleAttribute("data-down",C)},u=k=>{if(g(k,!0),((k.metaKey||k.ctrlKey)&&k.key.toLowerCase()==="k"||l.every(M=>M.hasAttribute("data-down")))&&s(),k.key==="Escape")L();else if(k.key==="Enter"&&a.querySelector(".mg-intro-demo")&&!(document.activeElement instanceof HTMLButtonElement))P();else if(k.key==="Tab"){let M=[...t.querySelectorAll("button")],E=M.indexOf(document.activeElement);M[(E+(k.shiftKey?M.length-1:1)+(E<0&&k.shiftKey?1:0))%M.length]?.focus()}else if(document.activeElement instanceof HTMLButtonElement&&(k.key==="Enter"||k.key===" "))return k.stopPropagation();k.preventDefault(),k.stopPropagation()},v=k=>g(k,!1),c=()=>l.forEach(k=>k.removeAttribute("data-down"));window.addEventListener("keydown",u,!0),window.addEventListener("keyup",v,!0),window.addEventListener("blur",c);let L=()=>{n||(n=!0,Yt=!1,localStorage.setItem(eo,"1"),window.removeEventListener("keydown",u,!0),window.removeEventListener("keyup",v,!0),window.removeEventListener("blur",c),t.dataset.closing="",setTimeout(()=>t.remove(),500),e instanceof HTMLElement&&e.isConnected&&e.focus({preventScroll:!0}))},P=()=>{L(),Qe()},T=()=>{let k=r("div","mg-intro-demo"),C=r("span","mg-intro-demo-icon"),M=r("span","mg-intro-demo-text"),E=r("div","mg-intro-demo-bar");E.setAttribute("aria-hidden","true"),E.append(C,M);let R=r("div","mg-intro-demo-icons");R.setAttribute("aria-hidden","true"),R.append(...[m.home,m.movies,m.shows,m.library,m.settings,m.party,m.snow].map(N=>I(N)));let D=r("div","mg-actions");return D.append(j("Try it",null,"primary",P),j("Start watching",null,"plain",L)),k.append(E,R,r("p","mg-intro-hint",`Titles, pages and settings, always ${Je}K away.`),D),(async()=>{let N=matchMedia("(prefers-reduced-motion: reduce)").matches;for(let q=0;!n;q=(q+1)%Za.length){let[oe,te]=Za[q];C.replaceChildren(I(oe));for(let X=N?te.length:1;X<=te.length&&!n;X+=1)M.textContent=te.slice(0,X),await Ne(55);await Ne(1500)}})(),k};(async()=>{await Ne(500),await d(bt("One quick *thing*")),await Ne(1700);let k=r("div","mg-intro-keys");k.append(...l);let C=r("p","mg-intro-hint mg-late-hint",Ut?"Or \u2318K, if yours has only one.":"Together.");setTimeout(()=>C.dataset.on="",xn),await d(bt(Ut?"Press both *command* keys":"Press *ctrl* and K"),k,C),!n&&(await new Promise(M=>s=M),!n&&(s=()=>{},a.dataset.done="",a.firstElementChild?.replaceWith(bt("Perfect")),await Ne(1200),delete a.dataset.done,await d(bt("Meet the *command* *bar*"),T())))})()}function to(){if(localStorage.getItem(eo))return;let e=window.setInterval(()=>{document.documentElement.dataset.mgRoute!=="board"||!document.querySelector(".mg-hero-slide")||document.querySelector(".modals-container > *, .modal-container")||(clearInterval(e),Xe())},500)}function wt(e){let{origin:t,pathname:a,search:o}=new URL(e,location.href);return!location.pathname.startsWith("/proxy/")||t===location.origin?e:`${location.origin}/proxy/d=${encodeURIComponent(t)}${a}${o}`}var yt=96,kt=64,ao=e=>Math.min(255,Math.max(0,e));function En(e,t){let a=document.createElement("canvas"),o=a.getContext("2d",{willReadFrequently:!0});if(!o)return"";a.width=4,a.height=3,o.drawImage(e,0,0,4,3);let n=document.createElement("canvas");n.width=yt,n.height=kt;let s=n.getContext("2d");if(!s)return"";s.imageSmoothingQuality="high",s.drawImage(a,0,0,yt,kt);let d=s.getImageData(0,0,yt,kt),{data:l}=d,p=[0,0,0],g=0;for(let v=0;v<l.length;v+=4){let c=Math.max(l[v],l[v+1],l[v+2])-Math.min(l[v],l[v+1],l[v+2])+1;g+=c,p.forEach((L,P)=>p[P]+=l[v+P]*c)}let u=t?.35:.45;for(let v=0;v<l.length;v+=4){let[c,L,P]=p.map((E,R)=>E/g*(1-u)+l[v+R]*u),T=.3*c+.59*L+.11*P,k=Math.max(c,L,P,1);[c,L,P].forEach((E,R)=>{let D=ao(T+(E-T)*1.25)*(t?230/k:1);l[v+R]=ao(t?255-(255-D)*.5:D)});let C=Math.floor(v/4/yt)/(kt-1),M=1-Math.min(1,Math.max(0,(C-.35)/.65));l[v+3]=255*M*M*(3-2*M)}return s.putImageData(d,0,0),n.toDataURL("image/png")}function xt(){let e=r("div","mg-glow");e.setAttribute("aria-hidden","true");let t=null,a=async()=>{let n=t;if(!n)return;let s=new Image;s.crossOrigin="anonymous",s.src=wt(n);try{if(await s.decode(),n!==t)return;let d=r("img","");d.alt="",d.src=En(s,document.documentElement.dataset.theme==="light");let l=[...e.children];e.append(d),d.addEventListener("animationend",()=>l.forEach(p=>p.remove()),{once:!0})}catch{}};return new MutationObserver(()=>{e.isConnected&&a()}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),{node:e,light(n){t=n,a()}}}var ro=7,Mn=9e3,so=24,Sn=matchMedia("(prefers-reduced-motion: reduce)");function Ln(e,t=!1){let a=r("a","mg-card");a.href=t?lt(e):Me(e),a.setAttribute("aria-label",[e.name,t&&e.left].filter(Boolean).join(", "));let o=de(e,"mg-card-art","card");o.querySelector("img")?.setAttribute("loading","lazy");let n=r("div","mg-card-foot");if(n.append(ve(e,"span","mg-card-logo")),t){e.left&&n.append(r("span","mg-card-left",e.left));let s=r("span","mg-progress");s.style.setProperty("--mg-progress",`${e.progress??0}%`),n.append(s)}return o.append(n),a.append(o),xa(a,e),a}function Et(e,t=!1){let a=r("section","mg-row");a.dataset.key=e.key;let o=r("h2","mg-row-title");if(e.href){let s=r("a","",e.name);s.href=e.href,s.append(I(m.next)),o.append(s)}else o.textContent=e.name;let n=r("div","mg-row-cards");return n.append(...e.titles.slice(0,so).map(s=>Ln(s,t))),a.append(o,n),a}function Mt(e){let t=r("section","mg-row mg-loading");t.append(r("h2","mg-row-title",e));let a=r("div","mg-row-cards");return a.append(...Array.from({length:6},()=>r("div","mg-card"))),t.append(a),t}function Tn(){let e=r("section","mg-hero mg-loading");e.setAttribute("aria-label","Featured");let t=r("div","mg-hero-art"),a=r("div","mg-hero-lead"),o=r("div","mg-dots");e.append(t,a,o);let n=xt(),s=[],d=-1,l=!1,p=u=>{if(u===d||!s[u])return;d=u;let v=s[u],c=[...t.children],L=de(v,"mg-hero-slide","full"),P=()=>{if(d!==u)return L.remove();L.dataset.on="",L.addEventListener("animationend",()=>c.forEach(C=>C.remove()),{once:!0})},T=[...L.querySelectorAll("img")].at(-1);T?.addEventListener("load",P,{once:!0}),T?.addEventListener("error",P,{once:!0}),t.append(L);let k=r("div","mg-hero-text");k.append(ve(v,"h1","mg-hero-logo"),r("p","mg-hero-facts",$e(v)),r("p","mg-hero-story",v.description??""),mt(v,"details")),a.replaceChildren(k),[...o.children].forEach((C,M)=>C.setAttribute("aria-pressed",String(M===u))),V("ambient")&&n.light(me(v))},g=window.setInterval(()=>{let u=e.getBoundingClientRect();!V("rotateFeatured")||l||Sn.matches||document.hidden||!e.offsetParent||u.bottom<u.height/2||location.hash.startsWith("#/detail")||location.hash.startsWith("#/settings")||e.matches(":hover, :focus-within")||p((d+1)%s.length)},Mn);return{node:e,glow:n.node,show(u){u.length===0||s.length>0||(s=u,e.classList.remove("mg-loading"),o.append(...s.map((v,c)=>{let L=r("button","mg-dot");return L.type="button",L.setAttribute("aria-label",v.name),L.addEventListener("click",()=>{l=!0,p(c)}),L})),p(0))},stop:()=>clearInterval(g)}}var io=e=>e.filter(t=>me(t)&&t.description).slice(0,ro),oo=String(new Date().getFullYear()),no=(e,t)=>t.map(a=>[a,()=>pe(e,"top",a,a)]),An={movies:[["Trending",()=>pe("movie","top","Trending")],["New",()=>pe("movie","year","New",oo)],["Featured",()=>pe("movie","imdbRating","Featured")],...no("movie",["Action","Comedy","Drama","Sci-Fi","Thriller","Animation","Documentary"])],shows:[["Trending",()=>pe("series","top","Trending")],["New",()=>pe("series","year","New",oo)],["Featured",()=>pe("series","imdbRating","Featured")],...no("series",["Drama","Comedy","Crime","Sci-Fi","Mystery","Animation","Documentary"])],anime:[["Trending",()=>pe("series","top","Trending","Anime")],["Movies",()=>pe("movie","top","Movies","Anime")],["Featured",()=>pe("series","imdbRating","Featured","Anime")]]},Jt=new Map;function Pn(e,t){let a=Jt.get(e);return a||(a=t(),Jt.set(e,a),a.catch(()=>Jt.delete(e))),a}function Cn(e,t,a){let o=new Map,n=new IntersectionObserver(s=>s.forEach(({isIntersecting:d,target:l})=>{d&&(n.unobserve(l),o.get(l)?.())}),{rootMargin:"600px"});return An[e].forEach(([s,d],l)=>{let p=Mt(s);a.append(p),o.set(p,async()=>{try{let g=await Pn(`${e}/${s}`,d);if(!p.isConnected)return;l===0&&t.show(io(g.titles)),g.titles.length===0?p.remove():p.replaceWith(Et(g))}catch(g){p.remove(),StremioEnhancedAPI.logger.warn(`${s} did not load: ${g}`)}}),n.observe(p)}),()=>n.disconnect()}function Hn(e,t){let a=r("div",""),o=r("div","");o.append(Mt("Trending movies"),Mt("Trending shows")),t.append(a,o);let n="",s=!1,d=async()=>{let v=await ze().catch(()=>[]);if(s)return;let c=Ta(so),L=JSON.stringify([v.map(P=>[P.id,P.progress,P.left]),c.map(P=>P.id)]);L!==n&&(n=L,a.replaceChildren(...v.length?[Et({key:"watching",name:"Continue watching",titles:v},!0)]:[],...c.length?[Et({key:"list",name:"My list",href:"#/library",titles:c})]:[]))},l=async()=>{let v=await dt().catch(()=>null);if(s||!v||v.rows.length===0)return;let c=new Map([...o.children].map(T=>[T.dataset.key,T]));o.replaceChildren(...v.rows.map(T=>c.get(T.key)??Et(T)),...v.loading?[Mt("Loading")]:[]);let[L,P]=["movie","series"].map(T=>io(v.rows.find(k=>k.type===T)?.titles??[]));L.length&&P.length?e.show(P.flatMap((T,k)=>L[k]?[L[k],T]:[T]).slice(0,ro)):v.loading||e.show([...L,...P])},p=0,g=()=>{p||=window.setTimeout(()=>{p=0,d(),l()},120)},u=[ba(()=>{Sa(),g()}),Ie(["board","ctx","continue_watching_preview","library_items"],g)];return()=>{s=!0,clearTimeout(p),u.forEach(v=>v())}}var St=()=>{},lo=()=>St();function co(){return re(_("board-content"),e=>{if(!ca(e,"board-content"))return;let t=r("main","mg-page");e.prepend(t);let a=null,o=()=>{},n=()=>{let s=gt()??a??"home";if(s===a)return;a=s,o();let d=Tn(),l=r("div","mg-rows");t.replaceChildren(d.glow,d.node,l),e.scrollTop=0;let p=s==="home"?Hn(d,l):Cn(s,d,l);o=()=>{d.stop(),p()}};return St=n,n(),()=>{o(),t.remove(),St===n&&(St=()=>{})}})}var mo=`/* Home, Movies, Shows and Anime. Every value comes from the Refract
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
`;var po=`/* The command bar. Every value comes from the Refract design system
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
`;var go=1600,Ke=.25,zn=5,Rn=50,On=240,We=window,Dn=e=>(We.chrome?.webview??We.ipc)?.postMessage(JSON.stringify({action:"requestThumbnail",time:e,maxWidth:On}));function uo(e,t,a){let o=r("div","mg-film");o.setAttribute("aria-hidden","true"),e.querySelector(":scope > [class*='video-layer-']")?.after(o),o.isConnected||e.prepend(o);let n=new Map,s=null,d=0,l=-go,p=(T,k,C)=>{let M=T.getContext("2d");if(!M||!s)return;let{clientWidth:E,clientHeight:R}=e,D=Math.min(E/s.naturalWidth,R/s.naturalHeight),N=s.naturalWidth*D,q=s.naturalHeight*D;M.globalAlpha=C,M.fillRect(0,0,T.width,T.height),M.drawImage(s,((E-N)/2-k.x)*Ke,((R-q)/2-k.y)*Ke,N*Ke,q*Ke)},g=()=>document.dispatchEvent(new CustomEvent("mg-film",{detail:o})),u=()=>{if(!s)return;let T=[...e.querySelectorAll("[data-mg-glass]")].filter(E=>!E.closest(".mg-pause, .mg-skip:not([data-on])")&&!E.parentElement?.closest("[data-mg-glass]")),k=new Set(T);for(let[E,R]of n)k.has(E)||(R.remove(),n.delete(E));let C=T.map(E=>E.getBoundingClientRect()),M=!1;T.forEach((E,R)=>{let D=C[R],N=n.get(E);N||n.set(E,N=r("canvas",E.closest(".mg-skip")?"mg-film-skip":E.closest(".mg-widgets")?"mg-film-widget":""));let q=[D.x,D.y,D.width,D.height].map(Math.round).join(" ");if(N.dataset.at===q||(N.dataset.at=q,M=!0,N.hidden=!D.width,!D.width))return;let[oe,te]=[Math.ceil(D.width*Ke),Math.ceil(D.height*Ke)];(N.width!==oe||N.height!==te)&&(N.width=oe,N.height=te,Object.assign(N.style,{width:`${D.width-2}px`,height:`${D.height-2}px`,borderRadius:getComputedStyle(E).borderRadius})),N.style.left=`${D.x+1}px`,N.style.top=`${D.y+1}px`,p(N,D,1),N.isConnected||o.append(N)}),M&&g()},v=T=>{let k=!s;if(s=T,clearInterval(d),u(),k)return;let C=zn;d=window.setInterval(()=>{C-=1;for(let[M,E]of n)E.hidden||p(E,M.getBoundingClientRect(),C?1/(C+1):1);g(),C||clearInterval(d)},Rn)},c=We.__receiveThumbnailPreview,L=T=>{c?.(T);let k=t()?.currentTime??-1;if(!T?.dataUrl||Math.abs(T.time-k)>12||!a())return;let C=new Image;C.src=T.dataUrl,C.decode().then(()=>o.isConnected&&v(C),()=>{})};We.__receiveThumbnailPreview=L;let P=window.setInterval(()=>{if(!a())return;u();let T=t();!T||!(T.duration>0)||Date.now()-l<go||T.paused&&s||(l=Date.now(),Dn(T.currentTime))},200);return{place:u,stop(){clearInterval(P),clearInterval(d),We.__receiveThumbnailPreview===L&&(We.__receiveThumbnailPreview=c),o.remove()}}}var Xt={recap:"recap",intro:"intro",outro:"credits"},_n="https://api.introdb.app/segments",Nn=10080*60*1e3,Kn="mg-skip:",Wn=8e3;function jn(e){return["recap","intro","outro"].flatMap(t=>{let a=Number(e[t]?.start_ms??NaN)/1e3,o=Number(e[t]?.end_ms??NaN)/1e3;return Number.isFinite(a)&&Number.isFinite(o)&&a>=0&&o-a>=2?[{kind:t,from:a,to:o}]:[]})}function Fn(e){try{let{until:t,segments:a}=JSON.parse(localStorage.getItem(e)??"null")??{};if(t>Date.now()&&Array.isArray(a))return a}catch{}return localStorage.removeItem(e),null}async function ho(e){let[,t,a,o]=e.match(/^(tt\d+):(\d+):(\d+)$/)??[];if(!t)return[];let n=Kn+e,s=Fn(n);if(s)return s;let d=await fetch(wt(`${_n}?imdb_id=${t}&season=${a}&episode=${o}`),{signal:AbortSignal.timeout(Wn)});if(!d.ok&&d.status!==404)throw new Error(`introdb.app answered ${d.status}`);let l=d.ok?jn(await d.json()):[];try{localStorage.setItem(n,JSON.stringify({until:Date.now()+Nn,segments:l}))}catch{}return l}var Qt="mg-city";var Vn=[[0,"Clear"],[2,"Partly cloudy"],[3,"Cloudy"],[48,"Fog"],[57,"Drizzle"],[67,"Rain"],[77,"Snow"],[82,"Showers"],[86,"Snow showers"],[99,"Thunderstorm"]],Ze=()=>localStorage.getItem(Qt)??"";function fo(e){e.trim()?localStorage.setItem(Qt,e.trim()):localStorage.removeItem(Qt)}var je=null,vo=async(e,t)=>{let a=await fetch(`${e}?${new URLSearchParams(t)}`,{credentials:"omit",referrerPolicy:"no-referrer"});if(!a.ok)throw new Error(`Open-Meteo answered ${a.status}`);return a.json()};async function Bn(e){let t=(await vo("https://geocoding-api.open-meteo.com/v1/search",{name:e,count:"1"})).results?.[0];if(!t)return null;let a=await vo("https://api.open-meteo.com/v1/forecast",{latitude:String(t.latitude),longitude:String(t.longitude),timezone:"auto",forecast_days:"1",current:"temperature_2m,weather_code",daily:"temperature_2m_max,temperature_2m_min",temperature_unit:t.country_code==="US"?"fahrenheit":"celsius"});return{city:t.name,now:Math.round(a.current.temperature_2m),high:Math.round(a.daily.temperature_2m_max[0]),low:Math.round(a.daily.temperature_2m_min[0]),sky:Vn.find(([o])=>a.current.weather_code<=o)?.[1]??""}}function bo(){let e=Ze();if(!je||je.city!==e||Date.now()-je.at>18e5){let t=Bn(e);je={city:e,at:Date.now(),weather:t},t.catch(()=>je=null)}return je.weather}var et={clock:"widgetClock",ends:"widgetEnds",next:"widgetNext",sleep:"widgetSleep",weather:"widgetWeather"},Zt={clock:"Clock",ends:"Time left",next:"Up next",sleep:"Sleep timer",weather:"Weather"},wo=Object.keys(et),qn={clock:[-2,0],ends:[-1,0],next:[1,0],sleep:[2,0],weather:[0,1]},Gn={clock:[-1,-.5],ends:[-1,.5],next:[1,-.5],sleep:[1,.5],weather:[0,1.13]},Un=1008,ko=128,yo=ko+16,Yn=400,Jn=160,Xn=400,ea="mg-widgets",Ae=16,Qn=10,Zn=6,Lt=[15,30,45,60],er={sleep:m.moon},tr=()=>{try{return JSON.parse(localStorage.getItem(ea)??"{}")}catch{return{}}};function xo(e){let{container:t}=e,a=r("div","mg-widgets"),o=new Map,n=[],s=tr(),d=null,l=!1,p=i=>{if(i==="card")return[0,innerHeight<Xn?innerHeight:0];let y=(innerWidth>=Un?qn:Gn)[i];if(!y)return[0,0];let[b,K]=y;return[b&&Math.sign(b)*(Yn/2+Ae+ko/2+(Math.abs(b)-1)*yo),K===1||K>1?K*Jn:K*yo]},g=(i,y,[b,K])=>{let W=Math.max(0,t.clientWidth/2-i.offsetWidth/2-Ae),F=Math.max(0,t.clientHeight/2-i.offsetHeight/2-Ae),$=[Math.min(Math.max(b,-W),W),Math.min(Math.max(K,-F),F)];return i.style.setProperty("--mg-x",`${Math.round($[0])}px`),i.style.setProperty("--mg-y",`${Math.round($[1])}px`),i.dataset.mgAt=$.map(Math.round).join(" "),i.dataset.mgWidget=y,$},u=()=>{for(let[i,y]of o)g(y,i,s[i]??p(i)),y.toggleAttribute("data-free",!s[i]);d&&g(d,"card",s.card??p("card")),e.moved()},v=(i,y)=>{s[i]=y.map(Math.round),o.get(i)?.removeAttribute("data-free"),localStorage.setItem(ea,JSON.stringify(s))},c=i=>(i.dataset.mgAt??"0 0").split(" ").map(Number),L=(i,[y,b])=>{let K=[...o.values(),d].filter(F=>!!F&&F!==i),W=(F,$,B)=>{let Q=[0];for(let Y of K){let U=c(Y)[B],Z=(B?Y.offsetHeight:Y.offsetWidth)/2;Q.push(U,U-Z+$,U+Z-$,U-Z-Ae-$,U+Z+Ae+$)}let G=Q.reduce((Y,U)=>Math.abs(U-F)<Math.abs(Y-F)?U:Y);return Math.abs(G-F)<=Qn?G:F};return[W(y,i.offsetWidth/2,0),W(b,i.offsetHeight/2,1)]},P=(i,y)=>{let b=W=>{if(W.button!==0||W.target.closest('button, input, [class*="slider-"], [class*="button-container-"]'))return;let F=c(i),$=!1,B=0,Q=[0,0],G=()=>{B=0,g(i,y,L(i,[F[0]+Q[0],F[1]+Q[1]])),e.moved()},Y=Z=>{let[he,Ve]=[Z.clientX-W.clientX,Z.clientY-W.clientY];!$&&Math.hypot(he,Ve)<Zn||($=!0,i.dataset.mgDragging="",Q=[he,Ve],B||=requestAnimationFrame(G))},U=()=>{if(window.removeEventListener("pointermove",Y),window.removeEventListener("pointerup",U),window.removeEventListener("pointercancel",U),delete i.dataset.mgDragging,B&&(cancelAnimationFrame(B),G()),!$)return;v(y,c(i));let Z=he=>{he.stopPropagation(),he.preventDefault()};window.addEventListener("click",Z,{capture:!0,once:!0}),setTimeout(()=>window.removeEventListener("click",Z,!0))};window.addEventListener("pointermove",Y),window.addEventListener("pointerup",U),window.addEventListener("pointercancel",U)},K=W=>{let $={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[W.key];if(!l||!$||W.target!==i)return;W.preventDefault(),W.stopPropagation();let[B,Q]=c(i);v(y,g(i,y,[B+$[0]*Ae,Q+$[1]*Ae])),e.moved()};return i.addEventListener("pointerdown",b),i.addEventListener("keydown",K),()=>{i.removeEventListener("pointerdown",b),i.removeEventListener("keydown",K)}},T=0,k=!1,C=-1,M=()=>{C=C+1>Lt.length?-1:C+1,k=C===Lt.length,T=Lt[C]?Date.now()+Lt[C]*6e4:0,X()},E=()=>{let i=e.film();return i&&i.duration>0?(i.duration-i.currentTime)*1e3/(i.playbackRate||1):null},R=i=>new Date(i).toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"}),D=i=>new Intl.DateTimeFormat(void 0,{hour:"numeric",minute:"2-digit"}).formatToParts(i).filter(y=>y.type!=="dayPeriod").map(y=>y.value).join("").trim(),N={label:"Weather",big:"\u2013",line:""},q={clock:()=>{let i=new Date;return{label:i.toLocaleDateString(void 0,{weekday:"long"}),big:String(i.getDate()),line:R(Date.now()),small:i.toLocaleDateString(void 0,{month:"long"})}},ends:()=>{let i=E(),y=e.film();return i===null||!y?{label:"Ends at",big:"\u2013",line:""}:{label:"Ends at",big:D(Date.now()+i),line:`${Ge(i)} left`,progress:y.currentTime/y.duration*100}},next:()=>{let{meta:i,next:y}=e.now();if(y)return{label:"Up next",big:y.episode!=null?`E${y.episode}`:"Next",line:y.title,small:y.season!=null?`Season ${y.season}`:"",picture:y.thumbnail,act:e.playNext,says:`Play the next episode, ${y.title}`};let b=i?.links?.find(K=>K.category==="imdb")?.name;return{label:b?"IMDb rating":"Now playing",big:b??i?.releaseInfo??"\u2013",line:i?.name??"",small:i?.links?.find(K=>K.category==="Genres")?.name}},sleep:()=>({label:"Sleep timer",big:T?`${Math.max(1,Math.ceil((T-Date.now())/6e4))}`:k?"End":"Off",line:T?"minutes to go":k?"then it pauses":"Click to set",small:T?`Pauses at ${R(T)}`:"",glyph:er.sleep,act:M,says:"Change the sleep timer"}),weather:()=>N},oe=()=>{let i=Ze();i?bo().then(y=>{N=y?{label:y.city,big:`${y.now}\xB0`,line:y.sky,small:`H: ${y.high}\xB0  L: ${y.low}\xB0`}:{label:i,big:"\u2013",line:"City not found"},X()}).catch(()=>{N={label:i,big:"\u2013",line:"No weather now"},X()}):N={label:"Weather",big:"\u2013",line:""}},te=()=>{let i=r("input","mg-tile-city");i.placeholder="Your city",i.setAttribute("aria-label","City for the weather"),i.value=Ze();for(let y of["keydown","keyup","keypress"])i.addEventListener(y,b=>b.stopPropagation());return i.addEventListener("change",()=>{fo(i.value),oe(),o.get("weather")?.removeAttribute("data-key"),X()}),i.addEventListener("keydown",y=>y.key==="Enter"&&i.blur()),i},X=()=>{for(let[i,y]of o){let b=q[i](),K=i==="weather"&&(l||!Ze()),W=JSON.stringify([b.label,b.big,b.line,b.small,b.picture,Math.round(b.progress??0),!!b.act,K,l]);if(y.dataset.key===W||K&&y.contains(document.activeElement))continue;y.dataset.key=W;let F=y.firstElementChild,$=r("div","mg-tile-face"),B=r("strong","mg-tile-big",b.big);if(b.glyph&&B.append(I(b.glyph)),$.append(r("span","mg-tile-label",b.label),B),K?$.append(te()):$.append(r("span","mg-tile-line",b.line),r("span","mg-tile-small",b.small??"")),b.progress!==void 0){let G=r("span","mg-tile-track");G.style.setProperty("--mg-progress",`${b.progress}%`),$.append(G)}if(b.picture){let G=r("div","mg-tile-picture");G.append(Se(b.picture,"")),$.prepend(G)}F.querySelector(".mg-tile-face")?.remove(),F.append($);let Q=!!b.act&&!l;F.toggleAttribute("data-acts",Q);for(let[G,Y]of Object.entries({role:"button",tabindex:"0","aria-label":`${b.says}. ${b.label}: ${b.big} ${b.line}`}))Q?F.setAttribute(G,Y):F.removeAttribute(G)}},se=i=>{let y=r("div","mg-spot"),b=r("div","mg-tile");b.dataset.mgGlass="tile",b.addEventListener("click",()=>!l&&q[i]().act?.()),b.addEventListener("keydown",W=>{l||W.target!==b||W.key!=="Enter"&&W.key!==" "||(W.preventDefault(),W.stopPropagation(),q[i]().act?.())});let K=j(`Remove ${Zt[i].toLowerCase()}`,I("M6 12h12"),"round",()=>ie(et[i],!1));K.classList.add("mg-tile-remove"),y.append(b,K),a.append(y),o.set(i,y),n.push(P(y,i))},ee=r("div","mg-tray");ee.dataset.mgGlass="panel";let h=()=>{let i=wo.filter(b=>!V(et[b]));ee.querySelector(".mg-tray-face")?.remove();let y=r("div","mg-tray-face");y.append(r("span","",i.length?"Drag to move":"Drag to move. Every widget is on."),...i.map(b=>j(Zt[b],I(m.plus),"plain",()=>ie(et[b],!0))),j(V("widgetsPlaying")?"Hide while playing":"Show while playing",I(V("widgetsPlaying")?m.hide:m.eye),"plain",()=>ie("widgetsPlaying",!V("widgetsPlaying"))),j("Reset",null,"plain",()=>{s={},localStorage.removeItem(ea),u()}),j("Done",null,"primary",()=>A(!1))),ee.append(y)},w=i=>{i.key==="Escape"&&(i.preventDefault(),i.stopPropagation(),A(!1))},A=i=>{l=i,t.toggleAttribute("data-mg-arranging",i);for(let[y,b]of o)i?(b.tabIndex=0,b.setAttribute("aria-label",`${Zt[y]}. Move it with the arrow keys.`),b.setAttribute("role","group")):["tabindex","aria-label","role"].forEach(K=>b.removeAttribute(K));i?(h(),a.append(ee),window.addEventListener("keydown",w,!0)):(ee.remove(),window.removeEventListener("keydown",w,!0)),X(),e.moved()},x=()=>{if(t.isConnected){for(let i of wo){let y=!!V(et[i]);y&&!o.has(i)?se(i):!y&&o.has(i)&&(o.get(i)?.remove(),o.delete(i))}o.has("weather")&&oe(),X(),u(),l&&A(!0)}};ke(i=>i.startsWith("widget")&&x()),t.append(a);for(let i of["mousedown","click","dblclick"])a.addEventListener(i,y=>y.stopPropagation());let z=new ResizeObserver(u);return z.observe(t),x(),{card(i){d=i,n.push(P(i,"card")),u()},arrange:()=>A(!l),tick(){X();let i=E();(T&&Date.now()>=T||k&&i!==null&&i<1500)&&(T=0,k=!1,C=-1,e.pause())},stop(){window.removeEventListener("keydown",w,!0),z.disconnect(),n.forEach(i=>i()),a.remove()}}}var Eo=250,ue=10,ar=900,Mo=6e3,or=4e3,nr=[[/^(play|pause)$/,"play"],[/^next$/,"next"],[/^volume/,"volume"],[/^network$/,"stats"],[/^speed$/,"speed"],[/^cast$/,"cast"],[/^subtitles$/,"subtitles"],[/^audio-tracks$/,"audio"],[/^episodes$/,"episodes"],[/^video-scale/,"scale"],[/^pip/,"pip"],[/^more-horizontal$/,"options"]],Tt={play:"Play or pause",next:"Next episode",volume:"Sound on or off",stats:"Statistics",speed:"Playback speed",cast:"Play on another device",subtitles:"Subtitles",audio:"Audio",episodes:"Episodes",scale:"Picture size",pip:"Picture in picture",options:"More options"},So={play:"Space",next:"\u21E7N",volume:"M",subtitles:"S",audio:"A",episodes:"I"},rr={next:m.skip,subtitles:m.captions,audio:m.audio,episodes:m.episodes,speed:m.speed,cast:m.cast,pip:m.pip};function sr(e){let t=Object.keys(e).find(n=>n.startsWith("__reactProps$"));return[t?e[t]?.children:void 0].flat(3).find(n=>typeof n?.props?.name=="string")?.props?.name??""}function ir(e){let a=(e.querySelector(_("thumb"))?.style.marginLeft.match(/[\d.]+/g)??["0"]).map(Number);return Math.min(1,Math.max(0,a.reduce((o,n)=>o*n,1)/100))}function lr(e){let t=r("canvas","mg-pause-mist"),a=new Image;a.onload=()=>{let n=r("canvas","");[n.width,n.height]=[12,7],n.getContext("2d")?.drawImage(a,0,0,12,7),[t.width,t.height]=[192,108];let s=t.getContext("2d");if(s){s.imageSmoothingQuality="high",s.drawImage(n,0,0,192,108),s.globalAlpha=.5,s.fillRect(0,0,192,108),s.globalCompositeOperation="destination-out";for(let d=0;d<108;d++){let l=Math.min(1,Math.max(0,(d/108-.34)/.34));s.globalAlpha=1-l*l*(3-2*l),s.fillRect(0,d,192,1)}}};let o=ct(me(e));return o&&(a.src=o),t}var Lo=e=>e?.season!=null&&e.episode!=null?`S${e.season} E${e.episode}`:"",ce=()=>document.querySelector(`#stremio-shell-bridge-video, ${_("player-container")} video`);function dr(e){let t=[],a=null,o,n,s,d="",l=[],p=new Set,g=f=>a?.querySelector(`[data-mg-part="${f}"]`)??null,u=f=>{let S=g(f);return S&&!S.classList.contains("disabled")?S:null},v=f=>{let S=ce();S&&Number.isFinite(S.duration)&&(S.currentTime=Math.max(0,Math.min(f,S.duration-1)))},c=f=>v((ce()?.currentTime??0)+f),L=r("div","mg-now"),P=r("div","mg-now-art"),T=r("div","mg-now-text");L.append(P,T);let k=j(`Back ${ue} seconds`,I(m.behind),"round",()=>c(-ue)),C=j(`Ahead ${ue} seconds`,I(m.ahead),"round",()=>c(ue));for(let f of[k,C])f.append(r("span","mg-ten",String(ue)));k.dataset.mgPart="behind",C.dataset.mgPart="ahead";let M=j("More",I(m.more),"round",()=>ye(M,[...te()?[]:["audio","episodes"],"speed","scale","cast","pip","stats","options"].flatMap(f=>{let S=u(f);return S?[{label:Tt[f],run:()=>S.click()}]:[]})));M.dataset.mgPart="more",M.setAttribute("aria-haspopup","menu");let E=j("Widgets",I(m.widgets),"round",()=>{let f=V("widgetsPlaying");ye(E,[{label:"Edit widgets",glyph:m.widgets,run:()=>A.arrange()},{label:f?"Hide while playing":"Show while playing",glyph:f?m.hide:m.eye,run:()=>ie("widgetsPlaying",!f)}])});E.dataset.mgPart="widgets",E.setAttribute("aria-haspopup","menu");let R=r("span","mg-level-fill"),D=r("span","mg-level-value"),N=(f,S)=>{if(!f||!S||f.dataset.mgLook===S)return;f.dataset.mgLook=S,f.querySelector(":scope > .mg-look")?.remove();let O=I(S);O.classList.add("mg-look"),f.append(O)},q=()=>{let f=ce();N(g("play"),f?.paused===!1?m.pause:m.play);for(let[J,ne]of Object.entries(rr))N(g(J),ne);let S=g("level");if(!S)return;let O=ir(S);N(g("volume"),O===0||f?.muted?m.mute:O<.5?m.soft:m.sound),R.parentElement!==S&&S.append(R,D);let H=String(Math.round(O*(S.querySelector(_("audio-boost"))?200:100)));S.dataset.mgLevel===O.toFixed(3)&&D.textContent===H||(S.dataset.mgLevel=O.toFixed(3),R.style.setProperty("--mg-level",O.toFixed(3)),D.textContent=H)};for(let f of["play","pause","volumechange"])e.addEventListener(f,q,!0),t.push(()=>e.removeEventListener(f,q,!0));let oe=f=>{for(let O of f.querySelectorAll(_("control-bar-button"))){let H=nr.find(([J])=>J.test(sr(O)))?.[1];!H||H==="level"||(O.dataset.mgPart=H,O.dataset.mgTip=Tt[H],O.setAttribute("aria-label",Tt[H]),O.removeAttribute("title"),So[H]&&(O.dataset.mgKeys=So[H]))}let S=f.querySelector(_("volume-slider"));S&&(S.dataset.mgPart="level"),q()},te=()=>V("playerControls")==="traditional",X=()=>v(0),se=r("div","mg-chips"),ee=["tools","words"].map(f=>{let S=r("div","mg-capsule");return S.dataset.for=f,S.dataset.mgGlass="capsule",S}),w=uo(e,ce,()=>!G&&(!e.className.includes("overlayHidden")||"mgArranging"in e.dataset||e.querySelector("[data-mg-open]")!==null||b.hasAttribute("data-on"))),A=xo({container:e,film:ce,now:()=>({meta:n,next:o?.nextVideo??void 0}),playNext:()=>u("next")?.click(),pause:()=>{ce()?.paused||g("play")?.click()},moved:()=>w.place()});t.push(w.stop,A.stop);let x=(f,S)=>{f instanceof HTMLElement&&(f.dataset.mgGlass??null)!==S&&(S?f.dataset.mgGlass=S:delete f.dataset.mgGlass)},z=()=>{let f=te();e.dataset.mgControls=f?"traditional":"widgets",e.toggleAttribute("data-mg-tiles-wait",!V("widgetsPlaying")),x(g("level"),"level"),x(a,f?null:"card");for(let O of[k,C,g("play")])x(O,f?"orb":null);for(let O of e.querySelectorAll(`${_("nav-bar-layer")} ${_("player-button")}, ${_("nav-bar-layer")} ${_("back-button-container")}`))x(O,"orb");let S=`${!!u("episodes")} ${!!u("next")}`;if(se.dataset.has!==S){se.dataset.has=S,se.replaceChildren(...[j("From the start",I(m.behind),"plain",X),u("episodes")&&j("Episodes",I(m.episodes),"plain",()=>u("episodes")?.click()),u("next")&&j("Next episode",I(m.skip,!0),"plain",()=>u("next")?.click())].filter(O=>O instanceof HTMLElement));for(let O of se.children)x(O,"orb")}w.place()},i=r("div","mg-marks"),y=()=>{let f=ce()?.duration??0,S=a?.querySelector(`${_("seek-bar-container")} ${_("slider-container")}`);if(!S||!(f>0)||V("skipIntro")==="off")return i.remove();let O=`${f}|${l.map(H=>[H.kind,H.from,H.to])}`;i.parentElement!==S&&S.append(i),i.dataset.key!==O&&(i.dataset.key=O,i.replaceChildren(...l.filter(H=>H.from<f).map(H=>{let J=r("span","mg-mark");return J.dataset.kind=H.kind,J.style.left=`${H.from/f*100}%`,J.style.width=`${(Math.min(H.to,f)-H.from)/f*100}%`,J.append(r("span","mg-mark-name",Xt[H.kind])),J})))},b=r("div","mg-skip"),K=null,W=0,F=0,$=()=>{W&&(clearTimeout(W),W=0,B(null))},B=(f,S="",O=()=>{})=>{if(K===f||(K=f,b.toggleAttribute("data-on",!!f),b.inert=!f,!f))return;let H=j(S,I(m.skip,!0),"plain",()=>{O(),B(null)});H.dataset.mgGlass="orb",b.replaceChildren(H)},Q=f=>{let S=V("skipIntro");if(W&&K&&f>=K.from&&f-K.to<Mo/500&&(f>=K.to-2||Date.now()-F<or))return;$();let O=e.querySelector(_("intro-outro-popup")),H=S==="off"||O?void 0:l.find(Ee=>f>=Ee.from&&f<Ee.to-1);if(!H)return B(null);let J=Xt[H.kind];if(H.kind!=="outro"&&S==="auto"&&!p.has(H)){p.add(H),F=Date.now(),v(H.to),B(H,`Skipped the ${J} \xB7 Undo`,()=>v(H.from)),W=window.setTimeout($,Mo);return}let ne=H.kind==="outro"?u("next"):null;B(H,ne?"Next episode":`Skip ${J}`,()=>ne?ne.click():v(H.to))},G=null,Y=!1,U=()=>{Z(),ce()?.paused&&g("play")?.click()},Z=()=>{let f=G;f&&(G=null,delete e.dataset.mgPaused,f.dataset.closing="",setTimeout(()=>f.remove(),420))},he=()=>{let f=ce();if(G||!f||!n)return;let S=r("div","mg-pause");S.setAttribute("role","region"),S.setAttribute("aria-label","Paused"),S.dataset.mgSide="above";let O=de(n,"mg-pause-art","full"),H=xt();H.node.className="mg-pause-glow",H.light(O.querySelector("img")?.src??null);let J=r("div","mg-pause-face"),ne=r("div","mg-pause-pill"),Ee=s?r("h1","mg-pause-title",s.title):ve(n,"h1","mg-pause-title");ne.append(I(m.shows),r("span","",s?[n.name,Lo(s)].filter(Boolean).join(" \xB7 "):"Paused"));let la=r("div","mg-pause-controls"),tt=(le,be,Ce,Uo=!1)=>{let zt=j(le,I(be,Uo),"round",Ce);return zt.dataset.mgGlass="orb",(be===m.behind||be===m.ahead)&&zt.append(r("span","mg-ten",String(ue))),zt},at=(le,be)=>{let Ce=u(le);return!Ce||le==="level"?null:tt(Tt[le],be,()=>{le!=="volume"&&(Y=!0,Z()),Ce.click()})},It=(...le)=>{let be=r("div","mg-pause-side");return be.append(...le.filter(Ce=>Ce!==null)),be},$t=tt("Play",m.play,U,!0);$t.classList.add("mg-pause-play"),$t.dataset.mgKeys="Space",la.append(It(at("episodes",m.episodes),at("subtitles",m.captions)),It(tt(`Back ${ue} seconds`,m.behind,()=>c(-ue)),$t,tt(`Ahead ${ue} seconds`,m.ahead,()=>c(ue))),It(at("next",m.skip),at("volume",m.sound)));let qo=r("p","mg-pause-note"),Go=r("div","mg-pause-line");J.append(ne,Ee,la,Go,qo);let ot=j("Show the picture",I(m.picture),"round",()=>{Y=!0,Z()});ot.classList.add("mg-pause-look"),ot.dataset.mgGlass="orb",ot.dataset.mgSide="below",S.append(H.node,O,lr(n),J,ot),S.addEventListener("click",le=>{le.stopPropagation(),le.target instanceof Element&&le.target.closest("button")||U()}),e.append(S),e.dataset.mgPaused="",G=S,Ve()},Ve=()=>{let f=ce(),S=G?.querySelector(".mg-pause-note"),O=G?.querySelector(".mg-pause-line");if(!f||!S||!O||!(f.duration>0))return;let H=Math.max(0,f.duration-f.currentTime),J=new Date(Date.now()+H*1e3/(f.playbackRate||1)).toLocaleTimeString(void 0,{hour:"numeric",minute:"2-digit"}),ne=`${Ge(H*1e3)} left`;S.firstChild?.textContent!==ne&&S.replaceChildren(r("strong","",ne),r("span","",`Ends at ${J} if you go on now.`)),O.style.setProperty("--mg-progress",`${f.currentTime/f.duration*100}%`)},sa=async()=>{o=await Aa().catch(()=>{});let f=o?.metaItem;n=f?.type==="Ready"?f.content:void 0;let S=o?.selected?.streamRequest?.path.id??"";s=n?.type==="series"?n.videos?.find(H=>H.id===S):void 0;let O=JSON.stringify([n?.id,S]);if(L.dataset.key!==O){L.dataset.key=O;let H=n?.name??o?.title??"";T.replaceChildren(r("strong","",H),r("span","",s?[Lo(s),s.title].filter(Boolean).join(" \xB7 "):n?.releaseInfo??"")),P.replaceChildren(...n?[de(n,"","card")]:[])}if(S!==d){d=S,l=[],p=new Set,Y=!1,Z();try{let H=await ho(S);d===S&&(l=H)}catch(H){StremioEnhancedAPI.logger.warn(`No skip times: ${H}`)}}};t.push(Ie(["player"],()=>void sa())),sa();let Ct=-1,ia=!1,Ht=0,Vo=()=>{let f=ce();if(e.toggleAttribute("data-mg-waiting",!(f&&f.duration>0)),!f||!(f.duration>0))return;e.toggleAttribute("data-mg-still",f.paused),q();let S=f.currentTime;!f.paused&&S!==Ct&&Ct>=0&&(ia=!0),Q(S),y(),A.tick();let O="mgArranging"in e.dataset||!!(e.querySelector(`${_("menu-layer")}, ${_("side-drawer")}:not(${_("side-drawer-button")}):not(${_("side-drawer-button-layer")})`)||document.querySelector(".mg-menu, .mg-palette, .mg-intro")),H=f.paused&&ia&&!O&&!f.ended&&f.duration-S>1;Ht=H?Ht+Eo:0,f.paused||(Y=!1),H?!Y&&V("pauseScreen")&&Ht>=ar&&he():Z(),G&&Ve(),Ct=S},Bo=window.setInterval(Vo,Eo);return ke(()=>{e.isConnected&&(y(),z())}),e.toggleAttribute("data-mg-waiting",!((ce()?.duration??0)>0)),t.push(re(`${_("player-container")} > ${_("menu-layer")}`,f=>x(f,"panel"))),e.append(b),b.inert=!0,t.push(re(`${_("player-container")} ${_("control-bar-container")}`,f=>{a=f,f.dataset.mgSide="above",oe(f),f.append(...ee,L,k,C,E,M,se),A.card(f),z();let S=new MutationObserver(J=>{J.every(ne=>[...ne.addedNodes,...ne.removedNodes].every(Ee=>!(Ee instanceof HTMLElement)||Ee.matches("canvas, [class^='mg-']")))||(oe(f),z())});S.observe(f,{childList:!0,subtree:!0});let O=new MutationObserver(q),H=g("level");return H&&O.observe(H,{subtree:!0,attributes:!0,attributeFilter:["style"]}),()=>{S.disconnect(),O.disconnect(),[...ee,L,k,C,E,M,se].forEach(J=>J.remove()),a===f&&(a=null)}})),()=>{clearInterval(Bo),clearTimeout(W),t.forEach(f=>f()),[b,i,G].forEach(f=>f?.remove())}}var To=()=>re(`${_("player-container")}:has(${_("control-bar-container")})`,dr);var Ao=`/* The player: its controls, widgets, skip buttons and the pause screen. Every value comes from the Refract design system. */

/* ---------- The controls ----------
 * Stremio's buttons and seek bar, each sent to its place: a card in the middle
 * among widgets, or the traditional buttons over the picture. */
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

/* The film again, under each piece of glass. */
.mg-film,
.mg-widgets {
    position: absolute;
    inset: 0;
    overflow: visible;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-film canvas {
    position: absolute;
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

/* A skip button may stand there alone. */
[class*="overlayHidden-"]:has(> .mg-skip[data-on]) > .mg-film[class] {
    opacity: 1;
}

[class*="overlayHidden-"]:not([data-mg-arranging]):has(> .mg-skip[data-on]) > .mg-film canvas:not(.mg-film-skip) {
    opacity: 0;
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

.mg-now-art img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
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
[data-mg-controls="widgets"] [class*="control-bar-container-"][class],
.mg-spot {
    position: absolute;
    top: 50%;
    right: auto;
    bottom: auto;
    left: 50%;
    translate: calc(-50% + var(--mg-x, 0px)) calc(-50% + var(--mg-y, 0px));
    touch-action: none;
}

[data-mg-controls="widgets"] [class*="control-bar-container-"][class] {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: var(--ds-space-8) 0;
    align-items: center;
    box-sizing: border-box;
    width: min(calc(var(--ds-space-96) * 4 + var(--ds-space-16)), calc(100% - 2 * var(--ds-space-16)));
    height: auto;
    padding: var(--ds-space-12) var(--ds-space-16) var(--ds-space-8);
    overflow: visible;
    border: 0;
    border-radius: var(--ds-radius-28);
    color: var(--ds-color-white);
    cursor: grab;
}

[data-mg-controls="widgets"] :is(.mg-capsule, .mg-chips, [data-mg-part="speed"], [data-mg-part="cast"], [data-mg-part="pip"], [data-mg-part="audio"], [data-mg-part="episodes"]) {
    display: none !important;
}

[data-mg-controls="widgets"] .mg-now {
    grid-area: 1 / 1 / 2 / 4;
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    min-width: 0;
    padding-right: calc(var(--ds-space-96) + var(--ds-space-32));
}

[data-mg-controls="widgets"] .mg-now-art {
    position: relative;
    flex: none;
    width: var(--ds-space-40);
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: var(--ds-radius-8);
}

[data-mg-controls="widgets"] :is([data-mg-part="volume"], [data-mg-part="level"]) {
    grid-area: 1 / 3;
    justify-self: end;
    z-index: 1;
}

[data-mg-controls="widgets"] [data-mg-part="volume"] {
    margin-right: calc(var(--ds-space-96) - var(--ds-space-16));
}

[data-mg-controls="widgets"] .mg-now-text strong {
    font: var(--ds-text-title-sm);
}

[data-mg-controls="widgets"] .mg-now-text span {
    font: var(--ds-text-body-sm);
}

[data-mg-controls="widgets"] [class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round)[class]:not([data-mg-part="volume"]) {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
}

/* The times stand at the ends of the line. */
[data-mg-controls="widgets"] [class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
    grid-area: 2 / 1 / 3 / 4;
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: var(--ds-space-20);
    align-items: center;
    height: auto;
    margin: 0;
}

[data-mg-controls="widgets"] [class*="seek-bar-container-"][class*="seek-bar-container-"] :is([class*="label-"], [class*="end-time-"])[class] {
    font: var(--ds-text-label-md);
    font-variant-numeric: tabular-nums;
}

[data-mg-controls="widgets"] [class*="seek-bar-container-"] > [class*="slider-wrapper-"],
[data-mg-controls="widgets"] [class*="seek-bar-container-"] > [class*="slider-container-"] {
    width: 100%;
    height: var(--ds-space-24);
    margin: 0;
}

[data-mg-controls="widgets"] :is([data-mg-part="behind"], [data-mg-part="play"], [data-mg-part="ahead"]) {
    grid-area: 3 / 2;
    justify-self: center;
}

[data-mg-controls="widgets"] [data-mg-part="behind"] {
    margin-right: calc(var(--ds-space-48) * 2);
}

[data-mg-controls="widgets"] [data-mg-part="ahead"] {
    margin-left: calc(var(--ds-space-48) * 2);
}

[data-mg-controls="widgets"] [data-mg-part="play"][class] > svg {
    width: var(--ds-space-32);
    height: var(--ds-space-32);
}

[data-mg-controls="widgets"] :is([data-mg-part="subtitles"], [data-mg-part="widgets"]) {
    grid-area: 3 / 1;
}

[data-mg-controls="widgets"] [data-mg-part="widgets"] {
    margin-left: calc(var(--ds-space-40) + var(--ds-space-4));
}

[data-mg-controls="traditional"] [data-mg-part="widgets"] {
    display: none !important;
}

[data-mg-controls="widgets"] :is([data-mg-part="next"], [data-mg-part="more"]) {
    grid-area: 3 / 3;
    justify-self: end;
}

[data-mg-controls="widgets"] [data-mg-part="next"] {
    margin-right: calc(var(--ds-space-40) + var(--ds-space-4));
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

[data-mg-controls="traditional"] .mg-spot {
    display: none;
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

/* ---------- Traditional ---------- */
[data-mg-controls="traditional"] {
    --mg-side: var(--ds-space-40);
    --mg-slot: var(--ds-size-target-touch);
}

[data-mg-controls="traditional"] [class*="control-bar-container-"][class] {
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

[data-mg-controls="traditional"] [class*="control-bar-container-"] :is([data-mg-part], .mg-chips, [class*="seek-bar-container-"]) {
    pointer-events: auto;
}

[data-mg-controls="traditional"] [class*="control-bar-container-"] :is([data-mg-part], .mg-capsule)[class] {
    position: absolute;
}

[data-mg-controls="traditional"] [class*="control-bar-container-"] [data-mg-part][class*="disabled"] {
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

[data-mg-controls="traditional"] :is(.mg-capsule[data-for="tools"], [data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="volume"], [data-mg-part="level"]) {
    top: var(--ds-space-24);
}

[data-mg-controls="traditional"] [class*="control-bar-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    margin-block: calc((var(--ds-space-48) - var(--mg-slot)) / 2);
}

.mg-capsule[data-for="tools"] { left: calc(var(--mg-side) + var(--ds-space-64)); width: calc(var(--mg-slot) * 2 + var(--ds-space-16)); }
[data-mg-controls="traditional"] [data-mg-part="pip"] { left: calc(var(--mg-side) + var(--ds-space-64) + var(--ds-space-8)); }
[data-mg-controls="traditional"] [data-mg-part="cast"] { left: calc(var(--mg-side) + var(--ds-space-64) + var(--ds-space-8) + var(--mg-slot)); }

[data-mg-controls="traditional"] [class*="control-bar-container-"] :is([data-mg-part="volume"], [data-mg-part="level"])[class] { height: var(--ds-space-48); }
[data-mg-controls="traditional"] [class*="control-bar-container-"] [data-mg-part="level"][class] { right: calc(var(--mg-side) + var(--ds-space-64)); width: calc(var(--ds-space-96) + var(--ds-space-64)); }
[data-mg-controls="traditional"] [data-mg-part="volume"] { right: calc(var(--mg-side) + var(--ds-space-96) * 2 - var(--ds-space-6)); }
[data-mg-controls="traditional"] .mg-level-value { left: var(--ds-space-48); }
[data-mg-controls="traditional"] .mg-level-fill { width: max(var(--ds-space-48) - 2 * var(--ds-space-2), var(--mg-level, 0) * 100% - 2 * var(--ds-space-2)); }

[data-mg-controls="traditional"] :is([data-mg-part="behind"], [data-mg-part="play"], [data-mg-part="ahead"]) {
    top: 50%;
    left: 50%;
    translate: -50% -50%;
}

[data-mg-controls="traditional"] [class*="control-bar-container-"] :is([data-mg-part="behind"], [data-mg-part="ahead"])[class] {
    width: var(--ds-space-64);
    height: var(--ds-space-64);
}

[data-mg-controls="traditional"] :is([data-mg-part="behind"], [data-mg-part="ahead"])[class]:has(> .mg-ten) svg {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
}

[data-mg-controls="traditional"] [data-mg-part="behind"] { margin-left: calc(-1 * (var(--ds-space-96) + var(--ds-space-40))); }
[data-mg-controls="traditional"] [data-mg-part="ahead"] { margin-left: calc(var(--ds-space-96) + var(--ds-space-40)); }

[data-mg-controls="traditional"] [class*="control-bar-container-"] [data-mg-part="play"][class] {
    width: var(--ds-space-96);
    height: var(--ds-space-96);
}

[data-mg-controls="traditional"] [class*="control-bar-container-"] [data-mg-part="play"][class] > svg {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
}

[data-mg-controls="traditional"] :is([data-mg-part="next"], [data-mg-part="episodes"], .mg-now-art) {
    display: none !important;
}

[data-mg-controls="traditional"] .mg-now {
    position: absolute;
    bottom: calc(var(--ds-space-96) + var(--ds-space-40));
    left: var(--mg-side);
    width: 50%;
}

[data-mg-controls="traditional"] .mg-now-text {
    display: flex;
    flex-direction: column-reverse;
}

.mg-capsule[data-for="words"],
[data-mg-controls="traditional"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    bottom: calc(var(--ds-space-96) + var(--ds-space-40));
}

.mg-capsule[data-for="words"] { right: var(--mg-side); width: calc(var(--mg-slot) * 4 + var(--ds-space-16)); }
[data-mg-controls="traditional"] [data-mg-part="subtitles"] { right: calc(var(--mg-side) + var(--ds-space-8) + var(--mg-slot) * 3); }
[data-mg-controls="traditional"] [data-mg-part="audio"] { right: calc(var(--mg-side) + var(--ds-space-8) + var(--mg-slot) * 2); }
[data-mg-controls="traditional"] [data-mg-part="speed"] { right: calc(var(--mg-side) + var(--ds-space-8) + var(--mg-slot)); }
[data-mg-controls="traditional"] [data-mg-part="more"] { right: calc(var(--mg-side) + var(--ds-space-8)); }

[data-mg-controls="traditional"] [class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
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

/* ---------- Around it ---------- */
/* The bar names what is playing. */
[class*="player-container-"] [class*="nav-bar-layer-"] [class*="title-"] {
    visibility: hidden;
}

[class*="player-container-"] [class*="layer-"][class*="menu-layer-"][class] {
    right: var(--ds-space-40);
    bottom: calc(var(--ds-space-96) * 2 + var(--ds-space-8));
    border-radius: var(--ds-radius-24);
}

[data-mg-controls="widgets"] > [class*="menu-layer-"][class*="layer-"][class] {
    bottom: var(--ds-space-32);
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

/* A picture in a corner: smaller still, so that most of it stays in sight. */
@media (max-height: 400px) {
    [data-mg-controls="widgets"] [class*="control-bar-container-"][class] {
        gap: var(--ds-space-4) 0;
        width: min(calc(var(--ds-space-96) * 3 + var(--ds-space-48)), calc(100% - 2 * var(--ds-space-16)));
        padding: var(--ds-space-8) var(--ds-space-12) var(--ds-space-6);
        border-radius: var(--ds-radius-24);
    }

    [data-mg-controls="widgets"] .mg-now-art {
        width: var(--ds-space-32);
    }

    [data-mg-controls="widgets"] [class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round)[class]:not([data-mg-part="volume"]) {
        width: var(--ds-space-32);
        height: var(--ds-space-32);
    }

    [data-mg-controls="widgets"] [data-mg-part="play"][class] > svg {
        width: var(--ds-size-icon-lg);
        height: var(--ds-size-icon-lg);
    }

    [data-mg-controls="widgets"] :is([data-mg-part="behind"], [data-mg-part="ahead"]):has(> .mg-ten) svg {
        width: calc(var(--ds-size-icon-lg) + var(--ds-space-4));
        height: calc(var(--ds-size-icon-lg) + var(--ds-space-4));
    }
}

/* No room beside the card. */
@media (max-width: 880px) {
    .mg-spot,
    .mg-capsule[data-for="tools"],
    [data-mg-part="widgets"],
    [data-mg-controls="traditional"] :is([data-mg-part="pip"], [data-mg-part="cast"]) {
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
`;var mr=420,pr=8,xe=null;function Po(e,t){xe?.(!0);let a=document.activeElement,o=r("div","mg-peek-veil"),n=r("div","mg-peek");n.setAttribute("role","dialog"),n.setAttribute("aria-modal","true"),n.setAttribute("aria-label",e.name);let s=r("img","mg-peek-art");s.alt="",s.addEventListener("error",()=>s.remove());let d=me(e);d&&(s.src=d);let l=r("div","mg-peek-body");l.append(r("h2","mg-peek-title",e.name),r("p","mg-peek-facts",$e(e)),r("p","mg-peek-text",e.description??""),mt(e,"list",()=>xe?.(!0))),n.append(s,l),o.append(n),document.body.append(o);let p=t.getBoundingClientRect(),g=n.getBoundingClientRect();n.style.setProperty("--mg-from-x",`${p.x+p.width/2-g.x-g.width/2}px`),n.style.setProperty("--mg-from-y",`${p.y+p.height/2-g.y-g.height/2}px`),n.style.setProperty("--mg-from-scale",String(Math.min(p.width/g.width,1))),o.dataset.open="";let u=v=>{if(v.key==="Escape"||v.key===" "&&!v.target.closest(".mg-peek button"))xe?.();else if(v.key==="Tab"){let c=[...n.querySelectorAll("button")],L=c.indexOf(document.activeElement);c[(L+(v.shiftKey?c.length-1:1))%c.length]?.focus()}else return v.stopPropagation();v.preventDefault(),v.stopPropagation()};window.addEventListener("keydown",u,!0),o.addEventListener("click",v=>{v.target===o&&xe?.()}),n.querySelector("button")?.focus({preventScroll:!0}),xe=(v=!1)=>{if(xe=null,window.removeEventListener("keydown",u,!0),a instanceof HTMLElement&&a.isConnected&&a.focus({preventScroll:!0}),v)return o.remove();delete o.dataset.open,o.dataset.closing="",n.addEventListener("animationend",()=>o.remove(),{once:!0}),n.getAnimations().length===0&&o.remove()}}function Co(){let e=0,t={x:0,y:0},a=()=>clearTimeout(e),o=p=>{a();let g=p.button===0&&p.target instanceof Element?p.target.closest(it):null,u=g&&Nt(g);!g||!u||(t={x:p.clientX,y:p.clientY},e=window.setTimeout(()=>{let v=L=>{L.preventDefault(),L.stopImmediatePropagation()};window.addEventListener("click",v,!0);let c=()=>{window.removeEventListener("pointerup",c,!0),window.removeEventListener("pointercancel",c,!0),setTimeout(()=>window.removeEventListener("click",v,!0))};window.addEventListener("pointerup",c,!0),window.addEventListener("pointercancel",c,!0),Po(u,g)},mr))},n=p=>{Math.hypot(p.clientX-t.x,p.clientY-t.y)>pr&&a()},s=p=>{p.target instanceof Element&&p.target.closest(it)&&p.preventDefault()},d=p=>{if(p.key!==" "||p.repeat||xe||!(p.target instanceof Element))return;let g=p.target.closest(it),u=g&&Nt(g);!g||!u||(p.preventDefault(),p.stopPropagation(),Po(u,g))},l=()=>xe?.(!0);return document.addEventListener("pointerdown",o,!0),document.addEventListener("pointermove",n,{capture:!0,passive:!0}),document.addEventListener("pointerup",a,!0),document.addEventListener("pointercancel",a,!0),document.addEventListener("dragstart",s,!0),window.addEventListener("keydown",d,!0),window.addEventListener("hashchange",l),()=>{a(),l(),document.removeEventListener("pointerdown",o,!0),document.removeEventListener("pointermove",n,{capture:!0}),document.removeEventListener("pointerup",a,!0),document.removeEventListener("pointercancel",a,!0),document.removeEventListener("dragstart",s,!0),window.removeEventListener("keydown",d,!0),window.removeEventListener("hashchange",l)}}var gr=1400,ur=3200,Ho=4;function Io(e,t){let a=r("div","mg-mode-screen");a.setAttribute("aria-hidden","true");let[o,...n]=t,s=r("div","mg-mode-home"),d=r("div","mg-mode-cards");for(let u=0;u<Ho;u++){let v=n[u];d.append(v?de(v,"mg-mode-art","card"):r("div","mg-mode-art"))}let l=n[Ho]??o;s.append(l?de(l,"mg-mode-art mg-mode-hero","card"):r("div","mg-mode-art mg-mode-hero"),d);let p=r("div","mg-mode-title");p.dataset.view=e;let g=o?de(o,"mg-mode-art","card"):r("div","mg-mode-art");return o&&g.append(ve(o,"span","mg-mode-logo")),p.append(g,r("i","mg-mode-play"),r("i","mg-mode-line"),r("i","mg-mode-line")),a.append(s,p),a}function $o(e,t,a,o){let n=r("div","mg-modes");n.setAttribute("role","radiogroup"),n.setAttribute("aria-label",e);let s=t.map(({value:g,label:u})=>{let v=r("button","mg-mode");v.type="button",v.setAttribute("role","radio");let c=r("span","mg-mode-name");return c.append(I(m.check),u),v.append(Io(g,[]),c),v.addEventListener("click",()=>d(g)),{value:g,mode:v}}),d=(g,u=!0)=>{for(let{value:v,mode:c}of s)c.setAttribute("aria-checked",String(v===g)),c.tabIndex=v===g?0:-1;u&&o(g)};d(a,!1),n.addEventListener("keydown",g=>{let u={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[g.key];if(!u)return;g.preventDefault();let v=s[(s.findIndex(({mode:c})=>c===document.activeElement)+u+s.length)%s.length];v?.mode.focus(),v&&d(v.value)}),n.append(...s.map(({mode:g})=>g)),dt().then(({rows:g})=>{let u=(g[0]?.titles??[]).filter(me);if(u.length)for(let{value:v,mode:c}of s)c.querySelector(".mg-mode-screen")?.replaceWith(Io(v,u))});let l=0,p=g=>{n.toggleAttribute("data-open",g),l=window.setTimeout(()=>p(!g),g?ur:gr)};return new IntersectionObserver(([g])=>{clearTimeout(l),!g?.isIntersecting||matchMedia("(prefers-reduced-motion: reduce)").matches?n.dataset.open="":p(!1)}).observe(n),n}var hr=260,zo=document.documentElement,ta=!1;function Ro(){ta||(ta=!0,zo.dataset.mgLeaving="",setTimeout(()=>{location.hash=ut(),setTimeout(()=>{ta=!1,delete zo.dataset.mgLeaving},120)},hr))}function vr(e,t,a){let o=r("div",`toggle-container-mgown${t?" checked":""}`);o.setAttribute("role","switch"),o.setAttribute("aria-label",e),o.setAttribute("aria-checked",String(t)),o.tabIndex=0,o.append(r("div","toggle-mgown"));let n=()=>{t=!t,o.classList.toggle("checked",t),o.setAttribute("aria-checked",String(t)),a(t)};return o.addEventListener("click",n),o.addEventListener("keydown",s=>{s.key!==" "&&s.key!=="Enter"||(s.preventDefault(),s.stopPropagation(),n())}),o}function fr(e){let t=r("section","mg-choices"),a=r("div","mg-choices-card");for(let o of fe.filter(n=>n.group===e)){let n=r("div","mg-choice-row"),s=r("div","mg-choice-text");s.append(r("span","",o.label),r("p","",o.description));let d=V(o.key);if(o.key==="titleView"&&o.options){n.classList.add("mg-choice-shown"),n.append(s,$o(o.label,o.options,V("titleView"),l=>ie("titleView",l))),a.append(n);continue}n.append(s,o.options?Ue(o.label,o.options,d,l=>ie(o.key,l)):vr(o.label,d,l=>ie(o.key,l))),a.append(n)}return t.append(r("h2","mg-choices-title",e),a),t}function br(){let e=r("div","mg-choices-all"),t=()=>e.replaceChildren(...["Appearance","Titles","Player","Player widgets"].map(fr),a),a=j("Show the introduction",I(m.keyboard),"plain",()=>Xe());return t(),e}function Oo(){let e=[re(`${_("settings-container")} > ${_("nav-content-container")}`,a=>{let o=r("div","mg-settings-head");return o.append(r("h1","","Settings"),j("Close",I(m.close),"round",Ro)),a.prepend(o),()=>o.remove()}),re(`${_("settings-container")} ${_("page-container")}`,a=>{let o=br(),n=()=>{let d=[...document.querySelectorAll(`${_("settings-container")} ${_("group")} > ${_("item")}`)],l=document.querySelector(`${_("settings-content")} > ${_("menu")}`);o.hidden=l?d.findIndex(p=>p.matches(_("selected")))!==0:!location.hash.startsWith("#/settings/interface")};a.prepend(o),n();let s=new MutationObserver(n);return s.observe(a,{childList:!0,subtree:!0}),window.addEventListener("hashchange",n),()=>{s.disconnect(),window.removeEventListener("hashchange",n),o.remove()}})],t=a=>{a.key!=="Escape"||Oe()!=="settings"||document.querySelector(".mg-menu, .mg-palette, .mg-intro")||document.querySelector(_("menu-container"))||document.querySelector(_("modal-dialog-container"))||(a.preventDefault(),a.stopPropagation(),Ro())};return window.addEventListener("keydown",t,!0),()=>{window.removeEventListener("keydown",t,!0),e.forEach(a=>a())}}var Do=`/* Titles and settings, as sheets over the page. Every value comes from the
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

.mg-choices [role="switch"] {
    flex: none;
    border-radius: var(--ds-radius-full);
    cursor: pointer;
}

/* ---------- "Open titles as": a small window for each ---------- */
.mg-choice-shown {
    flex-direction: column;
    align-items: stretch;
    gap: var(--ds-space-16);
    padding-bottom: var(--ds-space-20);
}

.mg-modes {
    display: grid;
    grid-template-columns: 1fr 1fr;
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
`;var yr=2e3,kr=6,xr=12e3,Er="https://trailerio.plaio.cc/meta",_o=e=>(/\/mezzanine\//.test(e.trailers??"")?1:0)+(/\b(SD|240p|360p|480p)\b/.test(e.provider??"")?2:0)+(/4K/.test(e.provider??"")?1:0);async function Mr(e,t){if(!/^tt\d+$/.test(t))return[];let a=await fetch(`${Er}/${e==="movie"?"movie":"series"}/${t}.json`,{credentials:"omit",referrerPolicy:"no-referrer"});return a.ok?((await a.json()).meta?.links??[]).filter(n=>n.trailers?.startsWith("https://")).sort((n,s)=>_o(n)-_o(s)).map(n=>n.trailers):[]}function No(e,t,a){let o=()=>{},n=!1,s=p=>{let[g,...u]=p;if(n||!g)return;let v=r("div","mg-trailer"),c=r("video","");c.muted=!0,c.autoplay=!0,c.playsInline=!0,c.disablePictureInPicture=!0,c.setAttribute("aria-label","Trailer");let L=j("Sound on",I(m.mute),"round",()=>{c.muted=!c.muted,c.volume=.7,L.replaceChildren(I(c.muted?m.mute:m.sound)),L.dataset.mgTip=c.muted?"Sound on":"Sound off",L.setAttribute("aria-label",L.dataset.mgTip)});L.classList.add("mg-trailer-sound"),v.append(c);let P=!1,T=()=>{o(),P||s(u)},k=window.setTimeout(T,xr);c.addEventListener("error",T),c.addEventListener("ended",T),c.addEventListener("loadedmetadata",()=>{c.duration>40&&(c.currentTime=kr)}),c.addEventListener("timeupdate",()=>{P||c.seeking||c.paused||c.currentTime===0||(P=!0,clearTimeout(k),e.dataset.mgTrailer="",e.append(L))});let C=new IntersectionObserver(([E])=>{P&&(E.isIntersecting?c.play().catch(()=>{}):c.pause())},{threshold:.25});C.observe(e);let M=e.querySelector(".mg-sheet-picture");M?M.after(v):e.prepend(v),c.src=g,o=()=>{o=()=>{},clearTimeout(k),C.disconnect(),delete e.dataset.mgTrailer,L.remove();let E=()=>{c.pause(),c.removeAttribute("src"),c.load(),v.remove()};P&&!n?setTimeout(E,700):E()}},d=Mr(t,a).catch(()=>[]),l=window.setTimeout(()=>void d.then(s),yr);return()=>{n=!0,clearTimeout(l),o()}}var aa="mgPlain";function oa(){let[,e,t,a]=location.hash.match(/^#\/detail\/([^/?]+)\/([^/?]+)(?:\/([^/?]+))?/)??[];return e&&t?{type:decodeURIComponent(e),id:decodeURIComponent(t),video:a?decodeURIComponent(a):null}:null}var Sr=e=>e===0?"Specials":`Season ${e}`,Lr=e=>e?new Date(e).toLocaleDateString(void 0,{day:"numeric",month:"short",year:"numeric"}):"",At=e=>e.season!=null&&e.episode!=null?`S${e.season}E${e.episode}`:"";function Tr(e){let t=[...document.querySelectorAll('.route-container a[href*="#/player/"]')].find(a=>a.getAttribute("href")===e);t?t.click():location.hash=e}var Pe=null;function Ar(e){let t=document.activeElement,a=r("div","mg-sheet-veil");a.dataset.mgView=V("titleView");let o=r("div","mg-sheet mg-title-sheet");o.setAttribute("role","dialog"),o.setAttribute("aria-modal","true"),o.tabIndex=-1;let n=r("div","mg-sheet-scroll"),s=r("div","mg-sheet-art mg-loading"),d=r("div","mg-sheet-body"),l=r("section","mg-sheet-list"),p=j("Close",I(m.close),"round",()=>Pe?.());p.classList.add("mg-sheet-close"),n.append(s,d,l),o.append(n,p),a.append(o),document.body.append(a),o.focus({preventScroll:!0});let g=!1,u=null,v=null,c="",L="",P,T=()=>{},k=(h,w)=>{o.setAttribute("aria-label",h.name),s.classList.remove("mg-loading"),s.querySelector(".mg-sheet-picture")||s.replaceChildren(de(h,"mg-sheet-picture","full"),ve(h,"h1","mg-sheet-logo"));let A=r("div","mg-actions"),x=h.type==="series"?E(h,w.libraryItem?.state?.video_id):void 0,z=P?.deepLinks?.player,i=h.videos?.find(W=>W.id===w.libraryItem?.state?.video_id),y=!!P?.progress;z?A.append(j(`Resume${i&&At(i)?` ${At(i)}`:""}`,I(m.play,!0),"primary",()=>location.hash=z)):x?A.append(j([y?"Resume":"Play",At(x)].filter(Boolean).join(" "),I(m.play,!0),"primary",()=>{x.deepLinks?.metaDetailsStreams&&oa()?.video!==x.id&&(location.hash=x.deepLinks.metaDetailsStreams),C()})):A.append(j(y?"Resume":"Play",I(m.play,!0),"primary",()=>C())),A.append(Kt(h));let b=j("More",I(m.more),"round",()=>ye(b,M(h)));b.setAttribute("aria-haspopup","menu"),A.append(b);let K=st(h,"Cast").slice(0,4);d.replaceChildren(A,r("p","mg-sheet-facts",$e(h)),r("p","mg-sheet-story",h.description??"")),K.length&&d.append(r("p","mg-sheet-cast",`With ${K.join(", ")}`))},C=()=>{let h=n.scrollTop,w=l.getBoundingClientRect().top-n.getBoundingClientRect().top;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return void(n.scrollTop=h+w);let A=performance.now(),x=z=>{let i=Math.min(1,Math.max(0,z-A)/500);n.scrollTop=h+w*(1-(1-i)**4),i<1&&requestAnimationFrame(x)};requestAnimationFrame(x)},M=h=>{let w=h.trailerStreams?.[0]?.deepLinks?.player,A=h.links?.find(x=>x.category==="share")?.url;return[...w?[{label:"Watch the trailer",glyph:m.play,run:()=>void(location.hash=w)}]:[],{label:h.watched?"Mark as not watched":"Mark as watched",glyph:m.check,run:()=>void He("MetaDetails",{action:"MarkAsWatched",args:!h.watched},"meta_details")},...A?[{label:"Copy link",glyph:m.out,run:()=>void navigator.clipboard.writeText(A)}]:[],{label:"Stremio's own page",glyph:m.info,run:()=>{document.documentElement.dataset[aa]="",Pe?.(!1)}}]},E=(h,w)=>{let A=(h.videos??[]).filter(z=>!z.upcoming),x=A.filter(z=>z.season!==0);return x.find(z=>z.id===w&&!z.watched)??x.find(z=>z.progress)??x.find(z=>!z.watched)??x[0]??A[0]},R=(h,w,A)=>{let x=r("div","mg-list-head");return A&&x.append(j("All episodes",I(m.back),"round",()=>location.hash=A)),x.append(r("h2","",h)),w&&x.append(w),x},D=h=>{let w=h.videos??[],A=[...new Set(w.map(y=>y.season??0))].sort((y,b)=>(y||1/0)-(b||1/0));v??=E(h)?.season??A[0]??null;let x=A.length>1?Ue("Season",A.map(y=>({value:String(y),label:Sr(y)})),String(v),y=>{v=Number(y),i()}):void 0,z=r("div","mg-episodes"),i=()=>{let y=A.length>1?w.filter(b=>(b.season??0)===v):w;z.replaceChildren(...y.map(b=>{let K=r("a","mg-episode");b.deepLinks?.metaDetailsStreams&&(K.href=b.deepLinks.metaDetailsStreams);let W=r("div","mg-episode-still"),F=Se(b.thumbnail,"");if(F.loading="lazy",W.append(F),b.progress){let B=r("span","mg-progress");B.style.setProperty("--mg-progress",`${b.progress}%`),W.append(B)}else if(b.watched){let B=r("span","mg-episode-seen");B.title="Watched",B.append(I(m.check)),W.append(B)}let $=r("div","mg-episode-text");return $.append(r("h3","",b.episode!=null?`${b.episode}. ${b.title}`:b.title),r("p","",b.overview||Lr(b.released))),K.append(W,$),K}))};i(),l.replaceChildren(R("Episodes",x),z)},N=(h,w,A)=>{let x=h.videos?.find($=>$.id===A),z=w.streams.filter($=>$.content?.type==="Ready"&&$.content.content?.length),i=w.streams.some($=>!$.content||$.content.type==="Loading"),y=[...new Set(z.map($=>$.addon.manifest.name))];y.includes(c)||(c="");let b=y.length>1?Ue("Source",[{value:"",label:"All sources"},...y.map($=>({value:$,label:$}))],c,$=>{c=$,N(h,w,A)}):void 0,K=x&&h.type==="series"?[At(x),x.title].filter(Boolean).join(" \xB7 "):"Sources",W=h.type==="series"&&(h.videos?.length??0)>1?h.deepLinks?.metaDetailsVideos??void 0:void 0,F=r("div","mg-sources");for(let{addon:$,content:B}of z)if(!(c&&$.manifest.name!==c))for(let Q of B?.content??[]){let G=Q.deepLinks?.externalPlayer?.web,Y=Q.deepLinks?.player,U=r("a","mg-source"),Z=r("div","mg-source-text");Z.append(r("h3","",Q.name||$.manifest.name),r("p","",Q.description||Q.title||"")),U.append(Z,I(G?m.out:m.play,!G)),G?(U.href=G,U.target="_blank",U.rel="noreferrer"):Y&&(U.href=Y,U.addEventListener("click",he=>{he.preventDefault(),Tr(Y)})),F.append(U)}if(i)F.append(r("p","mg-note","Looking for sources\u2026"));else if(z.length===0){let $=r("p","mg-note","None of your add-ons has a source for this. "),B=r("a","","Find more add-ons");B.href="#/addons",$.append(B),F.append($)}l.replaceChildren(R(K,b,W),F)},q=async()=>{let h=oa();if(g||!h)return;let w=await Pa().catch(()=>{});if(g||!w||w.selected?.metaPath?.id!==h.id)return;let A=w.metaItem?.content;if(A?.type==="Err"){s.classList.remove("mg-loading"),d.replaceChildren(r("p","mg-note","None of your add-ons knows this title."));return}if(A?.type!=="Ready"||!A.content)return;let x=!u;u=A.content,x&&V("trailers")&&(T=No(s,u.type,u.id)),x&&(P=(await ze().catch(()=>[])).find(b=>b.id===h.id));let z=JSON.stringify([u.id,u.inLibrary,u.watched,P?.deepLinks?.player]);z!==L&&(L=z,k(u,w));let i=h.video??(u.videos?.length?null:u.id),y=JSON.stringify(i?[i,w.streams.map(b=>[b.content?.type,b.content?.type==="Ready"?b.content.content?.length:0])]:[u.id,(u.videos??[]).map(b=>[b.watched,b.progress])]);l.dataset.key!==y&&(l.dataset.key=y,i?N(u,w,i):D(u))},oe=Ie(["meta_details"],()=>void q());q();let te=window.setInterval(()=>void q(),1500),X=h=>{if(!document.querySelector(".mg-menu, .mg-palette, .mg-intro")){if(h.key==="Escape")h.preventDefault(),h.stopPropagation(),Pe?.();else if(h.key==="Tab"){let w=[...o.querySelectorAll("button, a[href]")],A=w.length-1,x=w.indexOf(document.activeElement);(h.shiftKey?x<=0:x===A)&&(h.preventDefault(),w[h.shiftKey?A:0]?.focus())}}};window.addEventListener("keydown",X,!0),a.addEventListener("click",h=>{h.target===a&&Pe?.()});let se=!1,ee=()=>{if(se)return;se=!0,g=!0,oe(),clearInterval(te),T(),jt(!0),window.removeEventListener("keydown",X,!0),a.dataset.closing="";let h=()=>a.remove();o.addEventListener("animationend",w=>w.target===o&&h()),window.setTimeout(h,600),t instanceof HTMLElement&&t.isConnected&&t.focus({preventScroll:!0})};return Pe=(h=!0)=>{Pe=null,ee(),h&&(location.hash=ut())},ee}var Fe=null;function Ko(){let e=Oe()==="detail"?oa():null;e||delete document.documentElement.dataset[aa];let t=aa in document.documentElement.dataset;Fe&&(Fe.id!==e?.id||t)&&(Fe.vanish(),Fe=null,Pe=null),e&&!t&&!Fe&&(Fe={id:e.id,vanish:Ar(e)})}var Pr=350,Cr=120,na=10,Pt=8,Wo="[data-mg-tip]",Hr=e=>e.closest("[data-mg-side]")?.dataset.mgSide??"below";function jo(){let e=r("div","mg-tip");e.setAttribute("aria-hidden","true");let t=null,a=null,o=0,n={x:0,y:0},s=g=>{clearTimeout(o);let u=matchMedia("(prefers-reduced-motion: reduce)").matches,v=e.hasAttribute("data-on"),c=r("span","mg-tip-text",g.dataset.mgTip);g.dataset.mgKeys&&c.append(r("kbd","",g.dataset.mgKeys)),e.isConnected||document.body.append(e),e.append(c);let L=g.getBoundingClientRect(),{offsetWidth:P,offsetHeight:T}=c,k=Hr(g),C=k==="right"?L.right+na:L.left+L.width/2-P/2,M=k==="right"?L.top+L.height/2-T/2:k==="above"?L.top-na-T:L.bottom+na,E={x:Math.round(Math.max(Pt,Math.min(C,innerWidth-P-Pt))),y:Math.round(Math.max(Pt,Math.min(M,innerHeight-T-Pt)))};e.toggleAttribute("data-moving",v&&!u),e.style.width=`${P}px`,e.style.height=`${T}px`,e.style.transform=`translate(${E.x}px, ${E.y}px)`,e.dataset.on="";let R=a;if(v&&!u&&R){let D=k==="right"?E.y>=n.y:E.x>=n.x,N={duration:320,easing:"cubic-bezier(0.32, 0.72, 0, 1)",fill:"both"},q=D?100:-100;c.animate([{transform:`translateY(${q}%)`,opacity:0},{transform:"none",opacity:1}],N),R.animate([{transform:"none",opacity:1},{transform:`translateY(${-q}%)`,opacity:0}],N).finished.then(()=>R.remove(),()=>R.remove())}else R?.remove();a=c,n=E,t=g},d=()=>{clearTimeout(o),t=null,delete e.dataset.on},l=g=>{if(g.pointerType==="touch")return;let u=g.target instanceof Element?g.target.closest(Wo):null;if(u===t)return clearTimeout(o);clearTimeout(o),u?t?s(u):o=window.setTimeout(()=>u.isConnected&&s(u),Pr):t?o=window.setTimeout(d,Cr):o=0},p=g=>{let u=g.target instanceof Element?g.target.closest(Wo):null;u?.matches(":focus-visible")&&s(u)};return window.addEventListener("pointerover",l,{passive:!0}),window.addEventListener("focusin",p),window.addEventListener("focusout",d),window.addEventListener("pointerdown",d,{capture:!0,passive:!0}),window.addEventListener("hashchange",d),document.documentElement.addEventListener("pointerleave",d),()=>{window.removeEventListener("pointerover",l),window.removeEventListener("focusin",p),window.removeEventListener("focusout",d),window.removeEventListener("pointerdown",d,!0),window.removeEventListener("hashchange",d),document.documentElement.removeEventListener("pointerleave",d),d(),e.remove()}}var Ir={controls:Wa,pages:mo,sheets:Do,palette:po,player:Ao,introduction:Va},ra=null;function Fo(){ua(V("appearance")),document.documentElement.toggleAttribute("data-mg-no-ambient",!V("ambient")),V("quickLook")?ra??=Co():(ra?.(),ra=null)}async function $r(){await Ra();for(let[e,t]of Object.entries(Ir))pa(`mg-${e}-style`,t);Fo(),ke(Fo),Da(()=>{rt(),Vt(),lo(),Ko(),document.documentElement.dataset.mgRoute==="player"&&Fa()}),Qa(),Ka(Qe),_a(),co(),Oo(),To(),jo(),to()}$r().catch(e=>StremioEnhancedAPI.logger.error(`Glass Layout failed to start: ${e}`));})();
