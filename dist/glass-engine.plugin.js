/**
 * @name Glass Engine [Refract]
 * @description Real refracting liquid glass (WebGL2) on the top bar, menus and dialogs, and on buttons, switches and sliders while you use them. Falls back to the theme's blur glass.
 * @version 27.0.0
 * @author Fxy
 * @updateUrl https://raw.githubusercontent.com/Fxy6969/Stremio-Glass-Theme/v27/dist/glass-engine.plugin.js
 * @source https://github.com/Fxy6969/Stremio-Glass-Theme/tree/v27
 * @license MIT
 */
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn2, res) => function __init() {
    return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // node_modules/@moerat/liquid-glass/dist/chunks/styles-DdRhgMYB.js
  function u(e2 = typeof document > "u" ? void 0 : document) {
    if (!e2 || l.has(e2)) return;
    let t3 = e2.head ?? e2.documentElement;
    if (!t3) return;
    l.add(e2);
    let n3 = e2.createElement("style");
    n3.setAttribute("data-lg-styles", ""), n3.textContent = c, d(e2, "liquid-glass") ? t3.append(n3) : t3.prepend(n3);
  }
  function d(e2, t3) {
    let n3 = typeof CSSLayerStatementRule < "u", r3 = typeof CSSLayerBlockRule < "u";
    if (!n3 && !r3) return false;
    let i4 = (e3) => {
      for (let i5 of e3) if (n3 && i5 instanceof CSSLayerStatementRule && i5.nameList.includes(t3) || r3 && i5 instanceof CSSLayerBlockRule && i5.name === t3) return true;
      return false;
    };
    for (let t4 of e2.styleSheets) try {
      if (i4(t4.cssRules)) return true;
    } catch {
    }
    return false;
  }
  function h(e2, t3, n3, r3) {
    e2.target = t3, e2.params = n3, e2.active = true, r3 !== void 0 && (e2.velocity = r3);
  }
  function g(e2, t3) {
    e2.value = t3, e2.target = t3, e2.velocity = 0, e2.active = false;
  }
  function _(e2, t3, n3, r3) {
    let i4 = 2 * Math.PI / e2.response, a4 = e2.dampingRatio;
    if (a4 < 1) {
      let e3 = i4 * Math.sqrt(1 - a4 * a4), o5 = Math.exp(-a4 * i4 * r3), s5 = (n3 + a4 * i4 * t3) / e3, c5 = Math.cos(e3 * r3), l5 = Math.sin(e3 * r3);
      return {
        offset: o5 * (t3 * c5 + s5 * l5),
        velocity: o5 * ((s5 * e3 - a4 * i4 * t3) * c5 - (t3 * e3 + a4 * i4 * s5) * l5)
      };
    }
    if (a4 === 1) {
      let e3 = n3 + i4 * t3, a5 = Math.exp(-i4 * r3);
      return {
        offset: (t3 + e3 * r3) * a5,
        velocity: (e3 - i4 * (t3 + e3 * r3)) * a5
      };
    }
    let o4 = i4 * Math.sqrt(a4 * a4 - 1), s4 = -a4 * i4 + o4, c4 = -a4 * i4 - o4, l4 = (n3 - s4 * t3) / (c4 - s4), u3 = t3 - l4, d3 = Math.exp(s4 * r3), f3 = Math.exp(c4 * r3);
    return {
      offset: u3 * d3 + l4 * f3,
      velocity: u3 * s4 * d3 + l4 * c4 * f3
    };
  }
  function v(e2, t3) {
    if (!e2.active || !e2.params || !(t3 > 0)) return e2.active;
    let n3 = e2.value - e2.target, { offset: r3, velocity: i4 } = _(e2.params, n3, e2.velocity, t3), a4 = e2.params.clamp === true && (r3 === 0 || n3 !== 0 && Math.sign(r3) !== Math.sign(n3)), o4 = Math.abs(r3) < f.displacement && Math.abs(i4) < f.speed;
    return a4 || o4 ? (e2.value = e2.target, e2.velocity = 0, e2.active = false) : (e2.value = e2.target + r3, e2.velocity = i4), e2.active;
  }
  function y(e2, t3, n3, r3, i4) {
    let a4 = 2 * Math.PI / r3.response, o4 = t3 + (a4 * a4 * (n3 - e2) - 2 * r3.dampingRatio * a4 * t3) * i4;
    return {
      value: e2 + o4 * i4,
      rate: o4
    };
  }
  function te(e2, t3) {
    e2.phase = "rising", h(e2.value, 1, t3.rise);
  }
  function ne(e2, t3) {
    let n3 = e2.phase === "rising" || e2.phase === "waiting", r3 = t3.fallsIfPeakedOnRelease && e2.value.value >= 0.99;
    n3 && !r3 ? e2.phase = "waiting" : F(e2, t3);
  }
  function I(e2, t3, n3) {
    v(e2.value, t3);
    let r3 = e2.value.value >= x;
    e2.phase === "rising" && r3 ? e2.phase = "peaked" : e2.phase === "waiting" && r3 ? F(e2, n3) : e2.phase === "falling" && !e2.value.active && (e2.phase = "resting");
  }
  function B(e2) {
    e2.state = { phase: "rising" };
  }
  function V(e2) {
    e2.state.phase === "rising" ? e2.state = { phase: "finishing" } : e2.state.phase === "full" && (e2.state = {
      phase: "lingering",
      wait: 0,
      waitRate: 0
    });
  }
  function H(e2) {
    switch (e2.state.phase) {
      case "rising":
      case "full":
        return Math.abs(e2.value - 1) > S.restValue || Math.abs(e2.rate) > S.restRate;
      case "lingering":
        return true;
      case "idle":
      case "finishing":
      case "falling":
        return e2.value > 0;
    }
  }
  function W(e2, t3) {
    let { state: n3 } = e2;
    switch (n3.phase) {
      case "idle":
        return;
      case "rising":
        U(e2, t3) && (e2.state = { phase: "full" });
        return;
      case "full":
        U(e2, t3);
        return;
      case "finishing":
        if (e2.value <= 0) {
          e2.state = { phase: "idle" };
          return;
        }
        U(e2, t3) && (e2.state = { phase: "falling" });
        return;
      case "lingering": {
        U(e2, t3);
        let r3 = y(n3.wait, n3.waitRate, 1, S.rise, t3);
        e2.state = r3.value >= 1 ? { phase: "falling" } : {
          phase: "lingering",
          wait: r3.value,
          waitRate: r3.rate
        };
        return;
      }
      case "falling": {
        let n4 = y(e2.value, e2.rate, 0, S.fall, t3), r3 = n4.value <= S.gone;
        e2.value = r3 ? 0 : n4.value, e2.rate = r3 ? 0 : n4.rate, r3 && (e2.state = { phase: "idle" });
        return;
      }
    }
  }
  function G(e2, t3) {
    for (let n3 = t3; n3 > 0; n3 -= S.slice) W(e2, Math.min(S.slice, n3));
  }
  function ue() {
    return {
      open: p(0),
      travel: p(0),
      kick: p(0),
      scale: p(le),
      round: p(1),
      label: p(0),
      trigger: p(1)
    };
  }
  function de(e2, t3, n3) {
    let r3 = +!!t3;
    h(e2.open, r3, t3 ? X : re), h(e2.travel, r3, t3 ? ie : ae);
    let i4 = Math.abs(e2.open.value - r3) >= 0.999 && Math.abs(e2.kick.velocity) < 0.01;
    if (h(e2.kick, 0, t3 ? oe : se, i4 ? t3 ? 6.6 : 5.6 : void 0), h(e2.scale, t3 ? 1 : 0.86, Z), h(e2.round, 1 - r3, ce), h(e2.label, r3, {
      dampingRatio: 1,
      response: t3 ? 0.28 : 0.114
    }), h(e2.trigger, 1 - r3, t3 ? {
      dampingRatio: 0.78,
      response: 0.165
    } : {
      dampingRatio: 0.66,
      response: 0.235
    }), n3) for (let t4 of Object.values(e2)) g(t4, t4.target);
  }
  function fe(e2, t3) {
    let n3 = e2.open.value, r3 = v(e2.open, t3);
    for (let n4 of [
      e2.travel,
      e2.kick,
      e2.scale,
      e2.label
    ]) r3 = v(n4, t3) || r3;
    let i4 = e2.open.value, a4 = (e3) => n3 === i4 ? t3 : t3 * $((i4 - e3) / (i4 - n3));
    return (!e2.open.target || i4 > 0.78) && (r3 = v(e2.round, !e2.open.target || n3 >= 0.78 ? t3 : a4(0.78)) || r3), (e2.open.target || i4 < 0.44) && (r3 = v(e2.trigger, e2.open.target || n3 <= 0.44 ? t3 : a4(0.44)) || r3), r3;
  }
  function pe(e2, t3) {
    let { panel: n3, button: r3, seedless: i4 } = t3, a4 = t3.side === "top" || t3.side === "bottom", o4 = r3.x + r3.width / 2, s4 = r3.y + r3.height / 2, c4 = n3.x + n3.width / 2 - o4, l4 = n3.y + n3.height / 2 - s4, u3 = Math.max(0, e2.open.value), d3 = i4 ? 0 : 18 / 56 * Math.min(r3.width, r3.height), f3 = Q(d3, n3.width, u3), p3 = f3 * Q(1, n3.height / Math.max(1, n3.width), u3), m3 = i4 ? 0 : 0.25 * e2.travel.value, h3 = $(u3 / 0.25), g3 = i4 ? 0 : e2.kick.value * (1 - $(-e2.open.velocity) * (1 - h3 * h3 * (3 - 2 * h3))), _3 = o4 + c4 * (u3 + m3 * (1 - u3) + (a4 ? 0 : g3)) - f3 / 2, v3 = t3.side === "top" ? 1 : t3.side === "bottom" ? 0 : 0.5, y3 = n3.y + v3 * n3.height, b3 = Q(s4 + (v3 - 0.5) * d3 + l4 * m3, y3, u3) + l4 * g3 - v3 * p3, x3 = t3.pressed, S3 = Math.max(0, e2.trigger.value), C3 = S3 * (x3 && r3.width ? x3.width / r3.width : 1), w3 = S3 * (x3 && r3.height ? x3.height / r3.height : 1), T3 = r3.width * C3, E3 = r3.height * w3, D3 = Math.max(0, Math.min(f3, p3) / 2), O3 = c4 * m3 + (x3 ? x3.x + (x3.width - r3.width) / 2 : 0) * S3, k3 = l4 * m3 + (x3 ? x3.y + (x3.height - r3.height) / 2 : 0) * S3;
    if (!i4 && C3 > 0) {
      let t4 = _3 + f3 / 2, n4 = b3 + D3 + (p3 - 2 * D3) * v3, r4 = t4 - o4 - O3, i5 = n4 - s4 - k3, a5 = $(1 - 0.86 * (D3 + Math.min(T3, E3) / 2) / Math.max(1, Math.hypot(r4, i5))) * $(Math.abs(e2.open.velocity) / 3);
      O3 += r4 * a5, k3 += i5 * a5;
    }
    let A3 = t3.listbox ? $((u3 - 0.62) / 0.32) : 0, j3 = 1 - A3 * A3 * (3 - 2 * A3);
    return {
      panel: {
        x: _3,
        y: b3,
        width: f3,
        height: p3
      },
      corner: Q(Math.min(D3, t3.radius), D3, $(e2.round.value)),
      button: {
        x: o4 + O3 - T3 / 2,
        y: s4 + k3 - E3 / 2,
        width: T3,
        height: E3
      },
      buttonScale: C3,
      buttonScaleY: w3,
      tx: O3,
      ty: k3,
      merge: i4 ? 0 : Math.min(r3.width, r3.height) * 0.43 * $(u3 / 0.125),
      grown: u3,
      iconAlpha: i4 ? 1 - $(u3) : $(e2.trigger.value),
      contentAlpha: $(e2.label.value),
      contentScale: Q(1, e2.scale.value, j3),
      blur: 3.4 * (1 - $(e2.label.value)),
      shift: {
        x: (_3 + f3 / 2 - n3.x - n3.width / 2) * j3,
        y: (b3 + v3 * p3 - y3) * j3
      },
      anchorRest: `50% ${v3 * 100}%`
    };
  }
  var e, t, n, r, i, a, o, s, c, l, f, p, m, x, S, C, w, T, E, D, O, k, A, j, ee, M, N, P, F, L, R, z, U, X, re, ie, ae, oe, se, ce, Z, le, Q, $;
  var init_styles_DdRhgMYB = __esm({
    "node_modules/@moerat/liquid-glass/dist/chunks/styles-DdRhgMYB.js"() {
      e = 0.5;
      t = "lg-boost";
      n = "lg-boost-pacer";
      r = "lg-boost-mark";
      i = "lg-pad";
      a = "lg-pad-scroller";
      o = "lg-tripwire";
      s = "lg-fresh";
      c = `
[data-lg-canvas]{position:absolute;display:block;z-index:-1;pointer-events:none;margin:0;padding:0;border:0;max-width:none;max-height:none;background:none}
[data-lg-surface]{isolation:isolate}
[data-lg-fallback]>[data-lg-canvas]{display:none}
.${t}{position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none}
.${n}{position:absolute;top:0;left:0;width:8px;height:8px;overflow:scroll;scrollbar-width:none;pointer-events:none}
.${n}::-webkit-scrollbar{display:none}
.${n}>*{visibility:hidden}
.${r}{position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;background:color-mix(in srgb,currentColor 1%,transparent);animation:lg-rate 1s linear infinite}
@keyframes lg-rate{to{transform:translateX(1px)}}
.${s}{position:fixed;top:0;left:0;width:1px;height:1px;pointer-events:none;animation:lg-scroll-fresh linear both;animation-timeline:scroll(root)}
@keyframes lg-scroll-fresh{from,to{outline-color:transparent}}
.${o}{position:absolute;left:0;width:1px;pointer-events:none;opacity:0;contain:strict}
.${i}{position:absolute;inset:0;z-index:1;overflow:hidden;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.${a}{position:absolute;top:0;left:0;transform-origin:0 0;overflow:scroll;overscroll-behavior:contain;touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch;scrollbar-width:none}
.${a}::-webkit-scrollbar{display:none}
.${a}>*{visibility:hidden}
@layer liquid-glass{
[data-lg-labels],[data-lg-labels] *{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}
[data-lg-labels] svg,[data-lg-labels] svg *{fill:transparent!important;stroke:transparent!important}
[data-lg-labels] :is(img,picture,video){opacity:0!important}
:where([data-lg-fallback]){background-color:var(--lg-fallback-light,rgb(250 250 252 / .78))}
:where([data-lg-fallback][data-lg-appearance=dark]){background-color:var(--lg-fallback-dark,rgb(44 44 46 / .78))}
:where([data-lg-button]){-webkit-appearance:none;appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:var(--lg-button-gap,4px);box-sizing:border-box;min-height:var(--lg-button-height,28px);padding:0 var(--lg-button-padding,10px);margin:0;border:0;border-radius:var(--lg-button-radius,999px);background:none;color:inherit;font:inherit;line-height:1.2;white-space:nowrap;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
:where([data-lg-button-face]){display:inline-flex;align-items:inherit;justify-content:inherit;gap:inherit;min-width:0}
:where([data-lg-button]):disabled{cursor:default;opacity:var(--lg-disabled-opacity,.45)}
@keyframes lg-enter{from{opacity:0;transform:translateY(-12px) scale(.93)}}
@media (prefers-reduced-motion:no-preference){
 :where([data-lg-scene] [data-lg-enter]:not([data-lg-entered],[data-lg-fallback])){opacity:.001}
 :where([data-lg-enter]:is([data-lg-entered],[data-lg-fallback])){animation:lg-enter 360ms cubic-bezier(.2,.8,.2,1)}
}
:where([data-lg-field],[data-lg-notice]){display:flex;align-items:center;gap:8px;box-sizing:border-box;min-width:0;min-height:46px;padding:5px 6px 5px 16px;border-radius:999px}
:where([data-lg-field]>svg){opacity:.7;flex:none}
:where([data-lg-expand]){padding-left:5px}
:where([data-lg-expand=false]){pointer-events:none}
:where([data-lg-expand=false])>button{pointer-events:auto}
:where([data-lg-expand=false])>input{opacity:0}
:where([data-lg-expand=false][data-lg-fallback]){clip-path:circle(23px at 23px 50%)}
@media (prefers-reduced-motion:no-preference){
 :where([data-lg-expand=true])>input{transition:opacity 140ms ease-out 90ms}
 :where([data-lg-expand=true]:has(input:focus-visible)){animation:lg-search-focus 240ms}
}
@keyframes lg-search-focus{from,70%{outline-color:transparent}}
:where([data-lg-field]>input){appearance:none;min-width:0;flex:1;background:transparent;border:0;padding:0;outline:none;color:inherit;font:inherit;font-size:16px;line-height:1.4}
:where([data-lg-field]>input)::placeholder{color:currentColor;opacity:.65}
:where([data-lg-field]>input)::-webkit-search-cancel-button{appearance:none}
:where([data-lg-field]:has(input:focus-visible),[data-lg-field]>button:focus-visible,[data-lg-notice]>button:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-field],[data-lg-notice])>button{display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:36px;min-height:36px;border:none;border-radius:999px;padding:0 6px;color:inherit;font:inherit;font-weight:600;background:none;cursor:pointer;touch-action:manipulation}
:where([data-lg-field])>button[data-lg-send]{background:var(--lg-send,#007aff);color:white}
:where([data-lg-field],[data-lg-notice])>button:disabled{opacity:.45;cursor:default}
:where([data-lg-field],[data-lg-notice])>button:active:not(:disabled){opacity:.7}
:where([data-lg-notice]){border-radius:22px;font-size:14px}
:where([data-lg-notice])>output{flex:1;overflow-wrap:anywhere}
:where([data-lg-button]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-segmented]){--_lg-selection:var(--lg-segment-selected-color,#0091ff);display:inline-flex;align-items:stretch;box-sizing:border-box;padding:var(--lg-segmented-padding,3px);border-radius:var(--lg-segmented-radius,999px);-webkit-tap-highlight-color:transparent;touch-action:pan-y}
:where([data-lg-segment]){display:inline-flex;align-items:center;justify-content:center;gap:var(--lg-segment-gap,6px);flex:1 1 0;min-width:0;min-height:var(--lg-segment-height,26px);box-sizing:border-box;padding:0 var(--lg-segment-padding,10px);margin:0;border:0;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline-offset:-3px}
:where([data-lg-segment]):disabled{cursor:default;opacity:var(--lg-disabled-opacity,.45)}
:where([data-lg-segmented]):active [data-lg-segment]:focus,[data-lg-segment]:focus:not(:focus-visible){outline:none}
@media(hover:hover) and (pointer:fine){
  :where([data-lg-fallback] [data-lg-segment]){transition:background-color 160ms ease-out}
  :where([data-lg-fallback] [data-lg-segment]:hover:not(:disabled,[data-selected])){background-color:rgb(0 0 0 / .05)}
  :where([data-lg-fallback][data-lg-appearance=dark] [data-lg-segment]:hover:not(:disabled,[data-selected])){background-color:rgb(255 255 255 / .08)}
}
:where([data-lg-switch]){
  appearance:none;position:relative;display:inline-block;flex:none;box-sizing:border-box;
  width:var(--lg-switch-width,54px);height:var(--lg-switch-height,24px);padding:0;margin:0;border:0;border-radius:999px;
  background:none;cursor:pointer;vertical-align:middle;
  -webkit-tap-highlight-color:transparent;touch-action:pan-y
}
:where([data-lg-switch]:has([data-lg-switch-thumb][data-lg-appearance=dark])){color-scheme:dark}
:where([data-lg-switch]:has([data-lg-switch-thumb][data-lg-appearance=light])){color-scheme:light}
:where([data-lg-switch-track]){
  position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:var(--lg-switch-off,light-dark(#e9e9ea,#59595e));
  --_lg-r:min(31.25%,calc(var(--lg-switch-height,24px) / 2))
}
:where([data-lg-switch][data-lg-on]>[data-lg-switch-track]){background:var(--lg-switch-on,light-dark(#34c759,#30d158))}
@media(prefers-reduced-motion:no-preference){
  :where([data-lg-switch-track]){transition:background-color .4s cubic-bezier(.24,.6,.34,1)}
}
:where([data-lg-switch]):disabled{opacity:var(--lg-disabled-opacity,.5);cursor:default}
:where([data-lg-switch]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-switch-thumb]){
  position:absolute;top:50%;transform:translateY(-50%);inset-inline-start:var(--lg-switch-inset,2px);
  width:var(--lg-switch-thumb-width,32px);height:calc(100% - 2 * var(--lg-switch-inset,2px));
  border-radius:999px;pointer-events:none
}
:where([data-lg-thumb-face]){position:absolute;inset:0;border-radius:inherit;background:#fff;box-shadow:var(--lg-thumb-shadow,0 1px 2px rgb(0 0 0 / .1),0 3px 12px rgb(0 0 0 / .1));pointer-events:none}
:where([data-lg-switch-thumb]>[data-lg-thumb-face]){background:none;box-shadow:var(--lg-thumb-shadow,0 1px 4px rgb(0 0 0 / .1))}
:where([data-lg-switch-thumb]>[data-lg-thumb-face])::before{
  content:"";position:absolute;inset:0;border-radius:inherit;background:var(--lg-switch-thumb,#fff);
  --_lg-r:31.25%
}
@supports (clip-path:shape(from 0 0,hline to 100%,vline to 100%,close)){
  :where([data-lg-switch-thumb]>[data-lg-thumb-face])::before{border-radius:0}
}
/* A circular end eases into a longer, continuous shoulder over 1.6 radii.
   Clip the paint only, leaving the raised lens, shadow and hit area intact. */
:where([data-lg-switch-track]),:where([data-lg-switch-thumb]>[data-lg-thumb-face])::before{
  --_lg-a:calc(.105 * var(--_lg-r));--_lg-b:calc(.293 * var(--_lg-r));
  --_lg-c:calc(.544 * var(--_lg-r));--_lg-d:calc(.75 * var(--_lg-r));--_lg-e:calc(1.6 * var(--_lg-r));
  clip-path:shape(from 0 50%,
    curve to var(--_lg-b) 14.65% with 0 36.74% / var(--_lg-a) 24%,
    curve to var(--_lg-e) 0 with var(--_lg-c) 2.1% / var(--_lg-d) 0,
    hline to calc(100% - var(--_lg-e)),
    curve to calc(100% - var(--_lg-b)) 14.65% with calc(100% - var(--_lg-d)) 0 / calc(100% - var(--_lg-c)) 2.1%,
    curve to 100% 50% with calc(100% - var(--_lg-a)) 24% / 100% 36.74%,
    curve to calc(100% - var(--_lg-b)) 85.35% with 100% 63.26% / calc(100% - var(--_lg-a)) 76%,
    curve to calc(100% - var(--_lg-e)) 100% with calc(100% - var(--_lg-c)) 97.9% / calc(100% - var(--_lg-d)) 100%,
    hline to var(--_lg-e),
    curve to var(--_lg-b) 85.35% with var(--_lg-d) 100% / var(--_lg-c) 97.9%,
    curve to 0 50% with var(--_lg-a) 76% / 0 63.26%, close)
}
:where([data-lg-slider]){
  --_lg-half:calc(var(--lg-slider-thumb-width,37px) / 2);
  --_lg-progress:var(--_lg-position,var(--lg-slider-fraction));
  --_lg-pull:0px;
  position:relative;display:block;box-sizing:border-box;min-width:80px;height:var(--lg-slider-height,44px);
  -webkit-tap-highlight-color:transparent;touch-action:pan-y;-webkit-user-select:none;user-select:none
}
:where([data-lg-slider]:has([data-lg-slider-thumb][data-lg-appearance=dark])){color-scheme:dark}
:where([data-lg-slider]:has([data-lg-slider-thumb][data-lg-appearance=light])){color-scheme:light}
:where([data-lg-slider][data-disabled]){opacity:var(--lg-disabled-opacity,.5)}
:where([data-lg-slider-track]){
  position:absolute;inset-inline:min(0px,var(--_lg-pull)) min(0px,calc(-1 * var(--_lg-pull)));top:0;bottom:0;
  height:calc(var(--lg-slider-track-height,6px) * var(--_lg-thickness,1));margin-block:auto;border-radius:999px;
  background:var(--lg-slider-track,light-dark(#00000019,#ffffff19));overflow:hidden;pointer-events:none
}
:where([data-lg-slider-fill]){
  /* Follow the centre of the thumb, easing into a completely empty or full track at the ends. */
  --_lg-travel:calc(100% - 2 * var(--_lg-half));
  --_lg-at:calc(var(--_lg-travel) * var(--_lg-progress));
  width:clamp(100% - 2 * (var(--_lg-travel) - var(--_lg-at)),var(--_lg-half) + var(--_lg-at),2 * var(--_lg-at));
  height:100%;background:var(--lg-slider-fill,light-dark(#0088ff,#0091ff));border-radius:inherit
}
:where([data-lg-slider-rail]){position:absolute;top:0;bottom:0;inset-inline:var(--_lg-half);pointer-events:none}
:where([data-lg-slider-thumb]){
  position:absolute;top:0;bottom:0;inset-inline-start:calc(100% * var(--_lg-progress) + var(--_lg-pull));
  width:var(--lg-slider-thumb-width,37px);height:var(--lg-slider-thumb-height,24px);margin-block:auto;
  margin-inline-start:calc(-1 * var(--_lg-half));border-radius:999px;pointer-events:auto
}
:where([data-lg-slider-thumb]>[data-lg-thumb-face]){
  background:var(--lg-slider-thumb,#fff);
  box-shadow:var(--lg-thumb-shadow,0 1px 10px rgb(0 0 0 / .15))
}
:where([data-lg-slider-ticks]){position:absolute;inset-inline:calc(var(--_lg-half) - 1px);top:calc(50% + 7px);display:flex;justify-content:space-between;pointer-events:none}
:where([data-lg-slider-ticks]>span){width:2px;height:2px;border-radius:50%;background:currentColor;opacity:.5}
:where([data-lg-slider-thumb]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
:where([data-lg-toolbar]){display:inline-flex;align-items:center;gap:var(--lg-toolbar-gap,4px);box-sizing:border-box;padding:var(--lg-toolbar-padding,3px);border-radius:999px;--icon-size:14px}
:where([data-lg-toolbar][data-orientation=vertical]){flex-direction:column}
:where([data-lg-toolbar-item]){-webkit-appearance:none;appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-width:var(--lg-toolbar-item-size,22px);height:var(--lg-toolbar-item-size,22px);padding:0 var(--lg-toolbar-item-padding,0px);margin:0;border:0;border-radius:999px;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;outline-offset:-2px}
:where([data-lg-toolbar-item][aria-pressed=true]){background:color-mix(in srgb,currentColor 12%,transparent)}
:where([data-lg-toolbar-item]>svg){width:14px;height:14px}
:where([data-lg-toolbar-item]):disabled{cursor:default;opacity:var(--lg-disabled-opacity,.45)}
:where([data-lg-toolbar-spacer]){flex:1 0 var(--lg-toolbar-space,8px);align-self:stretch;pointer-events:none}
:where([data-lg-toolbar-spacer][data-sizing=fixed]){flex-grow:0}
:where([data-lg-toolbar-separator]){flex:none;align-self:stretch;width:1px;margin:5px 2px;background:currentColor;opacity:.14}
:where([data-lg-tabbar]){--_lg-selection:var(--lg-tab-selected-color,#0091ff);--lg-segmented-padding:4px;padding-inline:9px;--lg-segment-height:50px;--lg-segment-padding:2px;--lg-segment-gap:0px;width:calc(var(--lg-tab-count,5) * var(--lg-tab-width,80px) + 18px);max-width:100%;font-size:10px;font-weight:600;letter-spacing:.01em}
:where([data-lg-tab]){flex:1 1 0;min-width:0;flex-direction:column;gap:var(--lg-tab-gap,1px);padding-top:1px}
[data-lg-segmented]:is([data-lg-native-labels],[data-lg-fallback]) [data-lg-segment][data-selected]{color:var(--_lg-selection)!important}
:where([data-lg-segmented][data-lg-fallback] [data-lg-segment][data-selected]){background:rgb(0 0 0 / .075)}
:where([data-lg-segmented][data-lg-fallback][data-lg-appearance=dark] [data-lg-segment][data-selected]){background:rgb(0 0 0 / .34)}
:where([data-lg-tab-icon]){display:inline-flex;align-items:center;justify-content:center;flex:none;width:var(--lg-tab-icon-size,28px);height:var(--lg-tab-icon-size,28px);--icon-size:var(--lg-tab-icon-size,28px)}
[data-lg-tab-icon]>:is(svg,img){width:100%!important;height:100%!important;max-width:none!important}
:where([data-lg-tab-icon]>img){border-radius:50%;object-fit:cover}
:where([data-lg-tab-label]){max-width:100%;overflow:hidden;text-overflow:ellipsis;line-height:12px;white-space:nowrap}
:where([data-lg-menu-popup]){
  display:flex;flex-direction:column;box-sizing:border-box;width:var(--lg-menu-width,256px);max-width:calc(100vw - 16px);
  outline:none;font:var(--lg-menu-font,400 17px/22px -apple-system,BlinkMacSystemFont,"Inter Variable",system-ui,sans-serif);
  letter-spacing:-.025em;-webkit-font-smoothing:antialiased;transform-origin:top center;
  -webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none
}
:where([data-lg-menu-clip]){position:relative;z-index:1;display:flex;flex-direction:column;min-height:0;border-radius:inherit;opacity:var(--lg-menu-content,1)}
/* Keep the drop visible even if the worker is still producing its first frame. */
:where([data-lg-menu-popup]:not([data-lg-entered],[data-lg-fallback])>[data-lg-menu-clip]){
  background:light-dark(rgb(250 250 252 / .9),rgb(43 43 45 / .9))
}
:where([data-lg-menu-content]){
  position:relative;box-sizing:border-box;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:none;
  padding:var(--lg-menu-padding,6px);border-radius:inherit;
  /* Rows at the panel's top and bottom edge round concentric with it: its radius less its inset. */
  --_lg-edge:max(var(--lg-menu-row-radius,13px),calc(var(--lg-menu-radius,32px) - var(--lg-menu-padding,6px)))
}
:where([data-lg-menu-content])::-webkit-scrollbar{display:none}
:where([data-lg-menu-content]:has(>[data-lg-menu-heading]:first-child)){padding-block-start:14px}
:where([data-lg-menu-active]){background:var(--lg-row-tint,color-mix(in srgb,currentColor 8%,transparent))}
:where([data-lg-menu-item][data-lg-menu-current]){background:color-mix(in srgb,currentColor 8%,transparent)}
:where([data-lg-menu-popup][data-lg-menu-covered]){scale:.96875}
:where([data-lg-menu-covered]>[data-lg-menu-clip]){opacity:.5}
:where([data-lg-menu-face]){display:inline-flex;align-items:center;justify-content:center;gap:inherit;opacity:var(--lg-menu-icon,1);transform:var(--lg-menu-icon-transform,none)}
:where([data-lg-button][data-lg-hidden][data-lg-face-proxied]){opacity:0}
:where([data-lg-face-proxied]>[data-lg-button-face]){visibility:hidden}
:where([data-lg-menu-face-proxy]){position:absolute;z-index:0;box-sizing:border-box;display:inline-flex;align-items:center;white-space:nowrap;pointer-events:none;transform-origin:center}
:where([data-lg-menu-face-proxy]>[data-lg-menu-face]){opacity:1;transform:none}
:where([data-lg-menu-item]){
  display:flex;position:relative;align-items:center;gap:14px;min-height:var(--lg-menu-row,44px);
  box-sizing:border-box;padding:5px 16px;padding-inline-start:38px;border-radius:var(--lg-menu-row-radius,13px);
  color:inherit;text-decoration:none;cursor:default;outline:none;touch-action:manipulation
}
:where([data-lg-menu-content]>[data-lg-menu-item]:first-child,[data-lg-menu-content]>[data-lg-menu-submenu]:first-child>[data-lg-menu-item]){border-start-start-radius:var(--_lg-edge);border-start-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-item]:last-child,[data-lg-menu-content]>[data-lg-menu-submenu]:last-child>[data-lg-menu-item]){border-end-start-radius:var(--_lg-edge);border-end-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:first-child>[data-lg-menu-item]:first-child){border-start-start-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:first-child>[data-lg-menu-item]:last-child){border-start-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:last-child>[data-lg-menu-item]:first-child){border-end-start-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-menu-actions]:last-child>[data-lg-menu-item]:last-child){border-end-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-select-group]:first-child>[data-lg-menu-item]:first-child){border-start-start-radius:var(--_lg-edge);border-start-end-radius:var(--_lg-edge)}
:where([data-lg-menu-content]>[data-lg-select-group]:last-child>[data-lg-menu-item]:last-child){border-end-start-radius:var(--_lg-edge);border-end-end-radius:var(--_lg-edge)}
:where([data-lg-menu-item][aria-disabled=true]){opacity:var(--lg-disabled-opacity,.32)}
:where([data-lg-menu-popup]:not([data-lg-pointer])>[data-lg-menu-clip]>[data-lg-menu-content] [data-lg-menu-item]:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:-3px}
:where([data-lg-menu-popup][data-lg-pointer] [data-lg-menu-item]:focus){outline:none}
:where([data-lg-menu-item]:active:not([aria-disabled=true])){background:color-mix(in srgb,currentColor 10%,transparent)}
:where([data-lg-menu-destructive]){color:var(--lg-menu-destructive,light-dark(#bd1525,#ff9098))}
:where([data-lg-menu-icon]){display:inline-flex;width:22px;height:22px;align-items:center;justify-content:center;flex:none}
:where([data-lg-menu-icon]>svg){width:100%;height:100%}
:where([data-lg-menu-label]){flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where([data-lg-menu-subtitle]){display:block;overflow:hidden;text-overflow:ellipsis;font-size:13px;line-height:18px;opacity:.76}
:where([data-lg-menu-item]:has([data-lg-menu-subtitle])){min-height:61px}
:where([data-lg-menu-detail]){flex:none;text-align:end;font-size:14px;opacity:.72}
:where([data-lg-menu-check],[data-lg-menu-chevron]){flex:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
:where([data-lg-menu-check]){position:absolute;inset-inline-start:12px}
:where([data-lg-menu-chevron]){width:16px;height:16px}
:where([data-lg-menu-subtrigger]:dir(rtl) [data-lg-menu-chevron]){transform:scaleX(-1)}
:where([data-lg-menu-heading]){padding:9px 38px 11px;font-size:13px;line-height:18px;font-weight:500;opacity:.73}
:where([data-lg-menu-separator]){height:1px;margin:10px 18px;background:currentColor;opacity:.12;transform:scaleY(.75)}
:where([data-lg-menu-actions]){display:flex;align-items:stretch}
:where([data-lg-menu-actions]>[data-lg-menu-item]){flex:1;min-width:0;flex-direction:column;justify-content:center;gap:5px;min-height:58px;padding:4px 1px;font-size:12px;font-weight:550;line-height:16px}
:where([data-lg-menu-actions] [data-lg-menu-label]){flex:none;max-width:100%}
:where([data-lg-menu-actions] [data-lg-menu-icon]){width:24px;height:24px}
:where([data-lg-menu-back]){padding-inline-start:24px;font-weight:550;min-height:50px}
:where([data-lg-menu-stacked] [data-lg-menu-chevron]){animation:lg-turn .28s cubic-bezier(.2,.8,.2,1)}
@keyframes lg-turn{from{transform:rotate(-90deg)}}
@media (prefers-reduced-motion:no-preference){
  :where([data-lg-menu-item]){transition:background-color .1s ease-out}
  :where([data-lg-menu-active]){transition-duration:45ms}
}
@media (prefers-reduced-motion:reduce){:where([data-lg-menu-stacked] [data-lg-menu-chevron]){animation:none}}
:where([data-lg-select-trigger]){justify-content:flex-start;min-width:var(--lg-select-width,180px);min-height:var(--lg-select-height,36px);padding-inline:14px 10px;text-align:start}
:where([data-lg-select-trigger]:not([data-lg-menu-face-proxy])){position:relative}
:where([data-lg-select-ring]){position:absolute;inset:0;border-radius:inherit;pointer-events:none;transition:box-shadow 140ms ease}
:where([data-lg-select-trigger][data-size=sm]){min-height:var(--lg-select-height-sm,30px);padding-inline:11px 8px;font-size:13px}
:where([data-lg-select-trigger][data-invalid]>[data-lg-select-ring],[data-lg-menu-face-proxy][data-lg-select-trigger][data-invalid]){box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--lg-invalid,light-dark(#ff3b30,#ff453a)) calc(var(--_lg-ring,1)*100%),transparent),0 0 0 3px color-mix(in srgb,var(--lg-invalid,light-dark(#ff3b30,#ff453a)) calc(var(--_lg-ring,1)*18%),transparent)}
:where([data-lg-select-trigger][data-invalid]):focus-visible{outline-color:var(--lg-invalid,light-dark(#ff3b30,#ff453a))}
:where([data-lg-select-trigger][data-invalid] [data-lg-select-chevron]){color:var(--lg-invalid,light-dark(#ff3b30,#ff453a));opacity:.92}
:where([data-lg-select-trigger]>[data-lg-button-face]){flex:1}
:where([data-lg-select-trigger] [data-lg-menu-face]){flex:1;min-width:0;justify-content:space-between;gap:10px}
:where([data-lg-select-value]){display:inline-flex;align-items:center;gap:8px;min-width:0;flex:1}
:where([data-lg-select-text]){min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where([data-lg-select-icon]){display:inline-flex;align-items:center;justify-content:center;flex:none;width:16px;height:16px;opacity:.88}
:where([data-lg-select-trigger][data-size=sm] [data-lg-select-icon]){width:14px;height:14px}
:where([data-lg-select-icon]>svg,[data-lg-select-value]>svg){width:100%;height:100%;flex:none}
:where([data-lg-select-value]>svg){width:16px;height:16px}
:where([data-lg-select-trigger][data-placeholder] [data-lg-select-value]){opacity:var(--lg-select-placeholder-opacity,.62)}
:where([data-lg-select-chevron],[data-lg-select-check]){flex:none;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}
:where([data-lg-select-chevron]){width:14px;height:14px;stroke-width:2.4;opacity:.72}
:where([data-lg-select-trigger][data-size=sm] [data-lg-select-chevron]){width:13px;height:13px}
:where([data-lg-select-popup]){width:max-content;min-width:var(--lg-anchor-width,0px);font-size:15px;line-height:20px}
:where([data-lg-select-popup] [data-lg-menu-content]:has(>[data-lg-select-group]:first-child>[data-lg-select-label]:first-child)){padding-block-start:8px}
:where([data-lg-select-label]){padding:6px 14px 4px;font-size:12px;line-height:16px}
:where([data-lg-select-option]){gap:10px;min-height:var(--lg-select-row,36px);padding-block:4px;padding-inline:14px 12px}
:where([data-lg-select-option]>[data-lg-menu-icon]){width:16px;height:16px;opacity:.88}
:where([data-lg-select-option]>[data-lg-menu-label]){display:flex;flex-direction:column;gap:1px}
:where([data-lg-select-option-title]){display:inline-flex;align-items:center;gap:8px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
:where([data-lg-select-option-title]>svg){width:16px;height:16px;flex:none}
:where([data-lg-select-option]:has([data-lg-menu-subtitle])){min-height:54px;padding-block:7px}
:where([data-lg-select-check]){width:16px;height:16px;stroke-width:2.4}
:where([data-lg-select-popup] [data-lg-menu-separator]){margin:6px 14px}
:where([data-lg-menu-content][data-scroll-top]:not([data-scroll-bottom])){mask-image:linear-gradient(to bottom,transparent,black 24px);-webkit-mask-image:linear-gradient(to bottom,transparent,black 24px)}
:where([data-lg-menu-content][data-scroll-bottom]:not([data-scroll-top])){mask-image:linear-gradient(to top,transparent,black 24px);-webkit-mask-image:linear-gradient(to top,transparent,black 24px)}
:where([data-lg-menu-content][data-scroll-top][data-scroll-bottom]){mask-image:linear-gradient(to bottom,transparent,black 24px,black calc(100% - 24px),transparent);-webkit-mask-image:linear-gradient(to bottom,transparent,black 24px,black calc(100% - 24px),transparent)}
:where([data-lg-scroll-cue]){position:absolute;inset-inline:0;z-index:2;height:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:.62;transition:opacity 120ms ease}
:where([data-lg-scroll-cue=up]){top:2px}
:where([data-lg-scroll-cue=down]){bottom:2px}
:where([data-lg-scroll-cue]:hover){opacity:1}
:where([data-lg-scroll-cue]>svg){width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
:where([data-lg-dialog-overlay]){position:fixed;inset:0;z-index:45;display:grid;place-items:center;padding:16px;box-sizing:border-box}
:where([data-lg-dialog-overlay][data-contained]){position:absolute}
:where([data-lg-dialog-backdrop]){position:absolute;inset:0;z-index:0}
:where([data-lg-dialog-backdrop][data-dim]){background:var(--lg-dialog-backdrop,light-dark(rgb(0 0 0 / .18),rgb(0 0 0 / .44)))}
:where([data-lg-dialog-popup]){
  position:relative;z-index:1;box-sizing:border-box;
  width:min(var(--lg-dialog-width,300px),calc(100% - 8px));max-width:100%;
  outline:none;text-align:start;
  font:var(--lg-dialog-font,400 14.5px/20px -apple-system,BlinkMacSystemFont,"SF Pro Text","Inter Variable",system-ui,sans-serif);
  letter-spacing:-.014em;-webkit-font-smoothing:antialiased;
  --_lg-dialog-sec:rgb(0 0 0 / .09);--_lg-dialog-sec-hover:rgb(0 0 0 / .135);--_lg-dialog-sec-active:rgb(0 0 0 / .17)
}
:where([data-lg-dialog-popup]:is([data-lg-tone=dark],[data-lg-appearance=dark]:not([data-lg-tone]))){
  --_lg-dialog-sec:rgb(255 255 255 / .14);--_lg-dialog-sec-hover:rgb(255 255 255 / .2);--_lg-dialog-sec-active:rgb(255 255 255 / .24)
}
:where([data-lg-dialog-content]){
  position:relative;z-index:1;box-sizing:border-box;display:flex;flex-direction:column;
  padding:var(--lg-dialog-padding,20px 14px 14px);border-radius:inherit
}
:where([data-lg-dialog-popup]:not([data-lg-entered],[data-lg-fallback])>[data-lg-dialog-content]){
  background:light-dark(rgb(250 250 252 / .9),rgb(36 36 40 / .9))
}
:where([data-lg-dialog-title]){
  margin:0;padding-inline:8px;font-size:17px;line-height:22px;font-weight:680;letter-spacing:-.022em;text-wrap:balance
}
:where([data-lg-dialog-description]){
  margin:8px 0 0;padding-inline:8px;font-size:14.5px;line-height:20px;font-weight:400;opacity:.84;text-wrap:pretty
}
:where([data-lg-dialog-actions]){
  display:flex;align-items:stretch;gap:10px;margin-top:20px
}
:where([data-lg-dialog-actions][data-direction=vertical]){flex-direction:column;gap:8px}
:where([data-lg-dialog-action]){
  -webkit-appearance:none;appearance:none;flex:1 1 0;min-width:0;min-height:var(--lg-dialog-action-height,42px);
  padding:0 16px;margin:0;border:0;border-radius:999px;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  font-family:inherit;font-size:16px;line-height:20px;font-weight:550;letter-spacing:-.018em;white-space:nowrap;cursor:pointer;
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;
  background:var(--lg-dialog-action-bg,var(--_lg-dialog-sec));color:inherit;
  transition:background-color 140ms ease,filter 140ms ease
}
:where([data-lg-dialog-action=primary]){
  background:var(--lg-dialog-action-bg,var(--lg-dialog-primary,#0088ff));color:#fff;font-weight:580
}
:where([data-lg-dialog-action=destructive]){
  background:var(--lg-dialog-action-bg,var(--lg-dialog-destructive,light-dark(#ff3b30,#ff453a)));color:#fff;font-weight:580
}
@media (hover:hover) and (pointer:fine){
  :where([data-lg-dialog-action=secondary]:hover:not(:disabled)){background:var(--_lg-dialog-sec-hover)}
  :where([data-lg-dialog-action=primary]:hover:not(:disabled),[data-lg-dialog-action=destructive]:hover:not(:disabled)){filter:brightness(1.06)}
}
:where([data-lg-flex],[data-lg-menu-item],[data-lg-dialog-action],[data-lg-toolbar-item],[data-lg-field]>button,[data-lg-notice]>button){--_lg-action-transform:none;transform:var(--_lg-action-transform,none)}
:where([data-lg-dialog-action]:active:not(:disabled)){transition-duration:80ms}
:where([data-lg-dialog-action=secondary]:active:not(:disabled)){background:var(--_lg-dialog-sec-active)}
:where([data-lg-dialog-action]:disabled){cursor:default;opacity:var(--lg-disabled-opacity,.45)}
:where([data-lg-dialog-action]:focus-visible){outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:2px}
@media (prefers-reduced-motion:reduce){:where([data-lg-dialog-action]){transition:none}}
@media (prefers-contrast:more),(prefers-reduced-transparency:reduce){
  [data-lg-menu-clip],[data-lg-dialog-content]{background:light-dark(white,#171719);color:light-dark(black,white)}
  [data-lg-menu-heading],[data-lg-menu-subtitle],[data-lg-menu-detail],[data-lg-select-value],[data-lg-select-chevron],[data-lg-dialog-description]{opacity:1}
  [data-lg-menu-active]{outline:2px solid currentColor;outline-offset:-2px}
}
@media (forced-colors:active){
  :is([data-lg-menu-popup],[data-lg-button],[data-lg-dialog-popup])>[data-lg-canvas]{visibility:hidden}
  [data-lg-menu-popup],[data-lg-button],[data-lg-dialog-popup],[data-lg-dialog-action]{background:Canvas;color:CanvasText;border:1px solid CanvasText}
  [data-lg-dialog-action=primary]{background:Highlight;color:HighlightText}
  [data-lg-button][data-lg-hidden]{opacity:0}
  [data-lg-menu-item]:focus{forced-color-adjust:none;background:Highlight;color:HighlightText;outline:none}
  [data-lg-menu-item][aria-disabled=true]{color:GrayText;opacity:1}
  [data-lg-select-value],[data-lg-select-chevron]{opacity:1}
}
:where([data-lg-color-picker]){position:relative;display:inline-block;width:var(--lg-color-wheel-size,240px);height:var(--lg-color-wheel-size,240px);-webkit-tap-highlight-color:transparent}
:where([data-lg-color-picker][data-disabled]){opacity:var(--lg-disabled-opacity,.45);pointer-events:none}
:where([data-lg-color-wheel-colors],[data-lg-color-wheel]){position:absolute;inset:0;border-radius:50%}
:where([data-lg-color-wheel-colors]){background:radial-gradient(closest-side,#fff,rgb(255 255 255 / 0)),conic-gradient(from 90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);box-shadow:0 10px 34px rgb(0 0 0 / .1)}
:where([data-lg-color-wheel]){cursor:crosshair;touch-action:none;-webkit-user-select:none;user-select:none;outline:none}
:where([data-lg-color-wheel]):focus-visible{outline:var(--lg-focus-ring,2px solid Highlight);outline-offset:4px}
:where([data-lg-color-knob],[data-lg-color-point]){position:absolute;translate:-50% -50%;border-radius:50%;pointer-events:none}
:where([data-lg-color-knob]){width:14px;height:14px;background:var(--lg-color);box-shadow:0 0 0 2px #fff,0 1px 4px rgb(0 0 0 / .3)}
:where([data-lg-color-point]){width:6px;height:6px;background:var(--lg-color);box-shadow:0 0 0 1.5px rgb(255 255 255 / .95),0 0 0 2.5px rgb(0 0 0 / .16)}
[data-lg-surface][data-lg-appearance=dark][data-lg-tone=light]:not([data-lg-labels]){color:var(--lg-label-light,#000)!important}
[data-lg-surface][data-lg-appearance=light][data-lg-tone=dark]:not([data-lg-labels]){color:var(--lg-label-dark,#fff)!important}
[data-lg-surface][data-lg-fading]:not([data-lg-labels]){transition:color ${e}s cubic-bezier(.45,0,.55,1)!important}
}
`;
      l = /* @__PURE__ */ new WeakSet();
      f = {
        displacement: 1e-4,
        speed: 1e-3
      };
      p = (e2 = 0) => ({
        value: e2,
        velocity: 0,
        target: e2,
        params: null,
        active: false
      });
      m = (e2) => ({
        ...e2,
        clamp: true
      });
      x = 0.99;
      S = {
        rise: {
          dampingRatio: 0.8,
          response: 0.18
        },
        fall: {
          dampingRatio: 1,
          response: 0.44
        },
        slice: 1 / 120,
        gone: 1e-3,
        restValue: 5e-4,
        restRate: 5e-3
      };
      C = {
        limit: 32,
        crossLimit: 12,
        drift: 1.1,
        resistance: 0.12,
        squeeze: 0.38,
        segmentLimit: 6
      };
      w = {
        lift: {
          rise: {
            dampingRatio: 0.54,
            response: 0.18
          },
          fall: {
            dampingRatio: 0.45,
            response: 0.3
          },
          fallsIfPeakedOnRelease: true
        },
        scale: 1 + 16 / 90,
        measuredSize: 90,
        pullLimit: 32,
        actionLimit: 4,
        drift: 1.1,
        minimumGrow: 5.5,
        follow: {
          dampingRatio: 0.82,
          response: 0.14
        },
        settle: {
          dampingRatio: 0.62,
          response: 0.33
        }
      };
      T = {
        lift: {
          rise: m({
            dampingRatio: 0.85,
            response: 0.185
          }),
          fall: m({
            dampingRatio: 0.86,
            response: 0.225
          }),
          fallsIfPeakedOnRelease: true
        },
        tap: m({
          dampingRatio: 0.84,
          response: 0.315
        }),
        snap: m({
          dampingRatio: 0.86,
          response: 0.245
        }),
        follow: {
          dampingRatio: 0.84,
          response: 0.19
        },
        growRise: {
          dampingRatio: 0.74,
          response: 0.235
        },
        growFall: {
          dampingRatio: 0.78,
          response: 0.265
        },
        recoil: {
          dampingRatio: 0.62,
          response: 0.33
        },
        pressWidth: 1.047,
        pressHeight: 1.06,
        outsetAlong: 0.28,
        outsetAcross: 0.22,
        magnify: 1.12,
        followSlopPx: 2,
        minLiftMs: 135
      };
      E = {
        fade: {
          dampingRatio: 1,
          response: 0.16
        },
        slide: {
          dampingRatio: 0.9,
          response: 0.15
        },
        ink: 0.48
      };
      D = {
        spring: {
          dampingRatio: 0.52,
          response: 0.235
        },
        fastAt: 850,
        fastest: 0.108,
        jolt: 6,
        narrowest: -0.115,
        widest: 0.14
      };
      O = {
        lift: {
          rise: {
            dampingRatio: 0.82,
            response: 0.18
          },
          fall: m({
            dampingRatio: 0.9,
            response: 0.245
          }),
          fallsIfPeakedOnRelease: true
        },
        tap: {
          dampingRatio: 0.84,
          response: 0.34
        },
        snap: {
          dampingRatio: 0.86,
          response: 0.32
        },
        follow: {
          dampingRatio: 0.82,
          response: 0.14
        },
        outsetAlong: 0.4,
        outsetAcross: 0.34,
        followSlopPx: 3,
        magnify: 1.19,
        minLiftMs: 180
      };
      k = {
        spring: {
          dampingRatio: 0.48,
          response: 0.26
        },
        fastAt: 520,
        fastest: 0.09,
        jolt: 5.5,
        narrowest: -0.06,
        widest: 0.11
      };
      A = 2.4;
      j = 1.65;
      ee = {
        fade: {
          dampingRatio: 1,
          response: 0.28
        },
        slide: {
          dampingRatio: 0.9,
          response: 0.15
        },
        leadSeconds: 0.012,
        maxLead: 0.18
      };
      M = {
        growX: 10.5 / 37,
        growY: 7 / 24,
        lift: {
          rise: {
            dampingRatio: 0.8,
            response: 0.18
          },
          fall: {
            dampingRatio: 1,
            response: 0.39
          },
          fallsIfPeakedOnRelease: true
        },
        follow: {
          dampingRatio: 1,
          response: 0.315
        },
        edge: {
          dampingRatio: 0.78,
          response: 0.24
        },
        pullLimit: 12,
        pullStretch: 0.2,
        trackSqueeze: 0.4,
        deform: {
          spring: {
            dampingRatio: 0.5,
            response: 0.415
          },
          fastAt: 520,
          fastest: 0.1,
          jolt: 7.4,
          lag: 0.011,
          maxOffset: 4.5,
          narrowest: -0.135,
          widest: 0.13
        }
      };
      N = {
        travel: {
          dampingRatio: 0.84,
          response: 0.31
        },
        follow: {
          dampingRatio: 0.82,
          response: 0.23
        },
        pullLimit: 0.4,
        lift: {
          rise: m({
            dampingRatio: 0.78,
            response: 0.16
          }),
          fall: m({
            dampingRatio: 0.87,
            response: 0.28
          }),
          fallsIfPeakedOnRelease: true
        },
        minLiftMs: 200,
        growX: 0.45,
        growY: 0.325,
        stretchMax: 0.075,
        stretchPerSpeed: 55e-5,
        stretchSpring: {
          dampingRatio: 0.48,
          response: 0.2
        },
        dragCommit: 0.4,
        dragSlop: 3
      };
      P = () => ({
        phase: "resting",
        value: p(0)
      });
      F = (e2, t3) => {
        e2.phase = "falling", h(e2.value, 0, t3.fall);
      };
      L = (e2) => e2.value.active || e2.phase === "waiting";
      R = () => ({
        state: { phase: "idle" },
        value: 0,
        rate: 0
      });
      z = (e2) => e2.state.phase === "rising" || e2.state.phase === "full";
      U = (e2, t3) => {
        let n3 = y(e2.value, e2.rate, 1, S.rise, t3);
        return e2.value = n3.value, e2.rate = n3.rate, e2.value >= 1;
      };
      X = {
        dampingRatio: 0.74,
        response: 0.36
      };
      re = {
        dampingRatio: 0.86,
        response: 0.435
      };
      ie = {
        dampingRatio: 1,
        response: 0.2
      };
      ae = {
        dampingRatio: 0.74,
        response: 0.33
      };
      oe = {
        dampingRatio: 0.64,
        response: 0.41
      };
      se = {
        dampingRatio: 0.75,
        response: 0.41
      };
      ce = {
        dampingRatio: 0.92,
        response: 0.4
      };
      Z = {
        dampingRatio: 0.76,
        response: 0.54
      };
      le = 1.24;
      Q = (e2, t3, n3) => e2 + (t3 - e2) * n3;
      $ = (e2) => Math.min(1, Math.max(0, e2));
    }
  });

  // node_modules/@moerat/liquid-glass/dist/chunks/client-B89AOTJQ.js
  var client_B89AOTJQ_exports = {};
  __export(client_B89AOTJQ_exports, {
    createRenderClient: () => l2,
    warmRenderWorker: () => c2
  });
  function r2(e2) {
    let r3;
    try {
      if (r3 = n2 && (self.URL || self.webkitURL).createObjectURL(n2), !r3) throw "";
      let t3 = new Worker(r3, {
        type: "module",
        name: e2?.name
      });
      return t3.addEventListener("error", () => {
        (self.URL || self.webkitURL).revokeObjectURL(r3);
      }), t3;
    } catch {
      return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(t2), {
        type: "module",
        name: e2?.name
      });
    }
  }
  function c2() {
    if (a2 || !i2()) return;
    let t3 = mt();
    try {
      let e2 = new r2({ name: "liquid-glass" }), n3 = (e3) => {
        e3.data.type === "error" && (o4.failure = e3.data.message), e3.data.type === "ready" && (o4.ready = true, s2());
      }, i4 = (e3) => {
        e3.preventDefault(), o4.failure = e3.message || "The glass worker failed to start";
      }, o4 = {
        worker: e2,
        desynchronized: t3,
        ready: false,
        failure: null,
        detach: () => {
          e2.removeEventListener("message", n3), e2.removeEventListener("error", i4);
        }
      };
      e2.addEventListener("message", n3), e2.addEventListener("error", i4);
      let c4 = {
        type: "start",
        desynchronized: t3,
        telemetry: false
      };
      e2.postMessage(c4, []), a2 = o4;
    } catch {
    }
  }
  function l2(e2) {
    let canvases = /* @__PURE__ */ new Map();
    let t3 = /* @__PURE__ */ new Set(), n3 = /* @__PURE__ */ new Set(), o4 = [], c4 = null, l4 = false, u3 = false, d3 = null, f3 = null, p3 = (t4) => {
      l4 || (l4 = true, o4.length = 0, f3?.(), f3 = null, c4?.terminate(), c4 = null, e2.onError(t4));
    }, m3 = (e3, t4 = []) => !c4 || l4 ? false : (c4.postMessage(e3, t4), true);
    if (!i2()) queueMicrotask(() => p3("This browser cannot hand canvases to a worker (OffscreenCanvas), so glass cannot be drawn"));
    else try {
      let i4 = null;
      if (a2) {
        let t4 = a2;
        a2 = null, t4.detach(), t4.desynchronized === e2.desynchronized ? i4 = t4 : t4.worker.terminate();
      }
      let l5 = i4?.worker ?? new r2({ name: "liquid-glass" });
      c4 = l5, u3 = i4?.ready ?? false, i4?.failure && queueMicrotask(() => p3(i4.failure ?? ""));
      let h3 = (r3) => {
        let i5 = r3.data;
        switch (i5.type) {
          case "picture":
            for (const { surface, x: x3, y: y3, width, height, dx, dy, canvasWidth, canvasHeight } of i5.parts) {
              const context = canvases.get(surface);
              if (!context) continue;
              const { canvas } = context;
              if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) canvas.width = canvasWidth, canvas.height = canvasHeight;
              context.clearRect(dx, dy, width, height);
              context.drawImage(i5.image, x3, y3, width, height, dx, dy, width, height);
            }
            i5.image.close();
            return;
          case "presented": {
            for (; o4.length && (o4[0] ?? Infinity) <= i5.sequence; ) o4.shift();
            let e3 = i5.at - performance.timeOrigin;
            for (let n4 of t3) n4(i5.sequence, e3);
            return;
          }
          case "backdrop":
            for (let e3 of n3) e3(i5.readings);
            return;
          case "telemetry":
            e2.telemetry.merge(i5.counters);
            return;
          case "error":
            p3(i5.message);
            return;
          case "ready":
            u3 = true, s2(), e2.onReady();
            return;
        }
      }, g3 = (e3) => {
        e3.preventDefault(), p3(e3.message || "The glass worker failed to start");
      };
      l5.addEventListener("message", h3), l5.addEventListener("error", g3), f3 = () => {
        l5.removeEventListener("message", h3), l5.removeEventListener("error", g3);
      };
      let _3 = e2.telemetry;
      m3(i4 ? {
        type: "telemetry",
        enabled: _3.workerWanted
      } : {
        type: "start",
        desynchronized: e2.desynchronized,
        telemetry: _3.workerWanted
      }), d3 = _3.watchWorkerWanted((e3) => m3({
        type: "telemetry",
        enabled: e3
      }));
    } catch (e3) {
      queueMicrotask(() => p3(e3 instanceof Error ? e3.message : String(e3)));
    }
    return {
      attach(e3, t4) {
        if (!c4 || l4) return;
        try {
          canvases.set(e3, t4.getContext("2d"));
        } catch (e4) {
          p3(e4 instanceof Error ? e4.message : String(e4));
          return;
        }
        m3({
          type: "attach",
          surface: e3
        });
      },
      detach(e3) {
        canvases.delete(e3);
        m3({
          type: "detach",
          surface: e3
        });
      },
      display(e3, t4) {
        if (!m3({
          type: "display",
          patch: e3
        }, t4)) for (let t5 of e3.bitmaps) t5.image.close();
      },
      frame(e3) {
        m3({
          type: "frame",
          ...e3
        }) && o4.push(e3.sequence);
      },
      inFlight() {
        return u3 || l4 ? o4.length : Infinity;
      },
      onPresented(e3) {
        return t3.add(e3), () => t3.delete(e3);
      },
      onBackdrop(e3) {
        return n3.add(e3), () => n3.delete(e3);
      },
      dispose() {
        let e3 = c4;
        m3({ type: "dispose" }), f3?.(), f3 = null, d3?.(), d3 = null, c4 = null, l4 = true, o4.length = 0, t3.clear(), n3.clear(), canvases.clear(), e3 && !u3 && setTimeout(() => e3.terminate(), 2e3);
      }
    };
  }
  var t2, n2, i2, a2, o2, s2;
  var init_client_B89AOTJQ = __esm({
    "node_modules/@moerat/liquid-glass/dist/chunks/client-B89AOTJQ.js"() {
      init_scene_0oCX2wJL();
      t2 = "function e(e,t,n,r){let i=e.createProgram(),a=e.createShader(e.VERTEX_SHADER),o=e.createShader(e.FRAGMENT_SHADER);if(!a||!o)throw a&&e.deleteShader(a),o&&e.deleteShader(o),e.deleteProgram(i),Error(`Could not create the ${t} shader`);return e.shaderSource(a,n),e.compileShader(a),e.shaderSource(o,r),e.compileShader(o),e.attachShader(i,a),e.attachShader(i,o),e.linkProgram(i),{name:t,program:i,vs:a,fs:o}}function t(e,t){let{name:n,program:r,vs:i,fs:a}=t;if(!e.getProgramParameter(r,e.LINK_STATUS)&&!e.isContextLost()){let t=!e.getShaderParameter(i,e.COMPILE_STATUS),o=!e.getShaderParameter(a,e.COMPILE_STATUS),s=t?e.getShaderInfoLog(i)??``:``,c=o?e.getShaderInfoLog(a)??``:``,l=e.getProgramInfoLog(r)??``;throw e.deleteShader(i),e.deleteShader(a),e.deleteProgram(r),Error(t?`The ${n} vertex shader did not compile: ${s}`:o?`The ${n} fragment shader did not compile: ${c}`:`The ${n} shader did not link: ${l}`)}return e.deleteShader(i),e.deleteShader(a),r}function n(e,t){t&&(e.deleteShader(t.vs),e.deleteShader(t.fs),e.deleteProgram(t.program))}function r(n,r,i,a){return t(n,e(n,r,i,a))}function i(e,t,n){let r={};for(let i of n)r[i]=e.getUniformLocation(t,i);return r}function a(e,t,n){let r=e.createTexture();e.bindTexture(e.TEXTURE_2D,r),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,t,n),s(e,e.LINEAR);let i=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{texture:r,framebuffer:i,width:t,height:n}}function o(e,t){t&&(e.deleteTexture(t.texture),e.deleteFramebuffer(t.framebuffer))}function s(e,t){e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}var c=class{gl;texture;width;height=0;constructor(e,t){this.gl=e,this.width=t,this.texture=e.createTexture()}upload(e,t){let n=this.gl,r=Math.max(1,Math.ceil(t/this.width));if(n.bindTexture(n.TEXTURE_2D,this.texture),r>this.height){let e=Math.max(1,this.height);for(;e<r;)e*=2;this.height=e,n.texImage2D(n.TEXTURE_2D,0,n.RGBA32F,this.width,e,0,n.RGBA,n.FLOAT,null),s(n,n.NEAREST)}n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1);let i=r*this.width*4,a=e.length>=i?e:u(e,i);n.texSubImage2D(n.TEXTURE_2D,0,0,0,this.width,r,n.RGBA,n.FLOAT,a,0)}dispose(){this.gl.deleteTexture(this.texture)}};let l=/* @__PURE__ */ new Float32Array;function u(e,t){return l.length<t&&(l=new Float32Array(t)),l.set(e),l.fill(0,e.length,t),l}const d=[1024,2048,4096];var f=class{gl;entries=/* @__PURE__ */ new Map;pages=[];pageSize;maxSize;dead=0;generation=0;dropped=/* @__PURE__ */ new Set;straightSnapshots=null;premultiplier=null;constructor(e){this.gl=e,this.maxSize=e.getParameter(e.MAX_TEXTURE_SIZE),this.pageSize=Math.min(4096,this.maxSize)}get(e){return this.entries.get(e)?.placement??null}texture(e){return this.pages[e]?.texture??null}put(e,t,n=!1){let r=this.entries.get(e);if(r){let i=r.placement;if(r.image!==t&&r.image.close(),r.image=t,r.snapshot=n,i&&i.width===t.width&&i.height===t.height){this.upload(i,t,n);return}i&&this.free(i),r.placement=this.place(e,t,n)}else this.entries.set(e,{image:t,snapshot:n,placement:this.place(e,t,n)})}release(e){let t=this.entries.get(e);t&&(t.image.close(),t.placement&&this.free(t.placement),this.entries.delete(e),this.dropped.delete(e))}compact(){let e=0,t=1/0;for(let n of this.pages)n&&!n.dedicated&&(e+=n.width*n.height,t=Math.min(t,n.width*n.height));return e<=t||this.dead<e/2?!1:(this.repack(),!0)}restore(e){this.gl=e,this.maxSize=e.getParameter(e.MAX_TEXTURE_SIZE),this.pageSize=Math.min(4096,this.maxSize),this.pages=[],this.premultiplier=null,this.repack()}dispose(){for(let e of this.pages)e&&this.gl.deleteTexture(e.texture);this.premultiplier&&=(this.gl.deleteProgram(this.premultiplier.program),this.gl.deleteTexture(this.premultiplier.scratch),this.gl.deleteFramebuffer(this.premultiplier.framebuffer),null);for(let e of this.entries.values())e.image.close();this.pages=[],this.entries.clear()}place(e,t,n){let r=t.width,i=t.height;if(r===0||i===0)return null;let a=this.allocate(r,i);return!a&&this.dead>0&&(this.repack(e),a=this.allocate(r,i)),a?(this.upload(a,t,n),this.generation+=1,a):(this.dropped.add(e),null)}allocate(e,t){if(e>this.maxSize||t>this.maxSize)return null;if(e+1>this.pageSize||t+1>this.pageSize)return this.dedicate(e,t);for(let n=0;n<this.pages.length;n+=1){let r=this.pages[n];if(!r||r.dedicated)continue;let i=p(r,e+1,t+1);if(i)return{page:n,x:i[0],y:i[1],width:e,height:t,pageWidth:r.width,pageHeight:r.height}}let n=this.sharedPages();if(n>=6)return null;let r=d[Math.min(n,d.length-1)]??this.pageSize,i=Math.min(r,this.pageSize);for(;i<this.pageSize&&(e+1>i||t+1>i);)i*=2;i=Math.min(i,this.pageSize);let a=this.addPage(i,i,!1),o=this.pages[a],s=o?p(o,e+1,t+1):null;return!o||!s?null:{page:a,x:s[0],y:s[1],width:e,height:t,pageWidth:o.width,pageHeight:o.height}}dedicate(e,t){return{page:this.addPage(e,t,!0),x:0,y:0,width:e,height:t,pageWidth:e,pageHeight:t}}sharedPages(){return this.pages.filter(e=>e&&!e.dedicated).length}addPage(e,t,n){let r=this.gl,i=r.createTexture();r.bindTexture(r.TEXTURE_2D,i),r.texStorage2D(r.TEXTURE_2D,1,r.RGBA8,e,t),s(r,r.LINEAR);let a={texture:i,width:e,height:t,shelves:[],top:0,dedicated:n},o=this.pages.indexOf(null);return o>=0?(this.pages[o]=a,o):(this.pages.push(a),this.pages.length-1)}free(e){let t=this.pages[e.page];t&&(t.dedicated?(this.gl.deleteTexture(t.texture),this.pages[e.page]=null):this.dead+=(e.width+1)*(e.height+1))}repack(e){let t=this.gl;for(let e of this.pages)e&&t.deleteTexture(e.texture);this.pages=[],this.dead=0,this.generation+=1;let n=[...this.entries].filter(([t])=>t!==e).sort(([,e],[,t])=>t.image.height-e.image.height);for(let[e,t]of n){t.placement=null;let n=this.allocate(t.image.width,t.image.height);n?(this.dropped.delete(e),t.placement=n,this.upload(n,t.image,t.snapshot)):this.dropped.add(e)}let r=e===void 0?void 0:this.entries.get(e);r&&(r.placement=null)}upload(e,t,n){let r=this.gl,i=this.pages[e.page];i&&(n&&this.straight()?this.premultiplied(i.texture,e,t):(r.bindTexture(r.TEXTURE_2D,i.texture),r.texSubImage2D(r.TEXTURE_2D,0,e.x,e.y,r.RGBA,r.UNSIGNED_BYTE,t)))}straight(){if(this.straightSnapshots!==null)return this.straightSnapshots;let e=this.gl,t=!1,n=new OffscreenCanvas(1,1),r=n.getContext(`2d`);if(r){r.fillStyle=`rgba(255, 255, 255, 0.1)`,r.fillRect(0,0,1,1);let i=n.transferToImageBitmap(),a=e.createTexture(),o=e.createFramebuffer(),s=e.getParameter(e.FRAMEBUFFER_BINDING);e.bindTexture(e.TEXTURE_2D,a),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,i),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0);let c=/* @__PURE__ */ new Uint8Array(4);e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,c),t=(c[0]??0)>128,e.bindFramebuffer(e.FRAMEBUFFER,s),e.deleteFramebuffer(o),e.deleteTexture(a),i.close()}return this.straightSnapshots=t,t}premultiplied(e,t,n){let i=this.gl;if(!this.premultiplier){let e=r(i,`premultiply`,`#version 300 es\nvoid main() {\n  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));\n  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);\n}`,`#version 300 es\nprecision highp float;\nuniform sampler2D uImage;\nuniform vec2 uOrigin;\nout vec4 color;\nvoid main() {\n  vec4 c = texelFetch(uImage, ivec2(gl_FragCoord.xy - uOrigin), 0);\n  color = vec4(c.rgb * c.a, c.a);\n}`),t=i.createTexture(),n=i.createFramebuffer();if(!t||!n)return;i.bindTexture(i.TEXTURE_2D,t),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST);let a=i.getUniformLocation(e,`uImage`);i.useProgram(e),i.uniform1i(a,0),this.premultiplier={program:e,origin:i.getUniformLocation(e,`uOrigin`),scratch:t,framebuffer:n}}let{program:a,origin:o,scratch:s,framebuffer:c}=this.premultiplier;i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,s),i.texImage2D(i.TEXTURE_2D,0,i.RGBA,i.RGBA,i.UNSIGNED_BYTE,n),i.bindFramebuffer(i.FRAMEBUFFER,c),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,e,0),i.viewport(t.x,t.y,t.width,t.height),i.disable(i.SCISSOR_TEST),i.disable(i.BLEND),i.useProgram(a),i.bindVertexArray(null),i.uniform2f(o,t.x,t.y),i.drawArrays(i.TRIANGLES,0,3),i.bindFramebuffer(i.FRAMEBUFFER,null)}};function p(e,t,n){let r=null;for(let i of e.shelves)i.height>=n&&i.height<=n*1.5+4&&i.x+t<=e.width&&(!r||i.height<r.height)&&(r=i);if(r){let e=[r.x,r.y];return r.x+=t,e}if(e.top+n>e.height||t>e.width)return null;let i={y:e.top,height:n,x:t};return e.shelves.push(i),e.top+=n,[0,i.y]}const m=[0,0,0,0];function h(e){return e[2]<=e[0]||e[3]<=e[1]}function g(e,t){return h(e)?t:h(t)?e:[Math.min(e[0],t[0]),Math.min(e[1],t[1]),Math.max(e[2],t[2]),Math.max(e[3],t[3])]}function _(e,t){let n=[Math.max(e[0],t[0]),Math.max(e[1],t[1]),Math.min(e[2],t[2]),Math.min(e[3],t[3])];return h(n)?m:n}function v(e,t){return!h(e)&&!h(t)&&e[0]<t[2]&&t[0]<e[2]&&e[1]<t[3]&&t[1]<e[3]}function y(e,t){return h(t)?!0:!h(e)&&t[0]>=e[0]&&t[1]>=e[1]&&t[2]<=e[2]&&t[3]<=e[3]}function b(e,t){return h(e)?e:[e[0]-t,e[1]-t,e[2]+t,e[3]+t]}function x(e,t,n,r){return[e,t,e+n,t+r]}function S(e,t,n,r){return h(e)?m:_([Math.floor(e[0]*t),Math.floor(e[1]*t),Math.ceil(e[2]*t),Math.ceil(e[3]*t)],[0,0,n,r])}const C=e=>h(e)?0:(e[2]-e[0])*(e[3]-e[1]);function w(e,t){if(h(t))return[...e];let n=t,r=[...e];for(let e=!0;e;){e=!1;let t=[];for(let i of r){let r=g(n,i);C(r)<=1.25*(C(n)+C(i))?(n=r,e=!0):t.push(i)}r=t}return[...r,n]}function T(e,t){let n=m,r=-1;for(let i of e){if(y(i,t))return i;let e=C(_(i,t));e>r&&(n=i,r=e)}return n}function E(e,t){return h(t)||e.some(e=>y(e,t))}function D(e,t){let n=e.filter(e=>!t.some(t=>y(t,e)));n.length+t.length>32&&(n=[]);for(let e of t)h(e)||(n=O(n,e));return n}function O(e,t){let n=t,r=[...e];for(let e=!0;e;){e=!1;let t=[];for(let i of r){let r=k(n,i);r?(n=r,e=!0):t.push(i)}r=t}return r.push(n),r}function k(e,t){return e[1]===t[1]&&e[3]===t[3]&&(e[2]===t[0]||t[2]===e[0])?[Math.min(e[0],t[0]),e[1],Math.max(e[2],t[2]),e[3]]:e[0]===t[0]&&e[2]===t[2]&&(e[3]===t[1]||t[3]===e[1])?[e[0],Math.min(e[1],t[1]),e[2],Math.max(e[3],t[3])]:null}var A=class{items=/* @__PURE__ */ new Map;clips=/* @__PURE__ */ new Map;scrollers=/* @__PURE__ */ new Map;backdrop=[0,0,0,0];clipVersion=0;pageVersion=0;damage=[];damageFloor=0;ownerVersions=/* @__PURE__ */ new Map;anchors=/* @__PURE__ */ new Map;waitingAnchor=/* @__PURE__ */ new Set;bitmapOwners=/* @__PURE__ */ new Map;instancesStale=!0;builtGeneration=-1;instanceData=/* @__PURE__ */ new Float32Array;groups=/* @__PURE__ */ new Map;slots=/* @__PURE__ */ new Map;clipIndex=/* @__PURE__ */ new Map;clipTable=/* @__PURE__ */ new Float32Array;clipsStale=!0;scrollerIndex=/* @__PURE__ */ new Map;scrollerParent=[];scrollerDepth=[];scrollersStale=!0;ownOffsets=/* @__PURE__ */ new Float32Array;resolved=/* @__PURE__ */ new Uint8Array;offsets=/* @__PURE__ */ new Float32Array;baseScroller=/* @__PURE__ */ new Map;apply(e,t){if(e.reset){for(let e of this.ownerVersions.keys())this.bump(e);for(let e of this.items.values())this.bump(e.owner);this.items.clear(),this.clips.clear(),this.scrollers.clear(),this.anchors.clear(),this.waitingAnchor.clear()}for(let t of e.remove){let e=this.items.get(t);e&&(this.bump(e.owner,e),this.items.delete(t),this.anchors.delete(t),this.waitingAnchor.delete(t))}for(let t of e.upsert){let e=this.items.get(t.key);e&&this.bump(e.owner,e),this.bump(t.owner,t),this.items.set(t.key,t),this.anchors.delete(t.key),t.owner!==0&&this.waitingAnchor.add(t.key)}if(e.clips.length||e.scrollers.length||e.reset){let t=/* @__PURE__ */ new Set;for(let n of e.clips){let e=this.clips.get(n.id);e&&P(e,n)||t.add(n.id),this.clips.set(n.id,n)}for(let t of e.scrollers)this.scrollers.set(t.id,t);this.clipsStale=!0,this.scrollersStale=!0,this.clipVersion+=1,e.reset||e.scrollers.length?this.bumpAll():t.size&&this.bumpClipped(t)}let[n,r,i,a]=e.backdrop,[o,s,c,l]=this.backdrop;(n!==o||r!==s||i!==c||a!==l)&&(this.backdrop=e.backdrop,this.bump(0,null));for(let n of e.releaseBitmaps)t.release(n);for(let n of e.bitmaps){t.put(n.id,n.image,n.snapshot);let e=this.bitmapOwners.get(n.id);if(e){for(let t of e)t!==0&&this.bump(t);if(e.has(0))for(let e of this.items.values())e.owner===0&&e.kind===`bitmap`&&e.bitmap===n.id&&this.bump(0,e)}}(e.upsert.length||e.remove.length||e.reset||e.clips.length||e.scrollers.length)&&(this.instancesStale=!0,(e.upsert.length||e.reset)&&(this.scrollersStale=!0))}invalidate(){this.instancesStale=!0}ownerVersion(e){return e===0?this.pageVersion:this.ownerVersions.get(e)??0}assignAnchors(e,t){if(!this.waitingAnchor.size)return;let n=/* @__PURE__ */ new Map;for(let t of e)n.set(t.id,t);for(let e of this.waitingAnchor){let r=this.items.get(e);if(!r){this.waitingAnchor.delete(e);continue}let i=n.get(r.owner);if(!i)continue;let a=this.ownerBaseScroller(r.owner),o=t[a*4]??0,s=t[a*4+1]??0;this.anchors.set(e,[i.screen.x-o,i.screen.y-s,...j(i)]),this.waitingAnchor.delete(e),this.instancesStale=!0,this.bump(r.owner)}}instances(e){return!this.instancesStale&&this.builtGeneration===e.generation?{data:this.instanceData,groups:this.groups,rebuilt:!1}:(this.ensureTables(),this.build(e),this.instancesStale=!1,this.builtGeneration=e.generation,{data:this.instanceData,groups:this.groups,rebuilt:!0})}clipData(){return this.ensureTables(),{data:this.clipTable,count:this.clipIndex.size}}within(e,t,n=-1){this.ensureTables();let r=e.slice(),i=this.scrollerIndex.get(t);if(i===void 0)return r;let a=this.scrollerIndex.get(n)??-1,o=this.scrollerParent.length;for(let e=0;e<o;e+=1)for(let t=e,n=0;t>=0&&n<64&&t!==a;n+=1){if(t===i){r[e*4+2]=1;break}let n=this.scrollerParent[t]??-1;if(n===t)break;t=n}return r}scrollOffsets(e){this.ensureTables();let t=this.scrollerParent.length;this.offsets.length===t*4?(this.ownOffsets.fill(0),this.resolved.fill(0)):(this.ownOffsets=new Float32Array(t*2),this.resolved=new Uint8Array(t),this.offsets=new Float32Array(t*4));let n=this.ownOffsets,r=this.offsets,i=this.resolved;for(let t=0;t+2<e.length;t+=3){let r=this.scrollerIndex.get(e[t]??-1);r!==void 0&&(n[r*2]=-(e[t+1]??0),n[r*2+1]=-(e[t+2]??0))}let a=(e,t)=>{if(i[e])return;let o=this.scrollerParent[e]??-1,s=0,c=0;o>=0&&o!==e&&t<64&&(a(o,t+1),s=r[o*4]??0,c=r[o*4+1]??0),r[e*4]=(n[e*2]??0)+s,r[e*4+1]=(n[e*2+1]??0)+c,i[e]=1};for(let e=0;e<t;e+=1)a(e,0);return r}ownerBaseScroller(e){return this.ensureTables(),this.baseScroller.get(e)??0}ownerSlots(){return this.slots}bump(e,t=null){if(e!==0){this.ownerVersions.set(e,(this.ownerVersions.get(e)??0)+1);return}this.pageVersion+=1;let n=t?.scroller??0,r=0,i=0,a=0,o=0;if(t){let e=t.rect,n=0;if(t.kind===`box`)for(let e of t.shadows)n=Math.max(n,Math.max(Math.abs(e.x),Math.abs(e.y))+e.blur+Math.max(0,e.spread));r=e.x-n,i=e.y-n,a=e.x+e.width+n,o=e.y+e.height+n}if(this.damage.push({version:this.pageVersion,scroller:n,scrollerIdx:this.scrollerIndex.get(n)??0,global:!t,x0:r,y0:i,x1:a,y1:o}),this.damage.length>256){let e=this.damage.splice(0,128);this.damageFloor=e[e.length-1]?.version??this.damageFloor}}pageStamp(e,t){if(!this.damage.length)return this.damageFloor;let n=!h(e),r=e[0]-32,i=e[1]-32,a=e[2]+32,o=e[3]+32;for(let e=this.damage.length-1;e>=0;--e){let s=this.damage[e];if(!s||s.version<=this.damageFloor)break;if(s.global)return s.version;if(!n)continue;let c=s.scrollerIdx,l=t[c*4]??0,u=t[c*4+1]??0,d=s.x0+l,f=s.y0+u,p=s.x1+l,m=s.y1+u;if(p>d&&m>f&&d<a&&r<p&&f<o&&i<m)return s.version}return this.damageFloor}bumpClipped(e){let t=/* @__PURE__ */ new Map,n=r=>{if(r===0)return!1;let i=t.get(r);if(i!==void 0)return i;t.set(r,!1);let a=this.clips.get(r),o=e.has(r)||a!==void 0&&n(a.parent);return t.set(r,o),o};for(let e of this.items.values())n(e.clip)&&this.bump(e.owner,e)}bumpAll(){this.bump(0,null);for(let e of this.ownerVersions.keys())this.bump(e);for(let e of this.items.values())e.owner!==0&&!this.ownerVersions.has(e.owner)&&this.bump(e.owner)}ensureTables(){this.scrollersStale&&this.buildScrollers(),this.clipsStale&&this.buildClips()}buildScrollers(){this.scrollersStale=!1,this.clipsStale=!0;let e=/* @__PURE__ */ new Map([[0,0]]),t=[-1],n=(n,r)=>{e.has(n)||(e.set(n,t.length),t.push(r))};for(let e of this.scrollers.values())e.id!==0&&n(e.id,e.parent);for(let e of this.items.values())n(e.scroller,0);for(let e of this.clips.values())n(e.scroller,0);this.scrollerIndex=e;for(let t of this.damage)t.scrollerIdx=e.get(t.scroller)??0;this.scrollerParent=t.map((t,n)=>n===0?-1:e.get(t)??0),this.scrollerDepth=this.scrollerParent.map((e,t)=>{let n=0;for(let e=t;e>0&&n<64;n+=1)e=this.scrollerParent[e]??0;return n});let r=/* @__PURE__ */ new Map;for(let t of this.items.values()){if(t.owner===0)continue;let n=e.get(t.scroller)??0,i=r.get(t.owner);(i===void 0||(this.scrollerDepth[n]??0)<(this.scrollerDepth[i]??0))&&r.set(t.owner,n)}this.baseScroller=r}buildClips(){this.clipsStale=!1;let e=/* @__PURE__ */ new Map;for(let t of this.clips.values())t.id!==0&&e.set(t.id,e.size);let t=new Float32Array(Math.max(1,e.size)*12);for(let n of this.clips.values()){let r=e.get(n.id);if(r===void 0)continue;let i=r*12;t[i]=n.rect.x,t[i+1]=n.rect.y,t[i+2]=n.rect.width,t[i+3]=n.rect.height,M(t,i+4,n.radii),t[i+8]=this.scrollerIndex.get(n.scroller)??0,t[i+9]=n.parent===n.id?-1:e.get(n.parent)??-1}this.clipIndex=e,this.clipTable=t}build(e){let t=/* @__PURE__ */ new Map;for(let e of this.items.values()){let n=t.get(e.owner);n||t.set(e.owner,n=[]),n.push(e)}let n=0;for(let e of t.values()){e.sort((e,t)=>e.order-t.order);for(let t of e)n+=t.kind===`box`?1+t.shadows.length:1}let r=new Float32Array(n*32);this.slots=/* @__PURE__ */ new Map([[0,0]]);for(let e of t.keys())this.slots.has(e)||this.slots.set(e,this.slots.size);let i=/* @__PURE__ */ new Map,a=/* @__PURE__ */ new Map,o=0;for(let[n,s]of t){let t=[],c=o,l=-1,u=o;for(let i of s){if(i.kind===`bitmap`){let s=a.get(i.bitmap);s||a.set(i.bitmap,s=/* @__PURE__ */ new Set),s.add(n);let u=e.get(i.bitmap);if(!u)continue;l!==-1&&l!==u.page&&(t.push({start:c,count:o-c,page:l}),c=o),l=u.page,this.writeBitmap(r,o,i,u.x,u.y,u.pageWidth,u.pageHeight),o+=1;continue}for(let e=i.shadows.length-1;e>=0;--e){let t=i.shadows[e];!t||t.color[3]<=0||(this.writeShadow(r,o,i,e),o+=1)}let s=i.border.some(e=>e>0)&&i.borderColor[3]>0;i.fill[3]<=0&&!s||(this.writeBox(r,o,i),o+=1)}o>c&&t.push({start:c,count:o-c,page:l}),i.set(n,{owner:n,runs:t,count:o-u})}this.instanceData=r.subarray(0,o*32),this.groups=i,this.bitmapOwners=a}writeCommon(e,t,n,r){let i=t*32;e[i]=n.rect.x,e[i+1]=n.rect.y,e[i+2]=n.rect.width,e[i+3]=n.rect.height,M(e,i+4,n.radii),e[i+20]=r,e[i+21]=n.clip===0?-1:this.clipIndex.get(n.clip)??-1,e[i+22]=this.scrollerIndex.get(n.scroller)??0,e[i+23]=n.opacity;let a=this.anchors.get(n.key);return n.owner!==0&&a?M(e,i+24,a):(e[i+24]=0,e[i+25]=0,e[i+26]=1,e[i+27]=1),e[i+28]=n.owner!==0&&a?this.slots.get(n.owner)??0:0,i}writeBox(e,t,n){let r=this.writeCommon(e,t,n,0);N(e,r+8,n.fill),M(e,r+12,n.border),N(e,r+16,n.borderColor)}writeShadow(e,t,n,r){let i=n.shadows[r];if(!i)return;let a=this.writeCommon(e,t,n,2);e[a+12]=i.blur/2,e[a+13]=i.spread,e[a+14]=i.x,e[a+15]=i.y,N(e,a+16,i.color)}writeBitmap(e,t,n,r,i,a,o){let s=this.writeCommon(e,t,n,1),c=n.source;e[s+8]=(r+c.x)/a,e[s+9]=(i+c.y)/o,e[s+10]=(r+c.x+c.width)/a,e[s+11]=(i+c.y+c.height)/o,e[s+12]=1/a,e[s+13]=1/o}};function j(e){let t=e.size.width>0?e.screen.width/e.size.width:1,n=e.size.height>0?e.screen.height/e.size.height:1;return[t||1,n||1]}function M(e,t,n){e[t]=n[0]??0,e[t+1]=n[1]??0,e[t+2]=n[2]??0,e[t+3]=n[3]??0}function N(e,t,n){let r=n[3];e[t]=n[0]*r,e[t+1]=n[1]*r,e[t+2]=n[2]*r,e[t+3]=r}function P(e,t){return e.parent===t.parent&&e.scroller===t.scroller&&e.rect.x===t.rect.x&&e.rect.y===t.rect.y&&e.rect.width===t.rect.width&&e.rect.height===t.rect.height&&e.radii.every((e,n)=>e===t.radii[n])}var F=`#version 300 es\nprecision highp float;precision highp int;uniform sampler2D uSource;uniform ivec2 uAxis;uniform int uTaps;uniform float uWeights[16];out vec4 outColor;void main(){ivec2 size=textureSize(uSource,0);ivec2 at=ivec2(gl_FragCoord.xy);vec4 sum=texelFetch(uSource,at,0);float total=1.0;for(int tap=1;tap<=16;tap+=1){if(tap>uTaps)break;float weight=uWeights[tap-1];ivec2 ahead=clamp(at+uAxis*tap,ivec2(0),size-1);ivec2 behind=clamp(at-uAxis*tap,ivec2(0),size-1);sum+=(texelFetch(uSource,ahead,0)+texelFetch(uSource,behind,0))*weight;total+=2.0*weight;}outColor=sum/total;}\n`,I=`#version 300 es\nprecision highp float;precision highp int;uniform sampler2D uSource;uniform vec2 uSourceSize;uniform float uCell;uniform int uTaps;uniform float uGamma;out vec4 outColor;void main(){vec2 origin=(gl_FragCoord.xy-0.5)*uCell;float columns[8];float rows[8];for(int i=0;i<8;i+=1){if(i>=uTaps)break;vec2 uv=(origin+(vec2(float(i))+0.5)/float(uTaps)*uCell)/uSourceSize;columns[i]=uv.x;rows[i]=uv.y;}vec3 gamma=vec3(uGamma);vec3 sum=vec3(0.0);for(int y=0;y<8;y+=1){if(y>=uTaps)break;for(int x=0;x<8;x+=1){if(x>=uTaps)break;vec4 texel=texture(uSource,vec2(columns[x],rows[y]));sum+=pow(max(texel.rgb,vec3(0.0)),gamma);}}outColor=vec4(sum/float(uTaps*uTaps),1.0);}\n`,L=`#version 300 es\nvoid main(){vec2 corner=vec2(float((gl_VertexID&1)*4-1),float((gl_VertexID>>1)*4-1));gl_Position=vec4(corner,0.0,1.0);}\n`;function R(e){let t=Math.min(4,Math.max(1,e/2.5));return Math.max(t,2.5*e/16)}function ee(e){return Math.min(16,Math.ceil(2.5*e/R(e)))}function te(e){if(e<=0)return 0;let t=R(e);return(ee(e)+2)*t+2}var ne=class n{gl;down;blur;uDown;uBlur;entries=/* @__PURE__ */ new Map;scratch=/* @__PURE__ */ new Map;frame=0;static begin(t){return{down:e(t,`frost downsample`,L,I),blur:e(t,`frost blur`,L,F)}}constructor(e,r){this.gl=e;let a=r??n.begin(e);this.down=t(e,a.down),this.blur=t(e,a.blur),this.uDown=i(e,this.down,[`uSource`,`uSourceSize`,`uCell`,`uTaps`,`uGamma`]),this.uBlur=i(e,this.blur,[`uSource`,`uAxis`,`uTaps`,`uWeights`]),e.useProgram(this.down),e.uniform1i(this.uDown.uSource,0),e.useProgram(this.blur),e.uniform1i(this.uBlur.uSource,0)}beginFrame(){this.frame+=1}ensure(e,t,n,r,i,o){let s=this.gl,c=R(n),l=Math.max(1,Math.ceil(o.width/c)),u=Math.max(1,Math.ceil(o.height/c)),d=`${e}|${n}|${r}`,f=this.entries.get(d);if(f&&(f.width!==l||f.height!==u)&&(this.free(d,f),f=void 0),!f){let e=a(s,l,u),t=n/c;f={cell:c,sigma:t,taps:ee(n),weights:re(t),gamma:r,width:l,height:u,blurred:e,frost:{texture:e.texture,uvScale:[1/(c*l),1/(c*u)],gamma:r},signature:``,valid:[],usedAt:this.frame},this.entries.set(d,f)}f.usedAt=this.frame,f.signature!==t.signature&&(f.valid=[]),f.signature=t.signature;for(let e of i){if(h(e))continue;let n=ae(e,c,f);h(n)||oe(f.valid,n).length===0||this.fill(f,t,e,o)}return f.frost}sweep(){for(let[e,t]of this.entries)this.frame-t.usedAt>120&&this.free(e,t)}dispose(){for(let[e,t]of this.entries)this.free(e,t);this.gl.deleteProgram(this.down),this.gl.deleteProgram(this.blur)}fill(e,t,n,r){let i=_(b(n,64),[0,0,r.width,r.height]);if(h(i))return;let a=_(ae(i,e.cell,e),ie(e,t,n,r));if(h(a))return;let o=oe(e.valid,a);if(o.length){e.valid.length+o.length>12&&(e.valid=[],o=[a]);for(let n of o)this.compute(e,t,n,r),e.valid=O(e.valid,n)}}compute(e,t,n,r){let i=this.gl,a=this.scratchFor(e.width,e.height),o=e.cell,s=[0,0,e.width,e.height],c=e.taps,l=_([n[0]-c,n[1]-c,n[2]+c,n[3]+c],s),u=_([n[0],n[1]-c,n[2],n[3]+c],s);i.disable(i.BLEND),i.enable(i.SCISSOR_TEST),i.viewport(0,0,e.width,e.height),i.useProgram(this.down),i.bindFramebuffer(i.FRAMEBUFFER,a.down.framebuffer),ce(i,l),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,t.target.texture),i.uniform2f(this.uDown.uSourceSize,t.target.width,t.target.height);let d=o*t.target.width/r.width;i.uniform1f(this.uDown.uCell,d),i.uniform1i(this.uDown.uTaps,Math.min(8,Math.max(1,Math.ceil(d/2)))),i.uniform1f(this.uDown.uGamma,e.gamma),i.drawArrays(i.TRIANGLES,0,3),i.useProgram(this.blur),i.uniform1i(this.uBlur.uTaps,e.taps),i.uniform1fv(this.uBlur.uWeights,e.weights),i.bindFramebuffer(i.FRAMEBUFFER,a.across.framebuffer),ce(i,u),i.bindTexture(i.TEXTURE_2D,a.down.texture),i.uniform2i(this.uBlur.uAxis,1,0),i.drawArrays(i.TRIANGLES,0,3),i.bindFramebuffer(i.FRAMEBUFFER,e.blurred.framebuffer),ce(i,n),i.bindTexture(i.TEXTURE_2D,a.across.texture),i.uniform2i(this.uBlur.uAxis,0,1),i.drawArrays(i.TRIANGLES,0,3)}scratchFor(e,t){let n=`${e}x${t}`,r=this.scratch.get(n);return r||(r={down:a(this.gl,e,t),across:a(this.gl,e,t)},this.scratch.set(n,r)),r}free(e,t){o(this.gl,t.blurred),this.entries.delete(e);for(let e of this.entries.values())if(e.width===t.width&&e.height===t.height)return;let n=`${t.width}x${t.height}`,r=this.scratch.get(n);r&&(o(this.gl,r.down),o(this.gl,r.across),this.scratch.delete(n))}};function re(e){let t=/* @__PURE__ */ new Float32Array(16),n=Math.fround(Math.max(e,.01)),r=Math.fround(n*n);for(let e=1;e<=16;e+=1){let n=Math.fround(Math.fround(-.5*e*e)/r);t[e-1]=Math.exp(n)}return t}function ie(e,t,n,r){let i=e.cell,a=e.taps,o=ae(n,i,e),s=_([(o[0]-a)*i,(o[1]-a)*i,(o[2]+a)*i,(o[3]+a)*i],[0,0,r.width,r.height]),c=T(t.valid,s);return h(c)?[0,0,0,0]:[c[0]>0?Math.ceil(c[0]/i)+a:0,c[1]>0?Math.ceil(c[1]/i)+a:0,c[2]<r.width?Math.floor(c[2]/i)-a:e.width,c[3]<r.height?Math.floor(c[3]/i)-a:e.height]}function ae(e,t,n){return _([Math.floor(e[0]/t),Math.floor(e[1]/t),Math.ceil(e[2]/t),Math.ceil(e[3]/t)],[0,0,n.width,n.height])}function oe(e,t){let n=[t];for(let t of e){if(!n.length)break;let e=[];for(let r of n)se(r,t,e);n=e}return n}function se(e,t,n){if(!v(e,t)){n.push(e);return}let[r,i,a,o]=e,s=Math.max(i,t[1]),c=Math.min(o,t[3]);t[1]>i&&n.push([r,i,a,t[1]]),t[3]<o&&n.push([r,t[3],a,o]),t[0]>r&&n.push([r,s,t[0],c]),t[2]<a&&n.push([t[2],s,a,c])}function ce(e,t){e.scissor(t[0],t[1],Math.max(0,t[2]-t[0]),Math.max(0,t[3]-t[1]))}var le=`#version 300 es\nprecision highp float;precision highp int;out vec4 outColor;uniform vec4 uFragToLocal;uniform vec4 uLocalToBackdrop;uniform vec4 uLocalToFrost;uniform float uPixel;uniform sampler2D uBackdrop;uniform sampler2D uFrost;uniform int uFrosted;uniform float uInvFrostGamma;uniform sampler2D uLabels;uniform int uLabeled;uniform vec4 uSelectionColor;uniform vec4 uLabelMap;const int MAX_SHAPES=8;uniform int uBodyEnd;uniform int uLensEnd;uniform int uThumbKind;uniform int uPillEnd;uniform vec4 uBox[MAX_SHAPES];uniform vec4 uRadii[MAX_SHAPES];uniform vec4 uShape[MAX_SHAPES];uniform vec4 uShapeTint[MAX_SHAPES];uniform float uShapeLight[MAX_SHAPES];uniform float uSmoothing[MAX_SHAPES];uniform vec4 uOptics;uniform vec3 uParams;uniform vec4 uFace;uniform vec4 uLighting;uniform vec2 uSharp;uniform vec2 uLight;uniform vec4 uTint;uniform vec4 uShadow;uniform float uOpacity;const vec3 LUMA=vec3(0.2126,0.7152,0.0722);struct Field{float d;vec2 n;vec2 c;vec2 h;float r;float alpha;float lift;float magnify;float light;vec4 tint;};const float SQUIRCLE=0.8125;const float HALF_PI=1.5707963;const float SQUIRCLE_PA=0.932660263;const float SQUIRCLE_INV_SPAN=0.757316094;const float SQUIRCLE_ROOT=1.28847051;const float SQUIRCLE_M1=1.38235843;const float SQUIRCLE_K1= -0.0616609565;const float SQUIRCLE_K2=0.5811269;vec2 transition(float s,float psi){bool squircle=abs(s-SQUIRCLE)<1e-6;float pa=squircle?SQUIRCLE_PA:HALF_PI-0.7853982*s;if(s<1e-3||psi<=pa)return vec2(1.0,0.0);float invSpan,root,m1,k1,k2;if(squircle){invSpan=SQUIRCLE_INV_SPAN;root=SQUIRCLE_ROOT;m1=SQUIRCLE_M1;k1=SQUIRCLE_K1;k2=SQUIRCLE_K2;}else{float span=HALF_PI+atan(s)-pa;invSpan=1.0/span;root=sqrt(1.0+s*s);m1=s*root*span;float s2=s*s;k1=s2*(-0.76417+s*(0.00658+s*(1.63745-0.77474*s)));k2=s2*(0.29963+s*(-0.15395+s*(0.60184+0.57503*s)));}float u=clamp((psi-pa)*invSpan,0.0,1.0);float u2=u*u;float v=1.0-u;float rootMinus1=root-1.0;float hermite=1.0+u2*((3.0-2.0*u)*rootMinus1+(u-1.0)*m1);float dHermite=u*(6.0*v*rootMinus1+(3.0*u-2.0)*m1);float bump=u2*v*v;float dBump=2.0*u*v*v-2.0*u2*v;float value=hermite+k1*bump+k2*bump*u;float slope=dHermite+k1*dBump+k2*(dBump*u+bump);return vec2(value,slope*invSpan);}struct Corner{vec2 q;vec2 side;float r;float sTop;float sSide;float edge;float span;float quadrant;};Corner cornerOf(int i,vec2 p){vec4 box=uBox[i];vec2 rel=p-box.xy;vec2 h=box.zw;vec4 radii=uRadii[i];bool top,left;float r,shareX,shareY;bool even=radii.x>=1e-3&&all(equal(radii,radii.xxxx));if(even){top=rel.y<0.0;left=rel.x<0.0;r=radii.x;shareX=h.x;shareY=h.y;}else{float splitLeft=h.y*(2.0*radii.x/max(radii.x+radii.w,1e-3)-1.0);float splitRight=h.y*(2.0*radii.y/max(radii.y+radii.z,1e-3)-1.0);top=rel.y<(rel.x<0.0?splitLeft:splitRight);float splitTop=h.x*(2.0*radii.x/max(radii.x+radii.y,1e-3)-1.0);float splitBottom=h.x*(2.0*radii.w/max(radii.w+radii.z,1e-3)-1.0);left=rel.x<(top?splitTop:splitBottom);r=left?(top?radii.x:radii.w):(top?radii.y:radii.z);shareY=left?(top?splitLeft+h.y:h.y-splitLeft):(top?splitRight+h.y:h.y-splitRight);shareX=top?(left?splitTop+h.x:h.x-splitTop):(left?splitBottom+h.x:h.x-splitBottom);}Corner c;c.r=min(r,min(shareX,shareY));c.quadrant=even?c.r:min(rel.x<0.0?(rel.y<0.0?radii.x:radii.w):(rel.y<0.0?radii.y:radii.z),min(h.x,h.y));float most=SQUIRCLE*clamp(uSmoothing[i],0.0,1.0);c.sTop=c.r>1e-3?clamp(shareX/c.r-1.0,0.0,most):0.0;c.sSide=c.r>1e-3?clamp(shareY/c.r-1.0,0.0,most):0.0;c.side=vec2(left?-1.0:1.0,top?-1.0:1.0);c.q=rel*c.side-(h-c.r);c.edge=max(c.q.x,c.q.y)-c.r;c.span=length(c.q);return c;}bool inCurve(Corner c){return c.r>1e-3&&c.span>1e-4&&c.q.y>= -c.sSide*c.q.x&&c.q.x>= -c.sTop*c.q.y;}bool circular(Corner c){return c.sTop<1e-3&&c.sSide<1e-3;}vec2 curveAt(Corner c){float phi=atan(c.q.y,c.q.x);bool useTop=phi>0.7853982;vec2 shape=transition(useTop?c.sTop:c.sSide,useTop?phi:HALF_PI-phi);return vec2(c.r*shape.x,(useTop?shape.y:-shape.y)/shape.x);}float shapeDistance(int i,vec2 p,out vec2 normal,out float radius){Corner c=cornerOf(i,p);radius=c.quadrant;if(inCurve(c)){vec2 u=c.q/c.span;if(circular(c)){normal=u*c.side;return max(c.span-c.r,c.edge);}vec2 curve=curveAt(c);float invStretch=inversesqrt(1.0+curve.y*curve.y);normal=(u-curve.y*vec2(-u.y,u.x))*invStretch*c.side;return max((c.span-curve.x)*invStretch,c.edge);}if(max(c.q.x,c.q.y)>0.0){normal=(c.q.x>c.q.y?vec2(1.0,0.0):vec2(0.0,1.0))*c.side;}else{vec2 w=exp((c.q-max(c.q.x,c.q.y))/max(uOptics.y*0.35,1.0));normal=normalize(w*c.side);}return c.edge;}float shapeDistanceOnly(int i,vec2 p){Corner c=cornerOf(i,p);if(!inCurve(c))return c.edge;if(circular(c))return max(c.span-c.r,c.edge);vec2 curve=curveAt(c);return max((c.span-curve.x)*inversesqrt(1.0+curve.y*curve.y),c.edge);}Field shapeField(int i,vec2 p){Field f;f.d=shapeDistance(i,p,f.n,f.r);f.c=uBox[i].xy;f.h=uBox[i].zw;f.lift=uShape[i].x;f.magnify=uShape[i].y;f.alpha=uShape[i].z;f.light=uShapeLight[i];f.tint=uShapeTint[i];return f;}float shareOf(float a,float b,float k){return k>1e-3?clamp(0.5+0.5*(b-a)/k,0.0,1.0):(a<=b?1.0:0.0);}Field groupField(int from,int to,vec2 p){Field a;a.d=1e6;a.n=vec2(0.0,-1.0);a.c=vec2(0.0);a.h=vec2(1.0);a.r=0.0;a.alpha=0.0;a.lift=0.0;a.magnify=1.0;a.light=0.0;a.tint=vec4(0.0);for(int i=from;i<to;i+=1){Field b=shapeField(i,p);if(i==from){a=b;}else{float k=uShape[i].w;float s=shareOf(a.d,b.d,k);a.d=mix(b.d,a.d,s)-k*s*(1.0-s);a.n=mix(b.n,a.n,s);a.c=mix(b.c,a.c,s);a.h=mix(b.h,a.h,s);a.r=mix(b.r,a.r,s);a.alpha=mix(b.alpha,a.alpha,s);a.lift=mix(b.lift,a.lift,s);a.magnify=mix(b.magnify,a.magnify,s);a.light=mix(b.light,a.light,s);a.tint=mix(b.tint,a.tint,s);}}float length2=dot(a.n,a.n);a.n=length2>1e-8?a.n*inversesqrt(length2):vec2(0.0,-1.0);return a;}float groupDistance(int from,int to,vec2 p){float a=1e6;for(int i=from;i<to;i+=1){float b=shapeDistanceOnly(i,p);if(i==from){a=b;}else{float k=uShape[i].w;float s=shareOf(a,b,k);a=mix(b,a,s)-k*s*(1.0-s);}}return a;}float gaussianEdge(float x){float a=abs(x)*0.70710678;float t=1.0+a*(0.278393+a*(0.230389+a*(0.000972+a*0.078108)));float e=1.0-1.0/(t*t*t*t);return 0.5*(1.0+sign(x)*e);}float coverage(float d){return 1.0-smoothstep(-0.8*uPixel,0.8*uPixel,d);}float rimCoverage(float d,float width){if(d<= -0.8*uPixel||d>=width+0.8*uPixel)return 0.0;float inner=coverage(d-width*0.173);float middle=coverage(d-width*0.5);float outer=coverage(d-width*0.827);return max((7.0*(inner+outer)+16.0*middle)/30.0-coverage(d),0.0);}vec3 sharpAt(vec2 local){return texture(uBackdrop,local*uLocalToBackdrop.xy+uLocalToBackdrop.zw).rgb;}vec3 frostAt(vec2 local){return texture(uFrost,local*uLocalToFrost.xy+uLocalToFrost.zw).rgb;}vec3 behindAt(vec2 local){if(uFrosted==1)return pow(frostAt(local),vec3(uInvFrostGamma));return sharpAt(local);}vec3 face(vec3 seen){if(uFace.x==0.0)return seen;float l=dot(seen,LUMA);float tl=uFace.x+l*(uFace.y-uFace.z*l);float chroma=max(max(seen.r,seen.g),seen.b)-min(min(seen.r,seen.g),seen.b);float saturation=uFace.w*(1.0-0.38*smoothstep(0.12,0.72,chroma));return clamp(vec3(tl)+(seen-vec3(l))*saturation,0.0,1.0);}vec3 tinted(vec3 seen,vec4 tint){float l=dot(seen,LUMA);return mix(seen,clamp(tint.rgb*(0.75+0.5*l),0.0,1.0),tint.a);}const vec2 LIGHT_AXIS=vec2(0.0,-1.0);const float BEVEL=1.2;const float SHADE_DEPTH=18.0;const float SHEEN_DEPTH=6.0;const float SHADE=0.019;const float HAIRLINE_WIDTH=0.85;vec3 finish(vec3 seen,vec2 n,float d){if(d<= -SHADE_DEPTH)return seen;float within=max(-d,0.0);float facing=dot(n,uLight.xy);float alignment=abs(facing);float shine=alignment*alignment*alignment;float flank=1.0-alignment;float bump=smoothstep(0.0,7.0,within)*(1.0-smoothstep(7.0,SHADE_DEPTH,within));float flankBand=1.0-smoothstep(5.0,17.0,within);seen*=1.0-(SHADE*max(facing,0.0)*bump+SHADE*flank*flankBand);float bevel=rimCoverage(-d,0.85*BEVEL)/max(coverage(d),1e-4);float gleam=uLighting.x*shine*bevel;float carried=1.0-clamp(within/SHEEN_DEPTH,0.0,1.0);float sheen=uLighting.y*shine*carried;seen+=(1.0-seen)*sheen;return min(seen+gleam,vec3(1.0));}float hairline(vec2 p,vec2 n,float d){float band=rimCoverage(d,HAIRLINE_WIDTH);if(band<=0.0)return 0.0;float flank=1.0-abs(dot(n,LIGHT_AXIS));float strength=uLighting.z*mix(uLighting.w,1.0,flank);float luma=dot(sharpAt(p),LUMA);return band*min(strength/max(luma,0.35),0.9);}float rimPull(float within,float radius){float band=clamp(uOptics.y,1.0,radius);float depth=clamp(within/band,0.0,1.0);if(depth>=1.0)return 0.0;return radius*uOptics.z*pow(1.0-depth,uOptics.w);}vec3 dressed(vec3 seen,Field f){seen=face(seen*(1.0-uParams.y));if(uTint.a>0.0)seen=tinted(seen,uTint);if(f.tint.a>0.0)seen=tinted(seen,f.tint);seen+=(1.0-seen)*f.light*(uOptics.x>0.5?0.18:0.3);return finish(seen,f.n,f.d);}vec4 bodyColor(vec2 p,Field f){float within=max(-f.d,0.0);float radius=max(min(f.r,min(f.h.x,f.h.y)),1.0);float pull=rimPull(within,radius);if(uFace.y>1.5&&uFace.y<2.5){vec3 none=dressed(vec3(0.0),f);float through=dot(dressed(vec3(1.0),f)-none,vec3(1.0/3.0));float glow=pull/max(radius*uOptics.z,1e-3)*(0.12+0.22*abs(dot(f.n,uLight.xy)));return vec4(none+(1.0-none)*glow,1.0-through*(1.0-glow));}float spread=uParams.x*pull/max(radius*uOptics.z,1e-3);vec2 shift= -f.n*pull;vec2 at=f.c+(p-f.c)/max(f.magnify,1e-3);vec2 green=at+shift;vec2 red=at+shift*(1.0-spread);vec2 blue=at+shift*(1.0+spread);vec3 seen;if(spread<=1e-3){seen=behindAt(green);}else if(uFrosted==1){seen=pow(vec3(frostAt(red).r,frostAt(green).g,frostAt(blue).b),vec3(uInvFrostGamma));}else{seen=vec3(sharpAt(red).r,sharpAt(green).g,sharpAt(blue).b);}if(uFrosted==1){float rim=pull/max(radius*uOptics.z,1e-3);float share=clamp(uSharp.x+uSharp.y*rim,0.0,1.0);if(share>1e-3){vec3 sharp=spread>1e-3?vec3(sharpAt(red).r,sharpAt(green).g,sharpAt(blue).b):sharpAt(green);seen=mix(seen,sharp,share);}}vec3 drawn=dressed(seen,f);if(uFace.y<2.5)return vec4(drawn,1.0);float rim=smoothstep(0.0,0.25,pull/max(radius*uOptics.z,1e-3));vec3 none=dressed(vec3(0.0),f);float through=(1.0-rim)*dot(dressed(vec3(1.0),f)-none,vec3(1.0/3.0));float glow=pull/max(radius*uOptics.z,1e-3)*0.16*abs(dot(f.n,uLight.xy));vec3 lit=mix(none,drawn,rim);return vec4(lit+(1.0-through-lit)*glow,1.0-through*(1.0-glow));}\n#ifdef GLASS_EXTENDED\nvec4 pillsAt(vec2 p,out float selected){selected=0.0;vec4 sum=vec4(0.0);for(int i=uLensEnd;i<uPillEnd;i+=1){float mask=coverage(shapeDistanceOnly(i,p));float c=mask*uShape[i].z;if(c<=0.0)continue;if(i==uPillEnd-1)selected=mask;vec4 tint=uShapeTint[i].a>0.0?uShapeTint[i]:(uOptics.x>0.5?vec4(1.0,1.0,1.0,0.12):vec4(0.0,0.0,0.0,0.075));if(uLabeled==2&&uShapeTint[i].a==0.0&&uOptics.x>0.5)tint=vec4(0.0,0.0,0.0,0.34);float lift=uOptics.x>0.5?1.0:1.0+0.17*clamp(-(p.y-uBox[i].y)/max(uBox[i].w,1.0),-1.0,1.0);vec4 ink=vec4(clamp(tint.rgb*lift,0.0,1.0)*tint.a,tint.a)*c;sum=ink+sum*(1.0-ink.a);}return sum;}\n#endif\nvec3 labelOver(vec3 body,vec4 label,float selected){if(uLabeled==2){vec3 ink=uSelectionColor.rgb;if(uOptics.x>0.5)ink=min(vec3(1.0),ink+0.62*max(body-0.06,vec3(0.0)));label.rgb=mix(label.rgb,ink*label.a,selected*uSelectionColor.a);}return label.rgb+body*(1.0-label.a);}vec4 groundAt(vec2 p,bool includeLabels,float spread){if(uBodyEnd<=0)return vec4(0.0);Field f;float cover=0.0;float dark=0.0;vec2 outBox=abs(p-uBox[0].xy)-uBox[0].zw;if(uBodyEnd==1&&max(outBox.x,outBox.y)>HAIRLINE_WIDTH+2.0*uPixel+spread+0.0625){f.alpha=uShape[0].z;}else{f=groupField(0,uBodyEnd,p);float footprint=0.8*uPixel+spread;cover=(1.0-smoothstep(-footprint,footprint,f.d))*f.alpha;dark=hairline(p,f.n,f.d)*f.alpha*(uPixel/(uPixel+spread));}if(uParams.z>0.0&&cover<1.0){float castDistance=groupDistance(0,uBodyEnd,p-uShadow.xy)-uShadow.w;float shade=uShadow.z>0.0?1.0-gaussianEdge(castDistance/uShadow.z):coverage(castDistance);dark+=(1.0-cover-dark)*uParams.z*shade*f.alpha;}vec4 outside=vec4(0.0,0.0,0.0,dark);if(cover<=0.0)return outside;vec4 made=bodyColor(p,f);vec3 body=made.rgb;float solid=made.a;float selected=0.0;\n#ifdef GLASS_EXTENDED\nvec4 pill=pillsAt(p,selected);body=pill.rgb+body*(1.0-pill.a);solid=pill.a+solid*(1.0-pill.a);\n#endif\nif(includeLabels&&uLabeled!=0){vec4 label=texture(uLabels,p*uLabelMap.xy+uLabelMap.zw);body=labelOver(body,label,selected);}return vec4(body*cover,solid*cover)+outside;}\n#ifdef GLASS_EXTENDED\nvec3 thumbFace(vec3 seen,Field f,float depth,bool toggle){float facing=dot(f.n,uLight);float flank=1.0-abs(facing);float shoulder=smoothstep(0.0,0.5,depth)*(1.0-smoothstep(0.5,0.94,depth));float shade=max(facing,0.0)*shoulder;float ends=flank*(1.0-smoothstep(0.16,0.56,depth));vec3 chroma=seen-dot(seen,LUMA);seen=mix(seen,vec3(1.0),0.1)+0.1*chroma;float shoulderShade=toggle?0.16:0.05;if(toggle){shade*=smoothstep(0.08,0.26,dot(seen,LUMA));ends*=1.35;}seen=min(seen,vec3(1.0))*(1.0-shoulderShade*shade-mix(0.07,0.145,uOptics.x)*ends);return max(seen-0.032*shade,vec3(0.0));}vec3 lensLabels(vec3 body,vec2 at,vec2 spread){vec2 uv=at*uLabelMap.xy+uLabelMap.zw;vec3 center=labelOver(body,texture(uLabels,uv),1.0);if(dot(spread,spread)<0.01*uPixel*uPixel)return center;vec2 stepUV=spread*uLabelMap.xy/3.0;vec2 crossUV=vec2(-spread.y,spread.x)*uLabelMap.xy*0.19;vec3 lo=labelOver(body,texture(uLabels,uv-stepUV-crossUV),1.0);vec3 hi=labelOver(body,texture(uLabels,uv+stepUV+crossUV),1.0);vec3 amber=labelOver(body,texture(uLabels,uv-2.0*stepUV+crossUV),1.0);vec3 cyan=labelOver(body,texture(uLabels,uv+2.0*stepUV-crossUV),1.0);vec3 red=labelOver(body,texture(uLabels,uv-3.0*stepUV),1.0);vec3 blue=labelOver(body,texture(uLabels,uv+3.0*stepUV),1.0);vec3 energy=red*red*vec3(0.18,0.0,0.0)+amber*amber*vec3(0.36,0.06,0.0)+lo*lo*vec3(0.32,0.25,0.01)+center*center*vec3(0.13,0.38,0.09)+hi*hi*vec3(0.01,0.25,0.27)+cyan*cyan*vec3(0.0,0.06,0.39)+blue*blue*vec3(0.0,0.0,0.24);return sqrt(energy);}vec4 composeWithLens(vec2 p){bool hasLens=uLensEnd>uBodyEnd;Field f;f.d=1e6;f.n=vec2(0.0,-1.0);f.c=vec2(0.0);f.h=vec2(1.0);f.r=0.0;f.alpha=0.0;f.lift=0.0;f.magnify=1.0;f.light=0.0;f.tint=vec4(0.0);bool thumb=uThumbKind!=0;bool toggle=uThumbKind==2;float cover=0.0;float halfMin=1.0;float fit=0.25;float lift=0.0;float shade=0.0;if(hasLens){bool skipLoneResting=false;if(uLensEnd-uBodyEnd==1&&uShape[uBodyEnd].x<=0.0){vec2 outLens=abs(p-uBox[uBodyEnd].xy)-uBox[uBodyEnd].zw;skipLoneResting=max(outLens.x,outLens.y)>HAIRLINE_WIDTH+2.0*uPixel+0.0625;}if(!skipLoneResting){f=groupField(uBodyEnd,uLensEnd,p);if(thumb)f.d+=0.5;cover=coverage(f.d)*f.alpha;halfMin=max(min(f.h.x,f.h.y),1.0);fit=clamp(halfMin/42.0,0.25,1.5);lift=clamp(f.lift,0.0,1.0);}}if(hasLens&&lift>0.0&&cover<1.0){float sigma=9.0*fit;float drop=groupDistance(uBodyEnd,uLensEnd,p-vec2(0.0,(thumb?19.0:10.0)*fit));float width=min((thumb?15.0:22.0)*fit,halfMin*0.9);float ring=gaussianEdge((drop+width)/sigma)-gaussianEdge(drop/sigma);float strength=thumb?mix(0.13,0.33,uOptics.x):mix(0.08,0.24,uOptics.x);shade=clamp(strength*lift*f.alpha*ring*(1.0-cover),0.0,1.0);float weight=thumb?1.45+0.6*abs(f.n.y):1.35*lift;shade+=min(weight*hairline(p,f.n,f.d),thumb?0.95:0.6)*f.alpha*(1.0-shade);}float within=0.0;float size=2.0*halfMin;vec2 image=p;vec2 at=p;float split=0.0;float barEdge=0.0;vec2 labelSpread=vec2(0.0);vec2 splitAxis=f.n;int taps=0;if(cover>0.0){within=max(-f.d,0.0);if(f.tint.a<1.0){float bodyPull=rimPull(within,max(min(f.r,halfMin),1.0));vec2 bodyShift= -f.n*bodyPull;float lensBand=max((toggle?0.1:0.16)*size,1.0);float t=clamp(within/lensBand,0.0,1.0);float lensCurve=1.0-sqrt(max(t*(2.0-t),0.0));vec2 lensShift= -f.n*0.26*size*lensCurve;float dispersion=0.03*size*lensCurve*lensCurve;if(!thumb){float turn=smoothstep(0.0,0.65,abs(f.n.x));float band=mix(0.19,0.27,turn);float shoulder=max(1.0-within/(size*band),0.0);float roll=shoulder*shoulder;vec2 radial=(p-f.c)/max(length(p-f.c),1.0);vec2 ray=mix(f.n,radial,0.54*roll);lensShift= -ray*size*mix(0.061,0.134,turn)*roll;vec2 tangent=vec2(f.n.y,-f.n.x);vec2 axis=tangent*(1.0-2.0*smoothstep(0.1,0.68,abs(f.n.y)))+0.55*f.n;float spread=mix(0.022,0.044,turn)*shoulder*(0.25+0.75*shoulder);labelSpread=axis*(size*spread*lift);barEdge=1.0-smoothstep(0.0,0.235*size,within);splitAxis=mix(f.n,tangent+f.n*dot(f.n,uLight),lift);dispersion=size*barEdge*(0.004+mix(0.022,0.032,uOptics.x)*turn);}if(toggle){float depth=clamp(within/halfMin,0.0,1.0);float enter=smoothstep(0.0,0.31,depth);float bend=(1.0-depth)*(1.0-depth);lensShift=f.n*vec2(0.44,0.34)*size*bend;lensShift.x+=0.18*(p.x-f.c.x);lensShift*=enter;}vec2 shift=mix(bodyShift,lensShift,lift);split=mix(uParams.x*bodyPull,dispersion,lift);image=f.c+(p-f.c)/max(f.magnify,1e-3);at=image+shift;taps= !toggle&&abs(split)>(thumb?0.01:0.10*uPixel)?3:1;}}vec2 groundPos=at;float groundSpread=0.0;if(!thumb&&taps>0){float bend=barEdge*(0.055-0.061*barEdge);groundPos=mix(at,mix(image,p,barEdge)+f.n*(bend*size),lift);groundSpread=barEdge*size*0.039*lift;}vec4 under=vec4(0.0);vec3 seen=vec3(0.0);int firstStep=cover<1.0?-1:0;for(int ch=firstStep;ch<taps;ch+=1){float fringe=taps==3?float(ch-1)*split:0.0;vec2 base=ch<0?p:groundPos+splitAxis*fringe;vec4 ground=groundAt(base,ch<0||thumb,ch<0?0.0:groundSpread);if(ch<0){under=ground;}else{vec3 g=ground.rgb+sharpAt(base)*(1.0-ground.a);if(taps==1)seen=g;else if(!thumb){vec3 weight=ch==0?vec3(0.64,0.18,0.04):ch==1?vec3(0.32,0.64,0.32):vec3(0.04,0.18,0.64);seen+=g*weight;}else if(ch==0)seen.r=g.r;else if(ch==1)seen.g=g.g;else seen.b=g.b;}}vec4 result=vec4(under.rgb*(1.0-shade),under.a+shade*(1.0-under.a));if(cover<=0.0)return result;if(!thumb&&uLabeled!=0&&taps>0)seen=lensLabels(seen,at,labelSpread);if(f.tint.a>0.0)seen=mix(seen,f.tint.rgb,f.tint.a);seen+=(1.0-seen)*f.light*(uOptics.x>0.5?0.18:0.3);if(thumb)seen=thumbFace(seen,f,within/halfMin,toggle);if(toggle&&within<1.2+uPixel){float bevel=rimCoverage(-f.d,1.2)/max(coverage(f.d),1e-4);float reach=max(0.28*size*abs(f.n.y),uPixel);float x=p.x-f.c.x;float y=p.y-f.n.y*(0.135*size);vec3 left=sharpAt(vec2(min(p.x,f.c.x-reach),y));vec3 right=sharpAt(vec2(max(p.x,f.c.x+reach),y));vec3 reflected=mix(left,right,smoothstep(-reach,reach,x));seen=mix(seen,reflected,bevel*abs(f.n.y)*lift);}seen=finish(seen,f.n,f.d);float rim=rimCoverage(-f.d,uPixel*0.9)/max(coverage(f.d),1e-4);if(thumb){seen*=1.0-rim*mix(0.16,(toggle?0.4:0.07)*(1.0-abs(f.n.y)),uOptics.x);}else{seen*=1.0-barEdge*lift*mix(0.05,0.075,uOptics.x);float shown=smoothstep(0.0,0.35,lift);float catchLight=0.55+0.45*abs(dot(f.n,uLight.xy));float glint=clamp(rim*catchLight*shown,0.0,1.0);seen+=(1.0-seen)*glint*(uOptics.x>0.5?0.22:0.45);float inner=rimCoverage(-f.d-uPixel,uPixel*0.9)/max(coverage(f.d),1e-4);seen*=1.0-inner*shown*(uOptics.x>0.5?0.23:0.15);}return vec4(seen*cover,cover)+result*(1.0-cover);}\n#endif\nvoid main(){vec2 p=gl_FragCoord.xy*uFragToLocal.xy+uFragToLocal.zw;\n#ifdef GLASS_EXTENDED\nvec4 color=composeWithLens(p);\n#else\nvec4 color=groundAt(p,true,0.0);\n#endif\noutColor=color*uOpacity;}\n`;const ue=/* @__PURE__ */ `uFragToLocal.uLocalToBackdrop.uLocalToFrost.uPixel.uBackdrop.uFrost.uFrosted.uInvFrostGamma.uLabels.uLabeled.uLabelMap.uSelectionColor.uBodyEnd.uLensEnd.uThumbKind.uPillEnd.uBox.uRadii.uShape.uShapeTint.uShapeLight.uSmoothing.uOptics.uParams.uFace.uLighting.uSharp.uLight.uTint.uShadow.uOpacity`.split(`.`),de=[0];function fe(e){let t=e.shapes.length===1?e.shapes[0]:void 0;if(t&&t.role===`body`&&z(t))return{shapes:e.shapes,bodyEnd:1,lensEnd:1,merge:de};let n=[],r=0,i=0;for(let t of e.shapes)t.role===`body`&&z(t)&&(r+=1,n.length<8&&n.push(t));for(let t of e.shapes)t.role!==`lens`&&t.role!==`thumb`&&t.role!==`slider`||!z(t)||(i+=1,n.length<8&&n.push(t));for(let t of e.shapes)t.role===`pill`&&z(t)&&n.length<8&&n.push(t);let a=Math.min(r,8),o=Math.min(r+i,8);return{shapes:n,bodyEnd:a,lensEnd:o,merge:n.map((e,t)=>{let r=t<a?0:t<o?a:o,i=0;for(let a=r;a<t;a+=1){let t=n[a];t&&(i=Math.max(i,pe(t,e)))}return i})}}function z(e){return e.alpha>0&&e.rect.width>0&&e.rect.height>0}function pe(e,t){let n=Math.min(e.merge,t.merge,96);if(n<=0)return 0;let r=7.33*n/24,i=Math.abs(e.rect.x+e.rect.width/2-(t.rect.x+t.rect.width/2))-(e.rect.width+t.rect.width)/2,a=Math.abs(e.rect.y+e.rect.height/2-(t.rect.y+t.rect.height/2))-(e.rect.height+t.rect.height)/2,o=Math.min(1,Math.max(0,(r-Math.max(i,a))/r));return n*o*o*(3-2*o)}function me(e){let t=m;for(let n of e.shapes){let e=n.rect,r=Math.max(n.magnify,.05),i=r<1?(1/r-1)*Math.max(e.width,e.height)*.5:0,a=n.role===`lens`?.101*Math.min(e.width,e.height)*n.lift:0,o=4+i+a;t=g(t,x(e.x-o,e.y-o,e.width+2*o,e.height+2*o))}return t}function he(e){return e.lensEnd!==e.bodyEnd||e.shapes.length!==e.lensEnd}function ge(e){return e.appearance===`dark`?.8:1.4}const _e=le.replace(/^(#version 300 es\\r?\\n)/,`$1#define GLASS_EXTENDED\n`);function ve(){return{pixel:NaN,opacity:NaN,frosted:NaN,frostGamma:NaN,labeled:NaN,labelMap0:NaN,labelMap1:NaN,labelMap2:NaN,labelMap3:NaN,bodyEnd:NaN,lensEnd:NaN,pillEnd:NaN,thumbKind:NaN,material:null,materialLo:void 0,materialHi:void 0}}function ye(e){e.pixel=NaN,e.opacity=NaN,e.frosted=NaN,e.frostGamma=NaN,e.labeled=NaN,e.labelMap0=NaN,e.labelMap1=NaN,e.labelMap2=NaN,e.labelMap3=NaN,e.bodyEnd=NaN,e.lensEnd=NaN,e.pillEnd=NaN,e.thumbKind=NaN,e.material=null,e.materialLo=void 0,e.materialHi=void 0}function be(e,t){if(e.appearance!==t.appearance||e.bezel!==t.bezel||e.pull!==t.pull||e.falloff!==t.falloff||e.dispersion!==t.dispersion||e.sharp!==t.sharp||e.rimSharp!==t.rimSharp||(e.lightAngle??null)!==(t.lightAngle??null)||e.lift!==t.lift||e.gain!==t.gain||e.curve!==t.curve||e.saturation!==t.saturation||e.shine!==t.shine||e.sheen!==t.sheen||e.hairline!==t.hairline||e.hairlineCap!==t.hairlineCap||e.dim!==t.dim)return!1;let n=e.tint,r=t.tint;if(n!==r&&(!n||!r||n[0]!==r[0]||n[1]!==r[1]||n[2]!==r[2]||n[3]!==r[3]))return!1;let i=e.shadow,a=t.shadow;return i===a?!0:!i||!a?!1:i.x===a.x&&i.y===a.y&&i.blur===a.blur&&i.spread===a.spread&&i.color[3]===a.color[3]}var xe=class{gl;body;extended=null;pendingExtended=null;box=/* @__PURE__ */ new Float32Array(32);radii=/* @__PURE__ */ new Float32Array(32);shape=/* @__PURE__ */ new Float32Array(32);tint=/* @__PURE__ */ new Float32Array(32);light=/* @__PURE__ */ new Float32Array(8);smoothing=/* @__PURE__ */ new Float32Array(8);empty;batching=!1;bound={program:null,framebuffer:void 0,scissor:!1,targetWidth:-1,targetHeight:-1,blend:null,backdrop:null,frost:null,labels:null};static begin(t){return{body:e(t,`glass`,L,le),extended:e(t,`glass extended`,L,_e)}}constructor(t,n){this.gl=t,this.body=this.finish(n?.body??e(t,`glass`,`#version 300 es\nvoid main(){vec2 corner=vec2(float((gl_VertexID&1)*4-1),float((gl_VertexID>>1)*4-1));gl_Position=vec4(corner,0.0,1.0);}\n`,`#version 300 es\nprecision highp float;precision highp int;out vec4 outColor;uniform vec4 uFragToLocal;uniform vec4 uLocalToBackdrop;uniform vec4 uLocalToFrost;uniform float uPixel;uniform sampler2D uBackdrop;uniform sampler2D uFrost;uniform int uFrosted;uniform float uInvFrostGamma;uniform sampler2D uLabels;uniform int uLabeled;uniform vec4 uSelectionColor;uniform vec4 uLabelMap;const int MAX_SHAPES=8;uniform int uBodyEnd;uniform int uLensEnd;uniform int uThumbKind;uniform int uPillEnd;uniform vec4 uBox[MAX_SHAPES];uniform vec4 uRadii[MAX_SHAPES];uniform vec4 uShape[MAX_SHAPES];uniform vec4 uShapeTint[MAX_SHAPES];uniform float uShapeLight[MAX_SHAPES];uniform float uSmoothing[MAX_SHAPES];uniform vec4 uOptics;uniform vec3 uParams;uniform vec4 uFace;uniform vec4 uLighting;uniform vec2 uSharp;uniform vec2 uLight;uniform vec4 uTint;uniform vec4 uShadow;uniform float uOpacity;const vec3 LUMA=vec3(0.2126,0.7152,0.0722);struct Field{float d;vec2 n;vec2 c;vec2 h;float r;float alpha;float lift;float magnify;float light;vec4 tint;};const float SQUIRCLE=0.8125;const float HALF_PI=1.5707963;const float SQUIRCLE_PA=0.932660263;const float SQUIRCLE_INV_SPAN=0.757316094;const float SQUIRCLE_ROOT=1.28847051;const float SQUIRCLE_M1=1.38235843;const float SQUIRCLE_K1= -0.0616609565;const float SQUIRCLE_K2=0.5811269;vec2 transition(float s,float psi){bool squircle=abs(s-SQUIRCLE)<1e-6;float pa=squircle?SQUIRCLE_PA:HALF_PI-0.7853982*s;if(s<1e-3||psi<=pa)return vec2(1.0,0.0);float invSpan,root,m1,k1,k2;if(squircle){invSpan=SQUIRCLE_INV_SPAN;root=SQUIRCLE_ROOT;m1=SQUIRCLE_M1;k1=SQUIRCLE_K1;k2=SQUIRCLE_K2;}else{float span=HALF_PI+atan(s)-pa;invSpan=1.0/span;root=sqrt(1.0+s*s);m1=s*root*span;float s2=s*s;k1=s2*(-0.76417+s*(0.00658+s*(1.63745-0.77474*s)));k2=s2*(0.29963+s*(-0.15395+s*(0.60184+0.57503*s)));}float u=clamp((psi-pa)*invSpan,0.0,1.0);float u2=u*u;float v=1.0-u;float rootMinus1=root-1.0;float hermite=1.0+u2*((3.0-2.0*u)*rootMinus1+(u-1.0)*m1);float dHermite=u*(6.0*v*rootMinus1+(3.0*u-2.0)*m1);float bump=u2*v*v;float dBump=2.0*u*v*v-2.0*u2*v;float value=hermite+k1*bump+k2*bump*u;float slope=dHermite+k1*dBump+k2*(dBump*u+bump);return vec2(value,slope*invSpan);}struct Corner{vec2 q;vec2 side;float r;float sTop;float sSide;float edge;float span;float quadrant;};Corner cornerOf(int i,vec2 p){vec4 box=uBox[i];vec2 rel=p-box.xy;vec2 h=box.zw;vec4 radii=uRadii[i];bool top,left;float r,shareX,shareY;bool even=radii.x>=1e-3&&all(equal(radii,radii.xxxx));if(even){top=rel.y<0.0;left=rel.x<0.0;r=radii.x;shareX=h.x;shareY=h.y;}else{float splitLeft=h.y*(2.0*radii.x/max(radii.x+radii.w,1e-3)-1.0);float splitRight=h.y*(2.0*radii.y/max(radii.y+radii.z,1e-3)-1.0);top=rel.y<(rel.x<0.0?splitLeft:splitRight);float splitTop=h.x*(2.0*radii.x/max(radii.x+radii.y,1e-3)-1.0);float splitBottom=h.x*(2.0*radii.w/max(radii.w+radii.z,1e-3)-1.0);left=rel.x<(top?splitTop:splitBottom);r=left?(top?radii.x:radii.w):(top?radii.y:radii.z);shareY=left?(top?splitLeft+h.y:h.y-splitLeft):(top?splitRight+h.y:h.y-splitRight);shareX=top?(left?splitTop+h.x:h.x-splitTop):(left?splitBottom+h.x:h.x-splitBottom);}Corner c;c.r=min(r,min(shareX,shareY));c.quadrant=even?c.r:min(rel.x<0.0?(rel.y<0.0?radii.x:radii.w):(rel.y<0.0?radii.y:radii.z),min(h.x,h.y));float most=SQUIRCLE*clamp(uSmoothing[i],0.0,1.0);c.sTop=c.r>1e-3?clamp(shareX/c.r-1.0,0.0,most):0.0;c.sSide=c.r>1e-3?clamp(shareY/c.r-1.0,0.0,most):0.0;c.side=vec2(left?-1.0:1.0,top?-1.0:1.0);c.q=rel*c.side-(h-c.r);c.edge=max(c.q.x,c.q.y)-c.r;c.span=length(c.q);return c;}bool inCurve(Corner c){return c.r>1e-3&&c.span>1e-4&&c.q.y>= -c.sSide*c.q.x&&c.q.x>= -c.sTop*c.q.y;}bool circular(Corner c){return c.sTop<1e-3&&c.sSide<1e-3;}vec2 curveAt(Corner c){float phi=atan(c.q.y,c.q.x);bool useTop=phi>0.7853982;vec2 shape=transition(useTop?c.sTop:c.sSide,useTop?phi:HALF_PI-phi);return vec2(c.r*shape.x,(useTop?shape.y:-shape.y)/shape.x);}float shapeDistance(int i,vec2 p,out vec2 normal,out float radius){Corner c=cornerOf(i,p);radius=c.quadrant;if(inCurve(c)){vec2 u=c.q/c.span;if(circular(c)){normal=u*c.side;return max(c.span-c.r,c.edge);}vec2 curve=curveAt(c);float invStretch=inversesqrt(1.0+curve.y*curve.y);normal=(u-curve.y*vec2(-u.y,u.x))*invStretch*c.side;return max((c.span-curve.x)*invStretch,c.edge);}if(max(c.q.x,c.q.y)>0.0){normal=(c.q.x>c.q.y?vec2(1.0,0.0):vec2(0.0,1.0))*c.side;}else{vec2 w=exp((c.q-max(c.q.x,c.q.y))/max(uOptics.y*0.35,1.0));normal=normalize(w*c.side);}return c.edge;}float shapeDistanceOnly(int i,vec2 p){Corner c=cornerOf(i,p);if(!inCurve(c))return c.edge;if(circular(c))return max(c.span-c.r,c.edge);vec2 curve=curveAt(c);return max((c.span-curve.x)*inversesqrt(1.0+curve.y*curve.y),c.edge);}Field shapeField(int i,vec2 p){Field f;f.d=shapeDistance(i,p,f.n,f.r);f.c=uBox[i].xy;f.h=uBox[i].zw;f.lift=uShape[i].x;f.magnify=uShape[i].y;f.alpha=uShape[i].z;f.light=uShapeLight[i];f.tint=uShapeTint[i];return f;}float shareOf(float a,float b,float k){return k>1e-3?clamp(0.5+0.5*(b-a)/k,0.0,1.0):(a<=b?1.0:0.0);}Field groupField(int from,int to,vec2 p){Field a;a.d=1e6;a.n=vec2(0.0,-1.0);a.c=vec2(0.0);a.h=vec2(1.0);a.r=0.0;a.alpha=0.0;a.lift=0.0;a.magnify=1.0;a.light=0.0;a.tint=vec4(0.0);for(int i=from;i<to;i+=1){Field b=shapeField(i,p);if(i==from){a=b;}else{float k=uShape[i].w;float s=shareOf(a.d,b.d,k);a.d=mix(b.d,a.d,s)-k*s*(1.0-s);a.n=mix(b.n,a.n,s);a.c=mix(b.c,a.c,s);a.h=mix(b.h,a.h,s);a.r=mix(b.r,a.r,s);a.alpha=mix(b.alpha,a.alpha,s);a.lift=mix(b.lift,a.lift,s);a.magnify=mix(b.magnify,a.magnify,s);a.light=mix(b.light,a.light,s);a.tint=mix(b.tint,a.tint,s);}}float length2=dot(a.n,a.n);a.n=length2>1e-8?a.n*inversesqrt(length2):vec2(0.0,-1.0);return a;}float groupDistance(int from,int to,vec2 p){float a=1e6;for(int i=from;i<to;i+=1){float b=shapeDistanceOnly(i,p);if(i==from){a=b;}else{float k=uShape[i].w;float s=shareOf(a,b,k);a=mix(b,a,s)-k*s*(1.0-s);}}return a;}float gaussianEdge(float x){float a=abs(x)*0.70710678;float t=1.0+a*(0.278393+a*(0.230389+a*(0.000972+a*0.078108)));float e=1.0-1.0/(t*t*t*t);return 0.5*(1.0+sign(x)*e);}float coverage(float d){return 1.0-smoothstep(-0.8*uPixel,0.8*uPixel,d);}float rimCoverage(float d,float width){if(d<= -0.8*uPixel||d>=width+0.8*uPixel)return 0.0;float inner=coverage(d-width*0.173);float middle=coverage(d-width*0.5);float outer=coverage(d-width*0.827);return max((7.0*(inner+outer)+16.0*middle)/30.0-coverage(d),0.0);}vec3 sharpAt(vec2 local){return texture(uBackdrop,local*uLocalToBackdrop.xy+uLocalToBackdrop.zw).rgb;}vec3 frostAt(vec2 local){return texture(uFrost,local*uLocalToFrost.xy+uLocalToFrost.zw).rgb;}vec3 behindAt(vec2 local){if(uFrosted==1)return pow(frostAt(local),vec3(uInvFrostGamma));return sharpAt(local);}vec3 face(vec3 seen){if(uFace.x==0.0)return seen;float l=dot(seen,LUMA);float tl=uFace.x+l*(uFace.y-uFace.z*l);float chroma=max(max(seen.r,seen.g),seen.b)-min(min(seen.r,seen.g),seen.b);float saturation=uFace.w*(1.0-0.38*smoothstep(0.12,0.72,chroma));return clamp(vec3(tl)+(seen-vec3(l))*saturation,0.0,1.0);}vec3 tinted(vec3 seen,vec4 tint){float l=dot(seen,LUMA);return mix(seen,clamp(tint.rgb*(0.75+0.5*l),0.0,1.0),tint.a);}const vec2 LIGHT_AXIS=vec2(0.0,-1.0);const float BEVEL=1.2;const float SHADE_DEPTH=18.0;const float SHEEN_DEPTH=6.0;const float SHADE=0.019;const float HAIRLINE_WIDTH=0.85;vec3 finish(vec3 seen,vec2 n,float d){if(d<= -SHADE_DEPTH)return seen;float within=max(-d,0.0);float facing=dot(n,uLight.xy);float alignment=abs(facing);float shine=alignment*alignment*alignment;float flank=1.0-alignment;float bump=smoothstep(0.0,7.0,within)*(1.0-smoothstep(7.0,SHADE_DEPTH,within));float flankBand=1.0-smoothstep(5.0,17.0,within);seen*=1.0-(SHADE*max(facing,0.0)*bump+SHADE*flank*flankBand);float bevel=rimCoverage(-d,0.85*BEVEL)/max(coverage(d),1e-4);float gleam=uLighting.x*shine*bevel;float carried=1.0-clamp(within/SHEEN_DEPTH,0.0,1.0);float sheen=uLighting.y*shine*carried;seen+=(1.0-seen)*sheen;return min(seen+gleam,vec3(1.0));}float hairline(vec2 p,vec2 n,float d){float band=rimCoverage(d,HAIRLINE_WIDTH);if(band<=0.0)return 0.0;float flank=1.0-abs(dot(n,LIGHT_AXIS));float strength=uLighting.z*mix(uLighting.w,1.0,flank);float luma=dot(sharpAt(p),LUMA);return band*min(strength/max(luma,0.35),0.9);}float rimPull(float within,float radius){float band=clamp(uOptics.y,1.0,radius);float depth=clamp(within/band,0.0,1.0);if(depth>=1.0)return 0.0;return radius*uOptics.z*pow(1.0-depth,uOptics.w);}vec3 dressed(vec3 seen,Field f){seen=face(seen*(1.0-uParams.y));if(uTint.a>0.0)seen=tinted(seen,uTint);if(f.tint.a>0.0)seen=tinted(seen,f.tint);seen+=(1.0-seen)*f.light*(uOptics.x>0.5?0.18:0.3);return finish(seen,f.n,f.d);}vec4 bodyColor(vec2 p,Field f){float within=max(-f.d,0.0);float radius=max(min(f.r,min(f.h.x,f.h.y)),1.0);float pull=rimPull(within,radius);if(uFace.y>1.5&&uFace.y<2.5){vec3 none=dressed(vec3(0.0),f);float through=dot(dressed(vec3(1.0),f)-none,vec3(1.0/3.0));float glow=pull/max(radius*uOptics.z,1e-3)*(0.12+0.22*abs(dot(f.n,uLight.xy)));return vec4(none+(1.0-none)*glow,1.0-through*(1.0-glow));}float spread=uParams.x*pull/max(radius*uOptics.z,1e-3);vec2 shift= -f.n*pull;vec2 at=f.c+(p-f.c)/max(f.magnify,1e-3);vec2 green=at+shift;vec2 red=at+shift*(1.0-spread);vec2 blue=at+shift*(1.0+spread);vec3 seen;if(spread<=1e-3){seen=behindAt(green);}else if(uFrosted==1){seen=pow(vec3(frostAt(red).r,frostAt(green).g,frostAt(blue).b),vec3(uInvFrostGamma));}else{seen=vec3(sharpAt(red).r,sharpAt(green).g,sharpAt(blue).b);}if(uFrosted==1){float rim=pull/max(radius*uOptics.z,1e-3);float share=clamp(uSharp.x+uSharp.y*rim,0.0,1.0);if(share>1e-3){vec3 sharp=spread>1e-3?vec3(sharpAt(red).r,sharpAt(green).g,sharpAt(blue).b):sharpAt(green);seen=mix(seen,sharp,share);}}vec3 drawn=dressed(seen,f);if(uFace.y<2.5)return vec4(drawn,1.0);float rim=smoothstep(0.0,0.25,pull/max(radius*uOptics.z,1e-3));vec3 none=dressed(vec3(0.0),f);float through=(1.0-rim)*dot(dressed(vec3(1.0),f)-none,vec3(1.0/3.0));float glow=pull/max(radius*uOptics.z,1e-3)*0.16*abs(dot(f.n,uLight.xy));vec3 lit=mix(none,drawn,rim);return vec4(lit+(1.0-through-lit)*glow,1.0-through*(1.0-glow));}\n#ifdef GLASS_EXTENDED\nvec4 pillsAt(vec2 p,out float selected){selected=0.0;vec4 sum=vec4(0.0);for(int i=uLensEnd;i<uPillEnd;i+=1){float mask=coverage(shapeDistanceOnly(i,p));float c=mask*uShape[i].z;if(c<=0.0)continue;if(i==uPillEnd-1)selected=mask;vec4 tint=uShapeTint[i].a>0.0?uShapeTint[i]:(uOptics.x>0.5?vec4(1.0,1.0,1.0,0.12):vec4(0.0,0.0,0.0,0.075));if(uLabeled==2&&uShapeTint[i].a==0.0&&uOptics.x>0.5)tint=vec4(0.0,0.0,0.0,0.34);float lift=uOptics.x>0.5?1.0:1.0+0.17*clamp(-(p.y-uBox[i].y)/max(uBox[i].w,1.0),-1.0,1.0);vec4 ink=vec4(clamp(tint.rgb*lift,0.0,1.0)*tint.a,tint.a)*c;sum=ink+sum*(1.0-ink.a);}return sum;}\n#endif\nvec3 labelOver(vec3 body,vec4 label,float selected){if(uLabeled==2){vec3 ink=uSelectionColor.rgb;if(uOptics.x>0.5)ink=min(vec3(1.0),ink+0.62*max(body-0.06,vec3(0.0)));label.rgb=mix(label.rgb,ink*label.a,selected*uSelectionColor.a);}return label.rgb+body*(1.0-label.a);}vec4 groundAt(vec2 p,bool includeLabels,float spread){if(uBodyEnd<=0)return vec4(0.0);Field f;float cover=0.0;float dark=0.0;vec2 outBox=abs(p-uBox[0].xy)-uBox[0].zw;if(uBodyEnd==1&&max(outBox.x,outBox.y)>HAIRLINE_WIDTH+2.0*uPixel+spread+0.0625){f.alpha=uShape[0].z;}else{f=groupField(0,uBodyEnd,p);float footprint=0.8*uPixel+spread;cover=(1.0-smoothstep(-footprint,footprint,f.d))*f.alpha;dark=hairline(p,f.n,f.d)*f.alpha*(uPixel/(uPixel+spread));}if(uParams.z>0.0&&cover<1.0){float castDistance=groupDistance(0,uBodyEnd,p-uShadow.xy)-uShadow.w;float shade=uShadow.z>0.0?1.0-gaussianEdge(castDistance/uShadow.z):coverage(castDistance);dark+=(1.0-cover-dark)*uParams.z*shade*f.alpha;}vec4 outside=vec4(0.0,0.0,0.0,dark);if(cover<=0.0)return outside;vec4 made=bodyColor(p,f);vec3 body=made.rgb;float solid=made.a;float selected=0.0;\n#ifdef GLASS_EXTENDED\nvec4 pill=pillsAt(p,selected);body=pill.rgb+body*(1.0-pill.a);solid=pill.a+solid*(1.0-pill.a);\n#endif\nif(includeLabels&&uLabeled!=0){vec4 label=texture(uLabels,p*uLabelMap.xy+uLabelMap.zw);body=labelOver(body,label,selected);}return vec4(body*cover,solid*cover)+outside;}\n#ifdef GLASS_EXTENDED\nvec3 thumbFace(vec3 seen,Field f,float depth,bool toggle){float facing=dot(f.n,uLight);float flank=1.0-abs(facing);float shoulder=smoothstep(0.0,0.5,depth)*(1.0-smoothstep(0.5,0.94,depth));float shade=max(facing,0.0)*shoulder;float ends=flank*(1.0-smoothstep(0.16,0.56,depth));vec3 chroma=seen-dot(seen,LUMA);seen=mix(seen,vec3(1.0),0.1)+0.1*chroma;float shoulderShade=toggle?0.16:0.05;if(toggle){shade*=smoothstep(0.08,0.26,dot(seen,LUMA));ends*=1.35;}seen=min(seen,vec3(1.0))*(1.0-shoulderShade*shade-mix(0.07,0.145,uOptics.x)*ends);return max(seen-0.032*shade,vec3(0.0));}vec3 lensLabels(vec3 body,vec2 at,vec2 spread){vec2 uv=at*uLabelMap.xy+uLabelMap.zw;vec3 center=labelOver(body,texture(uLabels,uv),1.0);if(dot(spread,spread)<0.01*uPixel*uPixel)return center;vec2 stepUV=spread*uLabelMap.xy/3.0;vec2 crossUV=vec2(-spread.y,spread.x)*uLabelMap.xy*0.19;vec3 lo=labelOver(body,texture(uLabels,uv-stepUV-crossUV),1.0);vec3 hi=labelOver(body,texture(uLabels,uv+stepUV+crossUV),1.0);vec3 amber=labelOver(body,texture(uLabels,uv-2.0*stepUV+crossUV),1.0);vec3 cyan=labelOver(body,texture(uLabels,uv+2.0*stepUV-crossUV),1.0);vec3 red=labelOver(body,texture(uLabels,uv-3.0*stepUV),1.0);vec3 blue=labelOver(body,texture(uLabels,uv+3.0*stepUV),1.0);vec3 energy=red*red*vec3(0.18,0.0,0.0)+amber*amber*vec3(0.36,0.06,0.0)+lo*lo*vec3(0.32,0.25,0.01)+center*center*vec3(0.13,0.38,0.09)+hi*hi*vec3(0.01,0.25,0.27)+cyan*cyan*vec3(0.0,0.06,0.39)+blue*blue*vec3(0.0,0.0,0.24);return sqrt(energy);}vec4 composeWithLens(vec2 p){bool hasLens=uLensEnd>uBodyEnd;Field f;f.d=1e6;f.n=vec2(0.0,-1.0);f.c=vec2(0.0);f.h=vec2(1.0);f.r=0.0;f.alpha=0.0;f.lift=0.0;f.magnify=1.0;f.light=0.0;f.tint=vec4(0.0);bool thumb=uThumbKind!=0;bool toggle=uThumbKind==2;float cover=0.0;float halfMin=1.0;float fit=0.25;float lift=0.0;float shade=0.0;if(hasLens){bool skipLoneResting=false;if(uLensEnd-uBodyEnd==1&&uShape[uBodyEnd].x<=0.0){vec2 outLens=abs(p-uBox[uBodyEnd].xy)-uBox[uBodyEnd].zw;skipLoneResting=max(outLens.x,outLens.y)>HAIRLINE_WIDTH+2.0*uPixel+0.0625;}if(!skipLoneResting){f=groupField(uBodyEnd,uLensEnd,p);if(thumb)f.d+=0.5;cover=coverage(f.d)*f.alpha;halfMin=max(min(f.h.x,f.h.y),1.0);fit=clamp(halfMin/42.0,0.25,1.5);lift=clamp(f.lift,0.0,1.0);}}if(hasLens&&lift>0.0&&cover<1.0){float sigma=9.0*fit;float drop=groupDistance(uBodyEnd,uLensEnd,p-vec2(0.0,(thumb?19.0:10.0)*fit));float width=min((thumb?15.0:22.0)*fit,halfMin*0.9);float ring=gaussianEdge((drop+width)/sigma)-gaussianEdge(drop/sigma);float strength=thumb?mix(0.13,0.33,uOptics.x):mix(0.08,0.24,uOptics.x);shade=clamp(strength*lift*f.alpha*ring*(1.0-cover),0.0,1.0);float weight=thumb?1.45+0.6*abs(f.n.y):1.35*lift;shade+=min(weight*hairline(p,f.n,f.d),thumb?0.95:0.6)*f.alpha*(1.0-shade);}float within=0.0;float size=2.0*halfMin;vec2 image=p;vec2 at=p;float split=0.0;float barEdge=0.0;vec2 labelSpread=vec2(0.0);vec2 splitAxis=f.n;int taps=0;if(cover>0.0){within=max(-f.d,0.0);if(f.tint.a<1.0){float bodyPull=rimPull(within,max(min(f.r,halfMin),1.0));vec2 bodyShift= -f.n*bodyPull;float lensBand=max((toggle?0.1:0.16)*size,1.0);float t=clamp(within/lensBand,0.0,1.0);float lensCurve=1.0-sqrt(max(t*(2.0-t),0.0));vec2 lensShift= -f.n*0.26*size*lensCurve;float dispersion=0.03*size*lensCurve*lensCurve;if(!thumb){float turn=smoothstep(0.0,0.65,abs(f.n.x));float band=mix(0.19,0.27,turn);float shoulder=max(1.0-within/(size*band),0.0);float roll=shoulder*shoulder;vec2 radial=(p-f.c)/max(length(p-f.c),1.0);vec2 ray=mix(f.n,radial,0.54*roll);lensShift= -ray*size*mix(0.061,0.134,turn)*roll;vec2 tangent=vec2(f.n.y,-f.n.x);vec2 axis=tangent*(1.0-2.0*smoothstep(0.1,0.68,abs(f.n.y)))+0.55*f.n;float spread=mix(0.022,0.044,turn)*shoulder*(0.25+0.75*shoulder);labelSpread=axis*(size*spread*lift);barEdge=1.0-smoothstep(0.0,0.235*size,within);splitAxis=mix(f.n,tangent+f.n*dot(f.n,uLight),lift);dispersion=size*barEdge*(0.004+mix(0.022,0.032,uOptics.x)*turn);}if(toggle){float depth=clamp(within/halfMin,0.0,1.0);float enter=smoothstep(0.0,0.31,depth);float bend=(1.0-depth)*(1.0-depth);lensShift=f.n*vec2(0.44,0.34)*size*bend;lensShift.x+=0.18*(p.x-f.c.x);lensShift*=enter;}vec2 shift=mix(bodyShift,lensShift,lift);split=mix(uParams.x*bodyPull,dispersion,lift);image=f.c+(p-f.c)/max(f.magnify,1e-3);at=image+shift;taps= !toggle&&abs(split)>(thumb?0.01:0.10*uPixel)?3:1;}}vec2 groundPos=at;float groundSpread=0.0;if(!thumb&&taps>0){float bend=barEdge*(0.055-0.061*barEdge);groundPos=mix(at,mix(image,p,barEdge)+f.n*(bend*size),lift);groundSpread=barEdge*size*0.039*lift;}vec4 under=vec4(0.0);vec3 seen=vec3(0.0);int firstStep=cover<1.0?-1:0;for(int ch=firstStep;ch<taps;ch+=1){float fringe=taps==3?float(ch-1)*split:0.0;vec2 base=ch<0?p:groundPos+splitAxis*fringe;vec4 ground=groundAt(base,ch<0||thumb,ch<0?0.0:groundSpread);if(ch<0){under=ground;}else{vec3 g=ground.rgb+sharpAt(base)*(1.0-ground.a);if(taps==1)seen=g;else if(!thumb){vec3 weight=ch==0?vec3(0.64,0.18,0.04):ch==1?vec3(0.32,0.64,0.32):vec3(0.04,0.18,0.64);seen+=g*weight;}else if(ch==0)seen.r=g.r;else if(ch==1)seen.g=g.g;else seen.b=g.b;}}vec4 result=vec4(under.rgb*(1.0-shade),under.a+shade*(1.0-under.a));if(cover<=0.0)return result;if(!thumb&&uLabeled!=0&&taps>0)seen=lensLabels(seen,at,labelSpread);if(f.tint.a>0.0)seen=mix(seen,f.tint.rgb,f.tint.a);seen+=(1.0-seen)*f.light*(uOptics.x>0.5?0.18:0.3);if(thumb)seen=thumbFace(seen,f,within/halfMin,toggle);if(toggle&&within<1.2+uPixel){float bevel=rimCoverage(-f.d,1.2)/max(coverage(f.d),1e-4);float reach=max(0.28*size*abs(f.n.y),uPixel);float x=p.x-f.c.x;float y=p.y-f.n.y*(0.135*size);vec3 left=sharpAt(vec2(min(p.x,f.c.x-reach),y));vec3 right=sharpAt(vec2(max(p.x,f.c.x+reach),y));vec3 reflected=mix(left,right,smoothstep(-reach,reach,x));seen=mix(seen,reflected,bevel*abs(f.n.y)*lift);}seen=finish(seen,f.n,f.d);float rim=rimCoverage(-f.d,uPixel*0.9)/max(coverage(f.d),1e-4);if(thumb){seen*=1.0-rim*mix(0.16,(toggle?0.4:0.07)*(1.0-abs(f.n.y)),uOptics.x);}else{seen*=1.0-barEdge*lift*mix(0.05,0.075,uOptics.x);float shown=smoothstep(0.0,0.35,lift);float catchLight=0.55+0.45*abs(dot(f.n,uLight.xy));float glint=clamp(rim*catchLight*shown,0.0,1.0);seen+=(1.0-seen)*glint*(uOptics.x>0.5?0.22:0.45);float inner=rimCoverage(-f.d-uPixel,uPixel*0.9)/max(coverage(f.d),1e-4);seen*=1.0-inner*shown*(uOptics.x>0.5?0.23:0.15);}return vec4(seen*cover,cover)+result*(1.0-cover);}\n#endif\nvoid main(){vec2 p=gl_FragCoord.xy*uFragToLocal.xy+uFragToLocal.zw;\n#ifdef GLASS_EXTENDED\nvec4 color=composeWithLens(p);\n#else\nvec4 color=groundAt(p,true,0.0);\n#endif\noutColor=color*uOpacity;}\n`)),this.pendingExtended=n?.extended??e(t,`glass extended`,`#version 300 es\nvoid main(){vec2 corner=vec2(float((gl_VertexID&1)*4-1),float((gl_VertexID>>1)*4-1));gl_Position=vec4(corner,0.0,1.0);}\n`,_e),this.empty=t.createTexture(),t.bindTexture(t.TEXTURE_2D,this.empty),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,/* @__PURE__ */ new Uint8Array(4))}finish(e){let n=this.gl,r=t(n,e),a=i(n,r,ue);return n.useProgram(r),n.uniform1i(a.uBackdrop,0),n.uniform1i(a.uFrost,1),n.uniform1i(a.uLabels,2),{program:r,u:a,held:ve()}}programFor(t){if(!he(t))return this.body;if(!this.extended){let t=this.pendingExtended??e(this.gl,`glass extended`,`#version 300 es\nvoid main(){vec2 corner=vec2(float((gl_VertexID&1)*4-1),float((gl_VertexID>>1)*4-1));gl_Position=vec4(corner,0.0,1.0);}\n`,_e);this.pendingExtended=null,this.extended=this.finish(t),this.bound.program=null}return this.extended}beginBatch(){this.forget(),this.batching=!0}endBatch(){this.batching=!1,this.forget(),this.gl.disable(this.gl.BLEND)}forget(){let e=this.bound;e.program=null,e.framebuffer=void 0,e.scissor=!1,e.targetWidth=-1,e.targetHeight=-1,e.blend=null,e.backdrop=null,e.frost=null,e.labels=null,ye(this.body.held),this.extended&&ye(this.extended.held)}draw(e){let t=this.gl,{surface:n,set:r}=e,i=this.programFor(r),{program:a,u:o}=i,s=n.material,[c,l,u,d]=e.scissor;if(u<=c||d<=l)return;this.batching||this.forget();let f=this.bound;f.framebuffer!==e.framebuffer&&(t.bindFramebuffer(t.FRAMEBUFFER,e.framebuffer),f.framebuffer=e.framebuffer,f.targetWidth=-1),(f.targetWidth!==e.targetWidth||f.targetHeight!==e.targetHeight)&&(t.viewport(0,0,e.targetWidth,e.targetHeight),f.targetWidth=e.targetWidth,f.targetHeight=e.targetHeight),f.scissor||=(t.enable(t.SCISSOR_TEST),!0),t.scissor(c,l,u-c,d-l),f.blend!==e.blend&&(e.blend?(t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA)):t.disable(t.BLEND),f.blend=e.blend),f.program!==i&&(t.useProgram(a),f.program=i);let p=i.held,m=(n.size.width>0?n.screen.width/n.size.width:1)||1,h=(n.size.height>0?n.screen.height/n.size.height:1)||1,g=n.screen.x,_=n.screen.y;t.uniform4f(o.uFragToLocal,e.fragToLocal[0],e.fragToLocal[1],e.fragToLocal[2],e.fragToLocal[3]);let v=e.viewport.width,y=e.viewport.height;t.uniform4f(o.uLocalToBackdrop,m/v,h/y,g/v,_/y),p.pixel!==e.pixel&&(t.uniform1f(o.uPixel,e.pixel),p.pixel=e.pixel),f.backdrop!==e.backdrop&&(t.activeTexture(t.TEXTURE0+0),t.bindTexture(t.TEXTURE_2D,e.backdrop),f.backdrop=e.backdrop);let b=e.frost?.texture??this.empty;f.frost!==b&&(t.activeTexture(t.TEXTURE0+1),t.bindTexture(t.TEXTURE_2D,b),f.frost=b);let x=+!!e.frost;if(p.frosted!==x&&(t.uniform1i(o.uFrosted,x),p.frosted=x),e.frost){let[n,r]=e.frost.uvScale;t.uniform4f(o.uLocalToFrost,m*n,h*r,g*n,_*r);let i=e.frost.gamma;p.frostGamma!==i&&(t.uniform1f(o.uInvFrostGamma,1/i),p.frostGamma=i)}let S=e.labels?.texture??this.empty;f.labels!==S&&(t.activeTexture(t.TEXTURE0+2),t.bindTexture(t.TEXTURE_2D,S),f.labels=S);let C=r.shapes[0],w=e.labels&&C?.selectionColor,T=w?2:+!!e.labels;w&&t.uniform4f(o.uSelectionColor,w[0],w[1],w[2],w[3]),p.labeled!==T&&(t.uniform1i(o.uLabeled,T),p.labeled=T);let E=e.labels?.map,D=(w||C?.stretchLabels)&&C?.rect,O=E?E[0]*(D?n.size.width/D.width:1):0,k=E?E[1]*(D?n.size.height/D.height:1):0,A=E?E[2]-(D?D.x*O:0):0,j=E?E[3]-(D?D.y*k:0):0;(p.labelMap0!==O||p.labelMap1!==k||p.labelMap2!==A||p.labelMap3!==j)&&(t.uniform4f(o.uLabelMap,O,k,A,j),p.labelMap0=O,p.labelMap1=k,p.labelMap2=A,p.labelMap3=j);let M=r.shapes.length,N=this.box,P=this.radii,F=this.shape,I=this.tint;for(let e=0;e<M;e+=1){let t=r.shapes[e],n=t.rect,i=e*4;N[i]=n.x+n.width/2,N[i+1]=n.y+n.height/2,N[i+2]=n.width/2,N[i+3]=n.height/2;let a=t.radii;P[i]=a[0],P[i+1]=a[1],P[i+2]=a[2],P[i+3]=a[3],F[i]=Math.min(1,Math.max(0,t.lift)),F[i+1]=t.magnify>0?t.magnify:1,F[i+2]=Math.min(1,t.alpha),F[i+3]=r.merge[e]??0;let o=t.tint;I[i]=o?o[0]:0,I[i+1]=o?o[1]:0,I[i+2]=o?o[2]:0,I[i+3]=o?o[3]:0,this.light[e]=Math.min(1,Math.max(0,t.light)),this.smoothing[e]=Math.min(1,Math.max(0,t.smoothing??1))}if(p.bodyEnd!==r.bodyEnd&&(t.uniform1i(o.uBodyEnd,r.bodyEnd),p.bodyEnd=r.bodyEnd),p.lensEnd!==r.lensEnd&&(t.uniform1i(o.uLensEnd,r.lensEnd),p.lensEnd=r.lensEnd),r.lensEnd>r.bodyEnd){let e=r.lensEnd===r.bodyEnd+1?r.shapes[r.bodyEnd]?.role:null,n=e===`slider`?1:e===`thumb`?2:0;p.thumbKind!==n&&(t.uniform1i(o.uThumbKind,n),p.thumbKind=n)}p.pillEnd!==M&&(t.uniform1i(o.uPillEnd,M),p.pillEnd=M),M>0&&(t.uniform4fv(o.uBox,N,0,M*4),t.uniform4fv(o.uRadii,P,0,M*4),t.uniform4fv(o.uShape,F,0,M*4),t.uniform4fv(o.uShapeTint,I,0,M*4),t.uniform1fv(o.uShapeLight,this.light,0,M),t.uniform1fv(o.uSmoothing,this.smoothing,0,M));let L=Math.min(1,Math.max(0,e.opacity));p.opacity!==L&&(t.uniform1f(o.uOpacity,L),p.opacity=L);let R=p.material;if(!(R===s||R!==null&&p.materialLo===e.materialLo&&p.materialHi===e.materialHi&&be(R,s))){p.material=s,p.materialLo=e.materialLo,p.materialHi=e.materialHi,t.uniform4f(o.uOptics,+(s.appearance===`dark`),Math.max(0,s.bezel),Math.max(0,s.pull),Math.max(.5,s.falloff));let n=s.shadow;t.uniform3f(o.uParams,Math.min(1,Math.max(0,s.dispersion)),Math.min(1,Math.max(0,s.dim)),n?n.color[3]:0),t.uniform2f(o.uSharp,s.sharp,s.rimSharp);let r=s.lightAngle??null;t.uniform2f(o.uLight,r===null?0:Math.cos(r),r===null?-1:Math.sin(r)),t.uniform4f(o.uFace,s.lift,s.gain,s.curve,s.saturation),t.uniform4f(o.uLighting,s.shine,s.sheen,s.hairline,s.hairlineCap);let i=s.tint;i?t.uniform4f(o.uTint,i[0],i[1],i[2],i[3]):t.uniform4f(o.uTint,0,0,0,0),t.uniform4f(o.uShadow,n?.x??0,n?.y??0,(n?.blur??0)/2,n?.spread??0)}t.drawArrays(t.TRIANGLES,0,3),this.batching||t.disable(t.BLEND)}dispose(){this.gl.deleteProgram(this.body.program),this.extended&&this.gl.deleteProgram(this.extended.program),this.pendingExtended&&=(n(this.gl,this.pendingExtended),null),this.gl.deleteTexture(this.empty)}},Se=`#version 300 es\nprecision highp float;precision highp int;uniform sampler2D uBackdrop;uniform vec2 uViewport;uniform vec4 uBoxes[64];uniform int uOffset;out vec4 outColor;const vec3 LUMA=vec3(0.2126,0.7152,0.0722);const int GRID=16;void main(){vec4 box=uBoxes[int(gl_FragCoord.x)-uOffset];vec2 size=box.zw-box.xy;float sum=0.0;float squares=0.0;float bright=0.0;float detail=0.0;vec2 invViewport=1.0/uViewport;vec2 offset=1.5*invViewport;vec2 baseUv=box.xy*invViewport;vec2 stepUv=size/float(GRID)*invViewport;for(int y=0;y<GRID;y+=1){for(int x=0;x<GRID;x+=1){vec2 cell=vec2(float(x),float(y));vec2 jitter=fract(sin(vec2(dot(cell,vec2(12.9898,78.233)),dot(cell,vec2(39.3468,11.135))))*43758.5453);vec2 uv=baseUv+(cell+jitter)*stepUv;float l=dot(texture(uBackdrop,uv).rgb,LUMA);float across=dot(texture(uBackdrop,uv+vec2(offset.x,0.0)).rgb,LUMA);float down=dot(texture(uBackdrop,uv+vec2(0.0,offset.y)).rgb,LUMA);detail+=abs(across-l)+abs(down-l);sum+=l;squares+=l*l;bright+=step(0.6,l);}}float n=float(GRID*GRID);float mean=sum/n;float deviation=sqrt(max(squares/n-mean*mean,0.0));outColor=vec4(mean,min(deviation*2.0,1.0),bright/n,min(detail/n*2.0,1.0));}\n`,Ce=class n{gl;program;u;target;idle=[];pending=[];ids=[];queued=[];boxes=/* @__PURE__ */ new Float32Array(256);bytes=/* @__PURE__ */ new Uint8Array(256);waiting=/* @__PURE__ */ new Map;gathering=!1;readAt=-1/0;static begin(t){return e(t,`measure`,L,Se)}constructor(e,r){this.gl=e,this.program=t(e,r??n.begin(e)),this.u=i(e,this.program,[`uBackdrop`,`uViewport`,`uBoxes`,`uOffset`]),e.useProgram(this.program),e.uniform1i(this.u.uBackdrop,0),this.target=a(e,64,1);for(let t=0;t<3;t+=1){let t=e.createBuffer();e.bindBuffer(e.PIXEL_PACK_BUFFER,t),e.bufferData(e.PIXEL_PACK_BUFFER,256,e.STREAM_READ),this.idle.push({buffer:t,sync:null,ids:[]})}e.bindBuffer(e.PIXEL_PACK_BUFFER,null)}get busy(){return this.pending.length>0||this.waiting.size>0}nextPollMs(e){if(this.pending.length>0)return e;if(this.waiting.size>0&&this.idle.length>0){let t=120-(performance.now()-this.readAt);return Math.max(e,Math.ceil(t))}return-1}measure(e,t,n,r){if(!(n[2]-n[0]<1||n[3]-n[1]<1)){if(!this.gathering){if(performance.now()-this.readAt<120||this.idle.length===0){this.waiting.set(e,{backdrop:t,box:n,viewport:r});return}this.gathering=!0}this.ids.length>=64?this.waiting.set(e,{backdrop:t,box:n,viewport:r}):(this.waiting.delete(e),this.ids.push(e),this.queued.push({backdrop:t,box:n,viewport:r}))}}forget(){this.waiting.clear(),this.queued.length=0,this.ids=[],this.gathering=!1}flush(){if(this.gathering=!1,!this.ids.length)return;this.readAt=performance.now();let e=this.idle.pop();if(!e){this.ids=[],this.queued.length=0;return}let t=this.gl;this.draw(),t.bindFramebuffer(t.FRAMEBUFFER,this.target.framebuffer),t.bindBuffer(t.PIXEL_PACK_BUFFER,e.buffer),t.readPixels(0,0,64,1,t.RGBA,t.UNSIGNED_BYTE,0),t.bindBuffer(t.PIXEL_PACK_BUFFER,null),e.sync=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0),e.ids=this.ids,this.ids=[],this.pending.push(e),t.flush()}draw(){let e=this.gl,t=this.queued;e.bindFramebuffer(e.FRAMEBUFFER,this.target.framebuffer),e.viewport(0,0,64,1),e.enable(e.SCISSOR_TEST),e.disable(e.BLEND),e.useProgram(this.program),e.activeTexture(e.TEXTURE0);for(let n=0;n<t.length;){let r=t[n],i=n+1;for(;i<t.length;){let e=t[i];if(e.backdrop!==r.backdrop||e.viewport.width!==r.viewport.width||e.viewport.height!==r.viewport.height)break;i+=1}let a=i-n;for(let e=0;e<a;e+=1){let r=t[n+e].box,i=e*4;this.boxes[i]=r[0],this.boxes[i+1]=r[1],this.boxes[i+2]=r[2],this.boxes[i+3]=r[3]}e.scissor(n,0,a,1),e.bindTexture(e.TEXTURE_2D,r.backdrop),e.uniform2f(this.u.uViewport,r.viewport.width,r.viewport.height),e.uniform1i(this.u.uOffset,n),e.uniform4fv(this.u.uBoxes,this.boxes,0,a*4),e.drawArrays(e.TRIANGLES,0,3),n=i}t.length=0}collect(){let e=this.gl;if(e.isContextLost())return[];if(this.waiting.size>0&&this.idle.length>0&&performance.now()-this.readAt>=120){let e=[...this.waiting];this.waiting.clear();for(let[t,{backdrop:n,box:r,viewport:i}]of e)this.measure(t,n,r,i);this.flush()}let t=[],n=this.bytes;for(;this.pending.length&&!e.isContextLost();){let r=this.pending[0],i=r.sync;if(i&&e.getSyncParameter(i,e.SYNC_STATUS)!==e.SIGNALED)break;this.pending.shift(),i&&e.deleteSync(i),r.sync=null,e.bindBuffer(e.PIXEL_PACK_BUFFER,r.buffer),e.getBufferSubData(e.PIXEL_PACK_BUFFER,0,n),e.bindBuffer(e.PIXEL_PACK_BUFFER,null),r.ids.forEach((e,r)=>{t.push({id:e,luma:(n[r*4]??0)/255,contrast:(n[r*4+1]??0)/255,bright:(n[r*4+2]??0)/255,detail:(n[r*4+3]??0)/255})}),r.ids=[],this.idle.push(r)}return t}dispose(){let e=this.gl;for(let t of[...this.idle,...this.pending])t.sync&&e.deleteSync(t.sync),e.deleteBuffer(t.buffer);this.idle.length=0,this.pending.length=0,o(e,this.target),e.deleteProgram(this.program)}},we=`#version 300 es\nprecision highp float;precision highp int;in vec2 vPoint;flat in vec4 vRect;flat in vec4 vRadii;flat in vec4 vPaint;flat in vec4 vExtra;flat in vec4 vInk;flat in int vKind;flat in int vClip;flat in float vOpacity;flat in float vPixel;flat in vec2 vBase;uniform highp sampler2D uScroll;uniform highp sampler2D uClips;uniform sampler2D uPage;out vec4 outColor;float roundedBox(vec2 p,vec2 halfSize,vec4 radii){float radius=p.x<0.0?(p.y<0.0?radii.x:radii.w):(p.y<0.0?radii.y:radii.z);radius=min(radius,min(halfSize.x,halfSize.y));vec2 q=abs(p)-halfSize+radius;return length(max(q,0.0))+min(max(q.x,q.y),0.0)-radius;}float cover(float d){return clamp(0.5-d/vPixel,0.0,1.0);}float gaussianEdge(float x){float a=abs(x)*0.70710678;float t=1.0+a*(0.278393+a*(0.230389+a*(0.000972+a*0.078108)));float e=1.0-1.0/(t*t*t*t);return 0.5*(1.0+sign(x)*e);}vec2 scrollOffset(int index){return texelFetch(uScroll,ivec2(index%1024,index/1024),0).xy;}float clipCoverage(vec2 p){float amount=1.0;int index=vClip;for(int depth=0;depth<8;depth+=1){if(index<0)break;ivec2 at=ivec2((index%256)*3,index/256);vec4 rect=texelFetch(uClips,at,0);vec4 radii=texelFetch(uClips,at+ivec2(1,0),0);vec4 link=texelFetch(uClips,at+ivec2(2,0),0);vec2 shift=scrollOffset(int(link.x+0.5))-vBase;amount*=cover(roundedBox(p-rect.xy-shift-rect.zw*0.5,rect.zw*0.5,radii));if(amount<=0.0)return 0.0;index=int(link.y+(link.y<0.0?-0.5:0.5));}return amount;}void main(){vec2 halfSize=vRect.zw*0.5;vec2 p=vPoint-vRect.xy-halfSize;vec4 color;if(vKind==1){vec2 along=clamp((vPoint-vRect.xy)/max(vRect.zw,vec2(1e-4)),0.0,1.0);vec2 low=min(vPaint.xy,vPaint.zw)+vExtra.xy*0.5;vec2 high=max(vPaint.xy,vPaint.zw)-vExtra.xy*0.5;vec2 uv=clamp(mix(vPaint.xy,vPaint.zw,along),low,high);color=texture(uPage,uv);if(max(max(vRadii.x,vRadii.y),max(vRadii.z,vRadii.w))>0.0)color*=cover(roundedBox(p,halfSize,vRadii));}else if(vKind==2){float outer=cover(roundedBox(p,halfSize,vRadii));float spread=vExtra.y;vec4 radii=vec4(vRadii.x>0.0?max(vRadii.x+spread,0.0):0.0,vRadii.y>0.0?max(vRadii.y+spread,0.0):0.0,vRadii.z>0.0?max(vRadii.z+spread,0.0):0.0,vRadii.w>0.0?max(vRadii.w+spread,0.0):0.0);float d=roundedBox(p-vExtra.zw,max(halfSize+spread,vec2(0.0)),radii);float shade=vExtra.x>0.0?1.0-gaussianEdge(d/vExtra.x):cover(d);color=vInk*shade*(1.0-outer);}else{float outer=cover(roundedBox(p,halfSize,vRadii));vec4 border=vExtra;vec4 fill=vPaint*outer;if(max(max(border.x,border.y),max(border.z,border.w))>0.0){vec2 innerLow=vec2(border.w,border.x);vec2 innerSize=max(vRect.zw-vec2(border.y+border.w,border.x+border.z),vec2(0.0));vec4 innerRadii=max(vRadii-vec4(max(border.w,border.x),max(border.x,border.y),max(border.y,border.z),max(border.z,border.w)),vec4(0.0));float inner=innerSize.x>0.0&&innerSize.y>0.0?cover(roundedBox(vPoint-vRect.xy-innerLow-innerSize*0.5,innerSize*0.5,innerRadii)):0.0;vec4 ring=vInk*max(outer-inner,0.0);color=ring+fill*(1.0-ring.a);}else{color=fill;}}float clipped=vClip>=0?clipCoverage(vPoint):1.0;outColor=color*(vOpacity*clipped);}\n`,Te=`#version 300 es\nprecision highp float;precision highp int;layout(location=0)in vec4 aRect;layout(location=1)in vec4 aRadii;layout(location=2)in vec4 aPaint;layout(location=3)in vec4 aExtra;layout(location=4)in vec4 aInk;layout(location=5)in vec4 aMeta;layout(location=6)in vec4 aAnchor;layout(location=7)in vec4 aOwner;uniform highp sampler2D uScroll;uniform highp sampler2D uOwners;uniform highp sampler2D uClips;uniform int uSpace;uniform vec2 uLocalOrigin;uniform float uScale;uniform vec2 uTarget;uniform vec4 uCull;uniform int uOnly;out vec2 vPoint;flat out vec4 vRect;flat out vec4 vRadii;flat out vec4 vPaint;flat out vec4 vExtra;flat out vec4 vInk;flat out int vKind;flat out int vClip;flat out float vOpacity;flat out float vPixel;flat out vec2 vBase;vec3 scrollerAt(int index){return texelFetch(uScroll,ivec2(index%1024,index/1024),0).xyz;}int clipChain(int first,vec2 base,vec2 low,vec2 high,float margin){int index=first;int start=first;bool peeling=true;for(int depth=0;depth<8;depth+=1){if(index<0)return start;ivec2 at=ivec2((index%256)*3,index/256);vec4 rect=texelFetch(uClips,at,0);vec4 radii=texelFetch(uClips,at+ivec2(1,0),0);vec4 link=texelFetch(uClips,at+ivec2(2,0),0);vec2 cMin=rect.xy+scrollerAt(int(link.x+0.5)).xy-base;vec2 cMax=cMin+rect.zw;if(high.x<=cMin.x-margin||high.y<=cMin.y-margin||low.x>=cMax.x+margin||low.y>=cMax.y+margin)return-2;int next=int(link.y+(link.y<0.0?-0.5:0.5));vec2 inLow=cMin+margin;vec2 inHigh=cMax-margin;bool inside=low.x>=inLow.x&&low.y>=inLow.y&&high.x<=inHigh.x&&high.y<=inHigh.y&& !(low.x<inLow.x+radii.x&&low.y<inLow.y+radii.x)&& !(high.x>inHigh.x-radii.y&&low.y<inLow.y+radii.y)&& !(high.x>inHigh.x-radii.z&&high.y>inHigh.y-radii.z)&& !(low.x<inLow.x+radii.w&&high.y>inHigh.y-radii.w);if(peeling&&inside)start=next;else peeling=false;index=next;}return index<0?start:first;}void main(){int kind=int(aMeta.x+0.5);int slot=int(aOwner.x+0.5);vec4 now=slot>0?texelFetch(uOwners,ivec2(0,slot),0):vec4(0.0,0.0,1.0,1.0);vec2 base=slot>0?texelFetch(uOwners,ivec2(1,slot),0).xy:vec2(0.0);vec3 scroller=scrollerAt(int(aMeta.z+0.5));vec2 shift=scroller.xy-base;vec4 rect=vec4(aRect.xy+shift,aRect.zw);vec2 scale=vec2(1.0);vec2 offset=vec2(0.0);if(slot>0){vec2 anchorScale=max(aAnchor.zw,vec2(1e-4));if(uSpace==1){scale=1.0/anchorScale;offset=uLocalOrigin-aAnchor.xy*scale;}else{scale=now.zw/anchorScale;offset=now.xy-aAnchor.xy*scale;}}else if(uSpace==1){offset=uLocalOrigin;}float pixel=1.0/(uScale*min(scale.x,scale.y));float grow=0.0;if(kind==0)grow=pixel;if(kind==2)grow=aExtra.y+3.0*aExtra.x+max(abs(aExtra.z),abs(aExtra.w))+pixel;vec2 corner=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vec2 origin=rect.xy-grow;vec2 span=rect.zw+2.0*grow;vec2 point=origin+corner*span;vec2 low=(origin*scale+offset)*uScale;vec2 high=((origin+span)*scale+offset)*uScale;bool outside=high.x<=uCull.x||high.y<=uCull.y||low.x>=uCull.z||low.y>=uCull.w||aMeta.w<=0.0;if(uOnly==1&&(slot>0||scroller.z<0.5))outside=true;int clip=int(aMeta.y+(aMeta.y<0.0?-0.5:0.5));if(!outside&&clip>=0){clip=clipChain(clip,base,origin,origin+span,2.0*pixel+0.0625);if(clip== -2)outside=true;}vec2 target=(point*scale+offset)*uScale;gl_Position=outside?vec4(2.0,2.0,2.0,1.0):vec4(target/uTarget*2.0-1.0,0.0,1.0);vPoint=point;vRect=rect;vRadii=aRadii;vPaint=aPaint;vExtra=aExtra;vInk=aInk;vKind=kind;vClip=clip;vOpacity=aMeta.w;vPixel=pixel;vBase=base;}\n`;const Ee=[`uScroll`,`uOwners`,`uClips`,`uPage`,`uSpace`,`uLocalOrigin`,`uScale`,`uTarget`,`uCull`,`uOnly`];var De=class n{gl;program;u;vaos=/* @__PURE__ */ new Map;buffer;scroll;scrollOnly;owners;clips;empty;groups=/* @__PURE__ */ new Map;clipVersion=-1;frameScroll=/* @__PURE__ */ new Float32Array(4);frameScrollVersion=NaN;uploadedScrollVersion=NaN;frameOwners=null;ownersStale=!1;static begin(t){return e(t,`item`,Te,we)}constructor(e,r){this.gl=e,this.program=t(e,r??n.begin(e)),this.u=i(e,this.program,Ee),this.buffer=e.createBuffer(),this.scroll=new c(e,1024),this.scrollOnly=new c(e,1024),this.owners=new c(e,2),this.clips=new c(e,768),this.empty=e.createTexture(),e.bindTexture(e.TEXTURE_2D,this.empty),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,/* @__PURE__ */ new Uint8Array(4)),e.useProgram(this.program),e.uniform1i(this.u.uScroll,4),e.uniform1i(this.u.uOwners,5),e.uniform1i(this.u.uClips,6),e.uniform1i(this.u.uPage,7),this.scroll.upload(/* @__PURE__ */ new Float32Array(4),1),this.scrollOnly.upload(/* @__PURE__ */ new Float32Array(4),1),this.owners.upload(/* @__PURE__ */ new Float32Array(8),2),this.clips.upload(/* @__PURE__ */ new Float32Array(12),3)}clearVaos(){let e=this.gl;for(let t of this.vaos.values())e.deleteVertexArray(t);this.vaos.clear()}vaoFor(e){let t=this.vaos.get(e);if(t)return t;let n=this.gl,r=n.createVertexArray();n.bindVertexArray(r),n.bindBuffer(n.ARRAY_BUFFER,this.buffer);for(let t=0;t<8;t+=1)n.enableVertexAttribArray(t),n.vertexAttribDivisor(t,1),n.vertexAttribPointer(t,4,n.FLOAT,!1,128,e*128+t*16);return this.vaos.set(e,r),r}sync(e,t,n){let r=this.gl,{data:i,groups:a,rebuilt:o}=e.instances(t);if(o&&(r.bindBuffer(r.ARRAY_BUFFER,this.buffer),r.bufferData(r.ARRAY_BUFFER,i.byteLength?i:/* @__PURE__ */ new Float32Array(32),r.STATIC_DRAW),this.clearVaos(),this.groups=a),o||n!==this.clipVersion){let t=e.clipData();this.clips.upload(t.data,Math.max(1,t.count)*3),this.clipVersion=n}}setFrame(e,t,n){this.frameScroll=e,this.frameScrollVersion=t,this.frameOwners=n,this.ownersStale=!0}hasItems(e){return(this.groups.get(e)?.count??0)>0}paint(e,t,n,r){let i=this.groups.get(e);if(!i||i.count===0||!this.beginPaint(e!==0,t,n))return;let a=this.gl,o=null;for(let e of i.runs){let t=(e.page>=0?r.texture(e.page):null)??this.empty;t!==o&&(this.bind(7,t),o=t),a.bindVertexArray(this.vaoFor(e.start)),a.drawArraysInstanced(a.TRIANGLE_STRIP,0,4,e.count)}a.bindVertexArray(null),a.disable(a.BLEND)}paintMany(e,t,n,r){if(!e.length||!this.beginPaint(!0,t,n))return;let i=this.gl,a=null;for(let t=0;t<e.length;t+=1){let n=this.groups.get(e[t]);if(n&&n.count!==0)for(let e of n.runs){let t=(e.page>=0?r.texture(e.page):null)??this.empty;t!==a&&(this.bind(7,t),a=t),i.bindVertexArray(this.vaoFor(e.start)),i.drawArraysInstanced(i.TRIANGLE_STRIP,0,4,e.count)}}i.bindVertexArray(null),i.disable(i.BLEND)}dispose(){let e=this.gl;this.clearVaos(),e.deleteBuffer(this.buffer),e.deleteTexture(this.empty),this.scroll.dispose(),this.scrollOnly.dispose(),this.owners.dispose(),this.clips.dispose(),e.deleteProgram(this.program)}beginPaint(e,t,n){let r=this.gl,[i,a,o,s]=n.region;if(o<=i||s<=a)return!1;if(!n.only&&this.uploadedScrollVersion!==this.frameScrollVersion){let e=this.frameScroll;this.scroll.upload(e,Math.max(1,e.length/4)),this.uploadedScrollVersion=this.frameScrollVersion}if(e&&this.ownersStale&&this.frameOwners){let e=this.frameOwners();this.owners.upload(e,Math.max(2,e.length/4)),this.ownersStale=!1}r.bindFramebuffer(r.FRAMEBUFFER,t.framebuffer),r.viewport(0,0,t.width,t.height),r.enable(r.SCISSOR_TEST),r.scissor(i,a,o-i,s-a),r.enable(r.BLEND),r.blendFunc(r.ONE,r.ONE_MINUS_SRC_ALPHA),r.useProgram(this.program);let c=this.u;return r.uniform1i(c.uSpace,n.space),r.uniform2f(c.uLocalOrigin,n.localOrigin[0],n.localOrigin[1]),r.uniform1f(c.uScale,n.scale),r.uniform2f(c.uTarget,t.width,t.height),r.uniform4f(c.uCull,i,a,o,s),r.uniform1i(c.uOnly,+!!n.only),n.only?(this.scrollOnly.upload(n.only,Math.max(1,n.only.length/4)),this.bind(4,this.scrollOnly.texture)):this.bind(4,this.scroll.texture),this.bind(5,this.owners.texture),this.bind(6,this.clips.texture),!0}bind(e,t){let n=this.gl;n.activeTexture(n.TEXTURE0+e),n.bindTexture(n.TEXTURE_2D,t)}},Oe=class{canvas;gl;desynchronized;list=new A;atlas;gpu;slots=/* @__PURE__ */ new Map;kept=/* @__PURE__ */ new Map;facts=/* @__PURE__ */ new Map;page={target:null,signature:``,valid:[],usedAt:0};layers=[];sceneWidth=0;sceneHeight=0;scrollVersion=0;lastOffsets=/* @__PURE__ */ new Float32Array;frameIndex=0;compactedAt=-1/0;recentWidths=/* @__PURE__ */ new Float64Array(60);recentHeights=/* @__PURE__ */ new Float64Array(60);recentCount=0;recentNext=0;maxTexture;maxCanvas;planned=/* @__PURE__ */ new Set;regions=/* @__PURE__ */ new Map;spots=/* @__PURE__ */ new Map;frostNeed=/* @__PURE__ */ new Map;frosts=/* @__PURE__ */ new Map;copies=[];jobs=[];sortedJobs=[];textureOrder=/* @__PURE__ */ new Map;ownerById=/* @__PURE__ */ new Map;ownerBuf=/* @__PURE__ */ new Float32Array;constructor(e,t,n){this.canvas=e,this.gl=t,this.desynchronized=n,this.atlas=new f(t),this.maxTexture=t.getParameter(t.MAX_TEXTURE_SIZE);let r=t.getParameter(t.MAX_VIEWPORT_DIMS);this.maxCanvas=Math.min(this.maxTexture,r[0]??4096,r[1]??4096,8192),this.gpu=this.createGpu()}attach(e){this.detach(e);this.slots.set(e,{id:e,signatureLo:NaN,signatureHi:NaN,labels:null,labelSignature:``,shown:null,compositeOp:`source-over`})}detach(e){this.kept.delete(e),this.facts.delete(e);let t=this.slots.get(e);t&&(o(this.gl,t.labels),this.slots.delete(e))}complete(e){let t=e.surfaces,n=0;for(let e of t){let t=this.kept.get(e.id),r=e.material??t?.material,i=e.shapes??t?.shapes;!r||!i?n+=1:(t?(t.material=r,t.shapes=i):this.kept.set(e.id,{material:r,shapes:i}),e.material=r,e.shapes=i)}let r=n?e.surfaces.filter(e=>e.material&&e.shapes):e.surfaces;return{...e,surfaces:r}}display(e){this.list.apply(e,this.atlas);let t=performance.now();t-this.compactedAt>1e3&&this.atlas.compact()&&(this.compactedAt=t);for(let e of this.atlas.dropped)console.warn(`liquid-glass: bitmap ${e} does not fit the texture atlas and is not drawn`);this.atlas.dropped.clear()}lose(){this.gpu=null}restore(e){this.gl=e,this.atlas.restore(e),this.list.invalidate(),this.page={target:null,signature:``,valid:[],usedAt:0},this.layers=[],this.sceneWidth=0,this.sceneHeight=0;for(let e of this.slots.values())Ne(e),e.labels=null,e.labelSignature=``;this.gpu=this.createGpu()}get measuring(){return this.gpu?.meter.busy??!1}nextReadingPollMs(e){return this.gpu?.meter.nextPollMs(e)??-1}readings(){let e=this.gpu;return!e||this.gl.isContextLost()?[]:e.meter.collect()}get lost(){return this.gpu===null||this.gl.isContextLost()}render(e){let t={underlay:0,frost:0,glass:0,copy:0,surfaces:0,partial:0,pixels:0},n=this.gpu;if(!n||this.gl.isContextLost())return t;let r=this.gl;this.frameIndex+=1,n.frost.beginFrame();let{width:i,height:a,dpr:o}=e.viewport;if(i<=0||a<=0)return t;let s=Math.min(o,this.maxTexture/i,this.maxTexture/a),c=Math.max(1,Math.round(i*s)),l=Math.max(1,Math.round(a*s));(c!==this.sceneWidth||l!==this.sceneHeight)&&this.resizeScene(c,l);let u=[0,0,i,a],d=performance.now(),f={width:i,height:a},p=this.list.scrollOffsets(e.scroll);et(p,this.lastOffsets)||(this.scrollVersion+=1,this.lastOffsets.length!==p.length&&(this.lastOffsets=new Float32Array(p.length)),this.lastOffsets.set(p));let m=this.lastOffsets;this.list.assignAnchors(e.surfaces,m),this.list.assignAnchors(e.offscreen,m);let g=[],y=this.planned;y.clear();for(let t of e.surfaces){if(!this.slots.get(t.id))continue;let e=ke(t,this.factsFor(t),u,o);h(e.footprint)&&h(e.paint)||(g.push(e),y.add(t.id))}for(let[e,t]of this.slots)y.has(e)||Ne(t);g.sort((e,t)=>e.surface.rank-t.surface.rank||e.surface.id-t.surface.id);for(let e of g){let{material:t,shapes:n}=e.facts;V.begin(),qe(V,e.surface,n.lo,n.hi,t.lo,t.hi),V.exact(this.list.ownerVersion(e.surface.id)),V.exact(this.scrollVersion),V.finish(),e.selfLo=V.lo,e.selfHi=V.hi}let b=[];g.forEach((e,t)=>{let n=0;for(let r=0;r<t;r+=1){let t=g[r];!t||t.surface.rank>=e.surface.rank||t.level<n||(v(t.footprint,e.paint)||v(e.footprint,t.paint))&&(n=t.level+1)}e.level=n,(b[n]??=[]).push(e)});let x=b.map(()=>[]);for(let e=b.length-1;e>=0;--e){let t=x[e+1]??[];for(let n of b[e]??[])t=w(t,_(n.paint,u));x[e]=t}let S=[];for(let e=0;e<b.length;e+=1){let t=S[e-1];if(!t){V.begin(),V.exact(this.list.pageVersion),V.exact(this.scrollVersion),V.exact(c),V.exact(l),V.finish(),S.push({key:`page`,signature:`${this.list.pageVersion}:${this.scrollVersion}:${c}x${l}`,lo:V.lo,hi:V.hi,layer:this.page});continue}let n=b[e-1]??[],r=x[e]??[];if(!n.some(e=>r.some(t=>v(e.footprint,t)))){S.push(t);continue}let i=this.layers[e]??={target:null,signature:``,valid:[],usedAt:0};V.begin(),V.pair(t.lo,t.hi);for(let e of n)Ve(e.footprint,i.valid,r)&&V.pair(e.selfLo,e.selfHi);V.finish(),S.push({key:`layer${e}`,signature:`${V.lo}:${V.hi}`,lo:V.lo,hi:V.hi,layer:i})}let C=this.frostNeed;C.clear();for(let e of g){let t=S[e.level];if(!t||e.sigma<=0)continue;let n=Qe(t,e.sigma,e.gamma),r=C.get(n);r?r.push(e.read):C.set(n,[e.read])}for(let e of g){V.begin(),V.exact(this.list.pageStamp(e.paint,this.lastOffsets));for(let t of g){if(t===e)break;t.surface.rank<e.surface.rank&&v(t.footprint,e.paint)&&V.pair(t.lo,t.hi)}V.finish();let t=V.lo,n=V.hi,r=e.surface.screen;V.begin(),V.pair(t,n),V.exact(r.x),V.exact(r.y),V.exact(r.width),V.exact(r.height),V.exact(this.scrollVersion),V.exact(this.sceneWidth),V.exact(this.sceneHeight),V.finish(),e.backdropLo=V.lo,e.backdropHi=V.hi,V.begin(),V.pair(t,n),V.pair(e.selfLo,e.selfHi),V.exact(e.dpr),V.exact(this.sceneWidth),V.exact(this.sceneHeight),V.finish(),e.lo=V.lo,e.hi=V.hi}let T=g.filter(e=>{let t=this.slots.get(e.surface.id);return t?h(e.footprint)?(Ne(t),!1):t.signatureLo!==e.lo||t.signatureHi!==e.hi:!1}),E=this.regions;E.clear();let D=[];for(let e of T){let t=this.slots.get(e.surface.id);if(!t)continue;let n=this.changedRegion(e,t);h(n)?(t.signatureLo=e.lo,t.signatureHi=e.hi):(E.set(e,n),D.push(e))}if(t.surfaces=D.length,!D.length)return this.sweep(n),t;n.painter.sync(this.list,this.atlas,this.list.clipVersion),n.painter.setFrame(m,this.scrollVersion,()=>this.ownerTable(e.surfaces,m));let O=this.place(D,E),k=new nt(this.canvas.width,this.canvas.height),A=this.frosts;A.clear();let j=(e,r)=>{if(e.sigma<=0)return null;let i=Qe(r,e.sigma,e.gamma),a=A.get(i);if(!a){let o=performance.now(),s=r.layer.target;if(!s)return null;a=n.frost.ensure(r.key,{target:s,signature:r.signature,valid:r.layer.valid},e.sigma,e.gamma,C.get(i)??[e.read],f),A.set(i,a),t.frost+=performance.now()-o}return a},M=this.copies;M.length=0;let N=this.jobs;N.length=0,this.textureOrder.clear();let P=D.reduce((e,t)=>Math.max(e,t.level),-1);for(let e=0;e<=P;e+=1){let r=S[e],i=b[e];if(r&&i){d=performance.now(),e===0?this.ensurePage(n,r,x[0]??[],s,u):r.key!==S[e-1]?.key&&this.ensureLayer(n,r,S[e-1],b[e-1]??[],x[e]??[],s,u,f,j),r.layer.usedAt=this.frameIndex,t.underlay+=performance.now()-d;for(let e of i){let i=E.get(e),a=this.slots.get(e.surface.id);if(!i||!a)continue;let o=r.layer.target;if(!o)continue;let c=i[2]-i[0],l=i[3]-i[1];(c!==e.width||l!==e.height)&&(t.partial+=1),t.pixels+=c*l;let u=j(e,r);d=performance.now();let p=O.get(e)??k.place(c,l);if(p||=(this.drawJobs(n,N,f),N.length=0,t.copy+=this.copy(M),M.length=0,k.reset(),k.place(c,l)),!p)continue;let m=this.labelsFor(n,e,a,s),h=[p[0]-i[0],p[1]-i[1]];N.push({plan:e,x:h[0],y:h[1],region:i,backdrop:o,frost:u,labels:m,backdropKey:this.textureKey(o.texture),frostKey:u?this.textureKey(u.texture):-1}),a.signatureLo=e.lo,a.signatureHi=e.hi,M.push({slot:a,x:p[0],y:p[1],width:c,height:l,dx:i[0],dy:i[1],canvasWidth:e.width,canvasHeight:e.height}),t.glass+=performance.now()-d}}}return this.drawJobs(n,N,f),r.disable(r.SCISSOR_TEST),t.copy+=this.copy(M),n.meter.flush(),r.disable(r.SCISSOR_TEST),this.sweep(n),t}dispose(){let e=this.gl;this.gpu&&(this.gpu.painter.dispose(),this.gpu.frost.dispose(),this.gpu.glass.dispose(),this.gpu.meter.dispose()),o(e,this.page.target);for(let t of this.layers)o(e,t?.target);for(let t of this.slots.values())o(e,t.labels);this.atlas.dispose(),this.slots.clear(),e.getExtension(`WEBGL_lose_context`)?.loseContext()}createGpu(){let e=this.gl,t=De.begin(e),r=ne.begin(e),i=xe.begin(e),a=Ce.begin(e),o=null,s=null,c=null;try{o=new De(e,t),s=new ne(e,r),c=new xe(e,i);let n=new Ce(e,a);return{painter:o,frost:s,glass:c,meter:n}}catch(l){throw o?o.dispose():n(e,t),s?s.dispose():(n(e,r.down),n(e,r.blur)),c?c.dispose():(n(e,i.body),n(e,i.extended)),n(e,a),l}}resizeScene(e,t){this.gpu?.meter.forget(),o(this.gl,this.page.target);for(let e of this.layers)o(this.gl,e?.target);this.page={target:null,signature:``,valid:[],usedAt:0},this.layers=[],this.sceneWidth=e,this.sceneHeight=t}factsFor(e){let t=this.facts.get(e.id);if(t&&t.material.material===e.material&&t.shapes.shapes===e.shapes)return t;let n=t&&t.material.material===e.material?t.material:je(e.material),r=t&&t.shapes.shapes===e.shapes?t.shapes:Me(e),i=t!==void 0&&t.shapes===r&&t.material.shadowReach===n.shadowReach,a={material:n,shapes:r,draw:i?t.draw:Le(r.set,n.shadowReach),boxes:i?t.boxes:Ie(r.set,n.shadowReach)};return this.facts.set(e.id,a),a}textureKey(e){let t=this.textureOrder.get(e);return t===void 0&&(t=this.textureOrder.size,this.textureOrder.set(e,t)),t}ownerTable(e,t){let n=this.list.ownerSlots(),r=Math.max(1,n.size)*8;this.ownerBuf.length===r?this.ownerBuf.fill(0):this.ownerBuf=new Float32Array(r);let i=this.ownerBuf,a=this.ownerById;a.clear();for(let t of e)a.set(t.id,t);for(let[e,r]of n){if(e===0)continue;let n=a.get(e),o=this.list.ownerBaseScroller(e),s=r*8;if(n){let[e,t]=j(n);i[s]=n.screen.x,i[s+1]=n.screen.y,i[s+2]=e,i[s+3]=t}else i[s+2]=1,i[s+3]=1;i[s+4]=t[o*4]??0,i[s+5]=t[o*4+1]??0}return a.clear(),i}changedRegion(e,t){let n=e.surface,r=e.set,{material:i,boxes:a}=e.facts,o=e.facts.shapes.hashes,s=[0,0,e.width,e.height],c=r.shapes.length;V.begin(),V.exact(e.width),V.exact(e.height),V.exact(e.dpr),V.exact(n.bleed.length);for(let e of n.bleed)V.exact(e);V.exact(n.size.width),V.exact(n.size.height),V.pair(i.wholeLo,i.wholeHi),V.flag(n.opacity>0),V.flag(n.labelsInGlass),n.labelsInGlass&&(V.exact(this.list.ownerVersion(n.id)),V.exact(this.scrollVersion)),V.exact(r.bodyEnd),V.exact(r.lensEnd),V.exact(c),V.finish();let l=V.lo,u=V.hi;V.begin(),V.pair(e.backdropLo,e.backdropHi),V.pair(i.lo,i.hi),V.finish();let d=V.lo,f=V.hi,p=t.shown;if(t.shown={wholeLo:l,wholeHi:u,insideLo:d,insideHi:f,shapes:o,boxes:a},!p||p.wholeLo!==l||p.wholeHi!==u)return s;let _=p.insideLo!==d||p.insideHi!==f?e.facts.shapes.inside:m;if(p.shapes!==o||p.boxes!==a)for(let e=0;e<c;e+=1)(o[e*2]!==p.shapes[e*2]||o[e*2+1]!==p.shapes[e*2+1])&&(_=g(_,g(a[e]??m,p.boxes[e]??m)));if(h(_))return m;for(let e=!0;e;){e=!1;for(let t=r.bodyEnd;t<r.lensEnd;t+=1){let n=a[t];n&&!y(_,n)&&v(_,n)&&(_=g(_,n),e=!0)}}let[x,,,C]=n.bleed,w=S(b([_[0]+C,_[1]+x,_[2]+C,_[3]+x],1/e.dpr),e.dpr,e.width,e.height);return ze(w)>.7*ze(s)?s:w}ensurePage(e,t,n,r,i){let o=t.layer,s=o.signature===t.signature&&o.target!==null,c=s?n.filter(e=>!E(o.valid,e)):n;if(!c.length)return;let l=this.gl;o.target??=a(l,this.sceneWidth,this.sceneHeight);let u=[],[d,f,p,m]=this.list.backdrop;for(let t of c){let n=S(_(b(t,64),i),r,this.sceneWidth,this.sceneHeight);h(n)||(l.bindFramebuffer(l.FRAMEBUFFER,o.target.framebuffer),l.viewport(0,0,this.sceneWidth,this.sceneHeight),l.enable(l.SCISSOR_TEST),l.scissor(n[0],n[1],n[2]-n[0],n[3]-n[1]),l.clearColor(d*m,f*m,p*m,m),l.clear(l.COLOR_BUFFER_BIT),e.painter.paint(0,o.target,{space:0,localOrigin:[0,0],scale:r,region:n},this.atlas),u.push($e(n,r)))}o.valid=D(s?o.valid:[],u),o.signature=t.signature}ensureLayer(e,t,n,r,i,o,s,c,l){let u=t.layer,d=n?.layer.target;if(!n||!d)return;let f=u.signature===t.signature&&u.target!==null,p=f?i.filter(e=>!E(u.valid,e)):i;if(!p.length)return;let m=this.gl,g=u.target??=a(m,this.sceneWidth,this.sceneHeight),y=[],x=[];for(let e of p){let t=_(_(b(e,64),T(n.layer.valid,e)),s),r=S(t,o,this.sceneWidth,this.sceneHeight);h(r)||x.push({region:t,pixels:r})}let C=[];for(let t of r){if(!x.some(({region:e})=>v(t.footprint,e)))continue;let r=this.slots.get(t.surface.id);C.push({plan:t,labels:r?this.labelsFor(e,t,r,o):null,frost:l(t,n)})}for(let{region:t,pixels:n}of x){m.disable(m.SCISSOR_TEST),m.bindFramebuffer(m.READ_FRAMEBUFFER,d.framebuffer),m.bindFramebuffer(m.DRAW_FRAMEBUFFER,g.framebuffer),m.blitFramebuffer(n[0],n[1],n[2],n[3],n[0],n[1],n[2],n[3],m.COLOR_BUFFER_BIT,m.NEAREST),m.bindFramebuffer(m.READ_FRAMEBUFFER,null),m.bindFramebuffer(m.DRAW_FRAMEBUFFER,null);let r=!0;for(let e=0;e<C.length&&r;e+=1){let n=C[e].plan.footprint;if(v(n,t))for(let i=e+1;i<C.length;i+=1){let e=C[i].plan.footprint;if(v(e,t)&&v(n,e)){r=!1;break}}}if(e.glass.beginBatch(),r){let r=[];for(let{plan:n,labels:i,frost:a}of C){if(!v(n.footprint,t))continue;let s=n.surface,[l,u]=n.scale;e.glass.draw({surface:s,set:n.set,framebuffer:g.framebuffer,targetWidth:this.sceneWidth,targetHeight:this.sceneHeight,scissor:S(_(n.footprint,t),o,this.sceneWidth,this.sceneHeight),fragToLocal:[1/(o*l),1/(o*u),-s.screen.x/l,-s.screen.y/u],pixel:1/(o*Math.min(l,u)),backdrop:d.texture,viewport:c,frost:a,labels:i,blend:!0,opacity:s.opacity,materialLo:n.facts.material.lo,materialHi:n.facts.material.hi}),!(s.labelsInGlass&&i)&&e.painter.hasItems(s.id)&&r.push(s.id)}e.glass.endBatch(),r.length&&e.painter.paintMany(r,g,{space:0,localOrigin:[0,0],scale:o,region:n},this.atlas)}else{for(let{plan:r,labels:i,frost:a}of C){if(!v(r.footprint,t))continue;let s=r.surface,[l,u]=r.scale;e.glass.draw({surface:s,set:r.set,framebuffer:g.framebuffer,targetWidth:this.sceneWidth,targetHeight:this.sceneHeight,scissor:S(_(r.footprint,t),o,this.sceneWidth,this.sceneHeight),fragToLocal:[1/(o*l),1/(o*u),-s.screen.x/l,-s.screen.y/u],pixel:1/(o*Math.min(l,u)),backdrop:d.texture,viewport:c,frost:a,labels:i,blend:!0,opacity:s.opacity,materialLo:r.facts.material.lo,materialHi:r.facts.material.hi}),!(s.labelsInGlass&&i)&&e.painter.hasItems(s.id)&&(e.glass.endBatch(),e.painter.paint(s.id,g,{space:0,localOrigin:[0,0],scale:o,region:n},this.atlas),e.glass.beginBatch())}e.glass.endBatch()}y.push($e(n,o))}u.valid=D(f?u.valid:[],y),u.signature=t.signature}labelsFor(e,t,n,r){let i=t.surface;if(!i.labelsInGlass||!e.painter.hasItems(i.id))return null;let s=this.gl,c=t.set.shapes[0]?.selectionColor&&t.dpr<2&&Math.max(t.width,t.height)*2<=this.maxTexture,l=t.dpr*(c?2:1),u=c?1:i.bleed[0],d=c?1:i.bleed[3],f=c?Math.ceil((i.size.width+2)*l):t.width,p=c?Math.ceil((i.size.height+2)*l):t.height;n.labels&&n.labels.width===f&&n.labels.height===p||(o(s,n.labels),n.labels=a(s,f,p),n.labelSignature=``);let m=`${this.list.ownerVersion(i.id)}:${this.scrollVersion}:${i.bleed.join(`,`)}:${l}:${r}`;return n.labelSignature!==m&&(s.bindFramebuffer(s.FRAMEBUFFER,n.labels.framebuffer),s.disable(s.SCISSOR_TEST),s.clearColor(0,0,0,0),s.clear(s.COLOR_BUFFER_BIT),e.painter.paint(i.id,n.labels,{space:1,localOrigin:[d,u],scale:l,region:[0,0,f,p]},this.atlas),n.labelSignature=m),{texture:n.labels.texture,map:[l/f,l/p,d*l/f,u*l/p]}}drawJobs(e,t,n){if(!t.length)return;let r=this.gl;r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,this.canvas.width,this.canvas.height),r.disable(r.SCISSOR_TEST),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT);let i=this.sortedJobs;i.length=0;for(let e of t)i.push(e);i.sort(Be),e.glass.beginBatch();for(let t of i)this.drawPlaceholder(e,t,n);e.glass.endBatch(),i.length=0;for(let{plan:r,backdrop:i}of t){let t=Re(r);h(t)||e.meter.measure(r.surface.id,i.texture,t,n)}}drawPlaceholder(e,{plan:t,x:n,y:r,region:i,backdrop:a,frost:o,labels:s},c){let l=t.surface,{width:u,height:d,dpr:f}=t,[p,m,g,v]=l.bleed,y=this.canvas.height;if(l.opacity<=0||t.set.shapes.length===0)return;let b=_(t.facts.draw,[-v,-p,l.size.width+m,l.size.height+g]),x=_(S([b[0]+v,b[1]+p,b[2]+v,b[3]+p],f,u,d),i);h(x)||e.glass.draw({surface:l,set:t.set,framebuffer:null,targetWidth:this.canvas.width,targetHeight:y,scissor:[n+x[0],y-r-x[3],n+x[2],y-r-x[1]],fragToLocal:[1/f,-1/f,-n/f-v,(y-r)/f-p],pixel:1/f,backdrop:a.texture,viewport:c,frost:o,labels:s,blend:!1,opacity:1,materialLo:t.facts.material.lo,materialHi:t.facts.material.hi})}copy(e){if(!e.length)return 0;let t=performance.now(),n=this.canvas.transferToImageBitmap();return rt.postMessage({type:`picture`,image:n,parts:e.map(({slot:e,...t})=>({...t,surface:e.id}))},[n]),performance.now()-t}place(e,t){let n=this.spots;if(n.clear(),!e.length)return n;let r=0,i=0,a=e.map(e=>{let n=t.get(e)??[0,0,e.width,e.height],a=n[2]-n[0],o=n[3]-n[1];return r+=a*o,i=Math.max(i,a),{plan:e,w:a,h:o}});a.sort((e,t)=>t.h-e.h||t.w-e.w);let o=(e,t)=>{n.clear();let r=new nt(e,t);for(let{plan:e,w:t,h:i}of a){let a=r.place(t,i);if(!a)return!1;n.set(e,a)}return!0},s=Math.min(this.maxCanvas,tt(Math.max(i,Math.sqrt(r)*1.25,128),128)),c=new nt(s,this.maxCanvas);for(let{w:e,h:t}of a)c.place(e,t);let l=Math.min(this.maxCanvas,tt(Math.max(c.used,128),128));this.recentWidths[this.recentNext]=s,this.recentHeights[this.recentNext]=l,this.recentNext=(this.recentNext+1)%60,this.recentCount=Math.min(this.recentCount+1,60);let u=0,d=0;for(let e=0;e<this.recentCount;e+=1)u=Math.max(u,this.recentWidths[e]??0),d=Math.max(d,this.recentHeights[e]??0);return!(this.recentCount>=60&&this.canvas.width*this.canvas.height>2*u*d)&&o(this.canvas.width,this.canvas.height)||(this.canvas.width=Math.max(s,u),this.canvas.height=Math.max(l,d),o(this.canvas.width,this.canvas.height)||n.clear()),n}sweep(e){e.frost.sweep();for(let t=0;t<this.layers.length;t+=1){let n=this.layers[t];n?.target&&this.frameIndex-n.usedAt>120&&(e.meter.forget(),o(this.gl,n.target),n.target=null,n.signature=``,n.valid=[])}}};function ke(e,t,n,r){let i=j(e),a=_(Ae(e,i,t.shapes.read),n),{sigma:o,gamma:s,frostReach:c}=t.material,l=o>0?_(b(a,c),n):a,[u,d,f,p]=e.bleed,m=_(Ae(e,i,[-p,-u,e.size.width+d,e.size.height+f]),n),h=8192;return{surface:e,facts:t,set:t.shapes.set,scale:i,read:a,paint:l,footprint:m,sigma:o,gamma:s,width:Math.min(h,Math.max(1,Math.ceil((e.size.width+p+d)*r))),height:Math.min(h,Math.max(1,Math.ceil((e.size.height+u+f)*r))),dpr:r,level:0,selfLo:0,selfHi:0,lo:0,hi:0,backdropLo:0,backdropHi:0}}function Ae(e,t,n){return h(n)?m:[e.screen.x+n[0]*t[0],e.screen.y+n[1]*t[1],e.screen.x+n[2]*t[0],e.screen.y+n[3]*t[1]]}function je(e){H.begin(),Xe(H,e),H.finish();let t=H.lo,n=H.hi;H.begin(),H.text(e.kind),H.text(e.appearance),Ze(H,e.shadow),H.finish();let r=e.frost>=.5?Math.round(e.frost*2)/2:0,i=e.shadow;return{material:e,lo:t,hi:n,wholeLo:H.lo,wholeHi:H.hi,sigma:r,gamma:ge(e),frostReach:te(r),shadowReach:i&&i.color[3]>0?1.5*i.blur+Math.max(Math.abs(i.x),Math.abs(i.y))+Math.max(0,i.spread):0}}function Me(e){let t=fe(e),n=t.merge.reduce((e,t)=>Math.max(e,t),0),r=m,i=m,a=[];return t.shapes.forEach((e,o)=>{let s=Pe(e.rect);o<t.bodyEnd&&(r=g(r,s)),i=g(i,b(s,n+3)),H.begin(),Ye(H,e),H.exact(t.merge[o]??NaN),H.finish(),a.push(H.lo,H.hi)}),H.begin(),Je(H,e.shapes),H.finish(),{shapes:e.shapes,set:t,read:me(t),body:r,inside:i,lo:H.lo,hi:H.hi,hashes:a}}function Ne(e){e.signatureLo=NaN,e.signatureHi=NaN,e.shown=null}function Pe(e){return x(e.x,e.y,e.width,e.height)}function Fe(e){let t=Math.min(1.5,Math.max(.25,Math.min(e.rect.width,e.rect.height)/84));return(e.role===`slider`||e.role===`thumb`?46:33)*t}function Ie(e,t){let n=e.merge.reduce((e,t)=>Math.max(e,t),0);return e.shapes.map((r,i)=>{let a=i<e.bodyEnd?t+3:i<e.lensEnd?Fe(r)+3:3;return b(Pe(r.rect),a+n)})}function Le(e,t){let n=Math.max(3,t),r=m;return e.shapes.forEach((t,i)=>{let a=n;i>=e.bodyEnd&&i<e.lensEnd&&(a=Math.max(a,Fe(t))),r=g(r,b(x(t.rect.x,t.rect.y,t.rect.width,t.rect.height),a))}),r}function Re(e){let t=e.facts.shapes.body;if(h(t))return m;let{screen:n}=e.surface,[r,i]=e.scale;return _(e.read,[n.x+t[0]*r,n.y+t[1]*i,n.x+t[2]*r,n.y+t[3]*i])}function ze(e){return(e[2]-e[0])*(e[3]-e[1])}function Be(e,t){let n=e.plan.facts.material,r=t.plan.facts.material;return Number(he(e.plan.set))-Number(he(t.plan.set))||e.backdropKey-t.backdropKey||e.frostKey-t.frostKey||n.lo-r.lo||n.hi-r.hi}function Ve(e,t,n){if(h(e))return!1;for(let n of t)if(v(e,n))return!0;for(let t of n)if(!h(t)&&e[0]<t[2]+64&&t[0]-64<e[2]&&e[1]<t[3]+64&&t[1]-64<e[3])return!0;return!1}const He=/* @__PURE__ */ new Float64Array(1),Ue=new Uint32Array(He.buffer),B=2146435073,We=2146435074;var Ge=class{lo=0;hi=0;begin(){this.lo=625341585,this.hi=2654435769}finish(){this.lo=Ke(this.lo),this.hi=Ke(this.hi^1540483477)}json(e){Number.isFinite(e)?this.number(e):this.token(B)}exact(e){e===e?this.number(e):this.token(2146435078)}optional(e){e===void 0?this.token(We):e===null?this.token(B):this.json(e)}flag(e){this.token(e===void 0?We:e?2146435075:2146435076)}text(e){this.exact(e.length);for(let t=0;t<e.length;t+=1)this.word(e.charCodeAt(t))}numbers(e){if(e===void 0)return this.token(We);if(e===null)return this.token(B);this.exact(e.length);for(let t of e)typeof t==`number`?this.json(t):this.token(B)}pair(e,t){this.word(e),this.word(t)}present(){this.token(2146435077)}number(e){He[0]=e+0,this.word(Ue[0]??0),this.word(Ue[1]??0)}token(e){this.word(e),this.word(e)}word(e){let t=Math.imul(e,3432918353);t=t<<15|t>>>17;let n=this.lo^Math.imul(t,461845907);n=n<<13|n>>>19,this.lo=Math.imul(n,5)+3864292196|0;let r=this.hi^Math.imul(e^e>>>15,2246822507);r=Math.imul(r^r>>>13,3266489909),this.hi=r^r>>>16}};function Ke(e){let t=e^e>>>16;return t=Math.imul(t,2246822507),t^=t>>>13,t=Math.imul(t,3266489909),(t^t>>>16)>>>0}const V=new Ge,H=new Ge;function qe(e,t,n,r,i,a){e.json(t.id),e.json(t.rank),e.json(t.screen.x),e.json(t.screen.y),e.json(t.screen.width),e.json(t.screen.height),e.json(t.size.width),e.json(t.size.height),e.pair(n,r),e.pair(i,a),e.json(t.opacity),e.numbers(t.bleed),e.flag(t.labelsInGlass)}function Je(e,t){e.exact(t.length);for(let n of t)Ye(e,n)}function Ye(e,t){e.text(t.role),e.json(t.rect.x),e.json(t.rect.y),e.json(t.rect.width),e.json(t.rect.height),e.numbers(t.radii),e.optional(t.smoothing),e.json(t.lift),e.json(t.magnify),e.json(t.alpha),e.json(t.merge),e.numbers(t.tint),t.selectionColor&&e.numbers(t.selectionColor),e.flag(!!t.stretchLabels),e.json(t.light)}function Xe(e,t){e.text(t.kind),e.text(t.appearance),e.json(t.frost),e.json(t.bezel),e.json(t.pull),e.json(t.falloff),e.json(t.dispersion),e.json(t.sharp),e.json(t.rimSharp),e.json(t.lift),e.json(t.gain),e.json(t.curve),e.json(t.saturation),e.json(t.shine),e.json(t.sheen),e.json(t.hairline),e.json(t.hairlineCap),e.numbers(t.tint),e.json(t.dim),Ze(e,t.shadow),e.optional(t.lightAngle)}function Ze(e,t){if(t===void 0)return e.optional(void 0);if(t===null)return e.optional(null);e.present(),e.json(t.x),e.json(t.y),e.json(t.blur),e.json(t.spread),e.numbers(t.color)}function Qe(e,t,n){return`${e.key}|${t}|${n}`}function $e(e,t){return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function et(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n+=1)if(e[n]!==t[n])return!1;return!0}function tt(e,t){return Math.ceil(e/t)*t}var nt=class{width;height;x=0;y=0;row=0;used=0;constructor(e,t){this.width=e,this.height=t}place(e,t){if(e>this.width||t>this.height||(this.x+e>this.width&&(this.y+=this.row,this.x=0,this.row=0),this.y+t>this.height))return null;let n=[this.x,this.y];return this.x+=e,this.row=Math.max(this.row,t),this.used=Math.max(this.used,this.y+this.row),n}reset(){this.x=0,this.y=0,this.row=0}};const rt=globalThis,it={antialias:!1,alpha:!0,premultipliedAlpha:!0,preserveDrawingBuffer:!1,powerPreference:`high-performance`,depth:!1,stencil:!1};let U=null,W=null,G=!1,K=!1,at=null,q,ot=-1/0,st=null;function ct(){st||(st=new MessageChannel,st.port1.onmessage=e=>{K&&$(`worker.commit`,performance.now()-e.data)}),st.port2.postMessage(performance.now())}const lt=/* @__PURE__ */ new Set,J=/* @__PURE__ */ new Map;let Y;const ut=.02;let X;const dt=/* @__PURE__ */ new Map;function ft(){if(X!==void 0||!U||U.lost)return;let e=U.nextReadingPollMs(4);e>=0&&(X=setTimeout(pt,e))}function pt(){if(X=void 0,!U||U.lost)return;let e=[];for(let t of U.readings()){let n=dt.get(t.id);n&&Math.abs(n.luma-t.luma)<ut&&Math.abs(n.contrast-t.contrast)<ut&&Math.abs(n.bright-t.bright)<ut&&Math.abs(n.detail-t.detail)<ut||(dt.set(t.id,t),e.push(t))}e.length&&Z({type:`backdrop`,readings:e}),ft()}function Z(e){rt.postMessage(e)}function Q(e){lt.has(e)||(lt.add(e),Z({type:`error`,message:e}))}function mt(e){if(G=e.desynchronized,K=e.telemetry,typeof OffscreenCanvas>`u`){Q(`OffscreenCanvas is not available in workers here, so glass cannot be drawn`);return}W=new OffscreenCanvas(256,256);let t=W.getContext(`webgl2`,{...it,desynchronized:G});if(!t)Q(`WebGL2 is not available in workers here, so glass cannot be drawn`);else{W.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),U?.lose()}),W.addEventListener(`webglcontextrestored`,()=>{let e=W?.getContext(`webgl2`,{...it,desynchronized:G})??null;if(U&&e){try{U.restore(e)}catch(e){Q(xt(e));return}ht&&(at=ht,gt())}});try{U=new Oe(W,t,G)}catch(e){Q(xt(e));return}Z({type:`ready`})}}let ht=null;function gt(){if(q)return;let e=ot+6.25-performance.now();e<=0?_t():q=setTimeout(()=>{q=void 0,_t()},e)}function _t(){let e=at;if(at=null,!e)return;let t=performance.now();ot=t,ht=e;let n=null;if(U&&!U.lost)try{n=U.render(e)}catch(e){Q(xt(e))}ft(),Z({type:`presented`,sequence:e.sequence,at:performance.timeOrigin+performance.now()}),K&&(ct(),$(`worker.present`,performance.now()-t),n&&($(`worker.underlay`,n.underlay),$(`worker.frost`,n.frost),$(`worker.glass`,n.glass,n.surfaces),$(`worker.copy`,n.copy,n.surfaces),n.partial&&$(`worker.partial`,0,n.partial),$(`worker.kpx`,0,Math.round(n.pixels/1e3))),Y||=setTimeout(vt,250))}function $(e,t,n=1){let r=J.get(e);r?(r.count+=n,r.ms+=t):J.set(e,{count:n,ms:t})}function vt(){if(Y=void 0,!J.size)return;let e={};for(let[t,n]of J)e[t]={count:n.count,ms:n.ms};J.clear(),Z({type:`telemetry`,counters:e})}function yt(e){e!==K&&(K=e,e||(J.clear(),Y&&clearTimeout(Y),Y=void 0))}function bt(){q&&clearTimeout(q),Y&&clearTimeout(Y),X&&clearTimeout(X),U?.dispose(),U=null,W=null,rt.close()}function xt(e){return e instanceof Error?e.message:String(e)}function St(e){switch(e.type){case`start`:mt(e);return;case`attach`:U?.attach(e.surface,e.canvas);return;case`detach`:U?.detach(e.surface),dt.delete(e.surface);return;case`display`:if(U)U.display(e.patch);else for(let t of e.patch.bitmaps)t.image.close();return;case`frame`:if(!U)return;at=U.complete(e),gt();return;case`telemetry`:yt(e.enabled);return;case`dispose`:bt();return}}rt.addEventListener(`message`,e=>St(e.data));";
      n2 = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", t2], { type: "text/javascript;charset=utf-8" });
      i2 = () => typeof Worker < "u" && typeof OffscreenCanvas < "u" && typeof HTMLCanvasElement < "u" && "transferControlToOffscreen" in HTMLCanvasElement.prototype;
      a2 = null;
      o2 = false;
      s2 = () => {
        o2 || (o2 = true, typeof performance < "u" && typeof performance.mark == "function" && performance.mark("liquid-glass:worker"));
      };
    }
  });

  // node_modules/@moerat/liquid-glass/dist/chunks/capture-dEkk0D9e.js
  var capture_dEkk0D9e_exports = {};
  __export(capture_dEkk0D9e_exports, {
    createCapture: () => un
  });
  function a3(e2) {
    let t3 = e2.transferToImageBitmap();
    return i3.add(t3), t3;
  }
  function o3(e2) {
    return i3.has(e2);
  }
  function f2(e2, t3) {
    let n3 = [], r3 = 0, i4 = "", a4 = 0;
    for (let o5 = 0; o5 < e2.length; o5 += 1) {
      let s4 = e2[o5];
      if (i4) s4 === i4 && (i4 = "");
      else if (s4 === '"' || s4 === "'") i4 = s4;
      else if (s4 === "(") r3 += 1;
      else if (s4 === ")") --r3;
      else if (r3 === 0 && (t3 === " " ? s4 === " " || s4 === "\n" || s4 === "	" : s4 === t3)) {
        let t4 = e2.slice(a4, o5).trim();
        t4 && n3.push(t4), a4 = o5 + 1;
      }
    }
    let o4 = e2.slice(a4).trim();
    return o4 && n3.push(o4), n3;
  }
  function p2(e2, t3) {
    let n3 = /^(-?[\d.]+(?:e-?\d+)?)(px|%)?$/i.exec(e2);
    if (!n3) return null;
    let r3 = Number.parseFloat(n3[1] ?? "");
    return Number.isFinite(r3) ? n3[2] === "%" ? r3 / 100 * t3 : r3 : null;
  }
  function m2(e2, t3, n3) {
    if (e2 === "0px" || e2 === "") return [0, 0];
    let [r3 = "0", i4 = r3] = e2.split(" ");
    return [Math.max(0, p2(r3, t3) ?? d2(r3)), Math.max(0, p2(i4, n3) ?? d2(i4))];
  }
  function h2(e2, t3, n3, r3) {
    let i4 = e2.borderTopLeftRadius, a4 = e2.borderTopRightRadius, o4 = e2.borderBottomRightRadius, s4 = e2.borderBottomLeftRadius;
    if (i4 === "0px" && a4 === "0px" && o4 === "0px" && s4 === "0px") return u2;
    let c4 = m2(i4, t3, n3), l4 = m2(a4, t3, n3), d3 = m2(o4, t3, n3), f3 = m2(s4, t3, n3), p3 = 1, h3 = (e3, t4) => {
      e3 > t4 && e3 > 0 && (p3 = Math.min(p3, t4 / e3));
    };
    h3(c4[0] + l4[0], t3), h3(f3[0] + d3[0], t3), h3(c4[1] + f3[1], n3), h3(l4[1] + d3[1], n3);
    let g3 = (e3) => Math.min(e3[0], e3[1]) * p3 * r3;
    return [
      g3(c4),
      g3(l4),
      g3(d3),
      g3(f3)
    ];
  }
  function g2(e2, t3, n3, r3, i4) {
    return [
      Math.max(0, e2[0] - Math.max(t3, i4)),
      Math.max(0, e2[1] - Math.max(t3, n3)),
      Math.max(0, e2[2] - Math.max(r3, n3)),
      Math.max(0, e2[3] - Math.max(r3, i4))
    ];
  }
  function _2(e2, t3, n3, r3, i4) {
    return {
      x: e2.x + i4,
      y: e2.y + t3,
      width: Math.max(0, e2.width - i4 - n3),
      height: Math.max(0, e2.height - t3 - r3)
    };
  }
  function y2(e2, n3) {
    if (e2 === "none" || e2 === "") return [];
    let r3 = [];
    for (let i4 of f2(e2, ",")) {
      let e3 = f2(i4, " ");
      if (e3.includes("inset")) continue;
      let a4 = [], o4 = "";
      for (let t3 of e3) v2(t3) ? a4.push(d2(t3) * n3) : o4 = o4 ? `${o4} ${t3}` : t3;
      let s4 = ue2(o4 || "currentcolor");
      !s4 || s4[3] <= 0 || a4.length < 2 || r3.push({
        x: a4[0] ?? 0,
        y: a4[1] ?? 0,
        blur: Math.max(0, a4[2] ?? 0),
        spread: a4[3] ?? 0,
        color: s4
      });
    }
    return r3;
  }
  function b(e2) {
    if (e2 === "none" || e2 === "") return [];
    let n3 = [];
    for (let r3 of f2(e2, ",")) {
      let e3 = [], i4 = "";
      for (let t3 of f2(r3, " ")) v2(t3) ? e3.push(d2(t3)) : i4 = i4 ? `${i4} ${t3}` : t3;
      let a4 = ue2(i4 || "currentcolor");
      !a4 || a4[3] <= 0 || n3.push([
        e3[0] ?? 0,
        e3[1] ?? 0,
        Math.max(0, e3[2] ?? 0),
        i4
      ]);
    }
    return n3.slice(0, 4);
  }
  function C2(e2, t3, n3) {
    let r3 = 1;
    if (e2 !== "none") {
      let t4 = x2.exec(e2);
      if (t4) r3 = Math.hypot(Number(t4[1]), Number(t4[2])) || 1;
      else {
        let t5 = S2.exec(e2);
        t5 && (r3 = Math.hypot(Number(t5[1]), Number(t5[2])) || 1);
      }
    }
    if (t3 !== "none" && t3 !== "") {
      let e3 = Number.parseFloat(t3);
      Number.isFinite(e3) && e3 > 0 && (r3 *= t3.trim().split(/\s+/)[0]?.endsWith("%") ? e3 / 100 : e3);
    }
    if (n3 && n3 !== "1" && n3 !== "normal") {
      let e3 = Number.parseFloat(n3);
      Number.isFinite(e3) && e3 > 0 && (r3 *= n3.endsWith("%") ? e3 / 100 : e3);
    }
    return r3;
  }
  function j2(e2) {
    let t3 = [], n3 = [];
    M2(e2, t3, n3);
    for (let e3 = 0; e3 < n3.length; e3 += 1) {
      let r3 = n3[e3];
      r3 && M2(r3, t3, n3);
    }
    return t3;
  }
  function M2(e2, t3, n3) {
    for (let n4 of e2.drafts) t3.push(n4);
    let r3 = [], i4 = [];
    N2(e2, i4, r3, n3), r3.length > 1 && r3.sort((e3, t4) => e3.z - t4.z);
    let a4 = 0;
    for (; a4 < r3.length && (r3[a4]?.z ?? 0) < 0; a4 += 1) te2(r3[a4], t3, n3);
    for (let e3 of i4) t3.push(e3);
    for (; a4 < r3.length; a4 += 1) te2(r3[a4], t3, n3);
  }
  function te2(e2, t3, n3) {
    if (e2.context) M2(e2, t3, n3);
    else {
      for (let n4 of e2.drafts) t3.push(n4);
      N2(e2, t3, null, n3);
    }
  }
  function N2(e2, t3, n3, r3) {
    for (let i4 of e2.children) if (i4.kind === "text") for (let e3 of i4.drafts) t3.push(e3);
    else if (i4.state === "drawn") {
      if (i4.top) r3.push(i4);
      else if (i4.layered) n3 && (n3.push(i4), i4.context || P2(i4, n3));
      else {
        for (let e3 of i4.drafts) t3.push(e3);
        N2(i4, t3, n3, r3);
      }
    }
  }
  function P2(e2, t3) {
    for (let n3 of e2.children) n3.kind === "text" || n3.state !== "drawn" || n3.top || (n3.layered ? (t3.push(n3), n3.context || P2(n3, t3)) : P2(n3, t3));
  }
  function ne2(e2, t3) {
    let n3 = e2.length, r3 = [], i4 = new Int32Array(n3).fill(-1);
    for (let t4 = 0; t4 < n3; t4 += 1) {
      let n4 = e2[t4]?.order ?? NaN;
      if (!Number.isFinite(n4) || Math.abs(n4) > L2) continue;
      let a5 = 0, o5 = r3.length;
      for (; a5 < o5; ) {
        let t5 = a5 + o5 >> 1;
        (e2[r3[t5] ?? 0]?.order ?? 0) < n4 ? a5 = t5 + 1 : o5 = t5;
      }
      a5 > 0 && (i4[t4] = r3[a5 - 1] ?? -1), r3[a5] = t4;
    }
    let a4 = new Uint8Array(n3);
    for (let e3 = r3.length ? r3[r3.length - 1] ?? -1 : -1; e3 >= 0; e3 = i4[e3] ?? -1) a4[e3] = 1;
    let o4 = (e3, n4) => {
      e3.order !== n4 && (e3.order = n4, t3(e3));
    }, s4 = (t4, n4, r4, i5) => {
      let a5 = n4 - t4;
      if (a5 <= 0) return true;
      let s5, c5;
      if (!Number.isFinite(r4) && !Number.isFinite(i5)) s5 = 0, c5 = F3;
      else if (!Number.isFinite(r4)) s5 = i5 - F3 * (a5 + 1), c5 = F3;
      else if (!Number.isFinite(i5)) s5 = r4, c5 = F3;
      else if (c5 = (i5 - r4) / (a5 + 1), s5 = r4, c5 < I2) return false;
      for (let n5 = 0; n5 < a5; n5 += 1) {
        let r5 = e2[t4 + n5];
        r5 && o4(r5, s5 + c5 * (n5 + 1));
      }
      return true;
    }, c4 = true, l4 = -1, u3 = -Infinity;
    for (let t4 = 0; t4 < n3 && c4; t4 += 1) {
      if (!a4[t4]) continue;
      let n4 = e2[t4]?.order ?? 0;
      c4 = s4(l4 + 1, t4, u3, n4), l4 = t4, u3 = n4;
    }
    if (c4 &&= s4(l4 + 1, n3, u3, Infinity), !c4) for (let t4 = 0; t4 < n3; t4 += 1) {
      let n4 = e2[t4];
      n4 && o4(n4, (t4 + 1) * F3);
    }
  }
  function z2(e2) {
    let t3 = {
      key: e2.key,
      owner: e2.owner,
      order: e2.order,
      scroller: e2.scroller,
      clip: e2.clip,
      opacity: e2.opacity,
      rect: e2.rect,
      radii: e2.radii
    };
    return e2.kind === "box" ? {
      kind: "box",
      ...t3,
      fill: e2.fill,
      border: e2.border,
      borderColor: e2.borderColor,
      shadows: e2.shadows
    } : {
      kind: "bitmap",
      ...t3,
      bitmap: e2.res.bitmap,
      source: e2.source
    };
  }
  function re2(e2, t3) {
    return e2.kind !== t3.kind || e2.owner !== t3.owner || e2.order !== t3.order || e2.scroller !== t3.scroller || e2.clip !== t3.clip || !B2(e2.opacity, t3.opacity) || !B2(e2.rect.x, t3.rect.x) || !B2(e2.rect.y, t3.rect.y) || !B2(e2.rect.width, t3.rect.width) || !B2(e2.rect.height, t3.rect.height) || e2.radii.some((e3, n3) => !B2(e3, t3.radii[n3] ?? 0)) ? false : e2.kind === "bitmap" && t3.kind === "bitmap" ? e2.bitmap === t3.bitmap && B2(e2.source.x, t3.source.x) && B2(e2.source.y, t3.source.y) && B2(e2.source.width, t3.source.width) && B2(e2.source.height, t3.source.height) : e2.kind === "box" && t3.kind === "box" && e2.fill.every((e3, n3) => e3 === t3.fill[n3]) && e2.borderColor.every((e3, n3) => e3 === t3.borderColor[n3]) && e2.border.every((e3, n3) => B2(e3, t3.border[n3] ?? 0)) && e2.shadows.length === t3.shadows.length && e2.shadows.every((e3, n3) => {
      let r3 = t3.shadows[n3];
      return !!r3 && e3.x === r3.x && e3.y === r3.y && e3.blur === r3.blur && e3.spread === r3.spread && e3.color.every((e4, t4) => e4 === r3.color[t4]);
    });
  }
  function U2(e2) {
    if (H2 ??= new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true }), !H2) return false;
    try {
      return H2.clearRect(0, 0, 1, 1), H2.drawImage(e2, 0, 0, 1, 1, 0, 0, 1, 1), H2.getImageData(0, 0, 1, 1), true;
    } catch {
      return H2 = void 0, false;
    }
  }
  function G2(e2, t3) {
    if (ie2(t3) && !W2(t3)) return true;
    let n3 = `${e2.crossOrigin ?? ""}|${t3}`, r3 = V2.get(n3);
    if (r3 !== void 0) return r3;
    let i4 = U2(e2);
    return V2.size > 2048 && V2.clear(), V2.set(n3, i4), i4;
  }
  function K(e2) {
    if (e2.srcObject) return true;
    let t3 = e2.currentSrc || e2.src;
    return t3 ? ie2(t3) || e2.crossOrigin !== null : false;
  }
  function oe2(e2) {
    return !ae2.has(e2);
  }
  function se2(e2, t3, n3) {
    if (!e2) return t3 / 2;
    switch (e2) {
      case "left":
      case "top":
        return 0;
      case "right":
      case "bottom":
        return t3;
      case "center":
        return t3 / 2;
    }
    let r3 = /^calc\(\s*(-?[\d.]+)%\s*([+-])\s*(-?[\d.]+)px\s*\)$/.exec(e2);
    if (r3) {
      let e3 = Number(r3[3]) * n3;
      return Number(r3[1]) / 100 * t3 + (r3[2] === "-" ? -e3 : e3);
    }
    return e2.endsWith("%") ? Number.parseFloat(e2) / 100 * t3 : (p2(e2, t3) ?? t3 / 2) * (e2.endsWith("px") ? n3 : 1);
  }
  function ce2(e2, t3, n3, r3, i4) {
    let a4 = r3.width, o4 = r3.height;
    if (!(a4 > 0 && o4 > 0 && n3.width > 0 && n3.height > 0)) return null;
    let s4 = n3.width, c4 = n3.height, l4 = Math.min(n3.width / a4, n3.height / o4), u3 = Math.max(n3.width / a4, n3.height / o4);
    switch (e2) {
      case "contain":
        s4 = a4 * l4, c4 = o4 * l4;
        break;
      case "cover":
        s4 = a4 * u3, c4 = o4 * u3;
        break;
      case "none":
        s4 = a4 * i4, c4 = o4 * i4;
        break;
      case "scale-down": {
        let e3 = Math.min(l4, i4);
        s4 = a4 * e3, c4 = o4 * e3;
        break;
      }
    }
    let [d3 = "50%", p3 = "50%"] = f2(t3, " "), m3 = n3.x + se2(d3, n3.width - s4, i4), h3 = n3.y + se2(p3, n3.height - c4, i4), g3 = Math.max(n3.x, m3), _3 = Math.max(n3.y, h3), v3 = Math.min(n3.x + n3.width, m3 + s4), y3 = Math.min(n3.y + n3.height, h3 + c4);
    if (v3 <= g3 || y3 <= _3) return null;
    let b3 = a4 / s4, x3 = o4 / c4;
    return {
      dest: {
        x: g3,
        y: _3,
        width: v3 - g3,
        height: y3 - _3
      },
      source: {
        x: (g3 - m3) * b3,
        y: (_3 - h3) * x3,
        width: (v3 - g3) * b3,
        height: (y3 - _3) * x3
      },
      object: {
        width: s4,
        height: c4
      }
    };
  }
  function ue3(e2, t3, n3, r3) {
    let i4 = Math.max(1, t3.width * n3), a4 = r3 ? i4 / e2.width : Math.min(1, i4 / e2.width);
    return a4 = Math.min(a4, le2 / e2.width, le2 / e2.height), {
      width: Math.max(1, Math.round(e2.width * a4)),
      height: Math.max(1, Math.round(e2.height * a4))
    };
  }
  function fe2(e2, t3) {
    let n3 = de3(e2.currentSrc || e2.src);
    return e2.naturalWidth > 0 && e2.naturalHeight > 0 ? {
      width: e2.naturalWidth,
      height: e2.naturalHeight,
      vector: n3
    } : {
      width: Math.max(1, t3.width),
      height: Math.max(1, t3.height),
      vector: true
    };
  }
  async function q(e2, t3, n3) {
    try {
      let r3 = await createImageBitmap(e2, {
        resizeWidth: t3,
        resizeHeight: n3,
        resizeQuality: "high",
        premultiplyAlpha: "premultiply"
      });
      return e2 instanceof HTMLImageElement || U2(r3) ? r3 : (r3.close(), e2 instanceof HTMLCanvasElement && ae2.add(e2), null);
    } catch {
      try {
        let r3 = new OffscreenCanvas(t3, n3), i4 = r3.getContext("2d");
        if (!i4) return null;
        i4.drawImage(e2, 0, 0, t3, n3);
        let o4 = a3(r3);
        return U2(o4) ? o4 : (o4.close(), null);
      } catch {
        return null;
      }
    }
  }
  function X2(e2, t3, n3) {
    let r3 = Y.get(e2);
    if (!r3) {
      if (Y.size >= J) {
        for (let [e3, t5] of Y) if (t5.state !== "loading" && (Y.delete(e3), Y.size < J)) break;
      }
      let t4 = new Image();
      ie2(e2) || (t4.crossOrigin = "anonymous"), t4.decoding = "async";
      let n4 = {
        image: t4,
        state: "loading",
        waiting: /* @__PURE__ */ new Map()
      };
      r3 = n4, Y.set(e2, n4), t4.src = ((u3) => {
        if (location.pathname.startsWith("/proxy/")) {
          const { origin, pathname, search } = new URL(u3, location.href);
          if (origin === location.origin || !/^https?:/.test(origin)) return u3;
          return location.origin + "/proxy/d=" + encodeURIComponent(origin) + pathname + search;
        }
        return u3.replace("://images.metahub.space/poster/", "://live.metahub.space/poster/");
      })(e2), t4.decode().then(() => {
        n4.state = G2(t4, e2) ? "ready" : "failed";
        for (let [e3, t5] of n4.waiting) t5(e3);
        n4.waiting.clear();
      }, () => {
        n4.state = "failed", n4.waiting.clear();
      });
    }
    return r3.state === "ready" ? r3.image : (r3.state === "loading" && r3.waiting.set(t3, n3), null);
  }
  function ve(e2) {
    he.set(e2, (he.get(e2) ?? 0) + 1);
  }
  function be(e2, t3, n3, r3) {
    let i4 = [
      he.get(e2) ?? 0,
      t3.color,
      t3.fill,
      t3.stroke,
      t3.strokeWidth,
      t3.opacity,
      Math.round(n3 * 100),
      Math.round(r3 * 100)
    ].join("|"), a4 = ge.get(e2);
    if (a4 && a4.signature === i4) return a4.markup;
    let o4 = e2.cloneNode(true), s4 = [e2, ...e2.querySelectorAll("*")], c4 = [o4, ...o4.querySelectorAll("*")];
    for (let e3 = 0; e3 < s4.length; e3 += 1) {
      let n4 = s4[e3], r4 = c4[e3];
      if (!n4 || !r4 || !(r4 instanceof SVGElement)) continue;
      let i5 = e3 === 0 ? t3 : getComputedStyle(n4);
      if (i5.display === "none") {
        r4.setAttribute("display", "none");
        continue;
      }
      let a5 = e3 === 0 ? "" : n4.getAttribute("style") ?? "";
      a5 && !a5.trimEnd().endsWith(";") && (a5 += ";");
      for (let e4 of me) {
        let t4 = i5.getPropertyValue(e4);
        t4 && (a5 += `${e4}:${t4};`);
      }
      e3 > 0 && !n4.hasAttribute("transform") && i5.transform !== "none" && (a5 += `transform:${i5.transform};transform-origin:${i5.transformOrigin};transform-box:${i5.transformBox};`), r4.setAttribute("style", a5);
    }
    o4.setAttribute("xmlns", "http://www.w3.org/2000/svg"), o4.setAttribute("width", `${n3}`), o4.setAttribute("height", `${r3}`), o4.removeAttribute("class");
    let l4 = /* @__PURE__ */ new Set();
    for (let e3 of o4.querySelectorAll("use")) {
      let t4 = e3.getAttribute("href") ?? e3.getAttribute("xlink:href") ?? "";
      t4.startsWith("#") && l4.add(t4.slice(1));
    }
    let u3 = o4.outerHTML;
    for (let e3 of u3.matchAll(ye)) e3[1] && l4.add(e3[1]);
    let d3 = [];
    for (let t4 of l4) {
      if (o4.querySelector(`#${CSS.escape(t4)}`)) continue;
      let n4 = e2.ownerDocument.getElementById(t4);
      n4 && n4 !== e2 && !n4.contains(e2) && d3.push(n4.cloneNode(true));
    }
    if (d3.length) {
      let t4 = e2.ownerDocument.createElementNS("http://www.w3.org/2000/svg", "defs");
      for (let e3 of d3) t4.appendChild(e3);
      o4.insertBefore(t4, o4.firstChild);
    }
    _e ??= new XMLSerializer();
    let f3 = _e.serializeToString(o4);
    return ge.set(e2, {
      signature: i4,
      markup: f3
    }), f3;
  }
  async function xe(e2, t3, n3) {
    let r3 = new Image();
    r3.decoding = "async", r3.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(e2)}`;
    try {
      await r3.decode();
    } catch {
      return null;
    }
    let i4 = new OffscreenCanvas(t3, n3), o4 = i4.getContext("2d", { willReadFrequently: true });
    return o4 ? (o4.drawImage(r3, 0, 0, t3, n3), a3(i4)) : null;
  }
  function Ce(e2, n3) {
    let r3 = e2.webkitTextFillColor || e2.color, i4 = ue2(r3);
    if (!i4 || i4[3] <= 0) return null;
    let a4 = d2(e2.fontSize);
    if (!(a4 > 0)) return null;
    let o4 = e2.fontStyle.startsWith("oblique") ? "oblique" : e2.fontStyle, s4 = e2.fontVariantCaps || "normal", c4 = Se[e2.fontStretch] ?? (e2.fontStretch.endsWith("%") ? "normal" : e2.fontStretch || "normal"), l4 = e2.fontWeight, u3 = `${o4} ${s4 === "small-caps" ? "small-caps " : ""}${l4} ${a4}px ${e2.fontFamily}`, f3 = e2.letterSpacing === "normal" ? 0 : d2(e2.letterSpacing), p3 = e2.wordSpacing === "normal" ? 0 : d2(e2.wordSpacing), m3 = e2.textAlign, h3 = m3 === "justify", g3 = e2.whiteSpace, _3 = e2.textTransform, v3 = e2.direction === "rtl" ? "rtl" : "ltr", y3 = e2.fontKerning || "auto", x3 = b(e2.textShadow), S3 = Number.parseFloat(e2.tabSize) || 8, C3 = n3.map((e3) => `${e3.underline ? "u" : ""}${e3.overline ? "o" : ""}${e3.lineThrough ? "s" : ""}${e3.color}/${e3.thickness}/${e3.offset}`).join(";");
    return {
      font: u3,
      size: a4,
      color: r3,
      direction: v3,
      letterSpacing: f3,
      wordSpacing: p3,
      justify: h3,
      align: m3,
      whiteSpace: g3,
      transform: _3,
      stretch: c4,
      caps: s4,
      kerning: y3,
      shadows: x3,
      decorations: n3,
      tabSize: S3,
      key: [
        u3,
        r3,
        v3,
        f3,
        p3,
        c4,
        s4,
        y3,
        x3.map((e3) => e3.join(" ")).join(","),
        C3
      ].join("|")
    };
  }
  function Ee() {
    return we ||= new OffscreenCanvas(1, 1).getContext("2d"), we;
  }
  function De(e2, t3) {
    e2.font = t3.font, e2.fontKerning = t3.kerning === "none" ? "none" : t3.kerning === "normal" ? "normal" : "auto", t3.stretch !== "normal" && (e2.fontStretch = t3.stretch), t3.caps !== "normal" && t3.caps !== "small-caps" && (e2.fontVariantCaps = t3.caps), e2.letterSpacing = `${t3.letterSpacing}px`, e2.wordSpacing = `${t3.wordSpacing}px`;
  }
  function Me(e2) {
    let t3 = je.get(e2.font);
    if (t3) return t3;
    let n3 = Ee(), r3 = {
      ascent: e2.size * 0.8,
      descent: e2.size * 0.2,
      xHeight: e2.size * 0.5
    };
    if (n3) {
      n3.font = e2.font, Te = "";
      let t4 = n3.measureText("Hxg"), i4 = n3.measureText("x"), a4 = t4.fontBoundingBoxAscent, o4 = t4.fontBoundingBoxDescent;
      r3 = {
        ascent: Number.isFinite(a4) && a4 > 0 ? a4 : t4.actualBoundingBoxAscent || e2.size * 0.8,
        descent: Number.isFinite(o4) && o4 >= 0 ? o4 : t4.actualBoundingBoxDescent || e2.size * 0.2,
        xHeight: i4.actualBoundingBoxAscent || e2.size * 0.5
      };
    }
    return je.size > 512 && je.clear(), je.set(e2.font, r3), r3;
  }
  function Z2(e2, t3) {
    let n3 = Ee();
    if (!n3) return e2.length * t3.size * 0.5;
    Te !== t3.key && (De(n3, t3), Te = t3.key);
    let r3 = n3.measureText(e2).width;
    return Ae() ? r3 : r3 + t3.letterSpacing * [...e2].length;
  }
  function Ne() {
    je.clear(), Te = "";
  }
  function Pe(e2) {
    let t3 = [], n3 = null;
    for (let r3 = 0; r3 < e2.length; r3 += 1) {
      let i4 = e2[r3];
      !i4 || i4.width <= 0 || i4.height <= 0 || (n3 && Math.min(n3.bottom, i4.bottom) - Math.max(n3.top, i4.top) > Math.min(n3.bottom - n3.top, i4.height) * 0.5 ? (n3.left = Math.min(n3.left, i4.left), n3.right = Math.max(n3.right, i4.right), n3.top = Math.min(n3.top, i4.top), n3.bottom = Math.max(n3.bottom, i4.bottom)) : (n3 = {
        left: i4.left,
        right: i4.right,
        top: i4.top,
        bottom: i4.bottom
      }, t3.push(n3)));
    }
    return t3;
  }
  function Ie(e2) {
    return e2 <= 32 ? e2 === 32 || e2 >= 9 && e2 <= 13 : e2 === 160 || e2 === 5760 || e2 >= 8192 && e2 <= 8202 || e2 === 8232 || e2 === 8233 || e2 === 8239 || e2 === 8287 || e2 === 12288 || e2 === 65279;
  }
  function Le(e2) {
    let t3 = [];
    for (let n3 = 0; n3 < e2.length; n3 += 1) {
      let r3 = e2.charCodeAt(n3);
      if (!Ie(r3) && (t3.push(n3), r3 >= 55296 && r3 <= 56319)) {
        let t4 = e2.charCodeAt(n3 + 1);
        t4 >= 56320 && t4 <= 57343 && (n3 += 1);
      }
    }
    return t3;
  }
  function Re(e2, t3, n3, r3, i4) {
    let a4 = t3.data, o4 = n3.length, s4 = Array(o4 + 1).fill(-1);
    if (s4[0] = 0, s4[o4] = a4.length, o4 <= 1) return s4;
    let c4 = i4 === "pre" ? ze(a4, n3.length) : null;
    if (c4) return c4;
    let l4 = Le(a4), u3 = l4.length, d3 = /* @__PURE__ */ new Map(), f3 = (e3) => {
      let t4 = 0, r4 = o4 - 1;
      for (; t4 < r4; ) {
        let i5 = t4 + r4 + 1 >> 1;
        (n3[i5]?.top ?? 0) <= e3 ? t4 = i5 : r4 = i5 - 1;
      }
      return t4;
    }, p3 = (n4) => {
      let r4 = d3.get(n4);
      if (r4 !== void 0) return r4;
      let i5 = l4[n4] ?? a4.length, o5 = a4.codePointAt(i5) ?? 0;
      e2.setStart(t3, i5), e2.setEnd(t3, Math.min(a4.length, i5 + (o5 > 65535 ? 2 : 1)));
      let s5 = e2.getClientRects(), c5 = -1;
      for (let e3 = 0; e3 < s5.length; e3 += 1) {
        let t4 = s5[e3];
        if (t4 && t4.height > 0) {
          c5 = f3((t4.top + t4.bottom) / 2);
          break;
        }
      }
      return d3.set(n4, c5), c5;
    }, m3 = (e3, t4, n4) => {
      let r4 = t4, i5 = u3;
      if (r4 >= u3) return u3;
      let a5 = Math.min(u3 - 1, Math.max(r4, n4));
      if (p3(a5) >= e3) {
        i5 = a5;
        for (let t5 = 1; ; t5 *= 2) {
          let n5 = a5 - t5;
          if (n5 < r4) break;
          if (p3(n5) < e3) {
            r4 = n5 + 1;
            break;
          }
          i5 = n5, a5 = n5;
        }
      } else {
        r4 = a5 + 1;
        for (let t5 = 1; ; t5 *= 2) {
          let n5 = a5 + t5;
          if (n5 >= u3) break;
          if (p3(n5) >= e3) {
            i5 = n5;
            break;
          }
          r4 = n5 + 1, a5 = n5;
        }
      }
      for (; r4 < i5; ) {
        let t5 = r4 + i5 >> 1;
        p3(t5) >= e3 ? i5 = t5 : r4 = t5 + 1;
      }
      return r4;
    }, h3 = u3 / o4, g3 = /* @__PURE__ */ new Set();
    for (let e3 of r3) e3 > 0 && g3.add(e3), e3 + 1 < o4 && g3.add(e3 + 1);
    let _3 = [...g3].sort((e3, t4) => e3 - t4), v3 = 0, y3 = 0;
    for (let e3 of _3) {
      let t4 = v3 + Math.round(h3 * (e3 - y3)), n4 = m3(e3, v3, t4);
      s4[e3] = n4 < u3 ? l4[n4] ?? a4.length : a4.length, v3 = n4, y3 = e3;
    }
    return s4;
  }
  function ze(e2, t3) {
    if (!e2.includes("\n")) return null;
    let n3 = [], r3 = 0;
    for (let t4 of e2.split("\n")) t4.length > 0 && n3.push(r3), r3 += t4.length + 1;
    return n3.length === t3 ? (n3.push(e2.length), n3) : null;
  }
  function Be(e2, t3, n3) {
    e2.setStart(t3, n3), e2.setEnd(t3, n3 + 1);
    let r3 = e2.getClientRects();
    for (let e3 = 0; e3 < r3.length; e3 += 1) if ((r3[e3]?.width ?? 0) > 0.5) return true;
    return false;
  }
  function He(e2, t3, n3, r3) {
    let i4 = e2, a4 = t3.whiteSpace;
    if (a4 === "pre" || a4 === "pre-wrap" || a4 === "break-spaces" ? (i4 = i4.replace(/\r?\n/g, ""), i4.includes("	") && (i4 = Ue(i4, t3.tabSize))) : (i4 = i4.replace(Ve, " "), !n3 && i4.startsWith(" ") && (i4 = i4.slice(1))), i4 = i4.replace(/\s+$/u, ""), i4.includes("\xAD")) {
      let e3 = !r3 && i4.endsWith("\xAD");
      i4 = i4.replaceAll("\xAD", "") + (e3 ? "-" : "");
    }
    return at(i4, t3.transform);
  }
  function Ue(e2, t3) {
    let n3 = "", r3 = 0;
    for (let i4 of e2) if (i4 === "	") {
      let e3 = t3 - r3 % t3;
      n3 += " ".repeat(e3), r3 += e3;
    } else n3 += i4, r3 += 1;
    return n3;
  }
  function We(e2, t3, n3) {
    if (Z2(e2, t3) <= n3 + 0.5) return e2;
    let r3 = [...e2], i4 = 0, a4 = r3.length;
    for (; i4 < a4; ) {
      let e3 = i4 + a4 + 1 >> 1;
      Z2(`${r3.slice(0, e3).join("")}\u2026`, t3) <= n3 + 0.5 ? i4 = e3 : a4 = e3 - 1;
    }
    return `${r3.slice(0, i4).join("")}\u2026`;
  }
  function Ke(e2, t3) {
    return t3 * (Math.abs(e2 - 1) < 0.01 ? 1 : Math.min(4, Math.max(0.125, Math.round(e2 * 8) / 8)));
  }
  function Ye(e2) {
    let t3 = Ke(e2.zoom, e2.dpr), n3 = Math.round(e2.box.width / e2.zoom * 4), r3 = Math.round(e2.box.height / e2.zoom * 4), i4 = Je(e2);
    return `t|${e2.text}|${e2.style.key}|${t3}|${n3}x${r3}|${i4}|${+!!e2.fill}`;
  }
  function Qe(e2) {
    let { style: t3, zoom: n3 } = e2, r3 = Ke(n3, e2.dpr), i4 = e2.box.width / n3, o4 = e2.box.height / n3, s4 = Me(t3), c4 = o4 * (s4.ascent / (s4.ascent + s4.descent || 1)), l4 = 0, u3 = 0, d3 = 0, f3 = 0;
    for (let [e3, n4, r4] of t3.shadows) l4 = Math.max(l4, r4 - e3), u3 = Math.max(u3, r4 + e3), d3 = Math.max(d3, r4 - n4), f3 = Math.max(f3, r4 + n4);
    let p3 = t3.size * 0.35, m3 = t3.size * 0.3 + d3, h3 = t3.size * 0.4 + f3;
    (i4 + p3 * 2 + l4 + u3) * r3 > Ze && (r3 = Ze / (i4 + p3 * 2 + l4 + u3));
    let g3 = Math.ceil((p3 + l4) * r3), _3 = Math.ceil(m3 * r3), v3 = Je(e2), y3 = Math.max(1, g3 + Math.ceil(i4 * r3 + v3) + Math.ceil((p3 + u3) * r3)), b3 = _3 + Math.round(c4 * r3), x3 = Math.max(1, b3 + Math.ceil((o4 - c4 + h3) * r3));
    if (x3 > Ze) return null;
    Q2 ? (Q2.width = y3, Q2.height = x3) : (Q2 = new OffscreenCanvas(y3, x3), Xe = Q2.getContext("2d", { willReadFrequently: true }));
    let S3 = Xe;
    if (!Q2 || !S3) return null;
    S3.setTransform(r3, 0, 0, r3, 0, 0), De(S3, t3), S3.textBaseline = "alphabetic", S3.direction = t3.direction, S3.textAlign = "start", S3.fillStyle = t3.color;
    let C3 = (g3 + v3) / r3, w3 = b3 / r3, T3 = t3.direction === "rtl", E3 = T3 ? C3 + i4 : C3, D3 = e2.text, O3 = 0;
    if (e2.fill && D3.includes(" ")) {
      let e3 = Z2(D3, t3), n4 = D3.split(" ").length - 1;
      i4 - e3 > 0.5 && n4 > 0 && (O3 = (i4 - e3) / n4);
    }
    let k3 = (e3) => {
      O3 > 0 && !Ae() ? tt(S3, D3, t3, E3 + e3, w3, O3, T3) : (O3 > 0 && (S3.wordSpacing = `${t3.wordSpacing + O3}px`), t3.letterSpacing !== 0 && !Ae() && !T3 ? rt(S3, D3, t3, E3 + e3, w3) : S3.fillText(D3, E3 + e3, w3));
    };
    if (t3.shadows.length) {
      for (let e3 = t3.shadows.length - 1; e3 >= 0; --e3) {
        let n4 = t3.shadows[e3];
        n4 && (S3.shadowColor = n4[3], S3.shadowBlur = n4[2] * r3, S3.shadowOffsetX = (n4[0] + 4096) * r3, S3.shadowOffsetY = n4[1] * r3, k3(-4096));
      }
      S3.shadowColor = "transparent", S3.shadowBlur = 0, S3.shadowOffsetX = 0, S3.shadowOffsetY = 0;
    }
    k3(0), D3 = "";
    for (let e3 of t3.decorations) {
      S3.fillStyle = e3.color;
      let n4 = e3.thickness > 0 ? e3.thickness : Math.max(1 / r3, t3.size / 14), a4 = C3;
      if (e3.underline) {
        let o5 = w3 + Math.max(1 / r3, t3.size * 0.09) + e3.offset;
        S3.fillRect(a4, $e(o5, r3), i4, et(n4, r3));
      }
      e3.overline && S3.fillRect(a4, $e(w3 - s4.ascent, r3), i4, et(n4, r3)), e3.lineThrough && S3.fillRect(a4, $e(w3 - s4.xHeight / 2 - n4 / 2, r3), i4, et(n4, r3));
    }
    return {
      image: a3(Q2),
      meta: {
        left: C3,
        baseline: b3,
        ascent: c4,
        scale: r3
      }
    };
  }
  function tt(e2, t3, n3, r3, i4, a4, o4) {
    let s4 = t3.split(" "), c4 = Z2(" ", n3) + a4, l4 = r3;
    for (let t4 of s4) {
      t4 && e2.fillText(t4, l4, i4);
      let r4 = Z2(t4, n3) + c4;
      l4 += o4 ? -r4 : r4;
    }
  }
  function rt(e2, t3, n3, r3, i4) {
    let a4 = nt ? Array.from(nt.segment(t3), (e3) => e3.segment) : [...t3], o4 = r3;
    for (let t4 of a4) e2.fillText(t4, o4, i4), o4 += Z2(t4, n3);
  }
  function it(e2, t3, n3, r3, i4) {
    let a4 = t3 / r3.scale, o4 = e2.x - r3.left * t3, s4 = e2.y + r3.ascent * t3 - r3.baseline * a4;
    return Math.abs(t3 - 1) < 0.01 && (o4 = Math.round(o4 * n3) / n3, s4 = Math.round((e2.y + r3.ascent) * n3) / n3 - r3.baseline / r3.scale), {
      x: o4,
      y: s4,
      width: i4.width * a4,
      height: i4.height * a4
    };
  }
  function at(e2, t3) {
    switch (t3) {
      case "uppercase":
        return e2.toUpperCase();
      case "lowercase":
        return e2.toLowerCase();
      case "capitalize":
        return e2.replace(new RegExp("(^|[\\s\\p{P}])(\\p{Ll})", "gu"), (e3, t4, n3) => t4 + n3.toUpperCase());
      default:
        return e2;
    }
  }
  function pt(e2, t3, n3, r3, i4, o4, s4, c4, l4) {
    let u3 = f2(n3, ",");
    if (!u3.length || !(r3 > 0 && i4 > 0)) return null;
    let p3 = f2(t3.backgroundSize, ","), m3 = f2(t3.backgroundPositionX, ","), h3 = f2(t3.backgroundPositionY, ","), g3 = f2(t3.backgroundRepeat, ","), _3 = f2(t3.backgroundOrigin, ","), v3 = f2(t3.backgroundClip, ","), y3 = [], b3 = "";
    for (let t4 = 0; t4 < u3.length; t4 += 1) {
      let n4 = u3[t4] ?? "none", r4 = ut(v3, t4) || "border-box";
      if (n4 === "none" || r4 === "text") continue;
      let i5 = null, a4 = null, o5 = ot.exec(n4);
      if (o5) {
        if (i5 = (o5[1] ?? o5[2] ?? o5[3] ?? "").replace(/\\(.)/g, "$1").trim(), !i5 || (a4 = X2(i5, e2, l4), !a4)) continue;
        b3 += `${a4.naturalWidth}x${a4.naturalHeight};`;
      } else if (!st.test(n4)) continue;
      y3.push({
        text: n4,
        url: i5,
        image: a4,
        size: ut(p3, t4) || "auto",
        x: ut(m3, t4) || "0%",
        y: ut(h3, t4) || "0%",
        repeat: ut(g3, t4) || "repeat",
        origin: ut(_3, t4) || "padding-box",
        clip: r4
      });
    }
    if (!y3.length) return null;
    let x3 = r3 / s4, S3 = i4 / s4, C3 = o4.map((e3) => e3 / s4), w3 = [
      d2(t3.paddingTop),
      d2(t3.paddingRight),
      d2(t3.paddingBottom),
      d2(t3.paddingLeft)
    ], T3 = c4 * s4;
    if (y3.every((e3) => !e3.url && !e3.text.startsWith("repeating-"))) {
      let e3 = Math.max(x3, S3);
      e3 * T3 > lt && (T3 = lt / e3);
    }
    x3 * S3 * T3 * T3 > ct && (T3 = Math.sqrt(ct / (x3 * S3))), T3 = Math.min(T3, 4096 / x3, 4096 / S3);
    let E3 = [
      "bg",
      n3,
      b3,
      t3.backgroundSize,
      t3.backgroundPositionX,
      t3.backgroundPositionY,
      t3.backgroundRepeat,
      t3.backgroundOrigin,
      t3.backgroundClip,
      Math.round(x3 * 4),
      Math.round(S3 * 4),
      C3.join(","),
      w3.join(","),
      T3.toFixed(3)
    ].join("|"), D3 = (e3) => {
      if (e3 === "border-box") return {
        x: 0,
        y: 0,
        width: x3,
        height: S3
      };
      let t4 = e3 === "content-box" ? [
        C3[0] + w3[0],
        C3[1] + w3[1],
        C3[2] + w3[2],
        C3[3] + w3[3]
      ] : C3;
      return {
        x: t4[3] ?? 0,
        y: t4[0] ?? 0,
        width: Math.max(0, x3 - (t4[1] ?? 0) - (t4[3] ?? 0)),
        height: Math.max(0, S3 - (t4[0] ?? 0) - (t4[2] ?? 0))
      };
    };
    return {
      key: E3,
      draw: () => {
        let e3 = Math.max(1, Math.ceil(x3 * T3)), t4 = Math.max(1, Math.ceil(S3 * T3));
        dt ? (dt.width = e3, dt.height = t4) : (dt = new OffscreenCanvas(e3, t4), ft = dt.getContext("2d", { willReadFrequently: true }));
        let n4 = dt, r4 = ft;
        if (!r4) return null;
        r4.scale(T3, T3);
        for (let e4 = y3.length - 1; e4 >= 0; --e4) {
          let t5 = y3[e4];
          t5 && gt(r4, t5, D3(t5.origin), D3(t5.clip), T3);
        }
        return a3(n4);
      }
    };
  }
  function mt2(e2, t3) {
    let n3 = e2.split(" ");
    if (n3.length === 2) {
      let e3 = p2(n3[1] ?? "", t3) ?? 0;
      return n3[0] === "right" || n3[0] === "bottom" ? t3 - e3 : e3;
    }
    switch (e2) {
      case "left":
      case "top":
        return 0;
      case "right":
      case "bottom":
        return t3;
      case "center":
        return t3 / 2;
    }
    let r3 = /^calc\(\s*(-?[\d.]+)%\s*([+-])\s*(-?[\d.]+)px\s*\)$/.exec(e2);
    return r3 ? Number(r3[1]) / 100 * t3 + (r3[2] === "-" ? -1 : 1) * Number(r3[3]) : p2(e2, t3) ?? 0;
  }
  function ht(e2, t3, n3) {
    if (e2 === "cover" || e2 === "contain") {
      if (!n3) return {
        width: t3.width,
        height: t3.height
      };
      let r4 = e2 === "cover" ? Math.max(t3.width / n3.width, t3.height / n3.height) : Math.min(t3.width / n3.width, t3.height / n3.height);
      return {
        width: n3.width * r4,
        height: n3.height * r4
      };
    }
    let [r3 = "auto", i4 = "auto"] = ((size, box) => size.replace(/(calc|clamp|min|max)\(([^()]*)\)/g, (all, fn2, args, at3) => {
      const base = at3 === 0 ? box.width : box.height;
      const [a5, b3, c4] = args.split(",").map((sum) => sum.trim().split(/\s+(?=[+-]\s)/).reduce((total, term) => {
        const value = parseFloat(term.replace(/\s/g, ""));
        return total + (term.endsWith("%") ? value / 100 * base : term.endsWith("px") ? value : NaN);
      }, 0));
      const px = fn2 === "calc" ? a5 : fn2 === "clamp" ? Math.max(a5, Math.min(b3, c4)) : Math[fn2](a5, b3);
      return Number.isFinite(px) ? px + "px" : all;
    }))(e2, t3).split(" "), a4 = r3 === "auto" ? null : p2(r3, t3.width), o4 = i4 === "auto" ? null : p2(i4, t3.height);
    return n3 ? a4 === null && o4 === null ? {
      width: n3.width,
      height: n3.height
    } : (a4 === null && (a4 = (o4 ?? 0) * n3.width / n3.height), o4 === null && (o4 = a4 * n3.height / n3.width), {
      width: a4,
      height: o4
    }) : {
      width: a4 ?? t3.width,
      height: o4 ?? t3.height
    };
  }
  function gt(e2, t3, n3, r3, i4) {
    if (r3.width <= 0 || r3.height <= 0) return;
    let a4 = t3.image ? {
      width: t3.image.naturalWidth || 1,
      height: t3.image.naturalHeight || 1
    } : null, o4 = ht(t3.size, n3, a4);
    if (!(o4.width > 0 && o4.height > 0)) return;
    let s4 = n3.x + mt2(t3.x, n3.width - o4.width), c4 = n3.y + mt2(t3.y, n3.height - o4.height), [l4, u3] = _t(t3.repeat);
    if (e2.save(), e2.beginPath(), e2.rect(r3.x, r3.y, r3.width, r3.height), e2.clip(), !l4 && !u3) {
      t3.image ? e2.drawImage(t3.image, s4, c4, o4.width, o4.height) : (e2.translate(s4, c4), Pt(e2, t3.text, o4.width, o4.height)), e2.restore();
      return;
    }
    let d3 = t3.image, f3 = a4?.width ?? 1, p3 = a4?.height ?? 1;
    if (!d3) {
      f3 = Math.max(1, Math.round(o4.width * i4)), p3 = Math.max(1, Math.round(o4.height * i4));
      let n4 = new OffscreenCanvas(f3, p3), r4 = n4.getContext("2d");
      if (!r4) {
        e2.restore();
        return;
      }
      r4.scale(f3 / o4.width, p3 / o4.height), Pt(r4, t3.text, o4.width, o4.height), d3 = n4;
    }
    let m3 = e2.createPattern(d3, l4 && u3 ? "repeat" : l4 ? "repeat-x" : "repeat-y");
    m3 && (m3.setTransform(new DOMMatrix().translateSelf(s4, c4).scaleSelf(o4.width / f3, o4.height / p3)), e2.fillStyle = m3, e2.fillRect(r3.x, r3.y, r3.width, r3.height)), e2.restore();
  }
  function _t(e2) {
    switch (e2) {
      case "no-repeat":
        return [false, false];
      case "repeat-x":
        return [true, false];
      case "repeat-y":
        return [false, true];
    }
    let [t3 = "repeat", n3 = t3] = e2.split(" ");
    return [t3 !== "no-repeat", n3 !== "no-repeat"];
  }
  function bt(e2) {
    let t3 = /^(-?[\d.]+(?:e-?\d+)?)(deg|rad|grad|turn)?$/i.exec(e2);
    if (!t3) return null;
    let n3 = Number(t3[1]);
    switch ((t3[2] ?? "deg").toLowerCase()) {
      case "rad":
        return n3;
      case "grad":
        return n3 * Math.PI / 200;
      case "turn":
        return n3 * Math.PI * 2;
      default:
        return n3 * Math.PI / 180;
    }
  }
  function xt(e2, t3) {
    if (e2.endsWith("%")) return Number.parseFloat(e2) / 100;
    if (e2.endsWith("px")) return t3 > 0 ? Number.parseFloat(e2) / t3 : 0;
    let n3 = bt(e2);
    if (n3 !== null && /[a-z]$/i.test(e2)) return n3 / (Math.PI * 2);
    let r3 = Number.parseFloat(e2);
    return Number.isFinite(r3) && r3 === 0 ? 0 : null;
  }
  function St(e2, n3) {
    let r3 = [];
    for (let i4 of e2) {
      let e3 = f2(i4, " "), a4 = [];
      for (; e3.length > 1 && yt.test(e3[e3.length - 1] ?? ""); ) a4.unshift(e3.pop() ?? "");
      if (e3.length === 1 && yt.test(e3[0] ?? "")) continue;
      let o4 = ue2(e3.join(" "));
      if (o4) {
        a4.length || r3.push({
          color: o4,
          pos: null
        });
        for (let e4 of a4) r3.push({
          color: o4,
          pos: xt(e4, n3)
        });
      }
    }
    return r3;
  }
  function Ct(e2) {
    if (!e2.length) return [];
    let t3 = e2[0], n3 = e2[e2.length - 1];
    t3 && t3.pos === null && (t3.pos = 0), n3 && n3.pos === null && (n3.pos = 1);
    let r3 = -Infinity;
    for (let t4 of e2) t4.pos !== null && (t4.pos = Math.max(t4.pos, r3), r3 = t4.pos);
    let i4 = 0;
    for (let t4 = 1; t4 < e2.length; t4 += 1) if (e2[t4]?.pos !== null) {
      let n4 = e2[i4]?.pos ?? 0, r4 = e2[t4]?.pos ?? n4;
      for (let a4 = i4 + 1; a4 < t4; a4 += 1) {
        let o4 = e2[a4];
        o4 && (o4.pos = n4 + (r4 - n4) * (a4 - i4) / (t4 - i4));
      }
      i4 = t4;
    }
    return e2.map((e3) => ({
      color: e3.color,
      pos: e3.pos ?? 0
    }));
  }
  function wt(e2, t3, n3) {
    let r3 = e2[0]?.pos ?? 0, i4 = (e2[e2.length - 1]?.pos ?? 0) - r3;
    if (!(i4 > 1e-6)) return e2;
    let a4 = Math.floor((t3 - r3) / i4), o4 = Math.ceil((n3 - r3) / i4), s4 = [];
    for (let t4 = a4; t4 <= o4 && s4.length < 2048; t4 += 1) for (let n4 of e2) s4.push({
      color: n4.color,
      pos: n4.pos + t4 * i4
    });
    return s4;
  }
  function Dt([e2, t3, n3]) {
    let r3 = Tt(e2), i4 = Tt(t3), a4 = Tt(n3), o4 = Math.cbrt(0.4122214708 * r3 + 0.5363325363 * i4 + 0.0514459929 * a4), s4 = Math.cbrt(0.2119034982 * r3 + 0.6806995451 * i4 + 0.1073969566 * a4), c4 = Math.cbrt(0.0883024619 * r3 + 0.2817188376 * i4 + 0.6299787005 * a4);
    return [
      0.2104542553 * o4 + 0.793617785 * s4 - 0.0040720468 * c4,
      1.9779984951 * o4 - 2.428592205 * s4 + 0.4505937099 * c4,
      0.0259040371 * o4 + 0.7827717662 * s4 - 0.808675766 * c4
    ];
  }
  function Ot([e2, t3, n3]) {
    let r3 = (e2 + 0.3963377774 * t3 + 0.2158037573 * n3) ** 3, i4 = (e2 - 0.1055613458 * t3 - 0.0638541728 * n3) ** 3, a4 = (e2 - 0.0894841775 * t3 - 1.291485548 * n3) ** 3;
    return [
      Et(4.0767416621 * r3 - 3.3077115913 * i4 + 0.2309699292 * a4),
      Et(-1.2684380046 * r3 + 2.6097574011 * i4 - 0.3413193965 * a4),
      Et(-0.0041960863 * r3 - 0.7034186147 * i4 + 1.707614701 * a4)
    ];
  }
  function kt(e2, t3, n3, r3) {
    let i4 = e2[3] + (t3[3] - e2[3]) * n3;
    if (i4 <= 0) return [
      0,
      0,
      0,
      0
    ];
    if (r3) {
      let r4 = Dt(e2), a5 = Dt(t3), [o4, s4, c4] = Ot([
        0,
        1,
        2
      ].map((o5) => ((r4[o5] ?? 0) * e2[3] + ((a5[o5] ?? 0) * t3[3] - (r4[o5] ?? 0) * e2[3]) * n3) / i4));
      return [
        o4,
        s4,
        c4,
        i4
      ];
    }
    let a4 = (r4) => (e2[r4] * e2[3] + (t3[r4] * t3[3] - e2[r4] * e2[3]) * n3) / i4;
    return [
      a4(0),
      a4(1),
      a4(2),
      i4
    ];
  }
  function Mt(t3, n3, r3, i4, a4) {
    let o4 = i4 - r3 || 1, s4 = (e2) => Math.min(1, Math.max(0, (e2 - r3) / o4));
    for (let o5 = 0; o5 < n3.length; o5 += 1) {
      let c4 = n3[o5];
      if (!c4) continue;
      t3.addColorStop(s4(c4.pos), de2(c4.color));
      let l4 = n3[o5 + 1];
      if (!(!l4 || l4.pos <= c4.pos || jt(c4.color, l4.color)) && !(c4.pos < r3 && l4.pos < r3 || c4.pos > i4 && l4.pos > i4)) for (let n4 = 1; n4 < At; n4 += 1) {
        let r4 = n4 / At;
        t3.addColorStop(s4(c4.pos + (l4.pos - c4.pos) * r4), de2(kt(c4.color, l4.color, r4, a4)));
      }
    }
  }
  function Nt(e2) {
    let t3 = e2.indexOf("in");
    if (t3 < 0) return false;
    let n3 = e2[t3 + 1] ?? "", r3 = t3 + 2;
    return e2[r3 + 1] === "hue" && (r3 += 2), e2.splice(t3, r3 - t3), n3 === "oklab" || n3 === "oklch";
  }
  function Pt(e2, t3, n3, r3) {
    let i4 = st.exec(t3);
    if (!i4) return;
    let a4 = !!i4[1], o4 = i4[2], s4 = f2(t3.slice(i4[0].length, t3.lastIndexOf(")")), ","), c4 = f2(s4[0] ?? "", " "), l4 = vt.has(c4[0] ?? "") || yt.test(c4[0] ?? ""), u3 = l4 ? c4 : [], d3 = l4 ? s4.slice(1) : s4, m3 = Nt(u3);
    if (o4 === "linear") {
      let t4 = Math.PI;
      if (u3[0] === "to") {
        let e3 = new Set(u3.slice(1)), i6 = e3.has("right") ? 1 : e3.has("left") ? -1 : 0, a5 = e3.has("bottom") ? 1 : e3.has("top") ? -1 : 0;
        t4 = i6 && a5 ? Math.atan2(i6 * r3, -(a5 * n3)) : i6 > 0 ? Math.PI / 2 : i6 < 0 ? -Math.PI / 2 : a5 < 0 ? 0 : Math.PI;
      } else u3[0] && (t4 = bt(u3[0]) ?? Math.PI);
      let i5 = Math.sin(t4), o5 = Math.cos(t4), s5 = Math.abs(n3 * i5) + Math.abs(r3 * o5), c5 = Ct(St(d3, s5));
      if (!c5.length) return;
      a4 && (c5 = wt(c5, 0, 1));
      let l5 = c5[0]?.pos ?? 0, f3 = c5[c5.length - 1]?.pos ?? 1;
      f3 - l5 < 1e-6 && (f3 = l5 + 1e-6);
      let p3 = n3 / 2, h4 = r3 / 2, g4 = (e3) => [p3 + i5 * s5 * (e3 - 0.5), h4 - o5 * s5 * (e3 - 0.5)], [_4, v4] = g4(l5), [y4, b4] = g4(f3), x4 = e2.createLinearGradient(_4, v4, y4, b4);
      Mt(x4, c5, l5, f3, m3), e2.fillStyle = x4, e2.fillRect(0, 0, n3, r3);
      return;
    }
    let h3 = u3.indexOf("at"), g3 = n3 / 2, _3 = r3 / 2;
    if (h3 >= 0) {
      let [e3 = "center", t4 = "center"] = u3.slice(h3 + 1);
      (e3 === "top" || e3 === "bottom" || t4 === "left" || t4 === "right") && ([e3, t4] = [t4, e3]), g3 = mt2(e3, n3), _3 = mt2(t4, r3);
    }
    let v3 = h3 >= 0 ? u3.slice(0, h3) : u3;
    if (o4 === "conic") {
      let t4 = v3.indexOf("from"), i5 = t4 >= 0 ? bt(v3[t4 + 1] ?? "0") ?? 0 : 0, o5 = Ct(St(d3, 1));
      if (!o5.length) return;
      a4 && (o5 = wt(o5, 0, 1));
      let s5 = e2.createConicGradient(i5 - Math.PI / 2, g3, _3);
      Mt(s5, o5, 0, 1, m3), e2.fillStyle = s5, e2.fillRect(0, 0, n3, r3);
      return;
    }
    let y3 = v3.includes("circle") || !v3.includes("ellipse") && v3.filter((e3) => yt.test(e3)).length === 1, b3 = v3.filter((e3) => yt.test(e3)), x3 = v3.find((e3) => e3.startsWith("closest-") || e3.startsWith("farthest-")) ?? "farthest-corner", S3 = [g3, n3 - g3].map(Math.abs), C3 = [_3, r3 - _3].map(Math.abs), w3 = {
      x: Math.min(...S3),
      y: Math.min(...C3)
    }, T3 = {
      x: Math.max(...S3),
      y: Math.max(...C3)
    }, E3, D3;
    if (b3.length) E3 = p2(b3[0] ?? "0", n3) ?? 0, D3 = y3 ? E3 : p2(b3[1] ?? b3[0] ?? "0", r3) ?? E3;
    else {
      let e3 = x3.endsWith("side"), t4 = x3.startsWith("closest") ? w3 : T3;
      y3 ? (E3 = D3 = e3 ? Math.min(t4.x, t4.y) : Math.hypot(t4.x, t4.y), e3 && x3.startsWith("farthest") && (E3 = D3 = Math.max(t4.x, t4.y))) : e3 ? (E3 = t4.x, D3 = t4.y) : (E3 = t4.x * Math.SQRT2, D3 = t4.y * Math.SQRT2);
    }
    E3 = Math.max(E3, 1e-3), D3 = Math.max(D3, 1e-3);
    let O3 = Ct(St(d3, E3));
    if (!O3.length) return;
    for (let e3 of O3) e3.pos = Math.max(0, e3.pos);
    if (a4) {
      let e3 = Math.max(...[0, n3].flatMap((e4) => [0, r3].map((t4) => Math.hypot((e4 - g3) / E3, (t4 - _3) / D3))));
      O3 = wt(O3, 0, e3);
    }
    let k3 = O3[0]?.pos ?? 0, A3 = O3[O3.length - 1]?.pos ?? 1;
    A3 - k3 < 1e-6 && (A3 = k3 + 1e-6);
    let ee3 = e2.createRadialGradient(g3, _3, k3 * E3, g3, _3, A3 * E3);
    Mt(ee3, O3, k3, A3, m3);
    let j3 = D3 / E3;
    e2.save(), e2.translate(0, _3), e2.scale(1, j3), e2.translate(0, -_3), e2.fillStyle = ee3, e2.fillRect(0, _3 - _3 / j3, n3, r3 / j3), e2.restore();
  }
  function Jt(e2, t3) {
    try {
      return e2.matches(t3);
    } catch {
      return false;
    }
  }
  function Yt(e2, t3) {
    return e2.owner === t3.owner && e2.flow.scroller === t3.flow.scroller && e2.flow.clip === t3.flow.clip && e2.abs.scroller === t3.abs.scroller && e2.abs.clip === t3.abs.clip && e2.fixed.scroller === t3.fixed.scroller && e2.fixed.clip === t3.fixed.clip && Math.abs(e2.opacity - t3.opacity) < 1e-4 && Math.abs(e2.zoom - t3.zoom) < 1e-4 && e2.flexItem === t3.flexItem && e2.decorations.length === t3.decorations.length && e2.decorations.every((e3, n3) => {
      let r3 = t3.decorations[n3];
      return !!r3 && e3.underline === r3.underline && e3.overline === r3.overline && e3.lineThrough === r3.lineThrough && e3.color === r3.color && e3.thickness === r3.thickness && e3.offset === r3.offset;
    }) && (e2.ellipsis === t3.ellipsis || !!e2.ellipsis && !!t3.ellipsis && e2.ellipsis.left === t3.ellipsis.left && e2.ellipsis.right === t3.ellipsis.right);
  }
  function Xt() {
    let e2 = {
      scroller: 0,
      clip: 0
    };
    return {
      owner: 0,
      flow: e2,
      abs: e2,
      fixed: {
        scroller: 1,
        clip: 0
      },
      opacity: 1,
      zoom: 1,
      decorations: [],
      ellipsis: null,
      flexItem: false
    };
  }
  function Zt(e2) {
    if (e2.shadowRoot) return e2.shadowRoot.childNodes;
    if (e2 instanceof HTMLSlotElement) {
      let t3 = e2.assignedNodes({ flatten: true });
      return t3.length ? t3 : e2.childNodes;
    }
    return e2.childNodes;
  }
  function $t(e2) {
    let t3 = document.createTreeWalker(e2, NodeFilter.SHOW_TEXT, { acceptNode: (e3) => Ge(e3.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP }).nextNode();
    return t3 instanceof Text ? t3 : null;
  }
  function en(e2, t3) {
    let n3 = "", r3 = e2;
    for (; r3 > 0; ) --r3, n3 = String.fromCharCode(97 + r3 % 26) + n3, r3 = Math.floor(r3 / 26);
    return t3 ? n3.toUpperCase() : n3;
  }
  function tn(e2, t3) {
    if (e2 <= 0 || e2 >= 4e3) return `${e2}`;
    let n3 = [
      [1e3, "m"],
      [900, "cm"],
      [500, "d"],
      [400, "cd"],
      [100, "c"],
      [90, "xc"],
      [50, "l"],
      [40, "xl"],
      [10, "x"],
      [9, "ix"],
      [5, "v"],
      [4, "iv"],
      [1, "i"]
    ], r3 = "", i4 = e2;
    for (let [e3, t4] of n3) for (; i4 >= e3; ) r3 += t4, i4 -= e3;
    return t3 ? r3.toUpperCase() : r3;
  }
  function nn(e2) {
    let t3 = e2.parentElement;
    if (e2 instanceof HTMLLIElement && e2.hasAttribute("value")) return e2.value;
    if (!t3) return 1;
    let n3 = [...t3.children].filter((e3) => e3.tagName === "LI"), r3 = t3 instanceof HTMLOListElement && t3.reversed, i4 = t3 instanceof HTMLOListElement && t3.hasAttribute("start") ? t3.start : r3 ? n3.length : 1;
    for (let t4 of n3) {
      if (t4 instanceof HTMLLIElement && t4.hasAttribute("value") && (i4 = t4.value), t4 === e2) return i4;
      i4 += r3 ? -1 : 1;
    }
    return i4;
  }
  function rn(e2, t3) {
    switch (t3) {
      case "disc":
        return "\u2022";
      case "circle":
        return "\u25E6";
      case "square":
        return "\u25AA";
      case "disclosure-closed":
        return "\u25B8";
      case "disclosure-open":
        return "\u25BE";
    }
    if (t3.startsWith('"') || t3.startsWith("'")) return t3.slice(1, -1);
    let n3 = nn(e2);
    switch (t3) {
      case "decimal-leading-zero":
        return `${n3 < 10 && n3 >= 0 ? "0" : ""}${n3}.`;
      case "lower-alpha":
      case "lower-latin":
        return `${en(n3, false)}.`;
      case "upper-alpha":
      case "upper-latin":
        return `${en(n3, true)}.`;
      case "lower-roman":
        return `${tn(n3, false)}.`;
      case "upper-roman":
        return `${tn(n3, true)}.`;
      default:
        return `${n3}.`;
    }
  }
  function an(e2, t3, n3) {
    let r3 = [];
    for (let i4 of e2.split(/\r?\n/)) {
      if (!i4) {
        r3.push("");
        continue;
      }
      let e3 = "";
      for (let a4 of i4.split(/(?<=\s)/)) {
        let i5 = e3 + a4;
        e3 && Z2(i5.trimEnd(), t3) > n3 ? (r3.push(e3.trimEnd()), e3 = a4) : e3 = i5;
      }
      if (r3.push(e3.trimEnd()), r3.length > 500) break;
    }
    return r3;
  }
  function ln(e2) {
    if (!(e2 instanceof SVGElement)) return null;
    let t3 = e2 instanceof SVGSVGElement ? e2 : e2.ownerSVGElement;
    for (; t3?.ownerSVGElement; ) t3 = t3.ownerSVGElement;
    return t3;
  }
  function un(e2, t3, n3) {
    let i4 = t3.telemetry, a4 = n3.backdrop, o4 = false, s4 = true, c4 = new ee2(), u3 = new l3((e3) => {
      d3.ready(e3), t3.requestFrame();
    }), d3 = new R2(u3), f3 = new pe2(u3, () => t3.requestFrame(), (e3) => Ce3(e3)), p3 = /* @__PURE__ */ new Map(), m3 = /* @__PURE__ */ new Set(), h3 = /* @__PURE__ */ new Set(), g3 = /* @__PURE__ */ new Set(), _3 = /* @__PURE__ */ new Set(), v3 = /* @__PURE__ */ new WeakSet(), y3 = /* @__PURE__ */ new WeakSet(), b3 = /* @__PURE__ */ new WeakSet(), x3 = new AbortController(), S3 = x3.signal, C3 = new Qt(e2, c4, u3, d3, {
      surfaceOf: (e3) => t3.surfaceOf(e3),
      sourceOf: (e3, t4) => f3.resourceOf(e3, t4),
      underGlass: (e3) => X4(e3),
      loaded: (e3) => {
        k3(e3, "deep"), M3();
      },
      shadow: (e3) => {
        b3.has(e3) || (b3.add(e3), H4.observe(e3, N3), W4(e3, "scroll", fe4));
      },
      watch: (e3) => {
        v3.has(e3) || (v3.add(e3), ie4?.observe(e3));
      },
      tainted: () => i4.tick("page.capture.tainted")
    });
    function k3(t4, n4) {
      if (o4 || !t4) return null;
      let r3 = t4.nodeType === 1 ? t4 : t4 instanceof ShadowRoot ? t4.host : t4.parentElement, i5 = n4;
      for (; r3 && !C3.records.has(r3); ) r3 = $2(r3), i5 = "shallow";
      return r3 ? (p3.get(r3) !== "deep" && p3.set(r3, i5), r3) : C3.records.has(e2) ? null : (p3.set(e2, "deep"), e2);
    }
    let A3 = null, j3 = typeof requestIdleCallback == "function";
    function M3() {
      o4 || A3 !== null || (A3 = j3 ? requestIdleCallback(xe3, { timeout: 250 }) : window.setTimeout(xe3, 50));
    }
    function te3() {
      A3 !== null && (j3 ? cancelIdleCallback(A3) : clearTimeout(A3), A3 = null);
    }
    let N3 = {
      subtree: true,
      childList: true,
      attributes: true,
      attributeOldValue: true,
      characterData: true
    }, P3 = (e3) => e3.nodeType === 1 ? e3.hasAttribute("data-lg-canvas") || e3.hasAttribute("data-lg-ignore") : e3.nodeType === 8, F4 = (e3) => !!(e3.nodeType === 1 ? e3 : e3.parentElement)?.closest("[data-lg-ignore],[data-lg-canvas]"), I4 = /* @__PURE__ */ new WeakMap(), L4 = 0, ne3 = /* @__PURE__ */ new WeakMap();
    function z4(e3) {
      let n4 = ne3.get(e3);
      if (n4?.generation === L4) return n4.value;
      let r3 = e3.drafts.length === 0;
      for (let n5 of e3.children) {
        if (!r3) break;
        r3 = n5.kind === "element" ? t3.surfaceOf(n5.el) ? n5.drafts.length === 0 : z4(n5) : false;
      }
      return n4 ? (n4.generation = L4, n4.value = r3) : ne3.set(e3, {
        generation: L4,
        value: r3
      }), r3;
    }
    let B4 = /* @__PURE__ */ new Set();
    function re3() {
      for (let e3 of B4) {
        let t4 = e3.el;
        if (C3.records.get(t4) === e3 && e3.state === "culled") {
          let n4 = c4.scrollers.get(e3.boxScroller)?.cull, r3 = t4.getBoundingClientRect();
          if (n4 && r3.width > 0 && r3.height > 0) {
            let t5 = c4.normalise(r3, e3.boxScroller);
            if (!T2(t5, n4)) {
              e3.rect = t5;
              continue;
            }
          }
        }
        k3(t4, "deep") && M3();
      }
      B4.clear();
    }
    function V4(e3, t4, n4) {
      if (!(e3 instanceof HTMLElement)) return false;
      let i5 = C3.records.get(e3);
      if (!i5) return false;
      if (n4 === "style" && i5.state !== "hidden" && z4(i5) && Ht(t4, e3.getAttribute("style"))) {
        if (i5.state === "culled") return B4.add(i5), true;
        if (I4.has(e3)) return true;
      }
      if (i5.state !== "drawn" || !z4(i5)) return false;
      let a5 = getComputedStyle(e3), o5 = [
        a5.display,
        a5.visibility,
        a5.opacity,
        a5.backgroundColor,
        a5.backgroundImage,
        a5.borderTopWidth,
        a5.borderRightWidth,
        a5.borderBottomWidth,
        a5.borderLeftWidth,
        a5.borderTopColor,
        a5.boxShadow,
        a5.outlineStyle,
        a5.filter,
        a5.clipPath,
        a5.overflow,
        a5.zIndex,
        a5.position,
        e3.offsetWidth,
        e3.offsetHeight
      ].join("|"), s5 = I4.get(e3);
      return I4.set(e3, o5), s5 === o5;
    }
    let H4 = new MutationObserver((e3) => {
      let t4 = false;
      for (let n4 of e3) {
        let e4 = n4.target;
        if (!F4(e4)) {
          if (n4.type === "attributes") {
            let r3 = n4.attributeName ?? "";
            if (r3.startsWith("data-lg-") || (r3 === "style" || r3 === "class") && V4(e4, n4.oldValue, r3)) continue;
            let i5 = ln(e4);
            i5 && ve(i5), t4 = k3(i5 ?? e4, "deep") !== null || t4;
          } else if (n4.type === "characterData") {
            let n5 = ln(e4.parentElement);
            n5 && ve(n5), t4 = k3(n5 ?? e4.parentElement, n5 ? "deep" : "shallow") !== null || t4;
          } else {
            let r3 = [...n4.addedNodes, ...n4.removedNodes];
            if (r3.length && r3.every(P3)) continue;
            let i5 = ln(e4);
            i5 && ve(i5), t4 = k3(i5 ?? e4, i5 ? "deep" : "shallow") !== null || t4;
          }
        }
      }
      t4 && M3();
    });
    H4.observe(e2, N3);
    let U4 = new MutationObserver(() => {
      k3(e2, "deep"), M3();
    });
    for (let t4 of [document.documentElement, document.body]) t4 && !e2.contains(t4) && t4 !== e2 && U4.observe(t4, {
      attributes: true,
      attributeFilter: cn
    });
    let ie4 = typeof ResizeObserver < "u" ? new ResizeObserver((t4) => {
      let n4 = false;
      for (let r3 of t4) y3.has(r3.target) ? n4 = k3(r3.target, r3.target === e2 ? "deep" : "shallow") !== null || n4 : y3.add(r3.target);
      n4 && M3();
    }) : null;
    v3.add(e2), ie4?.observe(e2);
    let W4 = (e3, t4, n4) => e3.addEventListener(t4, n4, {
      capture: true,
      passive: true,
      signal: S3
    }), G4 = (e3) => {
      let t4 = e3.composedPath()[0] ?? e3.target;
      return t4 instanceof Element ? t4 : null;
    }, K3 = (e3) => !!e3.closest("[data-lg-ignore]"), ae4 = (e3) => {
      let t4 = G4(e3);
      t4 && !K3(t4) && k3(t4, "deep") && M3();
    };
    for (let t4 of [
      "load",
      "error",
      "input",
      "change",
      "toggle",
      "focusin",
      "focusout"
    ]) W4(e2, t4, ae4);
    let oe4 = (e3) => {
      e3 && !K3(e3) && (g3.add(e3), t3.requestFrame());
    }, se4 = (e3) => {
      if (!e3 || !g3.delete(e3)) return;
      let n4 = k3(e3, "deep");
      n4 && (h3.add(n4), M3(), t3.requestFrame());
    };
    W4(e2, "transitionrun", (e3) => oe4(G4(e3))), W4(e2, "animationstart", (e3) => oe4(G4(e3)));
    for (let t4 of [
      "transitionend",
      "transitioncancel",
      "animationend",
      "animationcancel"
    ]) W4(e2, t4, (e3) => se4(G4(e3)));
    let ce4 = /* @__PURE__ */ new WeakSet();
    function le4() {
      let n4 = t3.scriptedAnimations ? t3.scriptedAnimations() : null;
      if (n4 === null && typeof e2.getAnimations != "function") return;
      let r3 = n4 ?? e2.getAnimations({ subtree: true });
      for (let t4 of r3) {
        if ("animationName" in t4 || "transitionProperty" in t4 || ce4.has(t4) || t4.playState !== "running") continue;
        let r4 = t4.effect instanceof KeyframeEffect ? t4.effect.target : null;
        if (n4 !== null && r4 && e2 !== document.body && !e2.contains(r4) || (ce4.add(t4), !r4 || K3(r4))) continue;
        oe4(r4);
        let i5 = () => se4(r4);
        t4.addEventListener("finish", i5, {
          once: true,
          signal: S3
        }), t4.addEventListener("cancel", i5, {
          once: true,
          signal: S3
        }), t4.addEventListener("remove", i5, {
          once: true,
          signal: S3
        });
      }
    }
    let ue4 = (t4) => {
      let n4 = G4(t4);
      if (!n4 || K3(n4)) return;
      let r3 = t4.relatedTarget, i5 = n4;
      if (r3 instanceof Node) {
        let t5 = 0;
        for (let a5 = $2(n4); a5 && a5 !== e2 && !a5.contains(r3) && t5 < sn; a5 = $2(a5)) i5 = a5, t5 += 1;
      }
      k3(i5, "deep") && M3();
    };
    W4(e2, "pointerover", ue4), W4(e2, "pointerout", ue4);
    let de4 = (e3) => {
      e3.moved = true;
      for (let t4 of e3.sticky) _3.add(t4);
      t3.onScrolled ? t3.onScrolled() : t3.requestFrame();
    }, fe4 = (e3) => {
      let n4 = e3.target;
      if (n4 === document || n4 === document.documentElement || n4 === document.body || !(n4 instanceof Element) || K3(n4)) return;
      let r3 = c4.scrollerFor(n4);
      r3 ? de4(r3) : C3.records.has(n4) && k3(n4, "deep") && (m3.add(n4), t3.onScrolled ? t3.onScrolled() : t3.requestFrame());
    };
    W4(e2, "scroll", fe4), window.addEventListener("scroll", () => {
      let e3 = c4.scrollers.get(0);
      e3 && de4(e3);
    }, {
      passive: true,
      signal: S3
    }), window.visualViewport?.addEventListener("scroll", () => t3.requestFrame(), {
      passive: true,
      signal: S3
    }), window.visualViewport?.addEventListener("resize", () => t3.requestFrame(), {
      passive: true,
      signal: S3
    }), window.addEventListener("resize", () => {
      k3(e2, "deep"), M3();
    }, {
      passive: true,
      signal: S3
    });
    let q4 = () => {
      typeof matchMedia == "function" && matchMedia(`(resolution: ${devicePixelRatio}dppx)`)?.addEventListener?.("change", () => {
        C3.epoch += 1, k3(e2, "deep"), m3.add(e2), t3.requestFrame(), q4();
      }, {
        once: true,
        signal: S3
      });
    };
    q4(), document.fonts?.addEventListener("loadingdone", () => {
      C3.epoch += 1, Ne(), k3(e2, "deep"), M3();
    }, { signal: S3 });
    let J4 = null;
    function Y4() {
      if (J4) return J4;
      J4 = [];
      let e3 = {
        x: 0,
        y: 0,
        width: innerWidth,
        height: innerHeight
      };
      for (let n4 of t3.surfaces()) {
        if (!n4.isConnected) continue;
        let r3 = t3.surfaceOf(n4);
        if (!r3) continue;
        let i5 = t3.surfaceRect?.(n4), a5;
        if (i5) {
          if (i5.width <= 0 || i5.height <= 0) continue;
          a5 = D2(i5, on, on);
        } else {
          let e4 = n4.getBoundingClientRect();
          if (e4.width <= 0 || e4.height <= 0) continue;
          a5 = D2({
            x: e4.left,
            y: e4.top,
            width: e4.width,
            height: e4.height
          }, on, on);
        }
        J4.push({
          id: r3.id,
          labelsInGlass: r3.labelsInGlass,
          rect: a5,
          onScreen: T2(a5, e3)
        });
      }
      return J4;
    }
    function X4(e3) {
      let n4 = C3.records.get(e3);
      for (let t4 = e3; !n4 && t4; t4 = $2(t4)) n4 = C3.records.get(t4);
      if (!n4) return false;
      let r3 = t3.surfaceOf(n4.el), i5 = r3 ? r3.id : n4.input.owner, a5 = Y4();
      if (i5 !== 0 && (r3?.labelsInGlass || a5.some((e4) => e4.id === i5 && e4.labelsInGlass))) return true;
      let o5 = n4.rect, s5 = n4.boxScroller;
      for (let e4 = n4.parent; (o5.width <= 0 || o5.height <= 0) && e4; e4 = e4.parent) o5 = e4.rect, s5 = e4.boxScroller;
      let l4 = c4.chain(s5), u4 = O2(o5, -l4.x, -l4.y);
      return i5 === 0 ? a5.some((e4) => e4.onScreen && T2(e4.rect, u4)) : a5.some((e4) => e4.onScreen && e4.id !== i5 && T2(e4.rect, u4));
    }
    let me3 = (e3) => {
      let t4 = 0;
      for (let n4 = $2(e3); n4; n4 = $2(n4)) t4 += 1;
      return t4;
    };
    function he3(e3) {
      let t4 = c4.chain(e3.id);
      if (e3.id === 0) return {
        x: t4.x,
        y: t4.y,
        width: innerWidth,
        height: innerHeight
      };
      let n4 = c4.clipRect(e3.clip);
      if (!n4) return null;
      let r3 = c4.chain(e3.parent);
      return O2(n4, t4.x - r3.x, t4.y - r3.y);
    }
    function ge3(e3) {
      let t4 = he3(e3);
      if (!t4 || !e3.cull) return 0;
      let n4 = Math.max(t4.width, 256), r3 = Math.max(t4.height, 256);
      return E2(D2(e3.cull, -n4 * 0.85, -r3 * 0.85), t4) ? +!E2(D2(e3.cull, -n4 * 0.5, -r3 * 0.5), t4) : 2;
    }
    function _e3(t4) {
      let n4 = he3(t4), r3 = t4.id === 0 ? C3.records.get(e2) : t4.el ? C3.records.get(t4.el) : void 0;
      n4 && r3 && (t4.cull = D2(n4, Math.max(n4.width, 256), Math.max(n4.height, 256)), C3.recull(r3, t4.id));
    }
    function ye3(t4, n4, r3) {
      i4.time("page.capture", () => {
        let i5 = !C3.records.has(e2), a5 = i5 || t4.some(([t5, n5]) => t5 === e2 && n5 === "deep"), o5 = t4.map(([e3]) => e3);
        for (let t5 of n4) o5.push(t5.el ?? e2);
        for (let e3 of r3) o5.push(e3.el);
        C3.until = performance.now() + 5, C3.begin(o5, a5);
        try {
          if (i5) C3.walk(e2, Xt(), null, true);
          else {
            let e3 = t4.map(([e4, t5]) => ({
              element: e4,
              mode: t5,
              depth: me3(e4)
            }));
            e3.sort((e4, t5) => e4.depth - t5.depth);
            let n5 = /* @__PURE__ */ new Set(), r4 = /* @__PURE__ */ new Set();
            for (let { element: t5, mode: i7 } of e3) {
              let e4 = false;
              for (let r5 = $2(t5); r5 && !e4; r5 = $2(r5)) e4 = n5.has(r5);
              if (e4) continue;
              let a7 = C3.records.get(t5);
              if (!a7) continue;
              let o6 = a7.rect;
              C3.walk(t5, a7.input, a7.parent, i7 === "deep"), i7 === "deep" && n5.add(t5), a7.parent && !w2(o6, a7.rect) && r4.add(a7.parent);
            }
            let i6 = [...r4].sort((e4, t5) => me3(t5.el) - me3(e4.el)), a6 = /* @__PURE__ */ new Set();
            for (let e4 of i6) for (let t5 = e4; t5 && !a6.has(t5) && (a6.add(t5), C3.records.get(t5.el) === t5); t5 = t5.parent) {
              let e5 = t5.rect;
              if (C3.walk(t5.el, t5.input, t5.parent, false), w2(e5, t5.rect)) break;
            }
          }
          for (let e3 of r3) C3.records.get(e3.el) === e3 && e3.state !== "hidden" && C3.reconcile(e3);
          for (let e3 of n4) _e3(e3);
          d3.commit(C3.records.get(e2) ?? null);
        } finally {
          C3.until = Infinity, C3.end(), L4 += 1;
        }
        if (C3.rest.size) {
          for (let e3 of C3.rest) C3.records.has(e3) && p3.set(e3, "deep");
          C3.rest.clear(), A3 === null && (A3 = j3 ? requestIdleCallback(xe3, { timeout: 250 }) : window.setTimeout(xe3, 16));
        }
      });
    }
    function be3() {
      if (!C3.records.has(e2) || !s4 && !d3.pending && !u3.hasPending() && !c4.hasChanges()) return false;
      let { upsert: n4, remove: r3 } = d3.take(), { bitmaps: o5, transfer: l4, releases: f4 } = u3.take(), { scrollers: p4, clips: m4 } = c4.take(s4);
      if (!s4 && !n4.length && !r3.length && !o5.length && !f4.length && !p4.length && !m4.length) return false;
      let h4 = {
        reset: s4,
        scrollers: p4,
        clips: m4,
        upsert: n4,
        remove: r3,
        bitmaps: o5,
        releaseBitmaps: f4,
        backdrop: a4
      };
      return s4 = false, i4.tick("page.capture.items", n4.length), t3.send(h4, l4), true;
    }
    function xe3() {
      if (A3 = null, o4) return;
      J4 = null, c4.begin(), re3();
      let e3 = [...p3];
      p3.clear(), m3.clear(), h3.clear();
      let n4 = [];
      for (let e4 of c4.scrollers.values()) e4.moved && (e4.moved = false, ge3(e4) > 0 && n4.push(e4));
      let r3 = [..._3];
      _3.clear(), (e3.length || n4.length || r3.length) && ye3(e3, n4, r3), c4.prune(), be3() && t3.requestFrame();
    }
    function Se3() {
      if (o4) return;
      J4 = null, c4.begin(), re3();
      for (let e3 of C3.forms) {
        let t4 = e3.el;
        !t4.isConnected || C3.records.get(t4) !== e3 ? C3.forms.delete(e3) : (t4 instanceof HTMLSelectElement ? `${t4.selectedIndex}` : t4.value) !== e3.value && k3(t4, "deep") && (X4(t4) && m3.add(t4), M3());
      }
      le4();
      let n4 = false;
      for (let e3 of g3) {
        if (!e3.isConnected) {
          g3.delete(e3);
          continue;
        }
        if (!X4(e3)) continue;
        let t4 = k3(e3, "deep");
        t4 && (m3.add(t4), n4 = true);
      }
      let r3 = [];
      for (let [t4, n5] of p3) (t4 === e2 && !C3.records.has(e2) || m3.has(t4) || X4(t4)) && r3.push([t4, n5]);
      for (let [e3] of r3) p3.delete(e3), m3.delete(e3);
      h3.clear();
      let i5 = [], a5 = false;
      for (let e3 of c4.scrollers.values()) {
        if (!e3.moved) continue;
        let t4 = ge3(e3);
        t4 === 2 ? (e3.moved = false, i5.push(e3)) : t4 === 1 ? a5 = true : e3.moved = false;
      }
      let s5 = [..._3];
      _3.clear(), (r3.length || i5.length || s5.length) && ye3(r3, i5, s5), (a5 || p3.size) && M3(), be3(), n4 && t3.requestFrame();
    }
    function Ce3(n4) {
      if (o4) return;
      L4 += 1;
      let r3 = k3(n4 ?? e2, "deep");
      r3 && m3.add(r3), M3(), t3.requestFrame();
    }
    return p3.set(e2, "deep"), m3.add(e2), M3(), {
      scrollDeltas: () => c4.deltas(),
      scrolledFrom: (e3) => c4.movedFrom(e3),
      invalidate: Ce3,
      flush: Se3,
      addSource: (e3) => f3.add(e3),
      scrollerOf: (e3) => c4.scrollerFor(e3)?.id ?? null,
      settled: () => C3.records.has(e2) && m3.size === 0 && h3.size === 0 && !u3.busy,
      destroy() {
        o4 || (o4 = true, te3(), x3.abort(), H4.disconnect(), U4.disconnect(), ie4?.disconnect(), f3.dispose(), u3.dispose(), p3.clear(), m3.clear(), h3.clear(), g3.clear(), _3.clear(), B4.clear());
      }
    };
  }
  var i3, s3, c3, l3, u2, d2, v2, x2, S2, w2, T2, E2, D2, O2, k2, A2, ee2, F3, I2, L2, R2, B2, V2, H2, ie2, W2, ae2, le2, de3, J, Y, pe2, me, he, ge, _e, ye, Se, we, Te, Oe, ke, Ae, je, Fe, Ve, Ge, qe, Je, Q2, Xe, Ze, $e, et, nt, ot, st, ct, lt, ut, dt, ft, vt, yt, Tt, Et, At, jt, Ft, It, Lt, Rt, zt, Bt, Vt, Ht2, Ut, Wt, Gt, Kt, qt, Qt, on, sn, cn, $2;
  var init_capture_dEkk0D9e = __esm({
    "node_modules/@moerat/liquid-glass/dist/chunks/capture-dEkk0D9e.js"() {
      init_scene_0oCX2wJL();
      i3 = /* @__PURE__ */ new WeakSet();
      s3 = 8388608;
      c3 = 512;
      l3 = class {
        onReady;
        byKey = /* @__PURE__ */ new Map();
        idle = /* @__PURE__ */ new Set();
        idleDrawn = /* @__PURE__ */ new Set();
        drawn = /* @__PURE__ */ new WeakSet();
        idlePixels = 0;
        nextId = 1;
        uploads = /* @__PURE__ */ new Map();
        releases = [];
        sent = /* @__PURE__ */ new Set();
        disposed = false;
        producing = 0;
        constructor(e2) {
          this.onReady = e2;
        }
        get(e2) {
          let t3 = this.byKey.get(e2);
          return t3 && this.wake(t3), t3;
        }
        wake(e2) {
          (this.idle.delete(e2) || this.idleDrawn.delete(e2)) && (this.idlePixels -= e2.width * e2.height);
        }
        create(e2, t3, n3) {
          let r3 = {
            key: e2,
            keep: n3,
            bitmap: this.nextId++,
            state: "pending",
            width: 0,
            height: 0,
            refs: 0,
            waiting: /* @__PURE__ */ new Set(),
            owned: t3,
            meta: null,
            generation: 0
          };
          return t3 || this.byKey.set(e2, r3), r3;
        }
        putSync(e2, t3) {
          let n3 = this.create(e2, false, true);
          return this.drawn.add(n3), this.ready(n3, t3), n3;
        }
        putAsync(e2, t3) {
          let n3 = this.create(e2, false, true);
          return this.producing += 1, t3().then((t4) => {
            if (--this.producing, !t4) return this.fail(n3);
            this.disposed || this.byKey.get(e2) !== n3 ? t4.close() : (this.ready(n3, t4), this.onReady(n3));
          }, () => {
            --this.producing, this.fail(n3);
          }), n3;
        }
        get busy() {
          return this.producing > 0;
        }
        owned(e2) {
          return this.create(e2, true, false);
        }
        replace(e2, t3) {
          if (this.disposed) {
            t3.close();
            return;
          }
          let n3 = e2.state === "ready", r3 = e2.width !== t3.width || e2.height !== t3.height;
          this.ready(e2, t3), r3 && n3 && (e2.generation += 1), (!n3 || r3) && this.onReady(e2);
        }
        ready(e2, t3) {
          e2.state = "ready", e2.width = t3.width, e2.height = t3.height;
          let n3 = this.uploads.get(e2.bitmap);
          n3 && n3 !== t3 && n3.close(), this.uploads.set(e2.bitmap, t3);
        }
        fail(e2) {
          e2.state = "failed", e2.waiting.clear();
        }
        acquire(e2) {
          e2.refs += 1, e2.refs === 1 && this.wake(e2);
        }
        release(e2) {
          --e2.refs, e2.refs > 0 || e2.owned || (e2.refs = 0, e2.state === "failed" ? this.byKey.delete(e2.key) : e2.keep ? ((this.drawn.has(e2) ? this.idleDrawn : this.idle).add(e2), this.idlePixels += e2.width * e2.height, this.trim(s3, c3)) : this.free(e2));
        }
        trim(e2, t3) {
          for (let n3 of [this.idleDrawn, this.idle]) for (let r3 of n3) {
            if (this.idlePixels <= e2 && this.idle.size + this.idleDrawn.size <= t3) return;
            n3.delete(r3), this.idlePixels -= r3.width * r3.height, this.free(r3);
          }
        }
        drop(e2) {
          this.free(e2);
        }
        free(e2) {
          this.byKey.get(e2.key) === e2 && this.byKey.delete(e2.key), e2.waiting.clear();
          let t3 = this.uploads.get(e2.bitmap);
          t3 && (t3.close(), this.uploads.delete(e2.bitmap)), this.sent.delete(e2.bitmap) && this.releases.push(e2.bitmap), e2.state = "failed";
        }
        hasPending() {
          return this.uploads.size > 0 || this.releases.length > 0;
        }
        take() {
          let e2 = [], t3 = [];
          for (let [n4, r3] of this.uploads) e2.push({
            id: n4,
            image: r3,
            snapshot: o3(r3)
          }), t3.push(r3), this.sent.add(n4);
          this.uploads = /* @__PURE__ */ new Map();
          let n3 = this.releases;
          return this.releases = [], {
            bitmaps: e2,
            transfer: t3,
            releases: n3
          };
        }
        dispose() {
          this.disposed = true;
          for (let e2 of this.uploads.values()) e2.close();
          this.uploads.clear(), this.byKey.clear(), this.idle.clear(), this.idleDrawn.clear();
        }
      };
      u2 = [
        0,
        0,
        0,
        0
      ];
      d2 = (e2) => {
        let t3 = Number.parseFloat(e2);
        return Number.isFinite(t3) ? t3 : 0;
      };
      v2 = (e2) => /^-?[\d.]+(?:e-?\d+)?(px)?$/i.test(e2);
      x2 = /^matrix\(([^,]+),\s*([^,]+),\s*([^,]+),\s*([^,]+),/;
      S2 = /^matrix3d\(([^,]+),\s*([^,]+),\s*([^,]+),\s*[^,]+,\s*([^,]+),\s*([^,]+),/;
      w2 = (e2, t3, n3 = 0.01) => Math.abs(e2.x - t3.x) < n3 && Math.abs(e2.y - t3.y) < n3 && Math.abs(e2.width - t3.width) < n3 && Math.abs(e2.height - t3.height) < n3;
      T2 = (e2, t3) => e2.x < t3.x + t3.width && t3.x < e2.x + e2.width && e2.y < t3.y + t3.height && t3.y < e2.y + e2.height;
      E2 = (e2, t3) => t3.x >= e2.x && t3.y >= e2.y && t3.x + t3.width <= e2.x + e2.width && t3.y + t3.height <= e2.y + e2.height;
      D2 = (e2, t3, n3) => ({
        x: e2.x - t3,
        y: e2.y - n3,
        width: e2.width + t3 * 2,
        height: e2.height + n3 * 2
      });
      O2 = (e2, t3, n3) => ({
        x: e2.x + t3,
        y: e2.y + n3,
        width: e2.width,
        height: e2.height
      });
      k2 = /* @__PURE__ */ new Float32Array(24);
      A2 = (e2, t3) => e2[0] === t3[0] && e2[1] === t3[1] && e2[2] === t3[2] && e2[3] === t3[3];
      ee2 = class {
        scrollers = /* @__PURE__ */ new Map();
        scrollerOf = /* @__PURE__ */ new WeakMap();
        clips = /* @__PURE__ */ new Map();
        clipOf = /* @__PURE__ */ new WeakMap();
        nextScroller = 2;
        nextClip = 1;
        changedScrollers = /* @__PURE__ */ new Set();
        changedClips = /* @__PURE__ */ new Set();
        chains = /* @__PURE__ */ new Map();
        constructor() {
          this.scrollers.set(0, this.state(0, null, -1, 1)), this.scrollers.set(1, this.state(1, null, 0, 1)), this.changedScrollers.add(1);
        }
        state(e2, t3, n3, r3) {
          let i4 = t3 ? {
            x: t3.scrollLeft,
            y: t3.scrollTop
          } : e2 === 0 ? {
            x: scrollX,
            y: scrollY
          } : {
            x: 0,
            y: 0
          };
          return {
            id: e2,
            el: t3,
            parent: n3,
            baseX: i4.x,
            baseY: i4.y,
            zoom: r3,
            cull: null,
            clip: 0,
            sticky: /* @__PURE__ */ new Set(),
            moved: false
          };
        }
        begin() {
          this.chains.clear();
        }
        own(e2) {
          let t3 = this.scrollers.get(e2);
          if (!t3) return {
            x: 0,
            y: 0
          };
          if (e2 === 0) return {
            x: scrollX - t3.baseX,
            y: scrollY - t3.baseY
          };
          if (e2 === 1) {
            let e3 = this.own(0);
            return {
              x: -e3.x,
              y: -e3.y
            };
          }
          let n3 = t3.el;
          return n3 ? {
            x: (n3.scrollLeft - t3.baseX) * t3.zoom,
            y: (n3.scrollTop - t3.baseY) * t3.zoom
          } : {
            x: 0,
            y: 0
          };
        }
        chain(e2) {
          let t3 = this.chains.get(e2);
          if (t3) return t3;
          let n3 = 0, r3 = 0, i4 = 0;
          for (let t4 = e2; t4 >= 0 && i4 < 64; i4 += 1) {
            let e3 = this.own(t4);
            n3 += e3.x, r3 += e3.y, t4 = this.scrollers.get(t4)?.parent ?? -1;
          }
          let a4 = {
            x: n3,
            y: r3
          };
          return this.chains.set(e2, a4), a4;
        }
        normalise(e2, t3) {
          let n3 = this.chain(t3);
          return {
            x: e2.left + n3.x,
            y: e2.top + n3.y,
            width: e2.width,
            height: e2.height
          };
        }
        scrollerFor(e2) {
          let t3 = this.scrollerOf.get(e2);
          return t3 === void 0 ? void 0 : this.scrollers.get(t3);
        }
        ensureScroller(e2, t3, n3, r3) {
          let i4 = this.scrollerOf.get(e2), a4 = i4 === void 0 ? void 0 : this.scrollers.get(i4);
          return a4 ? a4.parent !== t3 && (a4.parent = t3, this.changedScrollers.add(a4.id), this.chains.clear()) : (a4 = this.state(this.nextScroller++, e2, t3, n3), this.scrollers.set(a4.id, a4), this.scrollerOf.set(e2, a4.id), this.changedScrollers.add(a4.id)), a4.zoom = n3, a4.clip = r3, a4;
        }
        ensureClip(e2, t3, n3, r3, i4) {
          let a4 = this.clipOf.get(e2), o4 = a4 === void 0 ? void 0 : this.clips.get(a4);
          if (o4) return o4.parent === t3 && o4.scroller === n3 && w2(o4.rect, r3) && A2(o4.radii, i4) || (o4.parent = t3, o4.scroller = n3, o4.rect = r3, o4.radii = i4, this.changedClips.add(o4.id)), o4.id;
          let s4 = this.nextClip++;
          return this.clips.set(s4, {
            id: s4,
            el: e2,
            parent: t3,
            scroller: n3,
            rect: r3,
            radii: i4
          }), this.clipOf.set(e2, s4), this.changedClips.add(s4), s4;
        }
        clipRect(e2) {
          return this.clips.get(e2)?.rect ?? null;
        }
        clipScroller(e2) {
          return this.clips.get(e2)?.scroller ?? 0;
        }
        shiftClip(e2, t3, n3) {
          let r3 = this.clips.get(e2);
          r3 && (r3.rect = {
            x: r3.rect.x + t3,
            y: r3.rect.y + n3,
            width: r3.rect.width,
            height: r3.rect.height
          }, this.changedClips.add(e2));
        }
        deltas() {
          let e2 = new Float32Array(this.scrollers.size * 3);
          return this.fillDeltas(e2), e2;
        }
        movedFrom(e2) {
          if (e2.length !== this.scrollers.size * 3) return true;
          k2.length < e2.length && (k2 = new Float32Array(e2.length)), this.fillDeltas(k2);
          for (let t3 = 0; t3 < e2.length; t3 += 1) if (k2[t3] !== e2[t3]) return true;
          return false;
        }
        fillDeltas(e2) {
          let t3 = scrollX, n3 = scrollY, r3 = this.scrollers.get(0), i4 = 0;
          for (let a4 of this.scrollers.values()) {
            let o4, s4;
            a4.id === 0 ? (o4 = t3 - a4.baseX, s4 = n3 - a4.baseY) : a4.id === 1 ? (o4 = r3 ? r3.baseX - t3 : 0, s4 = r3 ? r3.baseY - n3 : 0) : a4.el ? (o4 = (a4.el.scrollLeft - a4.baseX) * a4.zoom, s4 = (a4.el.scrollTop - a4.baseY) * a4.zoom) : (o4 = 0, s4 = 0), e2[i4] = a4.id, e2[i4 + 1] = o4, e2[i4 + 2] = s4, i4 += 3;
          }
        }
        prune() {
          for (let [e2, t3] of this.scrollers) t3.el && !t3.el.isConnected && (this.scrollers.delete(e2), this.scrollerOf.delete(t3.el));
          for (let [e2, t3] of this.clips) t3.el.isConnected || (this.clips.delete(e2), this.clipOf.delete(t3.el), this.changedClips.delete(e2));
        }
        hasChanges() {
          return this.changedScrollers.size > 0 || this.changedClips.size > 0;
        }
        take(e2) {
          let t3 = [], n3 = [], r3 = e2 ? this.scrollers.keys() : this.changedScrollers.values();
          for (let e3 of r3) {
            let n4 = this.scrollers.get(e3);
            n4 && e3 !== 0 && t3.push({
              id: e3,
              parent: n4.parent
            });
          }
          let i4 = e2 ? this.clips.keys() : this.changedClips.values();
          for (let e3 of i4) {
            let t4 = this.clips.get(e3);
            t4 && n3.push({
              id: e3,
              parent: t4.parent,
              scroller: t4.scroller,
              rect: t4.rect,
              radii: t4.radii
            });
          }
          return this.changedScrollers.clear(), this.changedClips.clear(), {
            scrollers: t3,
            clips: n3
          };
        }
      };
      F3 = 1024;
      I2 = 1e-4;
      L2 = 1e12;
      R2 = class {
        store;
        live = /* @__PURE__ */ new Map();
        sent = /* @__PURE__ */ new Map();
        touched = /* @__PURE__ */ new Map();
        retired = /* @__PURE__ */ new Set();
        released = [];
        structural = false;
        upserts = /* @__PURE__ */ new Map();
        removes = /* @__PURE__ */ new Set();
        constructor(e2) {
          this.store = e2;
        }
        adopt(e2) {
          let t3 = this.touched.get(e2.key) ?? this.live.get(e2.key);
          t3 && !Number.isFinite(e2.order) && (e2.order = t3.order), this.touched.set(e2.key, e2), e2.kind === "bitmap" && this.store.acquire(e2.res), this.structural = true;
        }
        retire(e2) {
          this.touched.get(e2.key) === e2 && this.touched.delete(e2.key), this.retired.add(e2.key), e2.kind === "bitmap" && this.released.push(e2.res), this.structural = true;
        }
        touch(e2) {
          this.touched.set(e2.key, e2);
        }
        get pending() {
          return this.touched.size > 0 || this.retired.size > 0 || this.upserts.size > 0 || this.removes.size > 0;
        }
        commit(e2) {
          this.structural && e2 && ne2(j2(e2), (e3) => this.touched.set(e3.key, e3));
          for (let e3 of this.retired) !this.touched.has(e3) && this.live.has(e3) && (this.live.delete(e3), this.upserts.delete(e3), this.sent.delete(e3) && this.removes.add(e3));
          for (let e3 of this.touched.values()) this.live.set(e3.key, e3), this.emit(e3);
          for (let e3 of this.released) this.store.release(e3);
          this.touched.clear(), this.retired.clear(), this.released.length = 0, this.structural = false;
        }
        ready(e2) {
          let t3 = [...e2.waiting];
          e2.waiting.clear();
          for (let n3 of t3) {
            let t4 = this.live.get(n3);
            t4 && t4.kind === "bitmap" && t4.res === e2 && this.emit(t4);
          }
        }
        emit(e2) {
          if (!Number.isFinite(e2.order)) return;
          if (e2.kind === "bitmap" && e2.res.state !== "ready") {
            e2.res.state === "pending" && e2.res.waiting.add(e2.key);
            return;
          }
          let t3 = z2(e2), n3 = this.sent.get(e2.key);
          n3 && re2(n3, t3) || (this.sent.set(e2.key, t3), this.upserts.set(e2.key, t3), this.removes.delete(e2.key));
        }
        take() {
          let e2 = [...this.upserts.values()], t3 = [...this.removes];
          return this.upserts.clear(), this.removes.clear(), {
            upsert: e2,
            remove: t3
          };
        }
        clearSent() {
          this.sent.clear(), this.upserts.clear(), this.removes.clear();
        }
      };
      B2 = (e2, t3) => Math.abs(e2 - t3) < 1e-3;
      V2 = /* @__PURE__ */ new Map();
      ie2 = (e2) => {
        if (e2.startsWith("data:") || e2.startsWith("blob:")) return true;
        try {
          return new URL(e2, location.href).origin === location.origin;
        } catch {
          return false;
        }
      };
      W2 = (e2) => /^data:image\/svg\+xml[;,]/i.test(e2);
      ae2 = /* @__PURE__ */ new WeakSet();
      le2 = 4096;
      de3 = (e2) => /\.svgz?(\?|#|$)/i.test(e2) || e2.startsWith("data:image/svg");
      J = 512;
      Y = /* @__PURE__ */ new Map();
      pe2 = class {
        store;
        onFrame;
        invalidate;
        bindings = /* @__PURE__ */ new Map();
        next = 1;
        constructor(e2, t3, n3) {
          this.store = e2, this.onFrame = t3, this.invalidate = n3;
        }
        resourceOf(e2, t3) {
          let n3 = this.bindings.get(e2);
          return n3 ? (t3 && (n3.size = t3), n3.resource) : null;
        }
        add(e2) {
          let t3 = this.bindings.get(e2);
          if (t3) return () => this.remove(e2, t3);
          let n3 = this.store.owned(`source|${this.next++}`), r3 = false, i4 = [], a4 = {
            element: e2,
            resource: n3,
            size: null,
            busy: false,
            stop: () => {
              r3 = true;
              for (let e3 of i4) e3();
            }
          };
          this.bindings.set(e2, a4);
          let o4 = () => {
            if (r3 || a4.busy || n3.state === "ready" && n3.refs === 0) return;
            let t4 = e2 instanceof HTMLVideoElement ? e2 : null, i5 = t4 ? {
              width: t4.videoWidth,
              height: t4.videoHeight
            } : {
              width: e2.width,
              height: e2.height
            };
            if (!(i5.width > 0 && i5.height > 0) || (t4 ? !K(t4) || t4.readyState < 2 : !oe2(e2))) return;
            let o5 = a4.size ?? i5;
            a4.busy = true, q(e2, o5.width, o5.height).then((t5) => {
              if (a4.busy = false, !t5) return;
              if (r3) {
                t5.close();
                return;
              }
              let i6 = n3.state === "ready" && (n3.width !== t5.width || n3.height !== t5.height), o6 = n3.state !== "ready";
              this.store.replace(n3, t5), (i6 || o6) && this.invalidate(e2), this.onFrame();
            }, () => {
              a4.busy = false;
            });
          };
          if (e2 instanceof HTMLVideoElement) {
            if (typeof e2.requestVideoFrameCallback == "function") {
              let t5 = 0, n4 = () => {
                r3 || (t5 = e2.requestVideoFrameCallback(n4), o4());
              };
              t5 = e2.requestVideoFrameCallback(n4), i4.push(() => e2.cancelVideoFrameCallback(t5));
            } else {
              let t5 = 0, n4 = () => {
                t5 = 0, r3 || e2.paused || e2.ended || (o4(), t5 = requestAnimationFrame(n4));
              }, a5 = () => {
                t5 ||= requestAnimationFrame(n4);
              };
              e2.addEventListener("play", a5), i4.push(() => {
                e2.removeEventListener("play", a5), cancelAnimationFrame(t5);
              }), a5();
            }
            let t4 = () => o4();
            e2.addEventListener("seeked", t4), e2.addEventListener("loadeddata", t4), i4.push(() => {
              e2.removeEventListener("seeked", t4), e2.removeEventListener("loadeddata", t4);
            });
          } else {
            let t4 = 0, n4 = true, a5 = () => {
              t4 = 0, !r3 && n4 && (o4(), t4 = requestAnimationFrame(a5));
            }, s4 = typeof IntersectionObserver < "u" ? new IntersectionObserver((e3) => {
              n4 = e3.some((e4) => e4.isIntersecting), n4 && !t4 && (t4 = requestAnimationFrame(a5));
            }) : null;
            s4?.observe(e2), i4.push(() => {
              s4?.disconnect(), cancelAnimationFrame(t4);
            }), t4 = requestAnimationFrame(a5);
          }
          return o4(), this.invalidate(e2), () => this.remove(e2, a4);
        }
        remove(e2, t3) {
          this.bindings.get(e2) === t3 && (t3.stop(), this.bindings.delete(e2), this.store.drop(t3.resource), this.invalidate(e2));
        }
        dispose() {
          for (let e2 of this.bindings.values()) e2.stop();
          this.bindings.clear();
        }
      };
      me = /* @__PURE__ */ "fill.fill-opacity.fill-rule.stroke.stroke-width.stroke-opacity.stroke-linecap.stroke-linejoin.stroke-dasharray.stroke-dashoffset.stroke-miterlimit.opacity.color.stop-color.stop-opacity.flood-color.flood-opacity.clip-rule.paint-order.vector-effect.visibility.font-family.font-size.font-weight.font-style.text-anchor.dominant-baseline.letter-spacing".split(".");
      he = /* @__PURE__ */ new WeakMap();
      ge = /* @__PURE__ */ new WeakMap();
      _e = null;
      ye = /url\(\s*["']?#([^"')\s]+)["']?\s*\)/g;
      Se = {
        "50%": "ultra-condensed",
        "62.5%": "extra-condensed",
        "75%": "condensed",
        "87.5%": "semi-condensed",
        "100%": "normal",
        "112.5%": "semi-expanded",
        "125%": "expanded",
        "150%": "extra-expanded",
        "200%": "ultra-expanded"
      };
      we = null;
      Te = "";
      Oe = () => {
        let e2 = Ee();
        return !!e2 && "letterSpacing" in e2 && "wordSpacing" in e2;
      };
      ke = null;
      Ae = () => ke ??= Oe();
      je = /* @__PURE__ */ new Map();
      Fe = /\s/;
      Ve = /[\t\n\r\f ]+/g;
      Ge = (e2) => {
        for (let t3 = 0; t3 < e2.length; t3 += 1) if (!Fe.test(e2[t3] ?? "")) return true;
        return false;
      };
      qe = (e2, t3) => {
        let n3 = e2 * t3;
        return Math.round((n3 - Math.floor(n3)) * 4) / 4;
      };
      Je = (e2) => e2.subpixel !== false && Math.abs(e2.zoom - 1) < 0.01 ? qe(e2.box.x, e2.dpr) : 0;
      Q2 = null;
      Xe = null;
      Ze = 8192;
      $e = (e2, t3) => Math.round(e2 * t3) / t3;
      et = (e2, t3) => Math.max(1, Math.round(e2 * t3)) / t3;
      nt = typeof Intl < "u" && "Segmenter" in Intl ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : null;
      ot = /^url\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|([^)]*))\s*\)$/;
      st = /^(repeating-)?(linear|radial|conic)-gradient\(/;
      ct = 4194304;
      lt = 384;
      ut = (e2, t3) => e2[t3] ?? e2[t3 % Math.max(1, e2.length)] ?? "";
      dt = null;
      ft = null;
      vt = /* @__PURE__ */ new Set([
        "to",
        "at",
        "from",
        "in",
        "circle",
        "ellipse",
        "closest-side",
        "closest-corner",
        "farthest-side",
        "farthest-corner"
      ]);
      yt = /^-?[\d.]+(?:e-?\d+)?(deg|rad|grad|turn|px|%)?$/i;
      Tt = (e2) => e2 <= 0.04045 ? e2 / 12.92 : ((e2 + 0.055) / 1.055) ** 2.4;
      Et = (e2) => e2 <= 31308e-7 ? e2 * 12.92 : 1.055 * Math.max(0, e2) ** (1 / 2.4) - 0.055;
      At = 8;
      jt = (e2, t3) => e2[0] === t3[0] && e2[1] === t3[1] && e2[2] === t3[2] && e2[3] === t3[3];
      Ft = /* @__PURE__ */ new Set([
        "SCRIPT",
        "STYLE",
        "LINK",
        "META",
        "TITLE",
        "HEAD",
        "BASE",
        "NOSCRIPT",
        "TEMPLATE",
        "SOURCE",
        "TRACK",
        "PARAM",
        "AREA",
        "MAP",
        "DATALIST",
        "BR",
        "WBR",
        "AUDIO",
        "OPTION",
        "OPTGROUP"
      ]);
      It = /* @__PURE__ */ new Set([
        "checkbox",
        "radio",
        "range",
        "color",
        "file",
        "hidden",
        "image"
      ]);
      Lt = /* @__PURE__ */ new Set([
        "button",
        "submit",
        "reset"
      ]);
      Rt = [
        0.5,
        0.5,
        0.5,
        0.18
      ];
      zt = 1e7;
      Bt = "data-lg-labels";
      Vt = 0;
      Ht2 = 1;
      Ut = 2;
      Wt = (e2) => e2 === 0 ? Vt : 4 + e2 * 2;
      Gt = (e2) => 3 + e2 * 2;
      Kt = (e2) => e2.nodeType === 1;
      qt = (e2) => e2.nodeType === 3;
      Qt = class {
        root;
        frames;
        store;
        ledger;
        host;
        records = /* @__PURE__ */ new Map();
        labelHosts = /* @__PURE__ */ new Set();
        forms = /* @__PURE__ */ new Set();
        keys = /* @__PURE__ */ new WeakMap();
        nextKey = 1;
        range = document.createRange();
        lifted = [];
        snapshots = /* @__PURE__ */ new WeakMap();
        dpr = 1;
        epoch = 0;
        rest = /* @__PURE__ */ new Set();
        until = Infinity;
        constructor(e2, t3, n3, r3, i4) {
          this.root = e2, this.frames = t3, this.store = n3, this.ledger = r3, this.host = i4;
        }
        begin(e2, t3) {
          this.dpr = devicePixelRatio || 1, this.frames.begin();
          let n3 = this.frames.scrollers.get(0), r3 = this.frames.scrollers.get(1);
          if (n3 && (t3 || !n3.cull)) {
            let e3 = this.frames.chain(0), t4 = innerWidth, r4 = innerHeight;
            n3.cull = D2({
              x: e3.x,
              y: e3.y,
              width: t4,
              height: r4
            }, t4, r4);
          }
          r3 && (t3 || !r3.cull) && (r3.cull = D2({
            x: 0,
            y: 0,
            width: innerWidth,
            height: innerHeight
          }, innerWidth / 4, innerHeight / 4));
          for (let t4 of this.labelHosts) t4.isConnected ? e2.some((e3) => t4.contains(e3) || e3.contains(t4)) && this.lift(t4) : this.labelHosts.delete(t4);
        }
        end() {
          for (let e2 of this.lifted) e2.setAttribute(Bt, "");
          this.lifted = [];
        }
        lift(e2) {
          e2.hasAttribute(Bt) && (e2.removeAttribute(Bt), this.lifted.push(e2));
        }
        key(e2, t3) {
          let n3 = this.keys.get(e2);
          n3 || this.keys.set(e2, n3 = []);
          let r3 = n3[t3];
          return r3 === void 0 && (r3 = this.nextKey++, n3[t3] = r3), r3;
        }
        cullOf(e2) {
          return this.frames.scrollers.get(e2)?.cull ?? null;
        }
        visible(e2, t3) {
          let n3 = this.cullOf(t3.scroller);
          if (n3 && !T2(e2, n3)) return false;
          if (t3.clip && this.frames.clipScroller(t3.clip) === t3.scroller) {
            let n4 = this.frames.clipRect(t3.clip);
            if (n4 && !T2(e2, n4)) return false;
          }
          return true;
        }
        walk(e2, t3, n3, r3) {
          let i4 = this.records.get(e2), a4 = i4 ? i4.children : [];
          if (i4 && i4.state === "drawn" && i4.parent === n3 && performance.now() > this.until) {
            let r4 = e2.getBoundingClientRect();
            if (r4.width > 0 && r4.height > 0 && (i4.rect = this.frames.normalise(r4, i4.boxScroller), !this.host.underGlass(e2))) return i4.input = t3, this.rest.add(e2), i4;
          }
          if (i4 ? (this.retireOwn(i4), i4.parent = n3, i4.input = t3) : (i4 = {
            kind: "element",
            el: e2,
            parent: n3,
            input: t3,
            state: "hidden",
            rect: {
              x: 0,
              y: 0,
              width: 0,
              height: 0
            },
            boxScroller: 0,
            drafts: [],
            children: [],
            layered: false,
            context: false,
            z: 0,
            top: false,
            fixed: false,
            scroller: 0,
            clip: 0,
            value: null
          }, this.records.set(e2, i4)), i4.drafts = [], i4.children = [], i4.layered = false, i4.context = false, i4.z = 0, i4.top = false, i4.fixed = false, i4.scroller = 0, i4.clip = 0, i4.value = null, this.fill(i4, r3), a4.length) {
            let e3 = new Set(i4.children);
            for (let t4 of a4) e3.has(t4) || (t4.kind !== "element" || t4.parent === i4) && this.drop(t4);
          }
          return i4;
        }
        reconcile(e2) {
          if (e2.state === "hidden") return;
          let t3 = e2.el.getBoundingClientRect(), n3 = this.frames.normalise(t3, e2.boxScroller);
          if (e2.state === "culled") {
            let t4 = this.cullOf(e2.boxScroller);
            !t4 || T2(n3, t4) ? this.walk(e2.el, e2.input, e2.parent, true) : e2.rect = n3;
          } else w2(n3, e2.rect) || (Math.abs(n3.width - e2.rect.width) < 0.01 && Math.abs(n3.height - e2.rect.height) < 0.01 ? this.translate(e2, n3.x - e2.rect.x, n3.y - e2.rect.y) : this.walk(e2.el, e2.input, e2.parent, false));
        }
        translate(e2, t3, n3) {
          e2.rect = O2(e2.rect, t3, n3);
          for (let r3 of e2.drafts) this.move(r3, t3, n3);
          if (e2.clip && this.frames.shiftClip(e2.clip, t3, n3), e2.scroller) {
            let r3 = this.frames.scrollers.get(e2.scroller);
            r3?.cull && (r3.cull = O2(r3.cull, t3, n3));
          }
          for (let r3 of e2.children) if (r3.kind === "text") {
            for (let e3 of r3.drafts) this.move(e3, t3, n3);
            r3.covered &&= {
              top: r3.covered.top + n3,
              bottom: r3.covered.bottom + n3
            };
          } else !r3.fixed && !r3.top && this.translate(r3, t3, n3);
        }
        move(e2, t3, n3) {
          e2.rect = O2(e2.rect, t3, n3), this.ledger.touch(e2);
        }
        retireOwn(e2) {
          for (let t3 of e2.drafts) this.ledger.retire(t3);
          e2.drafts = [], this.frames.scrollers.get(e2.boxScroller)?.sticky.delete(e2), this.forms.delete(e2);
        }
        drop(e2) {
          if (e2.kind === "text") {
            for (let t3 of e2.drafts) this.ledger.retire(t3);
            e2.drafts = [];
          } else {
            this.records.get(e2.el) === e2 && this.records.delete(e2.el), this.retireOwn(e2);
            for (let t3 of e2.children) (t3.kind !== "element" || t3.parent === e2) && this.drop(t3);
            e2.children = [];
          }
        }
        adopt(e2, t3) {
          t3.drafts.push(e2), this.ledger.adopt(e2);
        }
        fill(e2, t3) {
          let n3 = e2.el, r3 = e2.input, i4 = this.host.surfaceOf(n3);
          i4?.labelsInGlass && (this.labelHosts.add(n3), this.lift(n3));
          let a4 = getComputedStyle(n3), o4 = a4.position, s4 = n3.tagName;
          e2.top = s4 === "DIALOG" && Jt(n3, ":modal") || n3.hasAttribute("popover") && Jt(n3, ":popover-open");
          let c4 = e2.top ? {
            scroller: 1,
            clip: 0
          } : o4 === "absolute" ? r3.abs : o4 === "fixed" ? r3.fixed : r3.flow;
          e2.boxScroller = c4.scroller, e2.fixed = o4 === "fixed" || e2.top;
          let l4 = n3.getBoundingClientRect(), u3 = this.frames.normalise(l4, c4.scroller);
          e2.rect = u3;
          let f3 = a4.display;
          if (f3 === "none") {
            e2.state = "hidden";
            return;
          }
          if (l4.width > 0 && l4.height > 0 && !this.visible(u3, c4)) {
            e2.state = "culled";
            return;
          }
          if (!i4 && l4.width > 0 && l4.height > 0 && performance.now() > this.until && !this.host.underGlass(n3)) {
            e2.state = "culled", this.rest.add(n3);
            return;
          }
          let p3 = a4.visibility, m3 = Number.parseFloat(a4.opacity);
          if (p3 !== "visible" || a4.contentVisibility === "hidden" || !(m3 > 0)) {
            e2.state = "hidden";
            return;
          }
          e2.state = "drawn";
          let v3 = a4.transform, y3 = a4.scale, b3 = a4.rotate, x3 = a4.translate, S3 = r3.zoom * C2(v3, y3, a4.zoom), w3 = o4 !== "static", T3 = a4.zIndex, E3 = (w3 || r3.flexItem) && T3 !== "auto" ? Number.parseInt(T3, 10) || 0 : null, k3 = (e3) => !!e3 && e3 !== "none", A3 = v3 !== "none" || k3(y3) || k3(b3) || k3(x3), ee3 = a4.filter, j3 = a4.contain, M3 = j3 !== "none" && /paint|strict|content|layout/.test(j3);
          e2.context = n3 === this.root || E3 !== null || o4 === "fixed" || o4 === "sticky" || m3 < 1 || A3 || ee3 !== "none" || a4.isolation === "isolate" || a4.mixBlendMode !== "normal" || M3, e2.layered = n3 !== this.root && (w3 || e2.context), e2.z = E3 ?? 0, o4 === "sticky" && this.frames.scrollers.get(c4.scroller)?.sticky.add(e2);
          let te3 = r3.opacity * m3, N3 = {
            owner: r3.owner,
            scroller: c4.scroller,
            clip: c4.clip,
            opacity: te3
          }, P3 = [
            d2(a4.borderTopWidth) * S3,
            d2(a4.borderRightWidth) * S3,
            d2(a4.borderBottomWidth) * S3,
            d2(a4.borderLeftWidth) * S3
          ], F4 = null, I4 = () => F4 ??= h2(a4, u3.width / S3, u3.height / S3, S3), L4 = n3 === document.documentElement || n3 === document.body;
          if (!i4?.body) {
            this.box(e2, a4, u3, P3, N3, f3, S3, I4, L4);
            let t4 = a4.backgroundImage;
            t4 !== "none" && !L4 && this.background(e2, a4, t4, u3, P3, N3, S3, I4);
          }
          let ne3 = i4 ? i4.id : r3.owner;
          if (f3 === "list-item" && this.marker(e2, a4, u3, P3, {
            ...N3,
            owner: ne3
          }, S3), this.content(e2, a4, s4, u3, P3, N3, S3, I4)) return;
          let R4 = c4, z4 = a4.overflowX, B4 = a4.overflowY, re3 = f3 === "inline" ? r3.ellipsis : null;
          if ((z4 !== "visible" || B4 !== "visible") && !L4) {
            let t4 = _2(u3, P3[0], P3[1], P3[2], P3[3]), r4 = {
              x: z4 === "visible" ? t4.x - zt : t4.x,
              y: B4 === "visible" ? t4.y - zt : t4.y,
              width: z4 === "visible" ? t4.width + zt * 2 : t4.width,
              height: B4 === "visible" ? t4.height + zt * 2 : t4.height
            }, i5 = this.frames.ensureClip(n3, c4.clip, c4.scroller, r4, g2(I4(), P3[0], P3[1], P3[2], P3[3]));
            e2.clip = i5;
            let o5 = /^(auto|scroll)$/.test(z4) || /^(auto|scroll)$/.test(B4), s5 = (z4 === "hidden" || B4 === "hidden") && (n3.scrollTop !== 0 || n3.scrollLeft !== 0 || !!this.frames.scrollerFor(n3));
            if (o5 || s5) {
              let r5 = this.frames.ensureScroller(n3, c4.scroller, S3, i5);
              e2.scroller = r5.id;
              let a5 = this.frames.chain(c4.scroller), o6 = this.frames.chain(r5.id), s6 = O2(t4, o6.x - a5.x, o6.y - a5.y);
              r5.cull = D2(s6, Math.max(s6.width, 256), Math.max(s6.height, 256)), R4 = {
                scroller: r5.id,
                clip: i5
              }, this.host.watch(n3);
            } else if (R4 = {
              scroller: c4.scroller,
              clip: i5
            }, a4.textOverflow === "ellipsis" && z4 !== "visible") {
              let e3 = _2(t4, d2(a4.paddingTop) * S3, d2(a4.paddingRight) * S3, d2(a4.paddingBottom) * S3, d2(a4.paddingLeft) * S3);
              re3 = {
                scroller: c4.scroller,
                left: e3.x,
                right: e3.x + e3.width
              };
            }
          }
          let V4 = a4.textDecorationLine, H4 = f3.startsWith("inline-") || o4 === "absolute" || o4 === "fixed" ? [] : r3.decorations;
          if (V4 && V4 !== "none") {
            let e3 = {
              underline: V4.includes("underline"),
              overline: V4.includes("overline"),
              lineThrough: V4.includes("line-through"),
              color: a4.textDecorationColor,
              thickness: a4.textDecorationThickness.endsWith("px") ? d2(a4.textDecorationThickness) : 0,
              offset: a4.textUnderlineOffset.endsWith("px") ? d2(a4.textUnderlineOffset) : 0
            };
            H4 = [...H4, e3];
          }
          let U4 = {
            owner: ne3,
            flow: R4,
            abs: w3 || e2.top ? R4 : r3.abs,
            fixed: A3 || ee3 !== "none" || M3 || e2.top ? R4 : r3.fixed,
            opacity: te3,
            zoom: S3,
            decorations: H4,
            ellipsis: re3,
            flexItem: /flex|grid/.test(f3)
          };
          n3.shadowRoot && this.host.shadow(n3.shadowRoot), this.children(e2, a4, U4, t3);
        }
        children(e2, t3, n3, r3) {
          let i4 = Zt(e2.el), a4;
          for (let o4 = 0; o4 < i4.length; o4 += 1) {
            let s4 = i4[o4];
            if (!s4) continue;
            if (qt(s4)) {
              if (!Ge(s4.data) || (a4 === void 0 && (a4 = Ce(t3, n3.decorations)), !a4)) continue;
              e2.children.push(this.text(s4, a4, n3));
              continue;
            }
            if (!Kt(s4) || Ft.has(s4.tagName) || s4.hasAttribute("data-lg-ignore") || s4.hasAttribute("data-lg-canvas")) continue;
            let c4 = this.records.get(s4);
            !r3 && c4 && c4.parent === e2 && Yt(c4.input, n3) ? (this.reconcile(c4), e2.children.push(c4)) : e2.children.push(this.walk(s4, n3, e2, true));
          }
        }
        box(e2, r3, i4, a4, o4, s4, c4, l4, d3) {
          let f3 = ue2(r3.backgroundColor) ?? F2, p3 = F2, m3 = [
            "Top",
            "Right",
            "Bottom",
            "Left"
          ];
          for (let e3 = 0; e3 < 4; e3 += 1) {
            if ((a4[e3] ?? 0) <= 0) continue;
            let i5 = m3[e3] ?? "Top";
            p3 = ue2(r3.getPropertyValue(`border-${i5.toLowerCase()}-color`)) ?? F2;
            break;
          }
          let g3 = p3[3] > 0, _3 = d3 ? [] : y2(r3.boxShadow, c4);
          if (f3[3] <= 0 && !g3 && !_3.length) return;
          let v3 = (e3, t3, n3) => ({
            kind: "box",
            key: e3,
            ...o4,
            order: NaN,
            rect: t3,
            radii: n3,
            fill: f3,
            border: g3 ? a4 : [
              0,
              0,
              0,
              0
            ],
            borderColor: p3,
            shadows: _3
          });
          if (d3) {
            if (f3[3] <= 0) return;
            let t3 = v3(this.key(e2.el, Vt), {
              x: 0,
              y: 0,
              width: innerWidth,
              height: innerHeight
            }, u2);
            t3.scroller = 1, t3.clip = 0, t3.kind === "box" && (t3.border = [
              0,
              0,
              0,
              0
            ]), this.adopt(t3, e2);
          } else {
            if (s4 === "inline") {
              let t3 = e2.el.getClientRects();
              if (t3.length > 1) {
                for (let n3 = 0; n3 < t3.length; n3 += 1) {
                  let i5 = t3[n3];
                  if (!i5 || i5.width <= 0 || i5.height <= 0) continue;
                  let a5 = this.frames.normalise(i5, o4.scroller);
                  this.adopt(v3(this.key(e2.el, Wt(n3)), a5, h2(r3, a5.width / c4, a5.height / c4, c4)), e2);
                }
                return;
              }
            }
            i4.width <= 0 || i4.height <= 0 || this.adopt(v3(this.key(e2.el, Vt), i4, l4()), e2);
          }
        }
        background(e2, t3, n3, r3, i4, a4, o4, s4) {
          if (r3.width <= 0 || r3.height <= 0) return;
          let c4 = pt(e2.el, t3, n3, r3.width, r3.height, i4, o4, this.dpr, (e3) => this.host.loaded(e3));
          if (!c4) return;
          let l4 = this.store.get(c4.key);
          if (!l4) {
            let e3 = c4.draw();
            if (!e3) return;
            l4 = this.store.putSync(c4.key, e3);
          }
          this.adopt(this.bitmap(this.key(e2.el, Ht2), a4, r3, s4(), l4), e2);
        }
        bitmap(e2, t3, n3, r3, i4, a4) {
          return {
            kind: "bitmap",
            key: e2,
            ...t3,
            order: NaN,
            rect: n3,
            radii: r3,
            res: i4,
            source: a4 ?? {
              x: 0,
              y: 0,
              width: i4.width,
              height: i4.height
            }
          };
        }
        text(e2, t3, n3) {
          let r3 = n3.flow, i4 = {
            kind: "text",
            node: e2,
            drafts: [],
            covered: null,
            scroller: r3.scroller
          }, a4 = this.range;
          a4.selectNodeContents(e2);
          let o4 = Pe(a4.getClientRects());
          if (!o4.length) return i4;
          let s4 = this.frames.chain(r3.scroller), c4 = this.cullOf(r3.scroller), l4 = r3.clip && this.frames.clipScroller(r3.clip) === r3.scroller ? this.frames.clipRect(r3.clip) : null, u3 = [], d3 = [];
          for (let e3 = 0; e3 < o4.length; e3 += 1) {
            let t4 = o4[e3];
            if (!t4) continue;
            let n4 = {
              x: t4.left + s4.x,
              y: t4.top + s4.y,
              width: t4.right - t4.left,
              height: t4.bottom - t4.top
            };
            u3.push(n4), c4 && !T2(n4, c4) || l4 && !T2(n4, l4) || d3.push(e3);
          }
          if (d3.length < o4.length && c4 && (i4.covered = {
            top: c4.y,
            bottom: c4.y + c4.height
          }), !d3.length) return i4;
          let f3 = e2.data, p3 = o4.length === 1 ? [0, f3.length] : Re(a4, e2, o4, d3, t3.whiteSpace), m3 = !/^(pre|pre-wrap|break-spaces)$/.test(t3.whiteSpace), h3 = {
            owner: n3.owner,
            scroller: r3.scroller,
            clip: r3.clip,
            opacity: n3.opacity
          };
          for (let s5 of d3) {
            let c5 = p3[s5] ?? -1, l5 = p3[s5 + 1] ?? -1, d4 = u3[s5];
            if (c5 < 0 || l5 <= c5 || !d4) continue;
            let g3 = f3.slice(c5, l5), _3 = He(g3, t3, m3 && /^\s/.test(g3) && Be(a4, e2, c5), s5 === o4.length - 1);
            if (!_3) continue;
            let v3 = n3.ellipsis;
            if (v3 && v3.scroller === r3.scroller) {
              if (t3.direction === "ltr" && d4.x + d4.width > v3.right + 0.5) {
                let e3 = Math.max(0, v3.right - d4.x);
                _3 = We(_3, t3, e3 / n3.zoom), d4 = {
                  ...d4,
                  width: e3
                };
              } else if (t3.direction === "rtl" && d4.x < v3.left - 0.5) {
                let e3 = Math.max(0, d4.x + d4.width - v3.left);
                _3 = We(_3, t3, e3 / n3.zoom), d4 = {
                  ...d4,
                  x: v3.left,
                  width: e3
                };
              }
            }
            let y3 = t3.justify && s5 < o4.length - 1, b3 = this.run(this.key(e2, s5), _3, t3, d4, n3.zoom, h3, y3, this.labelDpr(e2.parentElement, h3.owner));
            b3 && this.adopt(b3, i4);
          }
          return i4;
        }
        labelDpr(e2, t3) {
          return t3 && this.dpr < 2 && e2?.closest("[data-lg-segmented]:not([data-lg-native-labels])") ? this.dpr * 2 : this.dpr;
        }
        run(e2, t3, n3, r3, i4, a4, o4, s4 = this.dpr) {
          if (r3.width <= 0 || r3.height <= 0) return null;
          let c4 = {
            text: t3,
            style: n3,
            box: r3,
            zoom: i4,
            dpr: s4,
            fill: o4,
            subpixel: a4.owner !== 0
          }, l4 = `${this.epoch}${Ye(c4)}`, d3 = this.store.get(l4);
          if (!d3) {
            let e3 = Qe(c4);
            if (!e3) return null;
            d3 = this.store.putSync(l4, e3.image), d3.meta = e3.meta;
          }
          let f3 = d3.meta;
          return f3 ? this.bitmap(e2, a4, it(r3, i4, s4, f3, d3), u2, d3) : null;
        }
        marker(e2, r3, i4, a4, o4, s4) {
          let c4 = r3.listStyleType;
          if (c4 === "none") return;
          let l4 = Ce(getComputedStyle(e2.el, "::marker"), []) ?? Ce(r3, []);
          if (!l4) return;
          let f3 = Me(l4), p3 = i4.y + a4[0] + d2(r3.paddingTop) * s4, m3 = (f3.ascent + f3.descent) * s4, h3 = $t(e2.el);
          if (h3) {
            this.range.selectNodeContents(h3);
            let e3 = Pe(this.range.getClientRects())[0];
            e3 && (p3 = e3.top + this.frames.chain(o4.scroller).y, m3 = e3.bottom - e3.top);
          }
          let g3 = r3.listStylePosition === "inside", _3 = r3.direction === "rtl", v3 = i4.x + a4[3] + d2(r3.paddingLeft) * s4, y3 = i4.x + i4.width - a4[1] - d2(r3.paddingRight) * s4, b3 = this.key(e2.el, Ut);
          if (c4 === "disc" || c4 === "circle" || c4 === "square") {
            let r4 = f3.ascent, i5 = (r4 * 2 / 3 + 1) / 2, a5 = p3 + m3 * (r4 / (r4 + f3.descent || 1)), d3 = l4.size * 0.78, h4 = i5 * s4, x4 = _3 ? g3 ? y3 - h4 : y3 + d3 * s4 : g3 ? v3 : v3 - (i5 + d3) * s4, S4 = a5 - r4 / 2 * s4, C4 = ue2(l4.color) ?? F2, w4 = c4 === "circle", T4 = Math.max(1, i5 / 5) * s4;
            this.adopt({
              kind: "box",
              key: b3,
              ...o4,
              order: NaN,
              rect: {
                x: x4,
                y: S4,
                width: h4,
                height: h4
              },
              radii: c4 === "square" ? u2 : [
                h4 / 2,
                h4 / 2,
                h4 / 2,
                h4 / 2
              ],
              fill: w4 ? F2 : C4,
              border: w4 ? [
                T4,
                T4,
                T4,
                T4
              ] : [
                0,
                0,
                0,
                0
              ],
              borderColor: w4 ? C4 : F2,
              shadows: []
            }, e2);
            return;
          }
          let x3 = rn(e2.el, c4);
          if (!x3) return;
          let S3 = Z2(x3, l4) * s4, C3 = Z2(" ", l4) * s4, w3 = _3 ? g3 ? y3 - S3 : y3 + C3 : g3 ? v3 : v3 - C3 - S3, T3 = this.run(b3, x3, l4, {
            x: w3,
            y: p3,
            width: S3,
            height: m3
          }, s4, o4, false);
          T3 && this.adopt(T3, e2);
        }
        content(e2, t3, n3, r3, i4, a4, o4, s4) {
          let c4 = e2.el, l4 = () => _2(r3, i4[0] + d2(t3.paddingTop) * o4, i4[1] + d2(t3.paddingRight) * o4, i4[2] + d2(t3.paddingBottom) * o4, i4[3] + d2(t3.paddingLeft) * o4), u3 = (e3) => g2(s4(), e3.y - r3.y, r3.x + r3.width - e3.x - e3.width, r3.y + r3.height - e3.y - e3.height, e3.x - r3.x);
          return c4 instanceof HTMLImageElement ? (this.image(e2, c4, t3, l4(), a4, o4, u3), true) : c4 instanceof SVGSVGElement ? (this.svg(e2, c4, t3, r3, a4, o4), true) : c4 instanceof HTMLVideoElement || c4 instanceof HTMLCanvasElement ? (this.media(e2, c4, t3, l4(), a4, o4, u3), true) : c4 instanceof HTMLInputElement || c4 instanceof HTMLTextAreaElement || c4 instanceof HTMLSelectElement ? (this.form(e2, c4, t3, r3, i4, l4(), a4, o4, s4), true) : n3 === "IFRAME" || n3 === "OBJECT" || n3 === "EMBED" || c4 instanceof SVGElement;
        }
        placeholder(e2, t3, r3, i4) {
          this.host.tainted(), this.adopt({
            kind: "box",
            key: this.key(e2.el, Gt(0)),
            ...i4,
            order: NaN,
            rect: t3,
            radii: r3,
            fill: Rt,
            border: [
              0,
              0,
              0,
              0
            ],
            borderColor: F2,
            shadows: []
          }, e2);
        }
        image(e2, t3, n3, r3, i4, a4, o4) {
          let s4 = t3.currentSrc || t3.src;
          if (!s4 || !t3.complete) return;
          let c4 = fe2(t3, r3);
          if (t3.naturalWidth === 0 && !c4.vector) return;
          let l4 = ce2(n3.objectFit, n3.objectPosition, r3, c4, a4);
          if (!l4) return;
          let d3 = w2(l4.dest, r3) ? o4(r3) : u2, f3 = G2(t3, s4) ? t3 : X2(s4, t3, (e3) => this.host.loaded(e3));
          if (!f3) {
            this.placeholder(e2, l4.dest, d3, i4);
            return;
          }
          let p3 = ue3(c4, l4.object, this.dpr, c4.vector), m3 = `img|${p3.width}x${p3.height}|${s4}`, h3 = this.store.get(m3) ?? (this.until -= 1, this.store.putAsync(m3, () => q(f3, p3.width, p3.height))), g3 = p3.width / c4.width, _3 = {
            x: l4.source.x * g3,
            y: l4.source.y * g3,
            width: l4.source.width * g3,
            height: l4.source.height * g3
          };
          this.adopt(this.bitmap(this.key(t3, Gt(0)), i4, l4.dest, d3, h3, _3), e2);
        }
        svg(e2, t3, n3, r3, i4, a4) {
          let o4 = r3.width / a4, s4 = r3.height / a4;
          if (!(o4 > 0 && s4 > 0)) return;
          let c4 = Math.min(Ke(a4, this.labelDpr(t3, i4.owner)), 4096 / o4, 4096 / s4), l4 = Math.max(1, Math.round(o4 * c4)), d3 = Math.max(1, Math.round(s4 * c4)), f3 = be(t3, n3, o4, s4), p3 = `svg|${l4}x${d3}|${f3}`, m3 = this.store.get(p3) ?? this.store.putAsync(p3, () => xe(f3, l4, d3)), h3 = {
            x: 0,
            y: 0,
            width: l4,
            height: d3
          };
          this.adopt(this.bitmap(this.key(t3, Gt(0)), i4, r3, u2, m3, h3), e2);
        }
        media(e2, t3, n3, r3, i4, a4, o4) {
          let s4 = t3 instanceof HTMLVideoElement ? t3 : null, c4 = s4 ? {
            width: s4.videoWidth,
            height: s4.videoHeight
          } : {
            width: t3.width,
            height: t3.height
          };
          if (!(c4.width > 0 && c4.height > 0)) {
            s4?.poster && this.poster(e2, s4, n3, r3, i4, a4, o4);
            return;
          }
          let l4 = ce2(n3.objectFit, n3.objectPosition, r3, c4, a4);
          if (!l4) return;
          let d3 = w2(l4.dest, r3) ? o4(r3) : u2, f3 = this.key(t3, Gt(0)), p3 = ue3(c4, l4.object, this.dpr, false), m3 = this.host.sourceOf(t3, p3);
          if (m3) {
            let t4 = m3.state === "ready" ? m3.width / c4.width : 0, n4 = {
              x: l4.source.x * t4,
              y: l4.source.y * t4,
              width: l4.source.width * t4,
              height: l4.source.height * t4
            };
            this.adopt(this.bitmap(f3, i4, l4.dest, d3, m3, n4), e2);
            return;
          }
          if (!(s4 ? K(s4) && s4.readyState >= 2 : oe2(t3))) {
            s4?.poster ? this.poster(e2, s4, n3, r3, i4, a4, o4) : s4 && this.placeholder(e2, l4.dest, d3, i4);
            return;
          }
          let h3 = (this.snapshots.get(t3) ?? 0) + 1;
          this.snapshots.set(t3, h3);
          let g3 = this.store.putAsync(`still|${f3}|${h3}`, () => q(t3, p3.width, p3.height)), _3 = p3.width / c4.width, v3 = {
            x: l4.source.x * _3,
            y: l4.source.y * _3,
            width: l4.source.width * _3,
            height: l4.source.height * _3
          };
          this.adopt(this.bitmap(f3, i4, l4.dest, d3, g3, v3), e2);
        }
        poster(e2, t3, n3, r3, i4, a4, o4) {
          let s4 = X2(t3.poster, t3, (e3) => this.host.loaded(e3));
          if (!s4) return;
          let c4 = {
            width: s4.naturalWidth,
            height: s4.naturalHeight
          }, l4 = ce2(n3.objectFit, n3.objectPosition, r3, c4, a4);
          if (!l4) return;
          let d3 = ue3(c4, l4.object, this.dpr, false), f3 = `img|${d3.width}x${d3.height}|${t3.poster}`, p3 = this.store.get(f3) ?? this.store.putAsync(f3, () => q(s4, d3.width, d3.height)), m3 = d3.width / c4.width, h3 = {
            x: l4.source.x * m3,
            y: l4.source.y * m3,
            width: l4.source.width * m3,
            height: l4.source.height * m3
          }, g3 = w2(l4.dest, r3) ? o4(r3) : u2;
          this.adopt(this.bitmap(this.key(t3, Gt(0)), i4, l4.dest, g3, p3, h3), e2);
        }
        form(e2, t3, n3, r3, i4, a4, o4, s4, c4) {
          let l4;
          if (t3 instanceof HTMLSelectElement) l4 = t3.selectedOptions[0]?.text ?? "";
          else if (t3 instanceof HTMLInputElement) {
            if (It.has(t3.type)) return;
            l4 = t3.value, Lt.has(t3.type) && !l4 ? l4 = t3.type === "reset" ? "Reset" : t3.type === "submit" ? "Submit" : "" : t3.type === "password" && (l4 = "\u2022".repeat([...l4].length));
          } else l4 = t3.value;
          e2.value = t3 instanceof HTMLSelectElement ? `${t3.selectedIndex}` : t3.value, this.forms.add(e2);
          let u3 = !l4 && !(t3 instanceof HTMLSelectElement) ? t3.placeholder : "", f3 = l4 || u3;
          if (!f3) return;
          let p3 = Ce(u3 ? getComputedStyle(t3, "::placeholder") : n3, []);
          if (!p3) return;
          let m3 = _2(r3, i4[0], i4[1], i4[2], i4[3]), h3 = this.frames.ensureClip(t3, o4.clip, o4.scroller, m3, g2(c4(), i4[0], i4[1], i4[2], i4[3]));
          e2.clip = h3;
          let v3 = {
            ...o4,
            clip: h3
          }, y3 = Me(p3), b3 = (y3.ascent + y3.descent) * s4, x3 = p3.direction === "rtl", S3 = p3.align, C3 = (n4, r4, i5) => {
            let o5 = Z2(n4, p3) * s4, c5 = S3 === "center" ? a4.x + (a4.width - o5) / 2 : S3 === "right" || S3 === "end" && !x3 || S3 === "start" && x3 ? a4.x + a4.width - o5 : a4.x;
            c5 -= t3.scrollLeft * s4;
            let l5 = this.run(this.key(t3, Gt(i5)), n4, p3, {
              x: c5,
              y: r4,
              width: o5,
              height: b3
            }, s4, v3, false);
            l5 && this.adopt(l5, e2);
          }, w3 = at(f3, p3.transform);
          if (!(t3 instanceof HTMLTextAreaElement)) {
            C3(w3.replace(/[\r\n]+/g, " "), a4.y + (a4.height - b3) / 2, 0);
            return;
          }
          let T3 = (n3.lineHeight === "normal" ? p3.size * 1.2 : d2(n3.lineHeight)) * s4, E3 = an(w3, p3, a4.width / s4), D3 = a4.y - t3.scrollTop * s4 + (T3 - b3) / 2;
          for (let e3 = 0; e3 < E3.length; e3 += 1) {
            let t4 = D3 + e3 * T3;
            if (t4 > a4.y + a4.height) break;
            t4 + b3 < a4.y || C3(E3[e3] ?? "", t4, e3);
          }
        }
        recull(e2, t3) {
          let n3 = this.cullOf(t3);
          if (!n3) return;
          let r3 = D2(n3, n3.width / 3, n3.height / 3), i4 = (e3) => {
            for (let a4 of e3.children) if (a4.kind !== "text") {
              if (a4.boxScroller === t3) {
                if (a4.state === "culled" && T2(a4.rect, n3)) {
                  this.walk(a4.el, a4.input, a4.parent, true);
                  continue;
                }
                if (a4.state === "drawn" && a4.rect.width > 0 && a4.rect.height > 0 && !T2(a4.rect, r3)) {
                  this.release(a4);
                  continue;
                }
                if (a4.state === "drawn" && this.partial(a4, n3)) {
                  this.walk(a4.el, a4.input, a4.parent, false);
                  continue;
                }
              }
              a4.state === "drawn" && i4(a4);
            }
          };
          this.partial(e2, n3) && this.walk(e2.el, e2.input, e2.parent, false), i4(e2);
        }
        partial(e2, t3) {
          for (let n3 of e2.children) if (n3.kind === "text" && n3.covered && (n3.covered.top > t3.y || n3.covered.bottom < t3.y + t3.height)) return true;
          return false;
        }
        release(e2) {
          for (let t3 of e2.children) (t3.kind !== "element" || t3.parent === e2) && this.drop(t3);
          this.retireOwn(e2), e2.children = [], e2.state = "culled";
        }
      };
      on = 32;
      sn = 3;
      cn = [
        "class",
        "style",
        "dir",
        "lang",
        "data-theme",
        "data-mode",
        "data-color-scheme"
      ];
      $2 = (e2) => {
        if (e2.assignedSlot) return e2.assignedSlot;
        if (e2.parentElement) return e2.parentElement;
        let t3 = e2.parentNode;
        return t3 instanceof ShadowRoot ? t3.host : null;
      };
    }
  });

  // node_modules/@moerat/liquid-glass/dist/chunks/scene-0oCX2wJL.js
  function ae3(e2) {
    if (e2.length !== 3 && e2.length !== 4 && e2.length !== 6 && e2.length !== 8) return null;
    let t3 = e2.length <= 4 ? [...e2].map((e3) => e3 + e3).join("") : e2, n3 = (e3) => Number.parseInt(t3.slice(e3 * 2, e3 * 2 + 2), 16) / 255;
    return [
      n3(0),
      n3(1),
      n3(2),
      t3.length === 8 ? n3(3) : 1
    ];
  }
  function oe3(e2) {
    return e2.every(Number.isFinite) ? [
      V3(e2[0]),
      V3(e2[1]),
      V3(e2[2]),
      V3(e2[3])
    ] : null;
  }
  function se3(e2) {
    if (e2 === "transparent" || e2 === "rgba(0, 0, 0, 0)") return F2;
    let t3 = R3.exec(e2);
    if (t3) return oe3([
      H3(t3[1] ?? ""),
      H3(t3[2] ?? ""),
      H3(t3[3] ?? ""),
      ie3(t3[4])
    ]);
    let n3 = z3.exec(e2);
    if (n3) return ae3(n3[1] ?? "");
    let r3 = B3.exec(e2);
    if (r3) return oe3([
      ie3(r3[1]),
      ie3(r3[2]),
      ie3(r3[3]),
      ie3(r3[4])
    ]);
  }
  function ce3() {
    if (U3 !== void 0) return U3;
    if (typeof OffscreenCanvas < "u") U3 = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
    else if (typeof document < "u") {
      let e2 = document.createElement("canvas");
      e2.width = 1, e2.height = 1, U3 = e2.getContext("2d", { willReadFrequently: true });
    } else U3 = null;
    return U3;
  }
  function le3(e2) {
    let t3 = ce3();
    if (!t3) return null;
    t3.fillStyle = "#000", t3.fillStyle = e2;
    let n3 = t3.fillStyle;
    if (t3.fillStyle = "#fff", t3.fillStyle = e2, t3.fillStyle !== n3) return null;
    let r3 = typeof n3 == "string" ? se3(n3) : void 0;
    if (r3 !== void 0) return r3;
    t3.clearRect(0, 0, 1, 1), t3.fillRect(0, 0, 1, 1);
    let [i4 = 0, a4 = 0, o4 = 0, s4 = 0] = t3.getImageData(0, 0, 1, 1).data;
    return s4 === 0 ? F2 : [
      i4 / 255,
      a4 / 255,
      o4 / 255,
      s4 / 255
    ];
  }
  function ue2(e2) {
    let t3 = e2.trim(), n3 = I3.get(t3);
    if (n3 !== void 0) return n3;
    let r3 = se3(t3), i4 = r3 === void 0 ? le3(t3) : r3;
    return I3.size >= L3 && I3.clear(), I3.set(t3, i4), i4;
  }
  function de2(e2) {
    let t3 = (e3) => Math.round(V3(e3) * 255);
    return `rgba(${t3(e2[0])}, ${t3(e2[1])}, ${t3(e2[2])}, ${V3(e2[3])})`;
  }
  function fe3(e2, t3, n3) {
    if (!e2.includes("var(")) return e2;
    let r3 = n3 ?? getComputedStyle(t3), i4 = "", a4 = 0;
    for (; a4 < e2.length; ) {
      let n4 = e2.indexOf("var(", a4);
      if (n4 < 0) {
        i4 += e2.slice(a4);
        break;
      }
      i4 += e2.slice(a4, n4);
      let o4 = 0, s4 = n4 + 3;
      for (; s4 < e2.length; s4 += 1) if (e2[s4] === "(") o4 += 1;
      else if (e2[s4] === ")" && --o4 === 0) break;
      let c4 = e2.slice(n4 + 4, s4), l4 = c4.indexOf(","), u3 = (l4 < 0 ? c4 : c4.slice(0, l4)).trim(), d3 = r3.getPropertyValue(u3).trim();
      i4 += d3 || (l4 < 0 ? "" : fe3(c4.slice(l4 + 1).trim(), t3, r3)), a4 = s4 + 1;
    }
    return i4;
  }
  function pe3(e2, t3, n3) {
    return ue2(fe3(e2, t3, n3));
  }
  function me2(e2) {
    if (!e2 || e2[3] < 0.45) return null;
    let t3 = 0.2126 * e2[0] + 0.7152 * e2[1] + 0.0722 * e2[2];
    return t3 < 0.52 ? "dark" : t3 > 0.78 ? "light" : null;
  }
  function Ce2(e2) {
    return {
      target: null,
      heard: null,
      shown: null,
      tone: e2,
      mix: +(e2 === "dark"),
      labels: +(e2 === "dark"),
      pending: null,
      pendingFor: 0
    };
  }
  function we2(e2, t3, n3) {
    return !n3 && Math.min(e2, t3) <= Se2;
  }
  function Te2(e2) {
    return {
      luma: e2.luma,
      contrast: e2.contrast,
      bright: e2.bright,
      detail: e2.detail
    };
  }
  function Ee2(e2, t3, n3) {
    if (e2.tintTone) return e2.tintTone;
    if (!t3) return e2.kind === "clear" ? De2(e2.appearance, null) : e2.appearance;
    if (e2.kind === "clear") return e2.appearance;
    if (!e2.flips) return e2.appearance;
    let [r3, i4] = he2[e2.appearance];
    return t3.luma > i4 ? "light" : t3.luma < r3 ? "dark" : n3;
  }
  function De2(e2, t3) {
    if (!t3) return e2;
    let n3 = t3.luma > 0.7 && t3.contrast < 0.22, r3 = t3.luma < 0.6 || t3.contrast > 0.32;
    return e2 === "light" ? r3 ? "dark" : "light" : n3 ? "light" : "dark";
  }
  function Oe2(e2, t3, n3, r3) {
    if (!n3 || Ee2(e2, r3, t3) !== Ee2(e2, n3, t3)) return true;
    if (e2.kind === "clear") {
      let e3 = Ne2(n3), t4 = Ne2(r3);
      return Math.abs(t4.dim - e3.dim) >= be2 || Math.abs(t4.frost - e3.frost) >= xe2;
    }
    return W3.some((e3) => Math.abs(r3[e3] - n3[e3]) > ke2);
  }
  function Ae2(e2, t3, n3) {
    let r3 = t3.kind === "clear" ? q2 : 1;
    if (!e2.heard || r3 >= 1) return {
      ...e2,
      heard: n3
    };
    let i4 = e2.heard, a4 = { ...i4 };
    for (let e3 of W3) a4[e3] = i4[e3] + (n3[e3] - i4[e3]) * r3;
    return {
      ...e2,
      heard: a4
    };
  }
  function je2(e2, t3, n3) {
    return Oe2(t3, e2.tone, e2.target, n3) ? {
      state: {
        ...e2,
        target: n3
      },
      changed: true
    } : {
      state: e2,
      changed: false
    };
  }
  function Me2(e2) {
    let t3 = 0, n3 = {
      luma: 0,
      contrast: 0,
      bright: 0,
      detail: 0
    };
    for (let { levels: r3, weight: i4 } of e2) if (i4 > 0) {
      t3 += i4;
      for (let e3 of W3) n3[e3] += r3[e3] * i4;
    }
    if (t3 <= 0) return null;
    for (let e3 of W3) n3[e3] /= t3;
    return n3;
  }
  function Ne2(e2) {
    let t3 = J2(e2);
    return {
      dim: G3 * ze2(0.3, 0.75, Math.max(e2.luma, 2 * e2.bright)) + K2 * t3 * ze2(0.03, 0.2, e2.bright),
      frost: 3 * t3
    };
  }
  function Pe2(e2, t3, n3, r3) {
    let i4 = Math.max(0, Math.min(n3, 0.1)), a4 = e2.target, o4 = e2.shown, s4 = false;
    if (a4) {
      if (!o4 || r3) o4 = a4;
      else {
        let e3 = 1 - Math.exp(-i4 / (t3.kind === "clear" ? ye2 : ve2)), n4 = o4, r4 = { ...n4 };
        for (let t4 of W3) r4[t4] = n4[t4] + (a4[t4] - n4[t4]) * e3;
        W3.some((e4) => Math.abs(r4[e4] - a4[e4]) > 4e-3) ? (o4 = r4, s4 = true) : o4 = a4;
      }
    }
    let c4 = Ee2(t3, a4 ?? o4, e2.tone), l4 = e2.tone, u3 = null, d3 = 0;
    c4 !== e2.tone && (d3 = (e2.pending === c4 ? e2.pendingFor : 0) + i4, !e2.shown || t3.tintTone || d3 >= 0.35 ? (l4 = c4, d3 = 0) : (u3 = c4, s4 = true));
    let f3 = +((t3.kind === "clear" || !t3.flips ? t3.appearance : l4) === "dark"), p3 = i4 / e, m3 = (e3, t4) => t4 > e3 ? Math.min(t4, e3 + p3) : Math.max(t4, e3 - p3), h3 = e2.mix;
    r3 || !t3.flips || !e2.shown ? h3 = f3 : h3 !== f3 && (h3 = m3(h3, f3), h3 !== f3 && (s4 = true));
    let g3 = +(l4 === "dark"), _3 = e2.labels;
    return r3 || !e2.shown ? _3 = g3 : _3 !== g3 && (_3 = m3(_3, g3), _3 !== g3 && (s4 = true)), o4 === e2.shown && l4 === e2.tone && h3 === e2.mix && _3 === e2.labels && u3 === e2.pending && d3 === e2.pendingFor ? {
      state: e2,
      moving: s4
    } : {
      state: {
        ...e2,
        target: a4,
        shown: o4,
        tone: l4,
        mix: h3,
        labels: _3,
        pending: u3,
        pendingFor: d3
      },
      moving: s4
    };
  }
  function Fe2(e2, t3, n3) {
    if (n3 <= 0) return e2;
    if (n3 >= 1) return t3;
    let r3 = n3 * n3 * (3 - 2 * n3), i4 = (e3, t4) => e3 + (t4 - e3) * r3, a4 = e2.shadow && t3.shadow ? {
      x: i4(e2.shadow.x, t3.shadow.x),
      y: i4(e2.shadow.y, t3.shadow.y),
      blur: i4(e2.shadow.blur, t3.shadow.blur),
      spread: i4(e2.shadow.spread, t3.shadow.spread),
      color: [
        0,
        0,
        0,
        i4(e2.shadow.color[3], t3.shadow.color[3])
      ]
    } : r3 < 0.5 ? e2.shadow : t3.shadow;
    return {
      ...r3 < 0.5 ? e2 : t3,
      frost: i4(e2.frost, t3.frost),
      bezel: i4(e2.bezel, t3.bezel),
      pull: i4(e2.pull, t3.pull),
      falloff: i4(e2.falloff, t3.falloff),
      sharp: i4(e2.sharp, t3.sharp),
      rimSharp: i4(e2.rimSharp, t3.rimSharp),
      lift: i4(e2.lift, t3.lift),
      gain: i4(e2.gain, t3.gain),
      curve: i4(e2.curve, t3.curve),
      saturation: i4(e2.saturation, t3.saturation),
      shine: i4(e2.shine, t3.shine),
      sheen: i4(e2.sheen, t3.sheen),
      hairline: i4(e2.hairline, t3.hairline),
      hairlineCap: i4(e2.hairlineCap, t3.hairlineCap),
      dim: i4(e2.dim, t3.dim),
      shadow: a4
    };
  }
  function Ie2(e2, t3, n3, r3 = +(n3 === "dark")) {
    if (!t3) return e2;
    let i4 = J2(t3);
    if (e2.kind === "clear") {
      let n4 = Ne2(t3), i5 = e2.gain >= 2 ? 0 : Math.max(e2.frost, Re2(n4.frost)), a5 = r3 * r3 * (3 - 2 * r3);
      return Le2({
        ...e2,
        frost: i5,
        dim: (e2.gain === 2 ? 0.3 : n4.dim) * a5
      });
    }
    let a4 = Math.round(i4 * 12) / 64, o4 = a4 === 0 ? e2 : {
      ...e2,
      lift: e2.lift * (1 - a4) + (1 - r3) * a4,
      gain: e2.gain * (1 - a4),
      curve: e2.curve * (1 - a4),
      saturation: e2.saturation * (1 - a4)
    }, s4 = o4.shadow;
    if (!s4) return Le2(o4);
    let c4 = t3.luma * (1 - i4) * (1 - ze2(0.1, 0.4, t3.contrast)), l4 = (1 + ge2 * i4) * (1 - _e2 * ze2(0.6, 0.95, c4));
    return Le2({
      ...o4,
      shadow: {
        ...s4,
        color: [
          0,
          0,
          0,
          Math.min(1, s4.color[3] * l4)
        ]
      }
    });
  }
  function Le2(e2) {
    let t3 = (e3, t4) => Math.round(e3 / t4) * t4, n3 = e2.shadow;
    return {
      ...e2,
      dim: t3(e2.dim, 1 / 128),
      shadow: n3 ? {
        ...n3,
        color: [
          0,
          0,
          0,
          t3(n3.color[3], 1 / 128)
        ]
      } : null
    };
  }
  function Re2(e2) {
    return Math.round(e2 / 1.5) * 1.5;
  }
  function ze2(e2, t3, n3) {
    let r3 = Math.min(1, Math.max(0, (n3 - e2) / (t3 - e2)));
    return r3 * r3 * (3 - 2 * r3);
  }
  function He2(e2) {
    return e2 === "clear" ? 0 : e2 === "tinted" ? 1 : e2 === void 0 || e2 === "default" || !Number.isFinite(e2) ? 0.5 : Be2(e2);
  }
  function Ue2(e2) {
    return Be2((e2 - 64) / 96);
  }
  function Je2(e2) {
    let { kind: t3, appearance: n3, tint: r3 } = e2, i4 = n3 === "dark", a4 = Math.max(1, Math.min(e2.width, e2.height)), o4 = e2.floating ? 1 : Ue2(a4), s4 = Ke2[n3], c4 = Be2(e2.shadowLift ?? 0), l4 = e2.floating ? Ze2(i4) : c4 > 0 ? Xe2(Ye2(o4), Ze2(i4), c4) : Ye2(o4);
    if (t3 === "clear") return {
      kind: t3,
      appearance: n3,
      frost: e2.floating ? 3 : 0,
      ...We2,
      sharp: 0,
      rimSharp: 0,
      lift: 0,
      gain: e2.floating ? 1 : e2.live ? 3 : 2,
      curve: 0,
      saturation: 1,
      ...s4,
      tint: r3,
      dim: 0,
      shadow: l4
    };
    let u3 = He2(e2.tintAmount), d3 = qe2[n3], f3 = u3 - 0.5, p3 = 1 - (i4 ? 0.3 : 0.5) * f3;
    return {
      kind: t3,
      appearance: n3,
      frost: d3.frost * (1 + 0.8 * f3),
      ...We2,
      dispersion: 0,
      ...Ge2[n3],
      lift: i4 ? d3.lift : Be2(d3.lift * (1 + 0.5 * f3)),
      gain: d3.gain * p3,
      curve: d3.curve * p3,
      saturation: d3.saturation * (1 - 0.4 * f3),
      ...s4,
      shine: i4 ? 0.21 : 0.15,
      hairline: i4 ? 0.46 : 0.38,
      tint: r3,
      dim: 0,
      shadow: l4
    };
  }
  function Ye2(e2) {
    let t3 = Ve2(2.2, 12, e2);
    return {
      x: 0,
      y: Ve2(7, 8, e2),
      blur: t3 * 2,
      spread: 0,
      color: [
        0,
        0,
        0,
        Ve2(0.012, 0.06, e2)
      ]
    };
  }
  function Xe2(e2, t3, n3) {
    return {
      x: Ve2(e2.x, t3.x, n3),
      y: Ve2(e2.y, t3.y, n3),
      blur: Ve2(e2.blur, t3.blur, n3),
      spread: Ve2(e2.spread, t3.spread, n3),
      color: [
        0,
        0,
        0,
        Ve2(e2.color[3], t3.color[3], n3)
      ]
    };
  }
  function Ze2(e2) {
    return {
      x: 0,
      y: 8,
      blur: 48,
      spread: 0,
      color: [
        0,
        0,
        0,
        e2 ? 0.18 : 0.12
      ]
    };
  }
  function Qe2(e2, t3 = 0) {
    let n3 = 2, r3 = e2.shadow;
    if (r3 && r3.color[3] > 0) {
      let e3 = r3.blur / 2;
      n3 = Math.max(n3, 2.5 * e3 + Math.max(Math.abs(r3.x), Math.abs(r3.y)) + Math.max(0, r3.spread));
    }
    if (t3 > 0) {
      let e3 = Math.min(1.5, Math.max(0.25, t3 / 2 / 42));
      n3 = Math.max(n3, 22.5 * e3 + 6 * e3);
    }
    return Math.ceil(n3);
  }
  function nt2(e2, t3, n3 = t3, r3 = {
    x: e2.x + e2.width / 2,
    y: e2.y + e2.height / 2
  }) {
    return {
      x: r3.x + (e2.x - r3.x) * t3,
      y: r3.y + (e2.y - r3.y) * n3,
      width: e2.width * t3,
      height: e2.height * n3
    };
  }
  function st2(e2, t3) {
    let n3 = Math.max(0, e2[0]), r3 = Math.max(0, e2[1]), i4 = Math.max(0, e2[2]), a4 = Math.max(0, e2[3]), o4 = [
      n3 + r3,
      r3 + i4,
      i4 + a4,
      a4 + n3
    ], s4 = [
      t3.width,
      t3.height,
      t3.width,
      t3.height
    ], c4 = 1;
    for (let e3 = 0; e3 < 4; e3 += 1) {
      let t4 = o4[e3] ?? 0, n4 = s4[e3] ?? 0;
      t4 > n4 && (c4 = Math.min(c4, t4 > 0 ? n4 / t4 : 0));
    }
    return c4 < 1 ? [
      n3 * c4,
      r3 * c4,
      i4 * c4,
      a4 * c4
    ] : [
      n3,
      r3,
      i4,
      a4
    ];
  }
  function lt2(e2, t3) {
    return e2 === "capsule" ? ot2(t3) : st2(typeof e2 == "number" ? at2(e2) : e2, t3);
  }
  function ut2(e2, t3, n3, r3) {
    let i4 = e2.x, a4 = e2.y, o4 = t3.width - e2.x - e2.width, s4 = t3.height - e2.y - e2.height, c4 = (e3, t4, n4) => Math.max(0, e3 - Math.max(t4, n4, 0)), l4 = [
      c4(n3[0], a4, i4),
      c4(n3[1], a4, o4),
      c4(n3[2], s4, o4),
      c4(n3[3], s4, i4)
    ], u3 = l4.map((e3, t4) => Math.max(e3, r3[t4] ?? 0)), d3 = (e3, t4, n4) => {
      let i5 = u3[e3] ?? 0, a5 = u3[t4] ?? 0;
      if (i5 + a5 <= n4) return;
      let o5 = (l4[e3] ?? 0) >= i5 && i5 > (r3[e3] ?? 0), s5 = (l4[t4] ?? 0) >= a5 && a5 > (r3[t4] ?? 0);
      if (o5 && !s5) u3[t4] = Math.max(0, n4 - Math.min(i5, n4));
      else if (s5 && !o5) u3[e3] = Math.max(0, n4 - Math.min(a5, n4));
      else {
        let r4 = n4 / (i5 + a5);
        u3[e3] = i5 * r4, u3[t4] = a5 * r4;
      }
      u3[e3] = Math.min(u3[e3] ?? 0, n4), u3[t4] = Math.min(u3[t4] ?? 0, n4);
    };
    return d3(0, 3, e2.height), d3(1, 2, e2.height), d3(0, 1, e2.width), d3(3, 2, e2.width), [
      u3[0] ?? 0,
      u3[1] ?? 0,
      u3[2] ?? 0,
      u3[3] ?? 0
    ];
  }
  function dt2(e2, t3) {
    let n3 = /* @__PURE__ */ new Map(), r3 = /* @__PURE__ */ new Set(), i4 = [], a4 = /* @__PURE__ */ new WeakMap(), o4 = new AbortController(), s4 = {
      capture: true,
      passive: true,
      signal: o4.signal
    }, c4 = -Infinity, l4 = -Infinity, u3 = false, d3 = 0, f3 = (e3) => !e3.closest("[data-lg-ignore]") && (e3.hasAttribute("data-lg-surface") || e3.querySelector("[data-lg-surface]") !== null), p3 = (e3, r4) => {
      if (!(e3 instanceof Element) || !f3(e3)) return;
      let i5 = n3.get(e3);
      i5 || (i5 = /* @__PURE__ */ new Set(), n3.set(e3, i5)), i5.add(r4), t3();
    }, m3 = (e3, r4) => {
      if (!(e3 instanceof Element)) return;
      let i5 = n3.get(e3);
      i5 && (i5.delete(r4), i5.size === 0 && n3.delete(e3), t3());
    }, h3 = (e3) => {
      r3.delete(e3) && t3();
    }, g3 = () => {
      if (n3.size > 0) for (let e3 of n3.keys()) e3.isConnected || n3.delete(e3);
      if (r3.size > 0) for (let e3 of r3) {
        let t4 = e3.effect instanceof KeyframeEffect ? e3.effect.target : null;
        e3.playState === "running" && t4?.isConnected || r3.delete(e3);
      }
      return n3.size > 0 || r3.size > 0;
    }, _3 = () => {
      if (c4 = performance.now(), u3 = false, i4 = [], typeof e2.getAnimations != "function") return r3.clear(), false;
      let t4 = false;
      for (let n4 of e2.getAnimations()) {
        if ("animationName" in n4 || "transitionProperty" in n4 || n4.playState !== "running" || (i4.push(n4), r3.has(n4))) continue;
        let e3 = a4.get(n4);
        if (e3 === void 0) {
          let t5 = n4.effect instanceof KeyframeEffect ? n4.effect.target : null;
          if (e3 = t5 !== null && f3(t5), a4.set(n4, e3), e3) {
            let e4 = () => h3(n4);
            n4.addEventListener("finish", e4, { signal: o4.signal }), n4.addEventListener("cancel", e4, { signal: o4.signal }), n4.addEventListener("remove", e4, { signal: o4.signal });
          }
        }
        e3 && (r3.add(n4), t4 = true);
      }
      for (let e3 of r3) {
        let t5 = e3.effect instanceof KeyframeEffect ? e3.effect.target : null;
        e3.playState === "running" && t5?.isConnected || r3.delete(e3);
      }
      return t4;
    }, v3 = (e3) => ((u3 || performance.now() - c4 >= 16) && _3(), g3());
    e2.addEventListener("transitionrun", (e3) => p3(e3.target, `t:${e3.propertyName}`), s4), e2.addEventListener("transitionend", (e3) => m3(e3.target, `t:${e3.propertyName}`), s4), e2.addEventListener("transitioncancel", (e3) => m3(e3.target, `t:${e3.propertyName}`), s4), e2.addEventListener("animationstart", (e3) => p3(e3.target, `a:${e3.animationName}`), s4), e2.addEventListener("animationend", (e3) => m3(e3.target, `a:${e3.animationName}`), s4), e2.addEventListener("animationcancel", (e3) => m3(e3.target, `a:${e3.animationName}`), s4);
    let y3 = () => {
      u3 = true, l4 = performance.now(), d3 ||= requestAnimationFrame(() => {
        d3 = 0, (u3 || c4 <= l4) && _3() && t3();
      });
    };
    for (let t4 of [
      "pointerdown",
      "pointerup",
      "click",
      "keydown"
    ]) e2.addEventListener(t4, y3, s4);
    return {
      get active() {
        return v3(false);
      },
      peek() {
        return g3();
      },
      check: v3,
      hint() {
        u3 = true;
      },
      scriptedAnimations() {
        if (u3 || performance.now() - c4 >= 16) _3();
        else if (i4.length > 0) {
          let e3 = 0;
          for (let t4 = 0; t4 < i4.length; t4 += 1) {
            let n4 = i4[t4];
            n4.playState === "running" && (e3 !== t4 && (i4[e3] = n4), e3 += 1);
          }
          i4.length = e3;
        }
        return i4;
      },
      destroy() {
        o4.abort(), cancelAnimationFrame(d3), d3 = 0, n3.clear(), r3.clear(), i4 = [];
      }
    };
  }
  function ft2(e2 = document.body) {
    let n3 = document.createElement("div");
    n3.className = t, n3.setAttribute("aria-hidden", "true"), n3.setAttribute("data-lg-ignore", "");
    let r3 = document.createElement("div");
    r3.className = n;
    let i4 = document.createElement("div");
    i4.style.height = "400px", r3.append(i4), n3.append(r3), e2.append(n3);
    let a4 = document.createElement("span");
    a4.className = r;
    let o4 = true, s4 = -Infinity, c4 = false;
    return {
      pace(e3) {
        e3 - s4 < 250 || (s4 = e3, r3.scrollTo({
          top: o4 ? 200 : 0,
          behavior: "smooth"
        }), o4 = !o4);
      },
      start() {
        c4 || (c4 = true, n3.append(a4));
      },
      rest() {
        c4 = false, s4 = -Infinity, a4.remove();
      },
      remove() {
        a4.remove(), n3.remove();
      }
    };
  }
  function mt() {
    return typeof navigator > "u" ? false : /\b(iPhone|iPad|iPod)\b/.test(navigator.userAgent) ? true : navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }
  function yt2(e2) {
    let t3 = e2.reportEveryMs ?? 1e3, n3 = /* @__PURE__ */ new Set(), r3 = /* @__PURE__ */ new Set(), i4 = /* @__PURE__ */ new Set(), a4 = /* @__PURE__ */ new Map(), o4 = e2.enabled, s4, c4 = 0, l4 = () => o4 || r3.size > 0, u3 = (e3) => {
      let t4 = l4();
      e3();
      let n4 = l4();
      if (n4 !== t4) for (let e4 of i4) e4(n4);
    }, d3 = (e3, t4, n4) => {
      let r4 = a4.get(e3);
      r4 ? (r4.count += t4, r4.ms += n4) : a4.set(e3, {
        count: t4,
        ms: n4
      });
    }, f3 = () => {
      let e3 = performance.now(), t4 = {};
      for (let [e4, n4] of a4) t4[e4] = n4;
      a4 = /* @__PURE__ */ new Map();
      let r4 = {
        at: e3,
        intervalMs: e3 - c4,
        counters: t4
      };
      c4 = e3;
      for (let e4 of n3) e4(r4);
    }, p3 = () => {
      let e3 = o4 && n3.size > 0;
      e3 && s4 === void 0 ? (a4 = /* @__PURE__ */ new Map(), c4 = performance.now(), s4 = setInterval(f3, t3)) : !e3 && s4 !== void 0 && (clearInterval(s4), s4 = void 0);
    };
    return {
      get enabled() {
        return o4;
      },
      tick(e3, t4 = 0) {
        o4 && d3(e3, 1, t4);
      },
      time(e3, t4) {
        if (!o4) return t4();
        let n4 = performance.now();
        try {
          return t4();
        } finally {
          d3(e3, 1, performance.now() - n4);
        }
      },
      mark(e3) {
        if (!vt2.has(e3)) {
          vt2.add(e3);
          try {
            performance.mark(e3, { detail: { source: gt2 } });
          } catch {
            performance.mark(e3);
          }
        }
      },
      merge(e3) {
        for (let t4 of r3) t4(e3);
        if (o4) for (let t4 in e3) {
          let n4 = e3[t4];
          n4 && d3(t4.startsWith(_t2) ? t4 : _t2 + t4, n4.count, n4.ms);
        }
      },
      subscribeWorker(e3) {
        return u3(() => r3.add(e3)), () => u3(() => r3.delete(e3));
      },
      get workerWanted() {
        return l4();
      },
      watchWorkerWanted(e3) {
        return i4.add(e3), () => i4.delete(e3);
      },
      subscribe(e3) {
        return n3.add(e3), p3(), () => {
          n3.delete(e3), p3();
        };
      },
      setEnabled(e3) {
        e3 !== o4 && (u3(() => o4 = e3), a4 = /* @__PURE__ */ new Map(), p3());
      }
    };
  }
  function xt2(e2, t3) {
    let n3 = e2.scrollLeft, r3 = e2.scrollTop;
    e2.style.overflow = "hidden", e2.scrollLeft = n3, e2.scrollTop = r3;
    let i4 = (t4) => requestAnimationFrame(() => {
      t4 > 1 ? i4(t4 - 1) : e2.style.overflow = "";
    });
    i4(t3);
  }
  function St2(e2, t3, n3) {
    let r3 = document.createElement("div");
    r3.className = i, r3.setAttribute("aria-hidden", "true"), r3.setAttribute("data-lg-ignore", "");
    let i4 = document.createElement("div");
    i4.className = a;
    let a4 = document.createElement("div");
    a4.style.width = `${bt2.extent}px`, a4.style.height = `${bt2.extent}px`, i4.append(a4), r3.append(i4), e2.append(r3);
    let s4 = bt2.extent / 2 - bt2.extent / 2 % bt2.period, c4 = new AbortController(), l4 = {
      passive: true,
      signal: c4.signal
    }, u3 = 1, d3 = 0, f3 = 0, p3 = null, m3 = false, h3 = 0, g3 = 0, _3 = {
      left: 0,
      top: 0
    }, y3 = null, b3 = false, x3 = () => i4.scrollLeft + d3, S3 = () => i4.scrollTop + f3, C3 = () => p3 ? {
      x: p3.x - (x3() - p3.left) / u3,
      y: p3.y - (S3() - p3.top) / u3
    } : null, w3 = () => {
      u3 = Math.max(1, window.devicePixelRatio || 1), i4.style.width = `${e2.clientWidth * u3}px`, i4.style.height = `${e2.clientHeight * u3}px`, i4.style.transform = `scale(${1 / u3})`;
    }, T3 = (e3 = false) => {
      if (!e3 && (h3 > 0 || p3 || m3)) return;
      let t4 = (e4) => {
        let t5 = e4 - s4;
        return t5 - t5 % bt2.period;
      }, n4 = t4(i4.scrollLeft), r4 = t4(i4.scrollTop);
      if (n4 === 0 && r4 === 0) return;
      let a5 = {
        left: i4.scrollLeft,
        top: i4.scrollTop
      };
      i4.scrollLeft = a5.left - n4, i4.scrollTop = a5.top - r4, d3 += a5.left - i4.scrollLeft, f3 += a5.top - i4.scrollTop;
    }, E3 = () => {
      window.clearTimeout(g3), g3 = window.setTimeout(() => {
        m3 && (m3 = false, y3?.(), y3 = null, p3 = null, t3.rest?.()), T3();
      }, bt2.idleMs);
    }, D3 = () => {
      let e3 = C3();
      if (n3.telemetry.tick(ht2.inputSample), !e3) return;
      let r4 = {
        left: x3(),
        top: S3()
      };
      (r4.left !== _3.left || r4.top !== _3.top) && (_3 = r4, n3.telemetry.tick(ht2.inputUnique), m3 ? t3.coast?.(e3) : t3.move(e3));
    }, O3 = (e3) => {
      window.clearTimeout(g3), m3 = false, p3 || T3(true), p3 = {
        x: e3.x,
        y: e3.y,
        left: x3(),
        top: S3()
      }, _3 = {
        left: p3.left,
        top: p3.top
      }, y3 ??= n3.addSampler(D3), n3.wake();
    }, ee3 = (e3) => {
      b3 && (b3 = false, t3.up(e3), e3 && t3.coast ? (m3 = true, E3()) : (p3 = null, y3?.(), y3 = null, xt2(i4, bt2.haltFrames), E3()));
    }, k3 = (t4) => {
      let n4 = e2.getBoundingClientRect(), r4 = e2.offsetWidth / (n4.width || 1), i5 = e2.offsetHeight / (n4.height || 1);
      return {
        x: (t4.clientX - n4.left) * r4,
        y: (t4.clientY - n4.top) * i5
      };
    };
    i4.addEventListener("pointerdown", (e3) => {
      if (e3.pointerType !== "touch" || b3) return;
      let n4 = k3(e3);
      t3.down(n4) && (b3 = true, O3(n4));
    }, { signal: c4.signal });
    let te3 = (e3) => {
      h3 = e3.targetTouches.length, h3 === 0 && (ee3(e3.type === "touchend"), E3());
    };
    i4.addEventListener("touchstart", (e3) => {
      h3 = e3.targetTouches.length, n3.wake();
    }, l4), i4.addEventListener("touchend", te3, l4), i4.addEventListener("touchcancel", te3, l4), i4.addEventListener("scroll", () => {
      E3(), n3.wake();
    }, l4), i4.addEventListener("contextmenu", (e3) => e3.preventDefault(), { signal: c4.signal });
    let ne3 = typeof ResizeObserver < "u" ? new ResizeObserver(w3) : null;
    ne3?.observe(e2);
    let A3 = typeof matchMedia == "function" ? matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`) : null, j3 = () => {
      A3?.removeEventListener?.("change", j3), A3 = typeof matchMedia == "function" ? matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`) : null, A3?.addEventListener?.("change", j3), w3();
    };
    return A3?.addEventListener?.("change", j3), w3(), T3(true), {
      element: r3,
      get active() {
        return b3;
      },
      destroy() {
        c4.abort(), ne3?.disconnect(), A3?.removeEventListener?.("change", j3), window.clearTimeout(g3), y3?.(), r3.remove();
      }
    };
  }
  function wt2(e2) {
    if (typeof IntersectionObserver > "u" || document.scrollingElement !== document.documentElement) return null;
    let t3 = document.createElement("div");
    t3.className = o, t3.setAttribute("aria-hidden", "true"), t3.setAttribute("data-lg-ignore", ""), document.body.append(t3);
    let n3 = false, r3 = new IntersectionObserver((t4) => {
      n3 && t4.some((e3) => e3.intersectionRatio <= (Z3[0] ?? 0) || e3.intersectionRatio >= (Z3[1] ?? 1)) && (n3 = false, e2());
    }, { threshold: Z3 });
    return r3.observe(t3), {
      arm() {
        let e3 = Ct2 / (window.devicePixelRatio || 1), r4 = parseFloat(t3.style.top) || 0, i4 = t3.getBoundingClientRect().top;
        t3.style.top = `${r4 - i4 - e3}px`, t3.style.height = `${e3 * 2}px`, n3 = true;
      },
      destroy() {
        r3.disconnect(), t3.remove();
      }
    };
  }
  function Dt2(e2) {
    let { gesture: t3, boost: n3, telemetry: r3 } = e2, i4 = t3 ? new MessageChannel() : null, a4 = false, o4 = false, s4 = 0, c4 = 0, l4 = () => {
      c4 &&= (window.clearTimeout(c4), 0);
    }, u3 = 0, d3 = 0, f3 = -Infinity, p3 = performance.now(), m3 = -Infinity, h3 = false, g3 = false, _3 = {
      active: false,
      pinned: false,
      frame: 0,
      at: 0,
      hold: 0
    }, v3 = (e3) => {
      _3.active && !a4 && (_3.at = e3, n3?.pace(e3), _3.frame = requestAnimationFrame(v3));
    }, y3 = () => {
      window.clearTimeout(_3.hold), cancelAnimationFrame(_3.frame), n3?.rest(), _3.active = false;
    }, b3 = () => {
      t3 && !a4 && (window.clearTimeout(_3.hold), _3.active || (_3.active = true, n3?.start(), n3?.pace(performance.now()), _3.frame = requestAnimationFrame(v3)));
    }, x3 = () => {
      _3.active && !_3.pinned && (window.clearTimeout(_3.hold), _3.hold = window.setTimeout(y3, Q3.holdMs));
    }, S3 = () => {
      s4 && cancelAnimationFrame(s4), s4 = 0, l4(), o4 = false, e2.park(), T3?.arm(), x3();
    }, C3 = (t4, n4 = false) => {
      if (s4 = 0, a4 || !o4) return;
      let i5 = t4 ?? performance.now();
      if (e2.sample(i5), !n4) {
        if (h3 && i5 - f3 < Tt2 && i5 - p3 < Tt2) {
          w3();
          return;
        }
        if (!h3 && !g3 && i5 - m3 < Tt2 && i5 - d3 <= Q3.parkAfterMs) {
          p3 = i5, w3();
          return;
        }
      }
      g3 = false, m3 = i5;
      let { draw: c5, awake: l5 } = e2.wants(i5), u4 = Math.min(Math.max(0, i5 - p3) / 1e3, Q3.stepCapFrames / Q3.displayHz);
      if (c5 && (n4 || i5 - f3 >= Tt2) && e2.inFlight() < Q3.framesInFlight) {
        p3 = i5;
        let t5 = f3;
        f3 = i5, e2.draw(i5, u4) && (r3.tick(ht2.frame), h3 && i5 - t5 >= 20 && Number.isFinite(t5) && r3.tick(ht2.gap, i5 - t5)), d3 = i5;
      } else c5 && i5 - p3 >= Tt2 ? (p3 = i5, e2.step(i5, u4), d3 = i5) : !c5 && !l5 && (p3 = i5);
      h3 = c5, !c5 && !l5 && i5 - d3 > Q3.parkAfterMs ? S3() : w3();
    }, w3 = () => {
      a4 || (i4 ? i4.port2.postMessage(0) : s4 = requestAnimationFrame(C3));
    };
    if (i4) {
      let e3 = (e4, t4) => e4 + Math.ceil((t4 - e4 + Q3.leadMs) / Et2) * Et2 - Q3.leadMs;
      i4.port1.addEventListener("message", () => {
        if (a4 || !o4) return;
        let t4 = performance.now();
        u3 = e3(_3.at, Math.max(t4, u3 + Et2 / 2)), l4(), c4 = window.setTimeout(() => {
          c4 = 0, C3();
        }, Math.max(0, u3 - t4));
      }), i4.port1.start();
    }
    let T3 = wt2(() => D3.wake()), E3 = () => {
      document.visibilityState === "visible" ? D3.wake() : o4 && (s4 && cancelAnimationFrame(s4), s4 = 0, l4(), o4 = false, y3());
    };
    document.addEventListener("visibilitychange", E3);
    let D3 = {
      get running() {
        return o4;
      },
      drawNow() {
        a4 || document.visibilityState === "hidden" || (s4 && cancelAnimationFrame(s4), s4 = 0, l4(), d3 = performance.now(), g3 = true, b3(), o4 = true, C3(void 0, true));
      },
      wake() {
        a4 || document.visibilityState === "hidden" || (d3 = performance.now(), g3 = true, b3(), o4 || (p3 = performance.now(), h3 = false, o4 = true, w3()));
      },
      pin(e3) {
        _3.pinned = e3, e3 ? b3() : o4 || x3();
      },
      destroy() {
        a4 = true, o4 = false, s4 && cancelAnimationFrame(s4), s4 = 0, l4(), y3(), i4?.port1.close(), i4?.port2.close(), T3?.destroy(), document.removeEventListener("visibilitychange", E3);
      }
    };
    return D3;
  }
  function kt2(e2, t3, n3) {
    return !!(e2 === e2.ownerDocument.documentElement || t3.position === "fixed" || t3.position === "sticky" || t3.zIndex !== "auto" && Ot2(t3, n3) || parseFloat(t3.opacity) < 1 || t3.transform !== "none" || t3.translate !== "none" || t3.rotate !== "none" || t3.scale !== "none" || t3.filter !== "none" || (t3.backdropFilter ?? "none") !== "none" || t3.clipPath !== "none" || (t3.maskImage ?? "none") !== "none" || t3.mixBlendMode !== "normal" || t3.isolation === "isolate" || /\b(transform|opacity|filter|translate|rotate|scale)\b/.test(t3.willChange) || /\b(layout|paint|strict|content)\b/.test(t3.contain) || t3.containerType === "size" || t3.containerType === "inline-size");
  }
  function At2(e2) {
    let t3 = /* @__PURE__ */ new Map(), n3 = /* @__PURE__ */ new Map(), r3 = (e3) => {
      let t4 = n3.get(e3);
      return t4 || (t4 = getComputedStyle(e3), n3.set(e3, t4)), t4;
    }, i4 = (e3) => {
      let n4 = t3.get(e3);
      if (!n4) {
        let i5 = r3(e3), a5 = e3.parentElement ? r3(e3.parentElement) : null, o5 = i5.zIndex !== "auto" && Ot2(i5, a5) && parseInt(i5.zIndex, 10) || 0;
        n4 = {
          context: kt2(e3, i5, a5),
          z: o5
        }, t3.set(e3, n4);
      }
      return n4;
    }, a4 = /* @__PURE__ */ new Map();
    for (let t4 of e2) {
      let e3 = [t4];
      for (let n4 = t4.parentElement; n4; n4 = n4.parentElement) i4(n4).context && e3.push(n4);
      a4.set(t4, e3);
    }
    let o4 = (e3, t4) => {
      if (e3 === t4) return 0;
      if (e3.contains(t4)) return -1;
      if (t4.contains(e3)) return 1;
      let n4 = a4.get(e3) ?? [e3], r4 = a4.get(t4) ?? [t4], o5 = n4.length - 1, s5 = r4.length - 1;
      for (; o5 > 0 && s5 > 0 && n4[o5] === r4[s5]; ) --o5, --s5;
      let c4 = n4[o5] ?? e3, l4 = r4[s5] ?? t4, u3 = i4(c4).z, d3 = i4(l4).z;
      return u3 === d3 ? c4.compareDocumentPosition(l4) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1 : u3 - d3;
    }, s4 = [...e2].sort(o4);
    return new Map(s4.map((e3, t4) => [e3, t4 + 1]));
  }
  function Nt2(e2, t3) {
    let n3 = 0, r3 = 0;
    for (let i4 = t3; i4 < e2.length; i4 += 1) {
      let t4 = e2.charCodeAt(i4);
      if (t4 === 92) i4 += 1;
      else if (r3) t4 === r3 && (r3 = 0);
      else if (t4 === 34 || t4 === 39) r3 = t4;
      else if (t4 === 40) n3 += 1;
      else if (t4 === 41) n3 = Math.max(0, n3 - 1);
      else if (t4 === 59 && n3 === 0) return i4;
    }
    return e2.length;
  }
  function Pt2(e2) {
    let t3 = {
      rest: [],
      transforms: {}
    };
    for (let n3 = 0; ; ) {
      let r3 = Nt2(e2, n3), i4 = e2.slice(n3, r3), a4 = i4.indexOf(":"), o4 = (a4 < 0 ? "" : i4.slice(0, a4)).trim().toLowerCase();
      if (Mt2(o4) ? t3.transforms[o4] = i4.slice(a4 + 1).trim() : i4.trim() && t3.rest.push(i4.trim()), r3 >= e2.length) return t3;
      n3 = r3 + 1;
    }
  }
  function Ft2(e2, t3, n3, r3) {
    if (n3 - t3 !== r3.length) return false;
    for (let n4 = 0; n4 < r3.length; n4 += 1) {
      let i4 = e2.charCodeAt(t3 + n4);
      if ((i4 >= 65 && i4 <= 90 ? i4 + 32 : i4) !== r3.charCodeAt(n4)) return false;
    }
    return true;
  }
  function It2(e2, t3, n3) {
    let r3 = e2.indexOf("/*", t3);
    if (r3 >= 0 && r3 + 2 <= n3) return true;
    for (let r4 = e2.indexOf("(", t3 + 3); r4 >= 0 && r4 < n3; ) {
      if (Ft2(e2, r4 - 3, r4, "var")) return true;
      r4 = e2.indexOf("(", r4 + 1);
    }
    return false;
  }
  function Rt2(e2, t3, n3) {
    for (; t3 < n3 && $3(e2.charCodeAt(t3)); ) t3 += 1;
    for (; n3 > t3 && $3(e2.charCodeAt(n3 - 1)); ) --n3;
    if (n3 - t3 >= 9 && Ft2(e2, n3 - 9, n3, "important")) {
      let r3 = n3 - 9;
      for (; r3 > t3 && $3(e2.charCodeAt(r3 - 1)); ) --r3;
      if (r3 > t3 && e2.charCodeAt(r3 - 1) === 33) for (n3 = r3 - 1; n3 > t3 && $3(e2.charCodeAt(n3 - 1)); ) --n3;
    }
    if (t3 === n3) return false;
    for (let r3 of Lt2) if (Ft2(e2, t3, n3, r3)) return false;
    return !It2(e2, t3, n3);
  }
  function zt2(e2, t3, n3) {
    let r3 = e2.indexOf(":", t3);
    if (r3 < 0 || r3 >= n3) return -1;
    for (; t3 < r3 && $3(e2.charCodeAt(t3)); ) t3 += 1;
    for (; r3 > t3 && $3(e2.charCodeAt(r3 - 1)); ) --r3;
    for (let n4 = 0; n4 < jt2.length; n4 += 1) if (Ft2(e2, t3, r3, jt2[n4])) return n4;
    return -1;
  }
  function Bt2(e2, t3, n3, r3, i4, a4) {
    for (; t3 < n3 && $3(e2.charCodeAt(t3)); ) t3 += 1;
    for (; n3 > t3 && $3(e2.charCodeAt(n3 - 1)); ) --n3;
    for (; i4 < a4 && $3(r3.charCodeAt(i4)); ) i4 += 1;
    for (; a4 > i4 && $3(r3.charCodeAt(a4 - 1)); ) --a4;
    if (n3 - t3 !== a4 - i4) return false;
    for (let a5 = 0; t3 + a5 < n3; a5 += 1) if (e2.charCodeAt(t3 + a5) !== r3.charCodeAt(i4 + a5)) return false;
    return true;
  }
  function Vt2(e2, t3) {
    let n3 = Math.min(e2.length, t3.length), r3 = 0;
    for (; r3 < n3 && e2.charCodeAt(r3) === t3.charCodeAt(r3); ) r3 += 1;
    let i4 = 0;
    for (; i4 < n3 - r3 && e2.charCodeAt(e2.length - 1 - i4) === t3.charCodeAt(t3.length - 1 - i4); ) i4 += 1;
    let a4 = -1, o4 = -1, s4 = 0, c4 = 0, l4 = -1;
    for (let t4 = 0; ; ) {
      let n4 = Nt2(e2, t4), i5 = zt2(e2, t4, n4);
      if (i5 >= 0 && (s4 & 1 << i5 && (c4 |= 1 << i5), s4 |= 1 << i5), a4 < 0 && n4 >= r3 && (a4 = t4, o4 = n4, l4 = i5), n4 >= e2.length) break;
      t4 = n4 + 1;
    }
    let u3 = e2.length - i4;
    if (o4 < u3) return;
    let d3 = Nt2(t3, a4);
    if (d3 - (t3.length - i4) !== o4 - u3) return;
    let f3 = zt2(t3, a4, d3);
    if (l4 < 0 && f3 < 0) return Bt2(e2, a4, o4, t3, a4, d3);
    if (l4 !== f3 || c4 & 1 << l4) return;
    let p3 = e2.indexOf(":", a4) + 1, m3 = t3.indexOf(":", a4) + 1;
    return Bt2(e2, p3, o4, t3, m3, d3) || Rt2(e2, p3, o4) && Rt2(t3, m3, d3);
  }
  function Ht(e2, t3) {
    if (e2 === t3) return true;
    if (e2 !== null && t3 !== null) {
      let n4 = Vt2(e2, t3);
      if (n4 !== void 0) return n4;
    }
    let n3 = Pt2(e2 ?? ""), r3 = Pt2(t3 ?? "");
    if (n3.rest.length !== r3.rest.length) return false;
    for (let e3 = 0; e3 < n3.rest.length; e3 += 1) if (n3.rest[e3] !== r3.rest[e3]) return false;
    for (let e3 of jt2) {
      let t4 = n3.transforms[e3], i4 = r3.transforms[e3];
      if (t4 !== i4 && !(t4 !== void 0 && i4 !== void 0 && Rt2(t4, 0, t4.length) && Rt2(i4, 0, i4.length))) return false;
    }
    return true;
  }
  function Ut2(e2, t3, n3) {
    let r3 = e2.trim().split(/\s+/), i4 = (e3, t4) => {
      if (!e3) return 0;
      let n4 = parseFloat(e3);
      return Number.isFinite(n4) ? e3.endsWith("%") ? n4 / 100 * t4 : n4 : 0;
    }, a4 = i4(r3[0], t3), o4 = r3.length > 1 ? i4(r3[1], n3) : r3[0]?.endsWith("%") ? i4(r3[0], n3) : a4;
    return Math.min(a4, o4);
  }
  function Wt2(e2, t3, n3) {
    return st2([
      Ut2(e2.borderTopLeftRadius, t3, n3),
      Ut2(e2.borderTopRightRadius, t3, n3),
      Ut2(e2.borderBottomRightRadius, t3, n3),
      Ut2(e2.borderBottomLeftRadius, t3, n3)
    ], {
      width: t3,
      height: n3
    });
  }
  function Gt2(e2, t3) {
    return !(t3.visibility !== "visible" || t3.contentVisibility === "hidden" || typeof e2.checkVisibility == "function" && !e2.checkVisibility({
      visibilityProperty: true,
      contentVisibilityAuto: true
    }));
  }
  function qt2(e2) {
    let t3 = Kt2.get(e2);
    return t3 || (t3 = getComputedStyle(e2), Kt2.set(e2, t3)), t3;
  }
  function Yt2(e2, t3, n3) {
    let r3 = t3.get(e2);
    if (r3 !== void 0) return r3;
    let i4 = e2.parentElement, a4 = i4 ? t3.get(i4) : 1;
    if (a4 !== void 0) {
      let r4 = a4 * Jt2(n3 ?? qt2(e2));
      return t3.set(e2, r4), r4;
    }
    let o4 = [], s4 = 1;
    for (let n4 = e2; n4; n4 = n4.parentElement) {
      let e3 = t3.get(n4);
      if (e3 !== void 0) {
        s4 = e3;
        break;
      }
      o4.push(n4);
    }
    for (let e3 = o4.length - 1; e3 >= 0; --e3) {
      let r4 = o4[e3];
      s4 *= Jt2(e3 === 0 && n3 ? n3 : qt2(r4)), t3.set(r4, s4);
    }
    return s4;
  }
  function Xt2(e2) {
    let t3 = e2.ownerDocument.createElement("canvas");
    return t3.setAttribute("data-lg-canvas", ""), t3.setAttribute("aria-hidden", "true"), t3.setAttribute("data-lg-ignore", ""), t3.tabIndex = -1, e2.prepend(t3), t3;
  }
  function Zt2(e2, t3, n3, r3, i4, a4) {
    let o4 = (t3.width > 0 ? e2.width / t3.width : 1) || 1, s4 = (t3.height > 0 ? e2.height / t3.height : 1) || 1, [c4, l4, u3, d3] = n3, f3 = -d3, p3 = -c4, m3 = t3.width + l4, h3 = t3.height + u3, g3 = i4 >= 0.5 ? i4 + 0.5 : 0, _3 = g3 > 0 ? 2.5 * g3 + Math.max(4, g3) + 2 : 0;
    for (let { rect: e3, magnify: t4 } of r3) {
      let n4 = Math.max(t4, 0.05), r4 = 4 + (n4 < 1 ? (1 / n4 - 1) * Math.max(e3.width, e3.height) * 0.5 : 0) + _3;
      f3 = Math.min(f3, e3.x - r4), p3 = Math.min(p3, e3.y - r4), m3 = Math.max(m3, e3.x + e3.width + r4), h3 = Math.max(h3, e3.y + e3.height + r4);
    }
    return e2.x + f3 * o4 - 1 < a4.width && e2.x + m3 * o4 + 1 > 0 && e2.y + p3 * s4 - 1 < a4.height && e2.y + h3 * s4 + 1 > 0;
  }
  function Qt2(e2) {
    return e2.overflowX !== "visible" || e2.overflowY !== "visible";
  }
  function $t2(e2, t3, n3) {
    n3 === "child" ? (e2.parentNode !== t3 || t3.firstChild !== e2) && t3.prepend(e2) : e2.nextSibling !== t3 && t3.before(e2);
  }
  function tn2(e2) {
    for (let t3 of en2) e2.style[t3] = "";
  }
  function nn2(e2, t3, n3, r3, i4) {
    let [a4, o4, s4, c4] = n3, l4 = r3 === "child" ? -t3.left : i4.left, u3 = r3 === "child" ? -t3.top : i4.top;
    return {
      left: l4 - c4,
      top: u3 - a4,
      width: e2.width + c4 + o4,
      height: e2.height + a4 + s4
    };
  }
  function rn2(e2, t3, n3) {
    let r3 = [], i4 = e2.translate;
    if (i4 && i4 !== "none") {
      let [e3 = "0px", n4 = "0px", a5 = "0px"] = i4.split(/\s+/), o5 = (e4, t4) => e4.endsWith("%") ? `${parseFloat(e4) / 100 * t4}px` : e4;
      r3.push(`translate3d(${o5(e3, t3.width)}, ${o5(n4, t3.height)}, ${a5})`);
    }
    let a4 = e2.rotate;
    if (a4 && a4 !== "none") {
      let e3 = a4.split(/\s+/), t4 = {
        x: "1, 0, 0",
        y: "0, 1, 0",
        z: "0, 0, 1"
      }[e3[0] ?? ""];
      e3.length === 1 ? r3.push(`rotate(${e3[0]})`) : t4 ? r3.push(`rotate3d(${t4}, ${e3[1]})`) : r3.push(`rotate3d(${e3.join(", ")})`);
    }
    let o4 = e2.scale;
    o4 && o4 !== "none" && r3.push(`scale3d(${[
      ...o4.split(/\s+/),
      "1",
      "1"
    ].slice(0, 3).join(", ")})`), e2.transform && e2.transform !== "none" && r3.push(e2.transform);
    let [s4 = "0px", c4 = "0px", l4 = "0px"] = e2.transformOrigin.split(/\s+/), [u3, , , d3] = n3;
    return {
      position: e2.position === "fixed" ? "fixed" : "absolute",
      zIndex: e2.zIndex,
      transform: r3.join(" "),
      transformOrigin: `${parseFloat(s4) + d3}px ${parseFloat(c4) + u3}px ${l4}`,
      opacity: e2.opacity,
      visibility: e2.visibility
    };
  }
  function on2(e2, t3) {
    let n3 = an2.get(e2);
    if (!n3) {
      let t4 = {}, r4 = /* @__PURE__ */ new Set(), i4 = () => r4.forEach((e3) => e3()), a4 = (e3) => {
        (e3.pointerType !== "touch" || e3.type !== "pointermove" || e3.buttons) && (t4.pointer = {
          x: e3.clientX,
          y: e3.clientY
        }, i4());
      }, o4 = () => {
        t4.pointer = void 0, i4();
      }, s4 = (e3) => {
        e3.pointerType === "touch" && o4();
      }, c4 = (e3) => {
        e3.relatedTarget || o4();
      }, l4, u3 = (e3) => {
        e3.beta !== null && e3.gamma !== null && (l4 ??= {
          beta: e3.beta,
          gamma: e3.gamma
        }, l4.beta += (e3.beta - l4.beta) * 0.02, l4.gamma += (e3.gamma - l4.gamma) * 0.02, t4.tilt = {
          x: e3.gamma - l4.gamma,
          y: e3.beta - l4.beta
        }, i4());
      }, d3 = {
        capture: true,
        passive: true
      };
      e2.addEventListener("pointermove", a4, d3), e2.addEventListener("pointerdown", a4, d3), e2.addEventListener("pointerup", s4, d3), e2.addEventListener("pointercancel", s4, d3), e2.document.addEventListener("mouseout", c4, d3), e2.addEventListener("blur", o4);
      let f3 = typeof e2.DeviceOrientationEvent?.requestPermission != "function" && "DeviceOrientationEvent" in e2;
      f3 && e2.addEventListener("deviceorientation", u3, { passive: true }), n3 = {
        light: t4,
        wakes: r4,
        dispose() {
          e2.removeEventListener("pointermove", a4, d3), e2.removeEventListener("pointerdown", a4, d3), e2.removeEventListener("pointerup", s4, d3), e2.removeEventListener("pointercancel", s4, d3), e2.document.removeEventListener("mouseout", c4, d3), e2.removeEventListener("blur", o4), f3 && e2.removeEventListener("deviceorientation", u3);
        }
      }, an2.set(e2, n3);
    }
    let r3 = n3;
    return r3.wakes.add(t3), {
      light: r3.light,
      release() {
        r3.wakes.delete(t3), r3.wakes.size === 0 && (r3.dispose(), an2.delete(e2));
      }
    };
  }
  function cn2(e2, t3, n3) {
    if (e2.pointer) {
      let r3 = e2.pointer.x - t3, i4 = e2.pointer.y - n3;
      if (Math.hypot(r3, i4) > 1) return Math.atan2(i4, r3);
    }
    if (e2.tilt) {
      let t4 = -Math.SQRT1_2 + e2.tilt.x / 40, n4 = -Math.SQRT1_2 + e2.tilt.y / 40;
      if (Math.hypot(t4, n4) > 0.05) return Math.atan2(n4, t4);
    }
    return sn2;
  }
  function ln2(e2, t3, n3, r3 = 0.09) {
    let i4 = (t3 - e2) % Math.PI;
    return i4 > Math.PI / 2 && (i4 -= Math.PI), i4 < -Math.PI / 2 && (i4 += Math.PI), Math.abs(i4) < 2e-3 ? {
      angle: e2 + i4,
      moving: false
    } : {
      angle: e2 + i4 * (1 - Math.exp(-Math.max(0, n3) / r3)),
      moving: true
    };
  }
  function wn(e2, t3) {
    Cn = {
      createRenderClient: e2,
      createCapture: t3
    };
  }
  function Tn(e2 = {}) {
    let t3 = e2.root ?? document.body, n3 = t3.ownerDocument;
    u(n3);
    let r3 = false, i4 = yt2({ enabled: e2.telemetry ?? false });
    i4.mark("liquid-glass:scene");
    let a4 = xn("(prefers-color-scheme: dark)"), o4 = xn("(prefers-reduced-motion: reduce)"), c4 = e2.appearance ?? "auto", l4 = e2.material ?? "regular", u3 = e2.tintAmount, d3 = e2.backdrop, f3 = e2.adaptive ?? true, p3 = e2.specular ?? false, m3 = (e3) => e3.options.specular ?? p3, h3 = () => c4 === "auto" ? a4.matches ? "dark" : "light" : c4, _3 = (e3) => e3.options.appearance ?? h3(), v3 = (e3) => e3.options.adaptive ?? f3, y3 = (e3) => (e3.options.material ?? l4) === "regular" && e3.options.appearance === null && e3.options.tint === null && e3.options.body && we2(e3.size.width, e3.size.height, e3.options.floating), b3 = 0, x3 = (e3) => {
      let t4 = e3.options.tint, n4 = e3.tintCache;
      if (!t4) return n4.raw !== null && (n4.raw = null, n4.dynamic = false, n4.rgba = null, n4.tone = null), n4;
      if (n4.raw === t4 && (!n4.dynamic || n4.frame === b3)) return n4;
      let r4 = yn.test(t4), i5 = pe3(t4, e3.element, e3.computedStyle ?? void 0);
      return n4.raw = t4, n4.dynamic = r4, n4.rgba = i5, n4.tone = me2(i5), n4.frame = b3, n4;
    }, S3 = (e3) => ({
      kind: e3.options.material ?? l4,
      appearance: _3(e3),
      flips: y3(e3),
      tintTone: x3(e3).tone
    }), C3 = null, w3 = (e3 = false) => {
      if (P3 || N3 || !K3 || !ge3) return;
      let n4 = D3();
      C3 && n4.every((e4, t4) => e4 === C3?.[t4]) && !e3 || (C3 = n4, K3.destroy(), K3 = ge3(t3, xe3, { backdrop: n4 }));
    }, T3 = [], E3 = null, D3 = () => {
      let e3 = null;
      if (d3 && E3?.option === d3 ? e3 = E3.color : d3 && (e3 = pe3(d3, t3), yn.test(d3) || (E3 = {
        option: d3,
        color: e3
      })), e3) return e3;
      let n4 = 0;
      for (let e4 = t3; e4; e4 = e4.parentElement, n4 += 1) {
        let t4 = T3[n4];
        t4?.node !== e4 && (T3.length = n4, t4 = {
          node: e4,
          style: getComputedStyle(e4),
          text: "",
          color: null
        }, T3.push(t4));
        let r4 = t4.style.backgroundColor;
        r4 !== t4.text && (t4.text = r4, t4.color = ue2(r4));
        let i5 = t4.color;
        if (i5 && !vn(i5)) return i5;
      }
      return h3() === "dark" ? [
        0,
        0,
        0,
        1
      ] : [
        1,
        1,
        1,
        1
      ];
    }, O3 = /* @__PURE__ */ new Map(), ee3 = /* @__PURE__ */ new Map(), k3 = [], te3 = [], ne3 = (e3) => {
      let t4 = k3;
      t4.length = 0;
      for (let n5 of O3.values()) {
        let { body: r5, floating: i6 } = n5.options;
        n5.visible && r5 && !i6 && v3(n5) && !e3(n5) && (n5.screen.width <= 0 || n5.screen.height <= 0 || t4.push(n5));
      }
      if (ee3.clear(), t4.length < 2) {
        t4.length = 0;
        return;
      }
      t4.sort((e4, t5) => e4.screen.x - t5.screen.x);
      let n4 = ee3, r4 = te3, i5 = (e4, t5) => Math.max(e4.x - (t5.x + t5.width), t5.x - (e4.x + e4.width)) <= gn && Math.max(e4.y - (t5.y + t5.height), t5.y - (e4.y + e4.height)) <= gn, a5 = (e4, t5) => (e4.options.material ?? l4) === (t5.options.material ?? l4) && _3(e4) === _3(t5);
      for (let e4 = 0; e4 < t4.length; e4 += 1) {
        let o6 = t4[e4];
        for (let s4 = e4 + 1; s4 < t4.length; s4 += 1) {
          let e5 = t4[s4];
          if (e5.screen.x - (o6.screen.x + o6.screen.width) > gn) break;
          if (!a5(o6, e5) || !i5(o6.screen, e5.screen)) continue;
          let c5 = n4.get(o6), l5 = n4.get(e5);
          if (c5 && l5) {
            if (c5 === l5) continue;
            for (let e6 of l5) c5.push(e6), n4.set(e6, c5);
            l5.length = 0;
          } else if (c5) c5.push(e5), n4.set(e5, c5);
          else if (l5) l5.push(o6), n4.set(o6, l5);
          else {
            let t5 = [o6, e5];
            r4.push(t5), n4.set(o6, t5), n4.set(e5, t5);
          }
        }
      }
      let o5 = (e4) => e4.screen.width * e4.screen.height;
      for (let e4 of r4) e4.sort((e5, t5) => o5(t5) - o5(e5) || e5.id - t5.id);
      r4.length = 0, t4.length = 0;
    }, A3 = /* @__PURE__ */ new Map(), j3 = /* @__PURE__ */ new Set(), re3 = 1, M3 = 0, N3 = false, P3 = null, F4 = true, I4 = true, L4 = true, R4 = true, z4 = false, B4 = false, V4 = false, H4 = 0, ie4 = window.innerWidth, ae4 = window.innerHeight, oe4 = false, se4 = -Infinity, U4 = -Infinity, ce4 = /* @__PURE__ */ new Float32Array(), le4 = false, de4 = [], fe4 = 0, W4 = 0, he3 = () => {
      fe4 = 0, !N3 && !P3 && i4.mark("liquid-glass:drawn");
      let e3 = de4.splice(0);
      e3.length && requestAnimationFrame(() => e3.forEach((e4) => e4()));
    }, G4 = null, K3 = null, ge3 = null, _e3 = /* @__PURE__ */ new Set(), ve3 = null, ye3 = null, be3 = /* @__PURE__ */ new Map(), xe3 = {
      surfaceOf(e3) {
        let t4 = e3 instanceof HTMLElement ? O3.get(e3) : void 0;
        return t4 ? {
          id: t4.id,
          labelsInGlass: t4.options.labelsInGlass,
          body: t4.options.body
        } : null;
      },
      surfaces: () => O3.keys(),
      surfaceRect(e3) {
        if (!V4) return null;
        let t4 = e3 instanceof HTMLElement ? O3.get(e3) : void 0;
        return t4 ? t4.visible ? t4.measured ? t4.screen : null : pn : null;
      },
      scriptedAnimations: () => t3.getRootNode() === n3 ? q4.scriptedAnimations() : null,
      onScrolled() {
        se4 = performance.now(), I4 = true, Z4.requestFrame();
      },
      send(e3, t4) {
        if (G4) G4.display(e3, t4);
        else for (let t5 of e3.bitmaps) t5.image.close();
      },
      requestFrame() {
        Z4.requestFrame();
      },
      telemetry: i4
    }, Se3 = (e3, n4) => {
      if (!(N3 || P3)) {
        i4.mark("liquid-glass:engine"), ge3 = n4, G4 = e3({
          desynchronized: mt(),
          telemetry: i4,
          onError: (e4) => queueMicrotask(() => Ct3(e4)),
          onReady: () => {
            N3 || P3 || (F4 = true, J4.drawNow());
          }
        }), ve3 = G4.onPresented(Be3), ye3 = G4.onBackdrop((e4) => {
          i4.mark("liquid-glass:first-reading"), b3 += 1;
          let t4 = false, n5 = /* @__PURE__ */ new Set();
          for (let t5 of e4) {
            let e5 = be3.get(t5.id);
            e5 && (e5.adapt = Ae2(e5.adapt, S3(e5), Te2(t5)), n5.add(e5));
          }
          let r4 = /* @__PURE__ */ new Set();
          for (let e5 of n5) {
            let n6 = ee3.get(e5) ?? [e5], i5 = n6.length === 1 ? e5.adapt.heard : Me2(n6.flatMap((e6) => e6.adapt.heard ? [{
              levels: e6.adapt.heard,
              weight: e6.screen.width * e6.screen.height
            }] : []));
            if (i5) for (let e6 of n6) {
              if (r4.has(e6)) continue;
              r4.add(e6);
              let n7 = je2(e6.adapt, S3(e6), i5);
              e6.adapt = n7.state, n7.changed && (t4 = true);
            }
          }
          t4 && Z4.requestFrame();
        });
        for (let e4 of O3.values()) G4.attach(e4.id, e4.canvas);
        C3 = D3(), K3 = ge3(t3, xe3, { backdrop: C3 });
        for (let e4 of _e3) e4.stop = K3.addSource(e4.element);
        F4 = true, I4 = true, L4 = true, G4.inFlight() < 2 && J4.drawNow();
      }
    }, Ee3 = false, De3 = () => {
      Ee3 || N3 || P3 || (Ee3 = true, queueMicrotask(() => {
        Ee3 = false, !N3 && !P3 && F4 && G4 && K3 && G4.inFlight() < 2 && J4.drawNow();
      }));
    }, Oe3 = r3 ? ft2(n3.body) : null, ke3 = r3 ? n3.createElement("div") : null;
    ke3 && (ke3.className = s, ke3.setAttribute("aria-hidden", "true"), ke3.setAttribute("data-lg-ignore", ""), n3.body.append(ke3));
    let q4 = dt2(n3, () => {
      I4 = true, Z4.requestFrame();
    }), J4 = Dt2({
      gesture: r3,
      boost: Oe3,
      telemetry: i4,
      sample() {
        for (let e3 of j3) e3();
      },
      wants(e3) {
        let t4 = q4.peek();
        (F4 || z4 || t4) && (I4 || B4 || t4) ? le4 = true : r3 || oe4 || e3 - U4 >= 80 ? (U4 = e3, le4 = false, K3?.scrolledFrom(ce4) && (F4 = true, I4 = true, se4 = e3)) : le4 = true;
        let n4 = F4 || z4 || t4 || q4.check(true);
        return {
          draw: n4,
          awake: n4 || oe4 || e3 - se4 < _n
        };
      },
      inFlight: () => G4?.inFlight() ?? 0,
      draw: (e3, t4) => bt3(e3, t4),
      step(e3, t4) {
        ut3(e3, t4), F4 = true;
      },
      park() {
        z4 = false, B4 = false;
      }
    }), Ne3 = 0, Le3 = () => {
      Ne3 &&= (cancelAnimationFrame(Ne3), 0);
    }, Re3 = () => {
      if (Ne3 = 0, N3 || P3) return;
      let e3 = false;
      for (let t4 of O3.values()) {
        let n4 = t4.pendingGeometry;
        if (!n4) continue;
        n4.polls += 1;
        let r4 = t4.canvas, { boxes: i5 } = n4, a5 = n4.polls > 12 ? i5.length - 1 : i5.findLastIndex((e4) => Math.abs(r4.width - e4.width) <= 1 && Math.abs(r4.height - e4.height) <= 1);
        a5 >= 0 && (i5[a5].write(), i5.splice(0, a5 + 1), n4.polls = 0), i5.length ? e3 = true : t4.pendingGeometry = null;
      }
      e3 ? Ne3 = requestAnimationFrame(Re3) : fe4 !== 0 && W4 >= fe4 && he3();
    }, ze3 = () => {
      if (!G4 || !K3 || z4 || q4.active || !K3.settled()) return false;
      for (let e3 of O3.values()) if (e3.pendingGeometry) return false;
      for (let e3 of O3.values()) if (e3.visible && !e3.culled && v3(e3) && e3.adapt.shown === null) return false;
      return true;
    };
    function Be3(e3) {
      i4.mark("liquid-glass:first-present"), W4 = e3, fe4 !== 0 && e3 >= fe4 && !Ne3 && he3();
      for (let t4 of O3.values()) t4.enterFrom > 0 && e3 >= t4.enterFrom && (t4.enterFrom = -1, t4.element.setAttribute("data-lg-entered", "")), !t4.labelsShown && t4.options.labelsInGlass && t4.labelsFrom !== 0 && e3 >= t4.labelsFrom && (t4.labelsShown = true, t4.element.setAttribute("data-lg-labels", ""));
    }
    let Ve3 = (e3) => e3 instanceof Element && (e3.hasAttribute("data-lg-canvas") || e3.closest("[data-lg-ignore]") !== null), He3 = new MutationObserver((e3) => {
      let t4 = false, n4 = false;
      for (let r4 of e3) {
        if (Ve3(r4.target) || r4.type === "attributes" && (r4.attributeName?.startsWith("data-lg-") ?? false)) continue;
        t4 = true;
        let e4 = r4.target;
        if (r4.type === "childList") H4 += 1, L4 = true, n4 = true;
        else if (e4 instanceof HTMLElement) {
          if (r4.attributeName === "style" && Ht(r4.oldValue, e4.getAttribute("style"))) continue;
          H4 += 1;
          let t5 = O3.get(e4);
          t5 ? (t5.cssRadii = null, t5.styleDirty = true) : !n4 && e4.querySelector("[data-lg-surface]") && (L4 = true, n4 = true);
        } else H4 += 1;
      }
      if (t4) {
        if (q4.hint(), n4) for (let e4 of O3.values()) e4.styleDirty = true;
        I4 = true, Z4.requestFrame();
      }
    });
    He3.observe(t3, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeOldValue: true
    });
    let Ue3 = typeof ResizeObserver < "u" ? new ResizeObserver((e3) => {
      H4 += 1;
      for (let t4 of e3) {
        let e4 = t4.target instanceof HTMLElement ? O3.get(t4.target) : void 0;
        e4 && (e4.cssRadii = null, e4.styleDirty = true);
      }
      I4 = true, Z4.requestFrame();
    }) : null, We3 = new AbortController(), Ge3 = {
      passive: true,
      capture: true,
      signal: We3.signal
    }, Ke3 = () => {
      H4 += 1, se4 = performance.now(), I4 = true, Z4.requestFrame();
    };
    window.addEventListener("scroll", Ke3, Ge3);
    let qe3 = () => {
      H4 += 1;
    };
    for (let e3 of [
      "contentvisibilityautostatechange",
      "change",
      "focusin",
      "focusout",
      "hashchange",
      "toggle",
      "transitionend",
      "transitioncancel",
      "animationend",
      "animationcancel"
    ]) window.addEventListener(e3, qe3, Ge3);
    window.addEventListener("resize", Ke3, Ge3), window.visualViewport?.addEventListener("resize", Ke3, Ge3), window.visualViewport?.addEventListener("scroll", Ke3, Ge3), window.addEventListener("touchstart", () => {
      oe4 = true, J4.pin(true), J4.wake();
    }, Ge3);
    let Ye3 = (e3) => {
      e3.touches.length > 0 || (oe4 = false, J4.pin(false), J4.wake());
    };
    window.addEventListener("touchend", Ye3, Ge3), window.addEventListener("touchcancel", Ye3, Ge3);
    let Xe3 = () => {
      if (c4 === "auto") {
        for (let e3 of O3.values()) e3.element.setAttribute("data-lg-appearance", _3(e3));
        R4 = true, Z4.requestFrame();
      }
    };
    a4.addEventListener?.("change", Xe3);
    let Ze3 = (e3, t4) => {
      let { size: n4 } = e3;
      return e3.options.radius === null ? (e3.cssRadii ??= Wt2(t4 ?? getComputedStyle(e3.element), n4.width, n4.height), e3.cssRadii) : lt2(e3.options.radius, n4);
    }, Y4 = (e3, t4) => {
      let { element: n4 } = e3, r4 = n4.offsetWidth, i5 = n4.offsetHeight;
      if (!n4.isConnected || r4 <= 0 || i5 <= 0) {
        n4.isConnected || (e3.computedStyle = null), e3.visible = false, e3.styleDirty = true;
        return;
      }
      let a5 = e3.computedStyle ??= getComputedStyle(n4), o5 = !e3.visible || e3.styleDirty || e3.visibilityChecked !== H4;
      if (o5 && (e3.visibilityChecked = H4), !Gt2(o5 ? n4 : mn, a5)) {
        e3.visible = false, e3.styleDirty = true;
        return;
      }
      let s4 = e3.measured;
      e3.visible = true;
      let c5 = r4 !== e3.size.width || i5 !== e3.size.height;
      c5 && (e3.size = {
        width: r4,
        height: i5
      }, e3.cssRadii = null, e3.styleDirty = true);
      let l5 = e3.border;
      (l5.left !== n4.clientLeft || l5.top !== n4.clientTop) && (e3.border = {
        left: n4.clientLeft,
        top: n4.clientTop
      }), e3.screen = it2(n4.getBoundingClientRect()), (e3.styleDirty || e3.host === "sibling") && (e3.styleDirty = false, e3.host = Qt2(a5) && a5.position !== "sticky" ? "sibling" : "child", e3.style = e3.host === "sibling" ? a5 : null, e3.offset = {
        left: n4.offsetLeft,
        top: n4.offsetTop
      });
      let u4 = e3.screen, d4 = hn + e3.reach;
      if (e3.opacity = u4.x + u4.width < -d4 || u4.y + u4.height < -d4 || u4.x > ie4 + d4 || u4.y > ae4 + d4 ? NaN : Yt2(n4, t4, a5), c5 || !s4 || e3.options.radius === null) {
        let t5 = Ze3(e3, a5);
        (c5 || t5.some((t6, n5) => t6 !== e3.radii[n5])) && (e3.radii = t5, e3.shapes = null);
      }
      e3.measured = true;
    }, $e2 = (e3) => {
      let t4 = e3.options.material ?? l4, n4 = _3(e3), r4 = Math.round(e3.size.width), i5 = Math.round(e3.size.height), a5 = x3(e3).rgba, { floating: o5, overhang: s4, lensHeight: c5, shadowLift: d4 } = e3.options, f4 = v3(e3), { mix: p4, shown: m4, tone: h4, labels: g3 } = e3.adapt, b4 = f4 ? m4 : null, S4 = f4 && y3(e3.adaptParent ?? e3), C4 = e3.materialInputs, w4 = C4.kind === t4 && C4.tintAmount === u3 && C4.look === n4 && C4.width === r4 && C4.height === i5 && dn(C4.tint, a5) && C4.floating === o5 && C4.flipping === S4 && C4.mix === p4 && (C4.levels === b4 || C4.levels !== null && b4 !== null && C4.levels.luma === b4.luma && C4.levels.contrast === b4.contrast && C4.levels.bright === b4.bright && C4.levels.detail === b4.detail) && C4.tone === h4 && C4.adapts === f4 && C4.labels === g3 && C4.shadowLift === d4;
      if (e3.material && w4) return e3.material;
      C4.kind = t4, C4.tintAmount = u3, C4.look = n4, C4.width = r4, C4.height = i5, C4.tint = a5, C4.floating = o5, C4.flipping = S4, C4.mix = p4, C4.levels = b4, C4.tone = h4, C4.adapts = f4, C4.labels = g3, C4.shadowLift = d4;
      let T4 = b4 ? `${b4.luma.toFixed(3)},${b4.contrast.toFixed(3)},${b4.bright.toFixed(3)},${b4.detail.toFixed(3)}` : "", E4 = `${t4}|${String(u3)}|${n4}|${r4}|${i5}|${a5?.join(",") ?? ""}|${o5}|${S4 ? p4.toFixed(3) : ""}|${T4}|${h4}|${f4 ? g3.toFixed(3) : ""}|${d4.toFixed(3)}|${document.documentElement.dataset.mgFilm}`;
      if (!e3.material || E4 !== e3.materialKey) {
        let live = f4 && document.documentElement.dataset.mgFilm === "live", l5 = (e4) => Je2({
          live,
          kind: t4,
          appearance: e4,
          width: r4,
          height: i5,
          tint: a5,
          floating: o5,
          tintAmount: u3,
          shadowLift: d4
        }), m5 = S4 ? Fe2(l5("light"), l5("dark"), p4) : l5(n4);
        e3.material = Ie2(m5, b4, h4, f4 ? g3 : void 0), e3.materialKey = E4, e3.options.shadowLift > 0 && (e3.lifted = true);
        let _4 = e3.lifted ? Je2({
          kind: t4,
          appearance: n4,
          width: r4,
          height: i5,
          tint: a5,
          floating: true,
          tintAmount: u3
        }) : m5, v4 = f4 ? Ie2(_4, {
          luma: 0,
          contrast: 1,
          bright: 0,
          detail: 1
        }, h4) : _4;
        e3.reach = e3.options.bleed ?? Qe2(v4, c5) + Math.ceil(s4);
      }
      return e3.material;
    }, et3 = (e3) => {
      if (e3.shapes) return e3.shapes;
      let t4 = [];
      for (let n5 of e3.layers.values()) t4.push(...n5);
      let n4 = t4.some((e4) => e4.role === "body"), r4 = e3.options.smoothing;
      return e3.shapes = [...e3.options.body && !n4 ? [{
        role: "body",
        rect: {
          x: 0,
          y: 0,
          width: e3.size.width,
          height: e3.size.height
        },
        radii: e3.radii,
        smoothing: r4,
        lift: 0,
        magnify: 1,
        alpha: 1,
        merge: 0,
        tint: null,
        light: 0
      }] : [], ...t4.map((e4) => e4.smoothing === void 0 ? {
        ...e4,
        smoothing: r4
      } : e4)], e3.shapes;
    }, X4 = [], tt3 = 0, nt3 = 0, rt3 = null, at3 = false, st3 = 1 / 60, ct3 = () => {
      let e3 = false;
      for (let t4 of O3.values()) if (m3(t4)) {
        e3 = true;
        break;
      }
      e3 && !rt3 ? rt3 = on2(window, () => Z4.requestFrame()) : !e3 && rt3 && (rt3.release(), rt3 = null);
    }, ut3 = (e3, t4) => {
      let n4 = false, r4 = false;
      for (let [i5, a5] of A3) try {
        i5(e3, t4) && (n4 = true, a5 && (r4 = true));
      } catch (e4) {
        console.error(e4);
      }
      return z4 = n4, B4 = r4, {
        moving: n4,
        layoutMoving: r4
      };
    }, gt3 = /* @__PURE__ */ new Map(), _t3 = /* @__PURE__ */ new Set(), vt3 = [
      0,
      0,
      0,
      0
    ], bt3 = (e3, t4) => {
      st3 = t4, b3 += 1, at3 = false;
      let r4 = false;
      for (let e4 of O3.values()) if (!e4.measured) {
        r4 = true;
        break;
      }
      if (r4) {
        gt3.clear();
        for (let e4 of O3.values()) e4.measured || Y4(e4, gt3);
        gt3.clear();
      }
      let a5 = B4, s4 = ut3(e3, t4);
      if (F4 = false, P3 || N3 || !G4 || !K3) return false;
      if (L4) {
        L4 = false, R4 = true;
        let e4 = At2([...O3.keys()].filter((e5) => e5.isConnected));
        for (let t5 of O3.values()) {
          t5.rank = e4.get(t5.element) ?? 0;
          let n4 = t5.element.parentElement?.closest("[data-lg-surface]");
          t5.surfaceParent = (n4 instanceof HTMLElement ? O3.get(n4) : void 0) ?? null;
        }
      }
      let c5 = q4.peek() || !(I4 || a5 || s4.layoutMoving) && q4.active;
      c5 && (H4 += 1);
      let l5 = I4 || a5 || s4.layoutMoving || c5;
      I4 = false;
      let u4 = gt3;
      u4.clear();
      let d4 = false;
      i4.time(ht2.measure, () => {
        for (let e4 of O3.values()) (l5 || !e4.measured) && (Y4(e4, u4), d4 = true);
      });
      let f4 = (e4) => {
        let t5 = e4.surfaceParent;
        return t5?.visible && v3(t5) ? t5 : null;
      };
      (d4 || R4) && (R4 = false, ne3(f4));
      let p4 = _t3;
      p4.clear();
      let h4 = (e4) => {
        if (p4.has(e4)) return;
        p4.add(e4);
        let n4 = ee3.get(e4)?.[0];
        e4.adaptParent = f4(e4) ?? (n4 && n4 !== e4 ? n4 : null), e4.adaptParent && h4(e4.adaptParent);
        let r5 = S3(e4), i5 = r5.tintTone ?? r5.appearance;
        if (!v3(e4)) (e4.adapt.tone !== i5 || e4.adapt.shown) && (e4.adapt = {
          ...Ce2(r5.appearance),
          tone: i5,
          labels: +(i5 === "dark")
        });
        else {
          let n5 = Pe2(e4.adapt, r5, t4, o4.matches), i6 = e4.adaptParent?.adapt, a7 = n5.state;
          e4.adapt = i6 && (a7.tone !== i6.tone || a7.mix !== i6.mix || a7.labels !== i6.labels || a7.pending !== i6.pending || a7.pendingFor !== i6.pendingFor) ? {
            ...a7,
            tone: i6.tone,
            mix: i6.mix,
            labels: i6.labels,
            pending: i6.pending,
            pendingFor: i6.pendingFor
          } : a7, n5.moving && (z4 = true);
        }
        let a6 = v3(e4) ? e4.adapt.tone : i5, s5 = v3(e4) && e4.adapt.labels !== +(a6 === "dark");
        s5 !== e4.fading && (e4.fading = s5, X4.push(() => {
          s5 ? e4.element.setAttribute("data-lg-fading", "") : (e4.element.removeAttribute("data-lg-fading"), K3?.invalidate(e4.element));
        })), a6 !== e4.tone && (e4.tone = a6, X4.push(() => {
          e4.element.setAttribute("data-lg-tone", a6), K3?.invalidate(e4.element);
          for (let t5 of e4.toneListeners) t5(a6);
        }));
      };
      for (let e4 of O3.values()) e4.visible && h4(e4);
      w3(), V4 = true;
      try {
        K3.flush();
      } finally {
        V4 = false;
      }
      i4.mark("liquid-glass:first-capture");
      let g3 = K3.scrollDeltas();
      U4 = e3, le4 && !Dn(g3, ce4) && (se4 = e3, l5 || (I4 = true, Z4.requestFrame())), le4 = false, ce4 = g3;
      let _4 = [], y4 = [], x4 = {
        width: window.innerWidth,
        height: window.innerHeight,
        dpr: window.devicePixelRatio || 1
      };
      ie4 = x4.width, ae4 = x4.height;
      let C4 = n3.documentElement, T4 = C4.scrollWidth - C4.clientWidth <= tt3 + 1, E4 = C4.scrollHeight - C4.clientHeight <= nt3 + 1, D4 = 0, k4 = 0;
      for (let e4 of O3.values()) {
        let t5 = e4.element.hasAttribute("data-lg-hidden");
        if (!e4.visible || t5) {
          (t5 || e4.host === "sibling") && e4.canvas.style.display !== "none" && (X4.push(() => e4.canvas.style.display = "none"), e4.placed = null);
          continue;
        }
        let n4 = $e2(e4);
        if (m3(e4)) {
          let t6 = e4.screen, r6 = ln2(e4.lightAngle, cn2(rt3?.light ?? {}, t6.x + t6.width / 2, t6.y + t6.height / 2), st3);
          e4.lightAngle = r6.angle, r6.moving && (at3 = true);
          let i6 = Math.round(r6.angle * 1e3) / 1e3, a7 = e4.specular;
          a7 && a7.base === n4 && a7.material.lightAngle === i6 || (a7 = e4.specular = {
            base: n4,
            material: {
              ...n4,
              lightAngle: i6
            }
          }), n4 = a7.material;
        }
        let r5 = e4.reach, i5 = e4.size.width > 0 ? e4.screen.width / e4.size.width : 1, a6 = e4.size.height > 0 ? e4.screen.height / e4.size.height : 1, o5 = r5, s5 = r5;
        if (e4.style?.position !== "fixed") {
          let t6 = (C4.clientWidth - (e4.screen.x + e4.screen.width)) / (i5 || 1);
          T4 && (o5 = Math.min(r5, Math.max(0, Math.floor(t6)))), D4 = Math.max(D4, (r5 - Math.max(0, t6)) * i5);
          let n5 = (C4.clientHeight - (e4.screen.y + e4.screen.height)) / (a6 || 1);
          E4 && (s5 = Math.min(r5, Math.max(0, Math.floor(n5)))), k4 = Math.max(k4, (r5 - Math.max(0, n5)) * a6);
        }
        let c6 = e4.bleed;
        (c6[0] !== r5 || c6[1] !== o5 || c6[2] !== s5 || c6[3] !== r5) && (e4.bleed = [
          r5,
          o5,
          s5,
          r5
        ]);
        let l6 = e4.placedBleed;
        if (vt3[0] = Math.max(e4.bleed[0], l6[0]), vt3[1] = Math.max(e4.bleed[1], l6[1]), vt3[2] = Math.max(e4.bleed[2], l6[2]), vt3[3] = Math.max(e4.bleed[3], l6[3]), e4.culled = e4.pendingGeometry === null && !Zt2(e4.screen, e4.size, vt3, et3(e4), n4.frost, x4), e4.culled) {
          e4.host === "sibling" && e4.canvas.style.display !== "none" && (X4.push(() => e4.canvas.style.display = "none"), e4.placed = null), y4.push({
            id: e4.id,
            screen: e4.screen,
            size: e4.size
          });
          continue;
        }
        e4.enterFrom === 0 && (e4.enterFrom = M3 + 1), Number.isNaN(e4.opacity) && (e4.opacity = Yt2(e4.element, u4)), e4.placedBleed = e4.bleed;
        let d5 = {
          id: e4.id,
          rank: e4.rank,
          screen: e4.screen,
          size: e4.size,
          opacity: e4.opacity,
          bleed: e4.bleed,
          labelsInGlass: e4.options.labelsInGlass
        }, f5 = et3(e4);
        f5 !== e4.sentShapes && (d5.shapes = e4.sentShapes = f5), n4 !== e4.sentMaterial && (d5.material = e4.sentMaterial = n4), _4.push(d5);
        let { canvas: p5, element: h5, host: g4 } = e4, v4 = nn2(e4.size, e4.border, e4.bleed, g4, e4.offset), b4 = e4.style ? rn2(e4.style, e4.size, e4.bleed) : null, S4 = e4.placed, w4 = S4 === null || S4.left !== v4.left || S4.top !== v4.top || S4.width !== v4.width || S4.height !== v4.height, O4 = g4 === "child" ? p5.parentNode !== h5 || h5.firstChild !== p5 : p5.nextSibling !== h5;
        if (w4 || S4.host !== g4 || !fn(S4.mirrored, b4) || O4) {
          let t6 = S4 !== null && !O4 && p5.style.display !== "none";
          e4.placed = {
            host: g4,
            ...v4,
            mirrored: b4
          };
          let n5 = () => {
            p5.style.left = `${v4.left}px`, p5.style.top = `${v4.top}px`, p5.style.width = `${v4.width}px`, p5.style.height = `${v4.height}px`;
          };
          X4.push(() => {
            if (O4 && ($t2(p5, h5, g4), g4 === "child" && tn2(p5)), b4 && Object.assign(p5.style, b4), p5.style.display = "", t6 && w4) {
              let t7 = window.devicePixelRatio || 1, r6 = e4.pendingGeometry ??= {
                boxes: [],
                polls: 0
              };
              r6.boxes.length >= 12 && r6.boxes.shift(), r6.boxes.push({
                width: Math.min(8192, Math.max(1, Math.ceil(v4.width * t7))),
                height: Math.min(8192, Math.max(1, Math.ceil(v4.height * t7))),
                write: n5
              }), Ne3 ||= requestAnimationFrame(Re3);
            } else e4.pendingGeometry = null, n5();
          });
        }
      }
      tt3 = D4, nt3 = k4, M3 += 1;
      for (let e4 of O3.values()) e4.visible && !e4.culled && e4.options.labelsInGlass && e4.labelsFrom === 0 && (e4.labelsFrom = M3);
      G4.frame({
        sequence: M3,
        time: e3,
        viewport: x4,
        scroll: g3,
        surfaces: _4,
        offscreen: y4
      });
      for (let e4 of X4.splice(0)) e4();
      return u4.clear(), p4.clear(), at3 && (z4 = true), de4.length && ze3() && (fe4 = M3), true;
    }, xt3 = (e3) => {
      e3.element.removeAttribute("data-lg-labels"), e3.options.body && e3.element.setAttribute("data-lg-fallback", "");
    };
    function Ct3(e3) {
      if (!(P3 || N3)) {
        P3 = e3, console.warn(`Liquid Glass is unavailable, surfaces fall back to a translucent background: ${e3}`), Le3(), J4.destroy(), K3?.destroy();
        for (let e4 of O3.values()) xt3(e4);
        he3();
      }
    }
    let Z4 = {
      root: t3,
      telemetry: i4,
      get material() {
        return l4;
      },
      get appearance() {
        return h3();
      },
      get reducedMotion() {
        return o4.matches;
      },
      controllers: r3,
      get error() {
        return P3;
      },
      addSurface: (e3, t4 = {}) => {
        let n4 = O3.get(e3);
        if (n4) return n4.handle.update(t4), n4.handle;
        let r4 = re3++, i5 = !En.has(e3.style.position) && getComputedStyle(e3).position === "static", a5 = e3.style.isolation, o5 = Xt2(e3);
        i5 && (e3.style.position = "relative"), a5 || (e3.style.isolation = "isolate"), e3.setAttribute("data-lg-surface", ""), e3.setAttribute("data-lg-appearance", t4.appearance ?? h3());
        let s4 = Sn(t4.tint ?? null, e3) ?? t4.appearance ?? h3();
        e3.setAttribute("data-lg-tone", s4);
        let c5 = {
          id: r4,
          element: e3,
          get size() {
            return l5.size;
          },
          get radii() {
            return l5.radii;
          },
          get smoothing() {
            return l5.options.smoothing;
          },
          get tone() {
            return l5.tone;
          },
          onTone(e4) {
            return l5.toneListeners.add(e4), () => {
              l5.toneListeners.delete(e4);
            };
          },
          setShapes(e4, t5 = "") {
            e4.length === 0 ? l5.layers.delete(t5) : l5.layers.set(t5, e4), l5.shapes = null, Z4.requestFrame();
          },
          update(t5) {
            let n5 = l5.options;
            "radius" in t5 && (n5.radius = t5.radius ?? null, l5.cssRadii = null, l5.styleDirty = true, l5.measured = false), "smoothing" in t5 && (n5.smoothing = un2(t5.smoothing)), "material" in t5 && (n5.material = t5.material ?? null), "tint" in t5 && (n5.tint = t5.tint ?? null), "bleed" in t5 && (n5.bleed = t5.bleed ?? null), "overhang" in t5 && (n5.overhang = t5.overhang ?? 0), "lensHeight" in t5 && (n5.lensHeight = t5.lensHeight ?? 0), "floating" in t5 && (n5.floating = t5.floating ?? false), "appearance" in t5 && (n5.appearance = t5.appearance ?? null, e3.setAttribute("data-lg-appearance", _3(l5))), "body" in t5 && (t5.body ?? true) !== n5.body && (n5.body = t5.body ?? true, K3?.invalidate(e3)), "adaptive" in t5 && (n5.adaptive = t5.adaptive ?? null), "shadowLift" in t5 && (n5.shadowLift = t5.shadowLift ?? 0), "specular" in t5 && (n5.specular = t5.specular ?? null, ct3()), "labelsInGlass" in t5 && (t5.labelsInGlass ?? false) !== n5.labelsInGlass && (n5.labelsInGlass = t5.labelsInGlass ?? false, l5.labelsShown = false, l5.labelsFrom = 0, e3.removeAttribute("data-lg-labels"), K3?.invalidate(e3)), l5.material = null, l5.shapes = null, R4 = true, Z4.requestFrame();
          },
          remove() {
            if (O3.has(e3)) {
              O3.delete(e3), ct3(), be3.delete(r4), l5.toneListeners.clear(), l5.computedStyle = null, Ue3?.unobserve(e3), !P3 && !N3 && G4?.detach(r4), o5.remove(), a5 || (e3.style.isolation = ""), i5 && (e3.style.position = "");
              for (let t5 of [
                "data-lg-surface",
                "data-lg-labels",
                "data-lg-entered",
                "data-lg-fallback",
                "data-lg-appearance",
                "data-lg-tone",
                "data-lg-fading"
              ]) e3.removeAttribute(t5);
              L4 = true, N3 || K3?.invalidate(e3), Z4.requestFrame();
            }
          }
        }, l5 = {
          id: r4,
          element: e3,
          canvas: o5,
          options: {
            radius: t4.radius ?? null,
            smoothing: un2(t4.smoothing),
            material: t4.material ?? null,
            tint: t4.tint ?? null,
            labelsInGlass: t4.labelsInGlass ?? false,
            bleed: t4.bleed ?? null,
            overhang: t4.overhang ?? 0,
            lensHeight: t4.lensHeight ?? 0,
            floating: t4.floating ?? false,
            appearance: t4.appearance ?? null,
            body: t4.body ?? true,
            adaptive: t4.adaptive ?? null,
            shadowLift: t4.shadowLift ?? 0,
            specular: t4.specular ?? null
          },
          lightAngle: sn2,
          specular: null,
          sentMaterial: null,
          sentShapes: null,
          lifted: t4.liftable ?? false,
          adapt: {
            ...Ce2(t4.appearance ?? h3()),
            tone: s4,
            labels: +(s4 === "dark")
          },
          tone: s4,
          adaptParent: null,
          fading: false,
          toneListeners: /* @__PURE__ */ new Set(),
          layers: /* @__PURE__ */ new Map(),
          shapes: null,
          cssRadii: null,
          styleDirty: true,
          surfaceParent: null,
          radii: ot2({
            width: 0,
            height: 0
          }),
          size: {
            width: 0,
            height: 0
          },
          border: {
            left: 0,
            top: 0
          },
          screen: {
            x: 0,
            y: 0,
            width: 0,
            height: 0
          },
          opacity: 1,
          visible: false,
          culled: false,
          measured: false,
          material: null,
          materialKey: "",
          materialInputs: {
            kind: null,
            tintAmount: void 0,
            look: null,
            width: NaN,
            height: NaN,
            tint: null,
            floating: false,
            flipping: false,
            mix: NaN,
            levels: null,
            tone: null,
            adapts: false,
            labels: NaN,
            shadowLift: NaN
          },
          tintCache: {
            raw: null,
            dynamic: false,
            rgba: null,
            tone: null,
            frame: -1
          },
          reach: 0,
          bleed: [
            0,
            0,
            0,
            0
          ],
          placedBleed: [
            0,
            0,
            0,
            0
          ],
          host: "child",
          offset: {
            left: 0,
            top: 0
          },
          style: null,
          computedStyle: null,
          visibilityChecked: -1,
          placed: null,
          pendingGeometry: null,
          enterFrom: 0,
          labelsShown: false,
          labelsFrom: 0,
          rank: 0,
          handle: c5
        };
        return O3.set(e3, l5), ct3(), be3.set(r4, l5), Ue3?.observe(e3, { box: "border-box" }), L4 = true, P3 ? xt3(l5) : (G4?.attach(r4, o5), K3?.invalidate(e3)), Z4.requestFrame(), G4 && K3 && De3(), c5;
      },
      surfaceOf(e3) {
        return e3 instanceof HTMLElement ? O3.get(e3)?.handle ?? null : null;
      },
      animate(e3, t4) {
        return A3.set(e3, t4?.movesLayout ?? true), Z4.requestFrame(), () => {
          A3.delete(e3);
        };
      },
      addSource(e3) {
        if (K3) return K3.addSource(e3);
        if (N3 || P3) return () => {
        };
        let t4 = {
          element: e3,
          stop: null
        };
        return _e3.add(t4), () => {
          _e3.delete(t4), t4.stop?.();
        };
      },
      invalidate(e3) {
        K3?.invalidate(e3), Z4.requestFrame();
      },
      requestFrame() {
        N3 || P3 || (F4 = true, J4.wake());
      },
      get layoutChanged() {
        return I4 || B4 || q4.peek();
      },
      drawn() {
        return N3 || P3 ? Promise.resolve() : new Promise((e3) => {
          de4.push(e3), M3 > 0 && W4 >= M3 && ze3() ? he3() : Z4.requestFrame();
        });
      },
      configure(e3) {
        e3.material !== void 0 && (l4 = e3.material), "tintAmount" in e3 && (u3 = e3.tintAmount), e3.appearance !== void 0 && (c4 = e3.appearance), e3.telemetry !== void 0 && i4.setEnabled(e3.telemetry), e3.adaptive !== void 0 && (f3 = e3.adaptive), e3.specular !== void 0 && (p3 = e3.specular, ct3());
        for (let e4 of O3.values()) e4.material = null, e4.element.setAttribute("data-lg-appearance", _3(e4));
        R4 = true, e3.backdrop !== d3 && "backdrop" in e3 && (d3 = e3.backdrop, w3(true)), Z4.requestFrame();
      },
      createDragPad(e3, t4) {
        return r3 ? St2(e3, t4, {
          addSampler(e4) {
            return j3.add(e4), () => j3.delete(e4);
          },
          wake: () => J4.wake(),
          telemetry: i4
        }) : null;
      },
      destroy() {
        if (!N3) {
          N3 = true, Le3(), he3();
          for (let e3 of O3.values()) e3.handle.remove();
          J4.destroy(), P3 || K3?.destroy(), ve3?.(), ye3?.(), G4?.dispose(), He3.disconnect(), Ue3?.disconnect(), q4.destroy(), We3.abort(), a4.removeEventListener?.("change", Xe3), Oe3?.remove(), ke3?.remove(), A3.clear(), j3.clear(), _e3.clear(), T3.length = 0, ee3.clear(), X4.length = 0, gt3.clear(), _t3.clear(), be3.clear();
        }
      }
    };
    return J4.wake(), Cn ? Se3(Cn.createRenderClient, Cn.createCapture) : Promise.all([Promise.resolve().then(() => (init_client_B89AOTJQ(), client_B89AOTJQ_exports)), Promise.resolve().then(() => (init_capture_dEkk0D9e(), capture_dEkk0D9e_exports))]).then(([e3, t4]) => {
      wn(e3.createRenderClient, t4.createCapture), Se3(e3.createRenderClient, t4.createCapture);
    }, (e3) => Ct3(`The glass engine failed to load: ${e3 instanceof Error ? e3.message : String(e3)}`)), Z4;
  }
  function Dn(e2, t3) {
    if (e2.length !== t3.length) return false;
    for (let n3 = 0; n3 < e2.length; n3 += 1) if (e2[n3] !== t3[n3]) return false;
    return true;
  }
  function kn(e2, t3, n3 = 1e-3) {
    if (e2.length !== t3.length) return false;
    for (let r3 = 0; r3 < e2.length; r3 += 1) {
      let i4 = e2[r3], a4 = t3[r3];
      if (!i4 || !a4 || i4.role !== a4.role || i4.tint !== a4.tint || i4.selectionColor !== a4.selectionColor || i4.stretchLabels !== a4.stretchLabels || i4.smoothing !== a4.smoothing || Math.abs(i4.rect.x - a4.rect.x) > n3 || Math.abs(i4.rect.y - a4.rect.y) > n3 || Math.abs(i4.rect.width - a4.rect.width) > n3 || Math.abs(i4.rect.height - a4.rect.height) > n3 || Math.abs(i4.radii[0] - a4.radii[0]) > n3 || Math.abs(i4.radii[1] - a4.radii[1]) > n3 || Math.abs(i4.radii[2] - a4.radii[2]) > n3 || Math.abs(i4.radii[3] - a4.radii[3]) > n3 || Math.abs(i4.lift - a4.lift) > n3 || Math.abs(i4.magnify - a4.magnify) > n3 || Math.abs(i4.alpha - a4.alpha) > n3 || Math.abs(i4.merge - a4.merge) > n3 || Math.abs(i4.light - a4.light) > n3) return false;
    }
    return true;
  }
  function An(e2, t3, n3 = 0.55) {
    return !(t3 > 0) || e2 === 0 ? 0 : Math.sign(e2) * (1 - 1 / (Math.abs(e2) * n3 / t3 + 1)) * t3;
  }
  function Mn(e2, t3, n3, r3, i4 = n3) {
    let a4 = e2.x < t3.x ? e2.x - t3.x : e2.x > t3.x + t3.width ? e2.x - t3.x - t3.width : 0, o4 = e2.y < t3.y ? e2.y - t3.y : e2.y > t3.y + t3.height ? e2.y - t3.y - t3.height : 0;
    return {
      x: An(a4, n3, r3),
      y: An(o4, i4, r3)
    };
  }
  function Pn(e2, t3, n3, r3, i4 = C.limit, a4 = i4) {
    let o4 = Mn(t3, n3, i4, C.resistance, a4);
    (o4.x !== e2.x.target || e2.x.active) && h(e2.x, o4.x, r3), (o4.y !== e2.y.target || e2.y.active) && h(e2.y, o4.y, r3);
  }
  function Fn(e2, t3) {
    h(e2.x, 0, t3), h(e2.y, 0, t3);
  }
  function In(e2, t3) {
    v(e2, t3) && Math.abs(e2.value - e2.target) < 5e-3 && Math.abs(e2.velocity) < 0.1 && g(e2, e2.target);
  }
  function Ln(e2, t3) {
    In(e2.x, t3), In(e2.y, t3);
  }
  function zn(e2, t3, n3, r3, i4 = 0.5, a4 = 0.5) {
    let o4 = t3.x.value, s4 = t3.y.value, c4 = 1 / (1 + Math.abs(s4) / Math.max(e2.height, 1e-6) * C.squeeze), l4 = 1 / (1 + Math.abs(o4) / Math.max(e2.width, 1e-6) * C.squeeze);
    return {
      x: e2.x + e2.width / 2 + o4 * i4,
      y: e2.y + e2.height / 2 + s4 * a4,
      width: (e2.width * n3 + Math.abs(o4)) * c4,
      height: (e2.height * r3 + Math.abs(s4)) * l4
    };
  }
  function Bn(e2) {
    return e2 > 0 ? 1 + Y2(e2 * (w.scale - 1), w.minimumGrow, w.measuredSize * (w.scale - 1)) / e2 : 1;
  }
  function Vn(e2 = {}) {
    let t3 = {
      x: 0,
      y: 0,
      width: 0,
      height: 0
    }, r3 = P(), i4 = R(), o4 = Nn(), s4 = e2.pullLimit ?? w.pullLimit, c4 = () => e2.reducedMotion?.() ?? false;
    return {
      get pressed() {
        return z(i4);
      },
      size(e3, n3) {
        t3 = {
          x: 0,
          y: 0,
          width: e3,
          height: n3
        };
      },
      press() {
        B(i4), c4() || te(r3, w.lift);
      },
      move(e3) {
        z(i4) && !c4() && Pn(o4, e3, t3, w.follow, Math.min(s4, t3.width * 0.45), Math.min(s4, t3.height * 0.45));
      },
      release() {
        z(i4) && (ne(r3, w.lift), Fn(o4, w.settle)), V(i4);
      },
      advance(s5) {
        G(i4, s5), c4() ? (g(o4.x, 0), g(o4.y, 0), g(r3.value, 0), r3.phase = "resting") : (I(r3, s5, w.lift), Ln(o4, s5));
        let l4 = 1 + ((e2.scale ?? Bn(t3.width)) - 1) * r3.value.value;
        return {
          body: X3(zn(t3, o4, l4, l4, w.drift, w.drift)),
          scale: l4,
          light: i4.value,
          moving: H(i4) || L(r3) || Rn(o4)
        };
      }
    };
  }
  function Wn(e2, t3, n3, r3) {
    if (r3 <= 0) return;
    let i4 = Math.min(1, Math.abs(t3) / n3.fastAt), a4 = n3.jolt * Math.min(0, i4 - e2.pace), o4 = y(e2.stretch, e2.rate + a4, i4 * n3.fastest, n3.spring, r3);
    e2.stretch = Y2(o4.value, n3.narrowest, n3.widest), e2.rate = o4.rate, e2.pace = i4, i4 === 0 && !Gn(e2) && (e2.rate = 0, e2.stretch = 0);
  }
  function Kn(e2, t3, n3 = {}) {
    let r3 = e2, o4 = () => n3.reducedMotion?.() ?? false, s4 = n3.profile === "segmented", l4 = s4 ? O : T, { minLiftMs: u3, magnify: g3, outsetAlong: _3, outsetAcross: v3 } = l4, b3 = (e3, t4) => {
      o4() ? g(I4.x, e3) : h(I4.x, e3, t4);
    }, T3 = (e3) => {
      let t4 = r3.segments[Y2(e3, 0, Math.max(0, r3.segments.length - 1))];
      return t4 ? t4.x + t4.width / 2 : r3.bar.x + r3.bar.width / 2;
    }, k3 = () => T3(0) > T3(r3.segments.length - 1), M3 = () => T3(k3() ? r3.segments.length - 1 : 0), N3 = () => T3(k3() ? 0 : r3.segments.length - 1), P3 = (e3) => {
      let t4 = r3.segments, n4 = {
        width: r3.bar.height,
        height: r3.bar.height,
        y: r3.bar.y + r3.bar.height / 2
      };
      if (t4.length === 0) return n4;
      let i4 = k3(), a4 = (e4) => {
        let n5 = t4[i4 ? t4.length - 1 - e4 : e4] ?? t4[0];
        return {
          c: n5.x + n5.width / 2,
          width: n5.width,
          height: n5.height,
          y: n5.y + n5.height / 2
        };
      }, o5 = a4(0);
      if (e3 <= o5.c || t4.length === 1) return o5;
      for (let n5 = 1; n5 < t4.length; n5 += 1) {
        let t5 = a4(n5);
        if (e3 <= t5.c) {
          let n6 = t5.c > o5.c ? (e3 - o5.c) / (t5.c - o5.c) : 0;
          return {
            width: o5.width + (t5.width - o5.width) * n6,
            height: o5.height + (t5.height - o5.height) * n6,
            y: o5.y + (t5.y - o5.y) * n6
          };
        }
        o5 = t5;
      }
      return o5;
    }, F4 = (e3) => {
      let t4 = I4.selected, n4 = Infinity;
      return r3.segments.forEach((i4, a4) => {
        if (r3.disabled?.[a4]) return;
        let o5 = Math.abs(T3(a4) - e3);
        o5 < n4 && (n4 = o5, t4 = a4);
      }), t4;
    }, I4 = {
      selected: t3,
      touch: { phase: "idle" },
      finger: {
        originX: 0,
        drag: 0,
        pointerY: null
      },
      x: p(T3(t3)),
      lift: P(),
      bar: {
        grow: p(0),
        pull: Nn(),
        light: R()
      },
      deform: Un(),
      hover: {
        index: null,
        alpha: p(0),
        x: p(T3(t3))
      },
      pressedAt: 0,
      liftHoldUntil: null
    }, L4 = () => I4.touch.phase === "pressed" || I4.touch.phase === "dragging", R4 = () => {
      I4.liftHoldUntil = null, ne(I4.lift, l4.lift);
    }, z4 = () => {
      if (o4()) return;
      let { finger: e3 } = I4, t4 = {
        x: e3.originX + e3.drag,
        y: e3.pointerY ?? r3.bar.y + r3.bar.height / 2
      };
      s4 ? Pn(I4.bar.pull, t4, r3.bar, l4.follow, C.segmentLimit, 0) : Pn(I4.bar.pull, t4, r3.bar, l4.follow, C.limit, C.crossLimit);
    }, B4 = (e3, t4) => {
      I4.touch.phase === "idle" && (I4.touch = { phase: "settling" }), I4.selected = e3, b3(T3(e3), t4);
    }, V4 = () => {
      let e3 = I4.hover.index;
      return !s4 || e3 === null || L4() || I4.lift.value.value > 1e-3 || e3 === I4.selected || e3 < 0 || e3 >= r3.segments.length || r3.disabled?.[e3] ? null : e3;
    }, H4 = (e3) => {
      let { alpha: t4, x: n4 } = I4.hover, r4 = V4();
      if (r4 !== null) {
        let e4 = T3(r4);
        o4() || t4.value <= 1e-3 ? g(n4, e4) : n4.target !== e4 && h(n4, e4, E.slide);
      }
      let i4 = r4 === null ? 0 : 1;
      o4() ? g(t4, i4) : t4.target !== i4 && h(t4, i4, E.fade), v(t4, e3), v(n4, e3);
    };
    return {
      get selected() {
        return I4.selected;
      },
      get touching() {
        return L4();
      },
      get dragging() {
        return I4.touch.phase === "dragging";
      },
      layout(e3) {
        r3 = e3, I4.selected = Y2(I4.selected, 0, Math.max(0, e3.segments.length - 1)), !L4() && !I4.x.active ? g(I4.x, T3(I4.selected)) : L4() || h(I4.x, T3(I4.selected), I4.x.params ?? l4.tap);
      },
      hover(e3) {
        I4.hover.index = e3;
      },
      press(e3, t4, n4 = performance.now()) {
        I4.touch = {
          phase: "pressed",
          index: e3
        }, I4.pressedAt = n4, I4.liftHoldUntil = null, I4.finger = {
          originX: t4.x,
          drag: 0,
          pointerY: null
        };
        let r4 = T3(e3);
        I4.x.target !== r4 && b3(r4, l4.tap), o4() || (g(I4.hover.alpha, 0), te(I4.lift, l4.lift), s4 || (B(I4.bar.light), h(I4.bar.grow, 1, T.growRise)));
      },
      move(e3) {
        let t4 = I4.touch;
        if (t4.phase !== "pressed" && t4.phase !== "dragging") return;
        I4.finger.pointerY = e3.y;
        let n4 = t4.index, r4 = e3.x - I4.finger.originX, i4 = l4.followSlopPx;
        t4.phase === "pressed" && Math.abs(r4) < i4 || (I4.touch = {
          phase: "dragging",
          index: n4
        }, I4.finger.drag = r4, b3(Y2(T3(n4) + r4, M3(), N3()), l4.follow)), z4();
      },
      release(e3, t4 = performance.now()) {
        let n4 = I4.touch, i4 = n4.phase === "dragging", a4 = n4.phase === "pressed" || n4.phase === "dragging" ? n4.index : null, d3 = I4.selected;
        I4.touch = { phase: "settling" }, s4 || (V(I4.bar.light), I4.bar.grow.target !== 0 && h(I4.bar.grow, 0, T.growFall)), o4() || Fn(I4.bar.pull, T.recoil), e3 && a4 !== null && i4 ? B4(F4(T3(a4) + I4.finger.drag), l4.snap) : e3 && a4 !== null && !r3.disabled?.[a4] ? B4(a4, l4.tap) : b3(T3(I4.selected), l4.tap);
        let f3 = I4.selected !== d3 && !o4() ? I4.pressedAt + u3 : 0;
        return t4 < f3 ? I4.liftHoldUntil = f3 : I4.lift.phase !== "resting" && R4(), I4.selected;
      },
      select(e3, t4 = true) {
        L4() || (!t4 || o4() ? (I4.selected = e3, g(I4.x, T3(e3))) : (e3 !== I4.selected || I4.x.target !== T3(e3)) && (B4(e3, l4.tap), R4()));
      },
      advance(e3, t4) {
        o4() && (I4.liftHoldUntil = null, I4.lift.phase = "resting", g(I4.lift.value, 0), g(I4.x, I4.x.target), g(I4.bar.grow, 0), g(I4.bar.pull.x, 0), g(I4.bar.pull.y, 0), I4.deform.stretch = I4.deform.rate = I4.deform.pace = 0), I4.liftHoldUntil !== null && t4 >= I4.liftHoldUntil && R4(), I(I4.lift, e3, l4.lift);
        let n4 = Y2(I4.lift.value.value, 0, 1);
        for (let t5 = Math.min(e3, 0.1); t5 > 0; t5 -= 1 / 120) {
          let e4 = Math.min(t5, 1 / 120);
          v(I4.x, e4), Wn(I4.deform, n4 > 0 ? I4.x.velocity : 0, s4 ? k : D, e4);
        }
        I4.touch.phase === "settling" && !I4.x.active && (I4.touch = { phase: "idle" }), G(I4.bar.light, e3), H4(e3);
        let c4 = I4.deform.stretch * n4, u4 = s4 ? A : j, d3 = I4.x.value, m3 = P3(d3), h3 = m3.width + 2 * _3 * m3.height * n4, b4 = m3.height * (1 + 2 * v3 * n4), x3 = Y2(n4 / 0.32, 0, 1), S3 = Y2(1 - n4 / 0.55, 0, 1);
        v(I4.bar.grow, e3);
        let C3 = 1 + (T.pressWidth - 1) * I4.bar.grow.value, w3 = 1 + (T.pressHeight - 1) * I4.bar.grow.value;
        Ln(I4.bar.pull, e3);
        let T4 = r3.bar, D3 = s4 ? {
          x: T4.x + T4.width / 2,
          y: T4.y + T4.height / 2,
          width: T4.width,
          height: T4.height
        } : zn(T4, I4.bar.pull, C3, w3, C.drift), O3 = T4.x + T4.width / 2, k4 = T4.y + T4.height / 2, M4 = D3.width / Math.max(T4.width, 1e-6), N4 = D3.height / Math.max(T4.height, 1e-6), F5 = s4 ? I4.bar.pull.x.value : 0, L5 = X3({
          x: D3.x + (d3 - O3) * M4 + F5 / 2,
          y: D3.y + (m3.y - k4) * N4,
          width: h3 * (1 + c4) * (M4 / C3) + Math.abs(F5),
          height: b4 * (1 - u4 * c4) * (N4 / w3)
        }), z5 = I4.hover.x.value, B5 = P3(z5), V5 = Y2(I4.hover.alpha.value, 0, 1), ie4 = {
          x: D3.x + (z5 - O3) * M4,
          y: D3.y + (B5.y - k4) * N4,
          width: B5.width * M4,
          height: B5.height * N4
        }, ae4 = Rn(I4.bar.pull) || I4.bar.grow.active || L(I4.lift) || I4.x.active || H(I4.bar.light) || Gn(I4.deform) || I4.liftHoldUntil !== null || I4.hover.alpha.active || I4.hover.x.active;
        return {
          bar: X3(D3),
          barLight: I4.bar.light.value,
          pill: L5,
          pillAlpha: S3,
          lens: L5,
          lensAlpha: x3,
          lift: n4,
          magnify: 1 + (g3 - 1) * n4,
          hoverPill: V5 > 1e-3 ? X3(ie4) : null,
          hoverAlpha: V5,
          selected: I4.selected,
          moving: ae4
        };
      }
    };
  }
  function qn(e2, t3) {
    let n3 = t3.bar === "capsule" ? lt2("capsule", e2.bar) : ct2(lt2(t3.bar, t3.restBar), Math.min(e2.bar.width / Math.max(t3.restBar.width, 1e-6), e2.bar.height / Math.max(t3.restBar.height, 1e-6))), r3 = [On("body", e2.bar, n3, {
      light: e2.barLight,
      selectionColor: t3.selectionColor
    })];
    return e2.hoverPill && e2.hoverAlpha > 1e-3 && r3.push(On("pill", e2.hoverPill, Jn(e2.bar, e2.hoverPill, n3, t3.segment), { alpha: e2.hoverAlpha * E.ink })), e2.pillAlpha > 1e-3 && r3.push(On("pill", e2.pill, Jn(e2.bar, e2.pill, n3, t3.segment), { alpha: e2.pillAlpha })), e2.lensAlpha > 1e-3 && r3.push(On("lens", e2.lens, lt2("capsule", e2.lens), {
      alpha: e2.lensAlpha,
      lift: e2.lift,
      magnify: e2.magnify
    })), r3;
  }
  function Jn(e2, t3, n3, r3) {
    if (r3 !== null) return lt2(r3, t3);
    let i4 = Math.max(0, Math.min(t3.y - e2.y, e2.y + e2.height - t3.y - t3.height)), a4 = Math.min(t3.width, t3.height) / 2;
    return [
      Math.min(a4, Math.max(0, n3[0] - i4)),
      Math.min(a4, Math.max(0, n3[1] - i4)),
      Math.min(a4, Math.max(0, n3[2] - i4)),
      Math.min(a4, Math.max(0, n3[3] - i4))
    ];
  }
  function Yn(e2, t3) {
    let n3 = Math.max(0, ...e2.segments.map((e3) => e3.height)), r3 = e2.bar, a4 = t3 === "tabBar", { outsetAcross: o4, outsetAlong: s4 } = a4 ? T : O, c4 = a4 ? D : k, l4 = a4 ? j : A, u3 = n3 * (1 + 2 * o4), d3 = u3 * (1 - l4 * c4.narrowest), p3 = 0;
    for (let t4 of [e2.segments[0], e2.segments[e2.segments.length - 1]]) {
      if (!t4) continue;
      let e3 = (t4.width + 2 * s4 * t4.height) * (1 + c4.widest) / 2, n4 = t4.x + t4.width / 2;
      p3 = Math.max(p3, e3 - Math.min(n4 - r3.x, r3.x + r3.width - n4));
    }
    return a4 ? (p3 += r3.width * (T.pressWidth - 1) / 2 + C.limit * (C.drift + 0.5), p3 = Math.max(p3, (d3 - r3.height) / 2 + C.crossLimit)) : p3 += C.segmentLimit, {
      lensHeight: Math.ceil(u3),
      overhang: Math.ceil(Math.max(0, (d3 - r3.height) / 2, p3) + 3)
    };
  }
  function Xn(e2 = {}) {
    let t3 = p(), n3 = p(), r3 = p(), i4 = p(), o4 = p(0), s4 = [
      t3,
      n3,
      r3,
      i4
    ], l4, u3 = false, f3 = (e3, t4) => {
      let n4 = [
        e3.x,
        e3.y,
        e3.width,
        e3.height
      ];
      s4.forEach((e4, r4) => {
        let i5 = n4[r4] ?? 0;
        t4 ? h(e4, i5, ee.slide) : g(e4, i5);
      });
    };
    return {
      target(s5, d3) {
        if (!s5) {
          u3 && h(o4, 0, ee.fade), u3 = false, l4 = void 0;
          return;
        }
        let p3 = e2.reducedMotion?.() ?? false;
        if (o4.value < 0.01 && !u3) f3(s5, false);
        else if (d3 !== void 0 && d3 === l4) {
          let e3 = s5.x - t3.target, o5 = s5.y - n3.target;
          (e3 !== 0 || o5 !== 0 || s5.width !== r3.target || s5.height !== i4.target) && (t3.value += e3, n3.value += o5, t3.target = s5.x, n3.target = s5.y, t3.active || g(t3, s5.x), n3.active || g(n3, s5.y), h(r3, s5.width, ee.slide), h(i4, s5.height, ee.slide), p3 && f3(s5, false));
        } else f3(s5, !p3);
        l4 = d3, u3 || h(o4, 1, ee.fade), u3 = true;
      },
      advance(e3) {
        let a4 = false;
        for (let t4 of s4) a4 = v(t4, e3) || a4;
        a4 = v(o4, e3) || a4;
        let c4 = (e4, t4) => {
          let n4 = e4.target - e4.value;
          return e4.velocity * n4 <= 0 ? 0 : Math.sign(n4) * Math.min(Math.abs(n4), Math.abs(e4.velocity) * ee.leadSeconds, t4 * ee.maxLead);
        }, l5 = c4(t3, r3.value), u4 = c4(n3, i4.value);
        return {
          rect: {
            x: t3.value + Math.min(l5, 0),
            y: n3.value + Math.min(u4, 0),
            width: r3.value + Math.abs(l5),
            height: i4.value + Math.abs(u4)
          },
          alpha: Math.max(0, Math.min(1, o4.value)),
          moving: a4
        };
      }
    };
  }
  function Qn(t3 = {}) {
    let n3 = P(), r3 = p(), i4 = false, o4 = 0, s4 = null, l4 = null;
    return {
      get pressed() {
        return i4;
      },
      press(t4) {
        i4 || (i4 = true, o4 = t4, s4 = t4 + N.minLiftMs, te(n3, N.lift));
      },
      release(e2) {
        i4 && (i4 = false, s4 = Math.max(e2, s4 ?? e2));
      },
      advance(u3, d3, f3) {
        let m3 = t3.reducedMotion?.() ?? false;
        m3 ? (g(n3.value, +!!i4), n3.phase = i4 ? "peaked" : "resting", g(r3, 0), s4 = null) : (!i4 && s4 !== null && d3 >= s4 && (I(n3, Math.max(0, s4 - o4) / 1e3, N.lift), ne(n3, N.lift), o4 = s4, s4 = null), I(n3, Math.max(0, d3 - o4) / 1e3, N.lift)), o4 = d3;
        let h3 = Y2(n3.value.value, 0, 1), g3 = l4 !== null && u3 > 0 ? Math.abs(f3 - l4) / u3 : 0;
        l4 = f3;
        let _3 = Math.min(N.stretchMax, g3 * N.stretchPerSpeed) * h3;
        return !m3 && h3 > 0 ? (_3 !== r3.target && h(r3, _3, N.stretchSpring), v(r3, u3)) : (r3.active || r3.value !== 0) && g(r3, 0), {
          progress: h3,
          stretch: Y2(r3.value, -N.stretchMax, N.stretchMax) * h3,
          moving: L(n3) || !i4 && s4 !== null || r3.active
        };
      }
    };
  }
  function $n(t3, n3, i4 = false, a4 = "switch") {
    let o4 = i4 ? t3.height : t3.width, s4 = i4 ? t3.width : t3.height, c4 = n3.lensOffset ?? 0, l4 = (a4 === "slider" ? M.growX * o4 : N.growX * s4) * n3.progress, u3 = (a4 === "slider" ? M.growY : N.growY) * s4 * n3.progress, d3 = i4 ? {
      x: -u3,
      y: c4 - l4,
      width: t3.width + u3 * 2,
      height: t3.height + l4 * 2
    } : {
      x: c4 - l4,
      y: -u3,
      width: t3.width + l4 * 2,
      height: t3.height + u3 * 2
    }, f3 = 1 + n3.stretch, p3 = 1 / f3;
    return i4 ? nt2(d3, p3, f3) : nt2(d3, f3, p3);
  }
  function er(e2, t3, n3 = false, r3 = "switch") {
    if (t3.progress <= 1e-3) return [];
    let i4 = $n(e2, t3, n3, r3);
    return [On(r3 === "slider" ? "slider" : "thumb", i4, lt2("capsule", i4), {
      alpha: Math.min(1, t3.progress),
      lift: t3.progress
    })];
  }
  function tr(t3, n3 = {}) {
    let r3 = {
      width: 0,
      travel: 0,
      rtl: false
    }, i4 = t3, o4 = p(+!!t3), s4 = Qn(n3), l4 = null, u3 = () => n3.reducedMotion?.() ?? false, f3 = (t4, n4 = false) => {
      u3() ? g(o4, t4) : (o4.active || t4 !== o4.value) && h(o4, t4, n4 ? N.follow : N.travel);
    }, m3 = (t4) => {
      if (!l4) return i4;
      if (!l4.oppositeHalf) return t4 >= r3.width / 2 !== r3.rtl;
      let n4 = (t4 - l4.x) * (r3.rtl ? -1 : 1);
      return l4.start ? n4 >= -r3.width * N.dragCommit : n4 > r3.width * N.dragCommit;
    };
    return {
      get pressed() {
        return s4.pressed;
      },
      layout(e2) {
        r3 = e2;
      },
      setChecked(e2, t4 = true) {
        i4 = e2, l4 || (t4 ? f3(Number(e2)) : g(o4, +!!e2));
      },
      press(e2, t4) {
        if (l4) return;
        let n4 = e2 >= r3.width / 2 !== r3.rtl;
        l4 = {
          x: e2,
          origin: o4.value,
          start: i4,
          oppositeHalf: n4 !== i4,
          moved: false,
          landing: i4
        }, s4.press(t4);
      },
      drag(t4) {
        if (!l4 || (l4.moved ||= Math.abs(t4 - l4.x) > N.dragSlop, !l4.moved) || (l4.landing = m3(t4), r3.travel <= 0)) return;
        let n4 = (t4 - l4.x) * (r3.rtl ? -1 : 1), i5 = l4.origin + n4 / r3.travel, a4 = Y2(i5, 0, 1), o5 = u3() ? 0 : An(i5 - a4, N.pullLimit);
        f3(a4 + o5, true);
      },
      release(e2, t4) {
        let n4 = l4;
        if (!n4) return null;
        if (l4 = null, s4.release(t4), !e2) return f3(Number(i4)), null;
        let r4 = n4.moved ? n4.landing : !i4;
        return f3(Number(r4)), r4;
      },
      advance(t4, n4) {
        u3() && o4.active && g(o4, o4.target);
        let c4 = r3.travel * (r3.rtl ? -1 : 1), d3 = Math.min(t4, 0.1), f4;
        do {
          let e2 = Math.min(d3, 1 / 120);
          v(o4, e2), d3 -= e2, f4 = s4.advance(e2, n4 - d3 * 1e3, o4.value * c4);
        } while (d3 > 0);
        let m4 = o4.value - Y2(o4.value, 0, 1), h3 = Math.min(1, Math.abs(m4) / N.pullLimit), g3 = o4.value * c4;
        return {
          ...f4,
          stretch: Math.min(N.stretchMax, f4.stretch + h3 * f4.progress * N.stretchMax),
          position: o4.value,
          offset: g3,
          on: l4?.moved ? l4.landing : i4,
          moving: o4.active || f4.moving
        };
      }
    };
  }
  function nr(e2 = {}) {
    let t3 = P(), n3 = p(), i4 = p(), { deform: o4 } = M, s4 = {
      value: 0,
      rate: 0
    }, l4 = s4, f3 = Un(), m3 = 1, h3 = false, g3 = false, _3 = 0;
    return {
      get pressed() {
        return h3;
      },
      press(e3, n4 = false) {
        h3 || (h3 = true, m3 = n4 ? -1 : 1, _3 = e3, te(t3, M.lift));
      },
      release(e3) {
        h3 && (h3 = false, I(t3, Math.max(0, e3 - _3) / 1e3, M.lift), _3 = e3, ne(t3, M.lift));
      },
      advance(d3, v3, b3, x3 = 0) {
        let S3 = e2.reducedMotion?.() ?? false;
        if (S3) g(t3.value, +!!h3), t3.phase = h3 ? "peaked" : "resting", g(i4, 0);
        else {
          I(t3, Math.max(0, v3 - _3) / 1e3, M.lift), _3 = Math.max(_3, v3);
          let e3 = h3 ? An(x3, M.pullLimit) : 0;
          e3 !== i4.target && h(i4, e3, M.edge), v(i4, d3);
        }
        let C3 = Y2(t3.value.value, 0, 1);
        if (!g3 || S3 || !h3 && !n3.active && !L(t3) ? g(n3, b3) : b3 !== n3.target && h(n3, b3, M.follow), g3 = true, S3 || C3 === 0) v(n3, d3), l4 = s4, f3.stretch = f3.rate = f3.pace = 0;
        else {
          let e3 = Math.min(d3, 0.1), t4 = n3.velocity;
          v(n3, e3);
          for (let r3 = e3; r3 > 0; r3 -= 1 / 120) {
            let i5 = Math.min(r3, 1 / 120), a4 = n3.velocity + (t4 - n3.velocity) * (r3 / e3);
            l4 = y(l4.value, l4.rate, a4 * m3, o4.spring, i5), Wn(f3, a4, o4, i5);
          }
          !n3.active && Math.abs(l4.value * o4.lag) < 0.01 && Math.abs(l4.rate * o4.lag) < 0.1 && (l4 = s4);
        }
        let w3 = n3.velocity * m3, T3 = Y2((l4.value - w3) * o4.lag, -o4.maxOffset, o4.maxOffset), E3 = Math.abs(i4.value) / M.pullLimit, D3 = Y2(f3.stretch + E3 * M.pullStretch, o4.narrowest, o4.widest);
        return {
          progress: C3,
          position: n3.value,
          lensOffset: T3 * C3,
          pull: i4.value,
          stretch: D3 * C3,
          moving: L(t3) || n3.active || i4.active || Gn(f3) || l4 !== s4
        };
      }
    };
  }
  var F2, I3, L3, R3, z3, B3, V3, H3, ie3, U3, W3, he2, G3, K2, ge2, _e2, ve2, ye2, be2, xe2, Se2, ke2, q2, J2, Be2, Ve2, We2, Ge2, Ke2, qe2, Y2, X3, it2, at2, ot2, ct2, ht2, gt2, _t2, vt2, bt2, Ct2, Z3, Q3, Tt2, Et2, Ot2, jt2, Mt2, $3, Lt2, Kt2, Jt2, en2, an2, sn2, un2, dn, fn, pn, mn, hn, gn, _n, vn, yn, bn, xn, Sn, Cn, En, On, Nn, Rn, Hn, Un, Gn, Zn;
  var init_scene_0oCX2wJL = __esm({
    "node_modules/@moerat/liquid-glass/dist/chunks/scene-0oCX2wJL.js"() {
      init_styles_DdRhgMYB();
      F2 = [
        0,
        0,
        0,
        0
      ];
      I3 = /* @__PURE__ */ new Map();
      L3 = 4096;
      R3 = /^rgba?\(\s*([-+\d.e]+%?)[\s,]+([-+\d.e]+%?)[\s,]+([-+\d.e]+%?)(?:\s*[,/]\s*([-+\d.e]+%?))?\s*\)$/i;
      z3 = /^#([\da-f]{3,8})$/i;
      B3 = /^color\(srgb\s+([-+\d.e]+%?)\s+([-+\d.e]+%?)\s+([-+\d.e]+%?)(?:\s*\/\s*([-+\d.e]+%?))?\s*\)$/i;
      V3 = (e2) => e2 <= 0 ? 0 : e2 >= 1 ? 1 : e2;
      H3 = (e2) => e2.endsWith("%") ? Number.parseFloat(e2) / 100 : Number.parseFloat(e2) / 255;
      ie3 = (e2) => e2 === void 0 ? 1 : e2.endsWith("%") ? Number.parseFloat(e2) / 100 : Number.parseFloat(e2);
      W3 = [
        "luma",
        "contrast",
        "bright",
        "detail"
      ];
      he2 = {
        light: [0.34, 0.48],
        dark: [0.46, 0.63]
      };
      G3 = 0.35;
      K2 = 0.25;
      ge2 = 1.5;
      _e2 = 0.5;
      ve2 = 0.29;
      ye2 = 0.55;
      be2 = 0.06;
      xe2 = 1;
      Se2 = 88;
      ke2 = 0.03;
      q2 = 0.45;
      J2 = (e2) => ze2(0.1, 0.4, e2.detail);
      Be2 = (e2) => Math.min(1, Math.max(0, e2));
      Ve2 = (e2, t3, n3) => e2 + (t3 - e2) * n3;
      We2 = {
        bezel: 15,
        pull: 1 / 3,
        falloff: 2.5,
        dispersion: 0.22
      };
      Ge2 = {
        light: {
          sharp: 0,
          rimSharp: 0
        },
        dark: {
          sharp: 0,
          rimSharp: 0
        }
      };
      Ke2 = {
        light: {
          shine: 0.125,
          sheen: 0.075,
          hairline: 0.34,
          hairlineCap: 0.3
        },
        dark: {
          shine: 0.17,
          sheen: 0.055,
          hairline: 0.34,
          hairlineCap: 0
        }
      };
      qe2 = {
        light: {
          frost: 10,
          lift: 128 / 255,
          gain: 0.55,
          curve: 0.06,
          saturation: 1.08
        },
        dark: {
          frost: 10,
          lift: 20 / 255,
          gain: 0.86,
          curve: 0.42,
          saturation: 1.28
        }
      };
      Y2 = (e2, t3, n3) => Math.min(n3, Math.max(t3, e2));
      X3 = (e2) => ({
        x: e2.x - e2.width / 2,
        y: e2.y - e2.height / 2,
        width: e2.width,
        height: e2.height
      });
      it2 = (e2) => ({
        x: e2.x,
        y: e2.y,
        width: e2.width,
        height: e2.height
      });
      at2 = (e2) => [
        e2,
        e2,
        e2,
        e2
      ];
      ot2 = (e2) => at2(Math.max(0, Math.min(e2.width, e2.height) / 2));
      ct2 = (e2, t3) => [
        e2[0] * t3,
        e2[1] * t3,
        e2[2] * t3,
        e2[3] * t3
      ];
      ht2 = {
        frame: "page.frame",
        measure: "page.measure",
        capture: "page.capture",
        captureItems: "page.capture.items",
        gap: "page.gap",
        inFlight: "page.inflight",
        inputSample: "input.sample",
        inputUnique: "input.unique",
        workerPresent: "worker.present",
        workerUnderlay: "worker.underlay",
        workerFrost: "worker.frost",
        workerGlass: "worker.glass",
        workerCopy: "worker.copy"
      };
      gt2 = "liquid-glass";
      _t2 = "worker.";
      vt2 = /* @__PURE__ */ new Set();
      bt2 = {
        extent: 4e5,
        period: 120,
        idleMs: 150,
        haltFrames: 1
      };
      Ct2 = 4;
      Z3 = [0.05, 0.95];
      Q3 = {
        displayHz: 120,
        samplesPerFrame: 2,
        leadMs: 1,
        holdMs: 1e3,
        parkAfterMs: 400,
        framesInFlight: 2,
        stepCapFrames: 12
      };
      Tt2 = 1e3 / Q3.displayHz - 1e3 / Q3.displayHz / Q3.samplesPerFrame / 2;
      Et2 = 1e3 / Q3.displayHz / Q3.samplesPerFrame;
      Ot2 = (e2, t3) => e2.position !== "static" || t3 !== null && /^(inline-)?(flex|grid)$/.test(t3.display);
      jt2 = [
        "transform",
        "translate",
        "rotate",
        "scale"
      ];
      Mt2 = (e2) => jt2.includes(e2);
      $3 = (e2) => e2 >= 9 && e2 <= 13 || e2 === 32 || e2 === 160 || e2 === 5760 || e2 >= 8192 && e2 <= 8202 || e2 === 8232 || e2 === 8233 || e2 === 8239 || e2 === 8287 || e2 === 12288 || e2 === 65279;
      Lt2 = [
        "none",
        "initial",
        "inherit",
        "unset",
        "revert",
        "revert-layer"
      ];
      Kt2 = /* @__PURE__ */ new WeakMap();
      Jt2 = (e2) => {
        let t3 = parseFloat(e2.opacity);
        return Number.isFinite(t3) ? t3 : 1;
      };
      en2 = [
        "position",
        "zIndex",
        "transform",
        "transformOrigin",
        "opacity",
        "visibility"
      ];
      an2 = /* @__PURE__ */ new WeakMap();
      sn2 = -3 * Math.PI / 4;
      un2 = (e2) => e2 === void 0 || !Number.isFinite(e2) ? 1 : Math.min(1, Math.max(0, e2));
      dn = (e2, t3) => e2 === t3 || e2 !== null && t3 !== null && e2[0] === t3[0] && e2[1] === t3[1] && e2[2] === t3[2] && e2[3] === t3[3];
      fn = (e2, t3) => e2 === t3 || e2 !== null && t3 !== null && e2.position === t3.position && e2.zIndex === t3.zIndex && e2.transform === t3.transform && e2.transformOrigin === t3.transformOrigin && e2.opacity === t3.opacity && e2.visibility === t3.visibility;
      pn = {
        x: 0,
        y: 0,
        width: 0,
        height: 0
      };
      mn = {};
      hn = 300;
      gn = 24;
      _n = 120;
      vn = (e2) => !e2 || e2[3] === 0;
      yn = /var\(|currentcolor|light-dark\(|color-mix\(/i;
      bn = { matches: false };
      xn = (e2) => typeof matchMedia == "function" ? matchMedia(e2) ?? bn : bn;
      Sn = (e2, t3, n3) => e2 ? me2(pe3(e2, t3, n3 ?? void 0)) : null;
      Cn = null;
      En = /* @__PURE__ */ new Set([
        "relative",
        "absolute",
        "fixed",
        "sticky"
      ]);
      On = (e2, t3, n3, r3 = {}) => ({
        role: e2,
        rect: t3,
        radii: n3,
        lift: r3.lift ?? 0,
        magnify: r3.magnify ?? 1,
        alpha: r3.alpha ?? 1,
        merge: r3.merge ?? 0,
        tint: r3.tint ?? null,
        light: r3.light ?? 0,
        ...r3.stretchLabels && { stretchLabels: true },
        ...r3.selectionColor && { selectionColor: r3.selectionColor },
        ...r3.smoothing === void 0 ? {} : { smoothing: r3.smoothing }
      });
      Nn = () => ({
        x: p(0),
        y: p(0)
      });
      Rn = (e2) => e2.x.active || e2.y.active;
      Hn = (e2, t3) => [On("body", e2.body, st2(ct2(t3, e2.scale), e2.body), {
        light: e2.light,
        stretchLabels: true
      })];
      Un = () => ({
        stretch: 0,
        rate: 0,
        pace: 0
      });
      Gn = (e2) => Math.abs(e2.stretch) > 5e-4 || Math.abs(e2.rate) > 5e-3;
      Zn = (e2, t3, n3 = null, r3 = null) => {
        if (e2.alpha <= 1e-3) return [];
        let i4 = lt2(t3, e2.rect), a4 = r3 ? ut2(e2.rect, r3.size, r3.radii, i4) : i4;
        return [On("pill", e2.rect, a4, {
          alpha: e2.alpha,
          tint: n3
        })];
      };
    }
  });

  // node_modules/@moerat/liquid-glass/dist/index.js
  init_scene_0oCX2wJL();
  init_styles_DdRhgMYB();

  // src/core/dom.ts
  function byClass(name) {
    return `:is([class^="${name}-"], [class*=" ${name}-"])`;
  }
  function hasClass(el, name) {
    return Array.from(el.classList).some((c4) => c4.startsWith(`${name}-`) && /^[\w-]{5}$/.test(c4.slice(name.length + 1)));
  }
  var watchers = /* @__PURE__ */ new Set();
  var observer = null;
  var scheduled = false;
  function scan() {
    scheduled = false;
    for (const w3 of watchers) {
      for (const [el, cleanup] of w3.mounted) {
        if (!el.isConnected) {
          w3.mounted.delete(el);
          runCleanup(cleanup);
        }
      }
      document.querySelectorAll(w3.selector).forEach((el) => {
        if (w3.mounted.has(el)) return;
        let cleanup = void 0;
        try {
          cleanup = w3.mount(el);
        } catch (err) {
          console.error("[Refract] mount failed for", w3.selector, err);
        }
        w3.mounted.set(el, cleanup);
      });
    }
  }
  function runCleanup(cleanup) {
    try {
      cleanup?.();
    } catch (err) {
      console.error("[Refract] cleanup failed", err);
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
  }
  function watch(selector, mount) {
    const w3 = { selector, mount, mounted: /* @__PURE__ */ new Map() };
    watchers.add(w3);
    if (!observer) {
      observer = new MutationObserver(schedule);
      observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    schedule();
    return () => {
      watchers.delete(w3);
      for (const cleanup of w3.mounted.values()) runCleanup(cleanup);
      w3.mounted.clear();
      if (watchers.size === 0) {
        observer?.disconnect();
        observer = null;
      }
    };
  }

  // menu-morph:/private/tmp/claude-501/s/523306033166/scratchpad/chk/node_modules/@moerat/liquid-glass/dist/chunks/styles-DdRhgMYB.js
  init_styles_DdRhgMYB();

  // src/plugins/glass-engine/motion.ts
  var prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var motionOptions = { reducedMotion: () => prefersReducedMotion.matches };
  var LEVEL_SPRING = { dampingRatio: 1, response: 0.3 };
  var LEVEL_TINT = [1, 1, 1, 0.16];
  var PACE = 0.85;
  function animate(scene, surface, layer, step) {
    let awake = true;
    let last = [];
    let waiting;
    const stop2 = scene.animate(
      (now, dt3) => {
        waiting?.();
        waiting = void 0;
        if (!awake) return false;
        const { shapes, moving, place } = step(now, dt3 * PACE);
        waiting = place;
        if (!kn(last, shapes)) surface.setShapes(shapes, layer);
        last = shapes;
        awake = moving;
        return moving || Boolean(waiting);
      },
      { movesLayout: false }
    );
    return {
      wake() {
        awake = true;
        scene.requestFrame();
      },
      stop: stop2
    };
  }
  function rectIn(el, host) {
    const a4 = el.getBoundingClientRect();
    const b3 = host.getBoundingClientRect();
    return { x: a4.x - b3.x, y: a4.y - b3.y, width: a4.width, height: a4.height };
  }
  function pointIn(event, host) {
    const box = host.getBoundingClientRect();
    return { x: event.clientX - box.x, y: event.clientY - box.y };
  }
  function onPress(el, handlers) {
    let pointer = null;
    const down = (event) => {
      if (event.button !== 0 || pointer !== null || !handlers.down(event)) return;
      pointer = event.pointerId;
      window.addEventListener("pointermove", move, true);
      window.addEventListener("pointerup", up, true);
      window.addEventListener("pointercancel", up, true);
    };
    const move = (event) => {
      if (event.pointerId === pointer) handlers.move(event);
    };
    const release = () => {
      pointer = null;
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
    };
    const up = (event) => {
      if (event.pointerId !== pointer) return;
      release();
      handlers.up(event, event.type === "pointerup");
    };
    el.addEventListener("pointerdown", down);
    return () => {
      el.removeEventListener("pointerdown", down);
      release();
    };
  }
  function swallowClick() {
    const stop2 = (event) => {
      if (!event.isTrusted) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener("click", stop2, true);
    setTimeout(() => window.removeEventListener("click", stop2, true));
  }
  var LINGER = 900;
  function whileUsed(el, mount) {
    let unmount;
    let live = false;
    let held = false;
    let timer = 0;
    const enter = () => {
      clearTimeout(timer);
      if (live || "mgTv" in document.documentElement.dataset) return;
      live = true;
      unmount = mount();
    };
    const drop = () => {
      live = false;
      unmount?.();
    };
    const leave = () => {
      clearTimeout(timer);
      if (live && !held) timer = window.setTimeout(drop, LINGER);
    };
    const press = () => {
      held = true;
      enter();
      window.addEventListener("pointerup", release, true);
      window.addEventListener("pointercancel", release, true);
    };
    const release = () => {
      held = false;
      window.removeEventListener("pointerup", release, true);
      window.removeEventListener("pointercancel", release, true);
      if (!el.matches(":hover, :focus-within")) leave();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", press, true);
    el.addEventListener("focusin", enter);
    el.addEventListener("focusout", leave);
    return () => {
      clearTimeout(timer);
      release();
      clearTimeout(timer);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", press, true);
      el.removeEventListener("focusin", enter);
      el.removeEventListener("focusout", leave);
      if (live) drop();
    };
  }
  function pressable(scene, surface, ignore) {
    const el = surface.element;
    const machine = Vn(motionOptions);
    let faces = [];
    const place = (body2) => {
      const { width, height } = surface.size;
      for (const face of faces) {
        if (!body2) {
          face.el.style.removeProperty("translate");
          face.el.style.removeProperty("scale");
          continue;
        }
        const sx = body2.width / width;
        const sy = body2.height / height;
        const x3 = body2.x + (body2.width - width) / 2 + face.dx * (sx - 1);
        const y3 = body2.y + (body2.height - height) / 2 + face.dy * (sy - 1);
        face.el.style.setProperty("translate", `${x3}px ${y3}px`);
        face.el.style.setProperty("scale", `${sx} ${sy}`);
      }
      if (!body2) faces = [];
    };
    const motion = animate(scene, surface, "press", (_now, dt3) => {
      machine.size(surface.size.width, surface.size.height);
      const frame = machine.advance(dt3);
      const resting = !frame.moving && !machine.pressed && frame.light === 0 && frame.scale === 1;
      return { shapes: resting ? [] : Hn(frame, surface.radii), moving: frame.moving, place: () => place(resting ? null : frame.body) };
    });
    const start2 = () => {
      if (faces.length === 0) {
        const { width, height } = surface.size;
        faces = Array.from(el.children).filter((c4) => !c4.matches(`[data-lg-canvas]${ignore ? `, ${ignore}` : ""}`)).map((c4) => {
          const r3 = rectIn(c4, el);
          return { el: c4, dx: r3.x + (r3.width - width) / 2, dy: r3.y + (r3.height - height) / 2 };
        });
      }
      machine.press();
      motion.wake();
    };
    const end = () => {
      machine.release();
      motion.wake();
    };
    const ignored = (event) => Boolean(ignore && event.target.closest(ignore));
    const stopPress = onPress(el, {
      down: (event) => {
        if (ignored(event)) return false;
        start2();
        return true;
      },
      move: (event) => {
        machine.move(pointIn(event, el));
        motion.wake();
      },
      up: end
    });
    const keyDown = (event) => {
      if (!event.repeat && event.key === "Enter" && !ignored(event)) start2();
    };
    const keyUp = (event) => {
      if (event.key === "Enter" && machine.pressed) end();
    };
    const blur = () => {
      if (machine.pressed) end();
    };
    el.addEventListener("keydown", keyDown);
    el.addEventListener("keyup", keyUp);
    el.addEventListener("blur", blur);
    return () => {
      stopPress();
      motion.stop();
      place(null);
      el.removeEventListener("keydown", keyDown);
      el.removeEventListener("keyup", keyUp);
      el.removeEventListener("blur", blur);
    };
  }
  function highlighted(scene, surface, rows) {
    const el = surface.element;
    const machine = Xn(motionOptions);
    let row = null;
    const motion = animate(scene, surface, "highlight", (_now, dt3) => {
      let rect = null;
      if (row?.isConnected) {
        const r3 = rectIn(row, el);
        const top = Math.max(r3.y, 0);
        const bottom = Math.min(r3.y + r3.height, surface.size.height);
        if (bottom > top) rect = { ...r3, y: top, height: bottom - top };
      }
      machine.target(rect, row);
      const frame = machine.advance(dt3);
      const own = row ? parseFloat(getComputedStyle(row).borderTopLeftRadius) || 0 : 0;
      return { shapes: Zn(frame, own || "capsule", null, surface), moving: frame.moving };
    });
    const point = (next) => {
      if (next === row) return;
      row = next;
      motion.wake();
    };
    if (!rows) {
      const follow = () => point(el.querySelector('[role="option"][aria-selected="true"]'));
      const changes = new MutationObserver(follow);
      changes.observe(el, { attributes: true, attributeFilter: ["aria-selected"], childList: true, subtree: true });
      el.addEventListener("scroll", motion.wake, { capture: true, passive: true });
      follow();
      return () => {
        changes.disconnect();
        el.removeEventListener("scroll", motion.wake, { capture: true });
        motion.stop();
      };
    }
    const enter = (event) => {
      const next = event.target.closest(rows);
      if (next && el.contains(next)) point(next);
    };
    const leave = () => point(null);
    el.addEventListener("pointerover", enter);
    el.addEventListener("focusin", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusout", leave);
    el.addEventListener("scroll", motion.wake, { capture: true, passive: true });
    return () => {
      motion.stop();
      el.removeEventListener("pointerover", enter);
      el.removeEventListener("focusin", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusout", leave);
      el.removeEventListener("scroll", motion.wake, { capture: true });
    };
  }
  var flip = (r3) => ({ x: r3.y, y: r3.x, width: r3.height, height: r3.width });
  var SELECTED = '.selected, [class*="selected-"]';
  function themeColor(name) {
    const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().match(/^#(..)(..)(..)$/);
    return hex ? [parseInt(hex[1], 16) / 255, parseInt(hex[2], 16) / 255, parseInt(hex[3], 16) / 255, 1] : void 0;
  }
  function tabBar(scene, surface, tabs, inset) {
    const el = surface.element;
    let machine = null;
    let items = [];
    let bar = { x: 0, y: 0, width: 0, height: 0 };
    let vertical = false;
    let radius = 0;
    let selectionColor = themeColor("--mg-accent-text");
    const along = (p3) => vertical ? { x: p3.y, y: p3.x } : p3;
    const selected = () => items.findIndex((item) => item.matches(SELECTED));
    const relayout = () => {
      items = Array.from(el.querySelectorAll(tabs));
      const box = el.getBoundingClientRect();
      if (items.length === 0 || !box.width) return;
      bar = { x: 0, y: 0, width: box.width, height: box.height };
      radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, box.width / 2, box.height / 2);
      const wasVertical = vertical;
      vertical = box.height > box.width;
      const segments = items.map((item) => {
        const r3 = rectIn(item, el);
        const x3 = Math.max(r3.x, inset);
        const y3 = Math.max(r3.y, inset);
        const rect = {
          x: x3,
          y: y3,
          width: Math.min(r3.x + r3.width, box.width - inset) - x3,
          height: Math.min(r3.y + r3.height, box.height - inset) - y3
        };
        return vertical ? flip(rect) : rect;
      });
      const layout = { bar: vertical ? flip(bar) : bar, segments, dpr: devicePixelRatio || 1 };
      const current = Math.max(0, selected());
      if (!machine || wasVertical !== vertical) {
        machine = Kn(layout, current, { ...motionOptions, profile: "tabBar" });
      } else {
        machine.layout(layout);
      }
      const room = Yn(layout, "tabBar");
      surface.update({ labelsInGlass: true, lensHeight: room.lensHeight, overhang: room.overhang });
      motion.wake();
    };
    const motion = animate(scene, surface, "lens", (now, dt3) => {
      if (!machine) return { shapes: [], moving: false };
      const frame = machine.advance(dt3, now);
      const drawn = vertical ? {
        ...frame,
        bar: flip(frame.bar),
        pill: flip(frame.pill),
        lens: flip(frame.lens),
        hoverPill: frame.hoverPill && flip(frame.hoverPill)
      } : frame;
      const segment = vertical ? "capsule" : null;
      const shapes = qn(drawn, { bar: [radius, radius, radius, radius], segment, restBar: bar, selectionColor });
      const unmarked = selected() < 0 && !machine.touching && !frame.moving;
      return { shapes: unmarked ? shapes.slice(0, 1) : shapes, moving: frame.moving };
    });
    const select = () => {
      const index = selected();
      if (index < 0 || !el.offsetParent) return;
      if (machine && !machine.touching && machine.selected !== index) {
        machine.select(index);
        motion.wake();
      }
    };
    const under = (target) => items.findIndex((item) => target instanceof Node && item.contains(target));
    const stopPress = onPress(el, {
      down: (event) => {
        const index = under(event.target);
        if (!machine || index < 0 || event.metaKey || event.ctrlKey || event.shiftKey) return false;
        machine.press(index, along(pointIn(event, el)), performance.now());
        motion.wake();
        return true;
      },
      move: (event) => {
        machine?.move(along(pointIn(event, el)));
        motion.wake();
      },
      up: (event, commit) => {
        if (!machine) return;
        const dragged = machine.dragging;
        const index = machine.release(commit, performance.now());
        motion.wake();
        if (dragged) {
          swallowClick();
          if (commit && index !== selected()) items[index]?.click();
        }
      }
    });
    const hover = (event) => {
      const index = event.type === "pointerleave" ? -1 : under(event.target);
      machine?.hover(index < 0 ? null : index);
      motion.wake();
    };
    const noDrag = (event) => event.preventDefault();
    el.addEventListener("pointerover", hover);
    el.addEventListener("pointerleave", hover);
    el.addEventListener("dragstart", noDrag);
    const resize = new ResizeObserver(relayout);
    resize.observe(el);
    const changes = new MutationObserver((records) => {
      if (records.some((r3) => r3.type === "childList" && !isCanvas(r3))) relayout();
      select();
    });
    changes.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    const theme = new MutationObserver(() => {
      selectionColor = themeColor("--mg-accent-text");
      motion.wake();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    relayout();
    select();
    return () => {
      stopPress();
      motion.stop();
      resize.disconnect();
      changes.disconnect();
      theme.disconnect();
      el.removeEventListener("pointerover", hover);
      el.removeEventListener("pointerleave", hover);
      el.removeEventListener("dragstart", noDrag);
    };
  }
  var isCanvas = (record) => [...record.addedNodes, ...record.removedNodes].every((n3) => n3 instanceof Element && n3.matches("[data-lg-canvas]"));
  var lift = (thumb, progress) => progress > 0 ? thumb.style.setProperty("--mg-lift", String(progress)) : thumb.style.removeProperty("--mg-lift");
  function addThumb(scene, thumb) {
    const { offsetWidth: width, offsetHeight: height } = thumb;
    return scene.addSurface(thumb, {
      material: "clear",
      radius: "capsule",
      body: false,
      lensHeight: Math.ceil(height * 1.7),
      overhang: Math.ceil(width * 0.62)
    });
  }
  function glassSwitch(scene, toggle) {
    const track = toggle.firstElementChild;
    if (!(track instanceof HTMLElement)) return;
    const thumb = document.createElement("div");
    thumb.className = "mg-switch-thumb";
    track.append(thumb);
    const surface = addThumb(scene, thumb);
    const checked = () => toggle.getAttribute("aria-checked") === "true" || toggle.classList.contains("checked");
    const machine = tr(checked(), motionOptions);
    let travel = 0;
    const rest = () => {
      if (thumb.hasAttribute("data-lg-entered")) return;
      thumb.style.translate = `${checked() ? travel : 0}px 0`;
      toggle.toggleAttribute("data-mg-on", checked());
    };
    const measure = () => {
      travel = Math.max(0, track.clientWidth - thumb.offsetWidth - 2 * thumb.offsetLeft);
      machine.layout({ width: track.clientWidth, travel, rtl: false });
      rest();
      motion.wake();
    };
    const motion = animate(scene, surface, "thumb", (now, dt3) => {
      const frame = machine.advance(dt3, now);
      thumb.style.translate = `${frame.offset}px 0`;
      lift(thumb, frame.progress);
      toggle.toggleAttribute("data-mg-on", frame.on);
      return { shapes: er(surface.size, frame, false, "switch"), moving: frame.moving };
    });
    const sync = () => {
      machine.setChecked(checked());
      rest();
      motion.wake();
    };
    const stopPress = onPress(toggle, {
      down: (event) => {
        if (toggle.matches(".disabled, [aria-disabled='true']")) return false;
        measure();
        machine.press(pointIn(event, track).x, performance.now());
        motion.wake();
        return true;
      },
      move: (event) => {
        machine.drag(pointIn(event, track).x);
        motion.wake();
      },
      up: (_event, commit) => {
        const result = machine.release(commit, performance.now());
        motion.wake();
        if (result === null) return;
        swallowClick();
        if (result !== checked()) toggle.click();
        setTimeout(sync, 600);
      }
    });
    const changes = new MutationObserver(sync);
    changes.observe(toggle, { attributes: true, attributeFilter: ["aria-checked", "class"] });
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    measure();
    return () => {
      stopPress();
      changes.disconnect();
      resize.disconnect();
      motion.stop();
      surface.remove();
      thumb.remove();
      toggle.removeAttribute("data-mg-on");
    };
  }
  var LEVEL_INSET = 2;
  function glassLevel(scene, surface) {
    const el = surface.element;
    const level = () => Number(el.dataset.mgLevel) || 0;
    const at3 = p(level());
    const motion = animate(scene, surface, "level", (_now, dt3) => {
      const moving = v(at3, dt3);
      const { width, height } = surface.size;
      const tall = height - 2 * LEVEL_INSET;
      const rect = { x: LEVEL_INSET, y: LEVEL_INSET, width: Math.max(tall, at3.value * width - 2 * LEVEL_INSET), height: tall };
      return { shapes: [{ role: "pill", rect, radii: at2(tall / 2), lift: 0, magnify: 1, alpha: 1, merge: 0, tint: LEVEL_TINT, light: 0 }], moving };
    });
    const changes = new MutationObserver(() => {
      if (el.matches(":active") || prefersReducedMotion.matches) g(at3, level());
      else h(at3, level(), LEVEL_SPRING);
      motion.wake();
    });
    changes.observe(el, { attributes: true, attributeFilter: ["data-mg-level"] });
    const resize = new ResizeObserver(motion.wake);
    resize.observe(el);
    return () => {
      changes.disconnect();
      resize.disconnect();
      motion.stop();
    };
  }
  function glassSlider(scene, slider, thumbSelector) {
    const thumb = slider.querySelector(thumbSelector);
    if (!thumb) return;
    const surface = addThumb(scene, thumb);
    const machine = nr(motionOptions);
    const motion = animate(scene, surface, "thumb", (now, dt3) => {
      const frame = machine.advance(dt3, now, rectIn(thumb, slider).x);
      lift(thumb, frame.progress);
      return { shapes: er(surface.size, frame, false, "slider"), moving: frame.moving || machine.pressed };
    });
    const stopPress = onPress(slider, {
      down: () => {
        machine.press(performance.now());
        motion.wake();
        return true;
      },
      move: motion.wake,
      up: () => {
        machine.release(performance.now());
        motion.wake();
      }
    });
    return () => {
      stopPress();
      motion.stop();
      lift(thumb, 0);
      surface.remove();
    };
  }

  // src/plugins/glass-engine/menu.ts
  var RADIUS = 32;
  var body = (rect, radius, merge) => {
    const r3 = Math.min(radius, rect.width / 2, rect.height / 2);
    return { role: "body", rect, radii: [r3, r3, r3, r3], lift: 0, magnify: 1, alpha: 1, merge, tint: null, light: 0 };
  };
  function morphing(scene, surface, still) {
    const el = surface.element;
    const clip = el.querySelector(".mg-menu-clip");
    const face = el.querySelector(".mg-menu-face");
    if (!(clip instanceof HTMLElement) || !(face instanceof HTMLElement)) return;
    const trigger = document.querySelector("[data-mg-open]");
    const [x3, y3, width, height] = (el.dataset.from ?? "").split(" ").map(Number);
    const button = { x: x3, y: y3, width, height };
    const panel = { x: 0, y: 0, width: el.offsetWidth, height: el.offsetHeight };
    const listbox = Boolean(el.querySelector('[role="listbox"]'));
    const side = el.dataset.side === "top" ? "top" : "bottom";
    const reach = Math.max(0, -x3, -y3, x3 + width - panel.width, y3 + height - panel.height);
    surface.update({ overhang: Math.ceil(reach + Math.min(width, height) * 0.45 + 12) });
    const morph = ue();
    let opening = true;
    let started = false;
    const draw = () => {
      const f3 = pe(morph, { panel, button, seedless: false, listbox, side, radius: RADIUS });
      const place = () => {
        const rest = f3.grown >= 0.998 && opening;
        clip.style.clipPath = rest ? "" : `inset(${f3.panel.y}px ${panel.width - f3.panel.x - f3.panel.width}px ${panel.height - f3.panel.y - f3.panel.height}px ${f3.panel.x}px round ${f3.corner}px)`;
        const settled = Math.abs(f3.contentScale - 1) < 5e-4 && Math.abs(f3.shift.x) < 0.05 && Math.abs(f3.shift.y) < 0.05;
        face.style.transformOrigin = settled ? "" : f3.anchorRest;
        face.style.transform = settled ? "" : `translate(${f3.shift.x}px, ${f3.shift.y}px) scale(${f3.contentScale})`;
        face.style.opacity = f3.contentAlpha >= 0.999 ? "" : String(f3.contentAlpha);
      };
      const shapes = [body(f3.panel, f3.corner, f3.merge)];
      if (f3.buttonScale > 0.01) shapes.push(body(f3.button, Infinity, f3.merge));
      return { shapes, place };
    };
    draw().place();
    const motion = animate(scene, surface, "morph", (_now, dt3) => {
      if (!el.hasAttribute("data-lg-entered")) return { ...draw(), moving: true };
      if (!started) {
        started = true;
        trigger?.setAttribute("data-mg-swollen", "");
        de(morph, opening, still());
      }
      const moving = fe(morph, dt3);
      const frame = draw();
      const back = !opening && morph.open.value <= 6e-3 && Math.abs(1 - morph.trigger.value) < 0.012;
      if (!opening && (back || !moving)) {
        trigger?.removeAttribute("data-mg-swollen");
        el.dispatchEvent(new Event("mg-closed"));
        return { shapes: [], moving: false };
      }
      return { ...frame, moving };
    });
    const closing = new MutationObserver(() => {
      if (!opening) return;
      opening = false;
      if (started) de(morph, false, still());
      motion.wake();
    });
    closing.observe(el, { attributes: true, attributeFilter: ["data-closing"] });
    return () => {
      closing.disconnect();
      motion.stop();
      trigger?.removeAttribute("data-mg-swollen");
    };
  }

  // src/plugins/glass-engine/components.ts
  var PLAYER = byClass("player-container");
  var MENUS = `${byClass("menu-container")}, ${byClass("context-menu")}, ${byClass("multiselect-menu")} > [role="listbox"]`;
  var any = (...names) => `:is(${names.map(byClass).join(", ")})`;
  var BUTTONS = [
    byClass("back-button-container"),
    // Title pages and Discover's preview
    `a${byClass("pill")}`,
    byClass("see-all-container"),
    byClass("step"),
    byClass("install-button"),
    // Selects: the trigger; its list is a menu
    byClass("multiselect-menu"),
    // Add-ons, settings, dialogs, sign-in
    any("add-button-container", "uninstall-button-container", "install-button-container", "share-button-container", "configure-button-container"),
    any("action-button", "form-button"),
    byClass("close-button-container"),
    // Glass Layout's own
    ".mg-button:not(.mg-bar *, .mg-sheet-close, .mg-person-back, .mg-hero-pick, [data-mg-glass])"
  ];
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var EXACT_BUTTONS = ["button", "value"];
  var PANELS = [byClass("modal-dialog-container"), byClass("toast-item-container"), ".mg-peek", ".mg-hover", ".mg-home-tray"];
  var PANEL_TINT = "var(--mg-glass-fill)";
  var FILM_TINT = "color-mix(in srgb, var(--ds-color-neutral-dark-2) 44%, transparent)";
  var PRESS_ROOM = 20;
  function ownTint(el) {
    const fill = getComputedStyle(el).backgroundColor;
    return /^rgb\(/.test(fill) ? fill : null;
  }
  function playerGlass(scene) {
    const live = /* @__PURE__ */ new Map();
    let due = false;
    const sync = () => {
      due = false;
      const shown = (el) => el.isConnected && el.getClientRects().length > 0;
      for (const [el, stop2] of live) {
        if (el.dataset.mgGlass && shown(el)) continue;
        stop2();
        live.delete(el);
      }
      for (const el of document.querySelectorAll("[data-mg-glass]")) {
        if (live.has(el) || !shown(el)) continue;
        const pressed = el.dataset.mgGlass === "orb" || el.dataset.mgGlass === "tile";
        const surface = scene.addSurface(el, {
          material: "clear",
          appearance: "dark",
          specular: true,
          // The pause screen has shaded its artwork already.
          ...el.closest(".mg-pause") && { adaptive: false },
          ...(el.dataset.mgGlass === "panel" || el.dataset.mgGlass === "tile") && { floating: true, tint: FILM_TINT },
          ...pressed && { overhang: PRESS_ROOM }
        });
        const release = pressed ? pressable(scene, surface) : el.dataset.mgGlass === "level" ? glassLevel(scene, surface) : () => {
        };
        live.set(el, () => {
          release();
          surface.remove();
        });
      }
    };
    const later = () => {
      if (due) return;
      due = true;
      requestAnimationFrame(sync);
    };
    const changes = new MutationObserver(later);
    changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-mg-glass", "data-mg-controls"] });
    window.addEventListener("resize", later);
    const film = (event) => scene.invalidate(event.detail);
    document.addEventListener("mg-film", film);
    sync();
    return () => {
      changes.disconnect();
      window.removeEventListener("resize", later);
      document.removeEventListener("mg-film", film);
      live.forEach((stop2) => stop2());
    };
  }
  function mountComponents(scene) {
    const stops = [];
    const taken = /* @__PURE__ */ new WeakSet();
    const add = (selector, options, behave) => {
      stops.push(
        watch(selector, (el) => {
          if (taken.has(el) || el.closest(PLAYER)) return;
          taken.add(el);
          const surface = scene.addSurface(el, options);
          const stop2 = behave?.(surface);
          return () => {
            stop2?.();
            surface.remove();
            taken.delete(el);
          };
        })
      );
    };
    add(".mg-tabs", { labelsInGlass: true }, (s4) => tabBar(scene, s4, ".mg-tab", 4));
    add(":is(.mg-bar .mg-round, .mg-sheet-close, .mg-person-back, .mg-hero-pick)", { overhang: PRESS_ROOM }, (s4) => pressable(scene, s4));
    add(".mg-menu", { floating: true, tint: PANEL_TINT }, (s4) => {
      const stops2 = [morphing(scene, s4, () => reducedMotion.matches), highlighted(scene, s4, ".mg-menu-item")];
      return () => stops2.forEach((stop2) => stop2?.());
    });
    add(".mg-palette", { floating: true, tint: PANEL_TINT }, (s4) => highlighted(scene, s4, null));
    for (const selector of PANELS) add(selector, { floating: true, tint: PANEL_TINT });
    add(".mg-segments", {}, (s4) => highlighted(scene, s4, ".mg-segment"));
    add(
      MENUS,
      { floating: true },
      (s4) => highlighted(scene, s4, `[role="option"], ${byClass("option-container")}, ${byClass("nav-menu-option-container")}, ${byClass("context-menu-option")}`)
    );
    add(`${byClass("group")}:has(> ${byClass("toggle-button")})`, {}, (s4) => highlighted(scene, s4, byClass("toggle-button")));
    const button = (el) => {
      if (taken.has(el) || el.closest(PLAYER)) return;
      taken.add(el);
      const stop2 = whileUsed(el, () => {
        const surface = scene.addSurface(el, { tint: ownTint(el), overhang: PRESS_ROOM });
        const release = pressable(scene, surface, MENUS);
        return () => {
          release();
          surface.remove();
        };
      });
      return () => {
        stop2();
        taken.delete(el);
      };
    };
    for (const selector of BUTTONS) stops.push(watch(selector, button));
    for (const name of EXACT_BUTTONS) {
      stops.push(
        watch(
          `${byClass(name)}${byClass("button-container")}`,
          (el) => hasClass(el, name) && !el.closest(byClass("multiselect-menu")) ? button(el) : void 0
        )
      );
    }
    stops.push(
      watch(byClass("toggle-container"), (el) => whileUsed(el, () => glassSwitch(scene, el))),
      watch(`[role="radiogroup"]${byClass("scale")}`, (el) => whileUsed(el, () => glassSlider(scene, el, byClass("thumb")))),
      watch(`${PLAYER} ${byClass("seek-bar-container")} ${byClass("slider-container")}`, (el) => whileUsed(el, () => glassSlider(scene, el, byClass("thumb"))))
    );
    stops.push(playerGlass(scene));
    return () => stops.forEach((stop2) => stop2());
  }

  // src/plugins/glass-engine/index.ts
  var SETTING_LIVE = "liveGlass";
  var reducedTransparency = matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more)");
  var appearance = () => document.documentElement.dataset.theme === "light" ? "light" : "dark";
  function start() {
    const scene = Tn({ root: document.body, material: "regular", appearance: appearance() });
    document.documentElement.dataset.mgLive = "";
    const unmount = mountComponents(scene);
    const theme = new MutationObserver(() => scene.configure({ material: "regular", appearance: appearance() }));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      delete document.documentElement.dataset.mgLive;
      theme.disconnect();
      unmount();
      scene.destroy();
    };
  }
  var enabled = true;
  var stop = null;
  function update() {
    const live = enabled && !reducedTransparency.matches;
    if (live) {
      stop ??= start();
    } else {
      stop?.();
      stop = null;
    }
  }
  function apply(setting) {
    enabled = setting !== false;
    update();
  }
  async function init() {
    await StremioEnhancedAPI.registerSettings([
      {
        key: SETTING_LIVE,
        type: "toggle",
        label: "Live glass",
        description: "Real refracting glass on the top bar, menus, dialogs and the control you are using (needs WebGL2). The theme's blur glass is used when off or unavailable.",
        defaultValue: true
      }
    ]);
    apply(await StremioEnhancedAPI.getSetting(SETTING_LIVE));
    StremioEnhancedAPI.onSettingsSaved((settings) => apply(settings?.[SETTING_LIVE]));
    reducedTransparency.addEventListener("change", update);
  }
  init().catch((err) => StremioEnhancedAPI.logger.error(`Glass Engine failed to start: ${err}`));
})();
