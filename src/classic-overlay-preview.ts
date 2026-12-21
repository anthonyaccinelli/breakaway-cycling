/** Classic design-system overlay only. Survival and Pedalborn untouched. */
export const CLASSIC_DESIGN_OVERLAY_CSS=String.raw`
body.classic-design-overlay {
 --dp-color-ground:#0a1c1e;--dp-color-panel:#0f2629;--dp-color-rule:#23464b;
 --dp-color-ink:#f1f5f9;--dp-color-ink-secondary:#a9bec1;
 --dp-color-accent:#00e5a3;--dp-color-field:#0c2225;
 background:#0a1c1e!important;color:#f1f5f9!important;
 font-family:"Instrument Sans",sans-serif!important;
}
body.classic-design-overlay #overlayContent:not(.survive-overlay) {
 background:#0a1c1e!important;color:#f1f5f9!important;
}
body.classic-design-overlay #overlayTop strong {
 color:#f1f5f9!important;font:750 11px/1 "Host Grotesk",sans-serif!important;
 letter-spacing:-.025em!important;
}
body.classic-design-overlay #overlayLabel{
 color:#a9bec1!important;font:500 10px/1.15 "Instrument Sans",sans-serif!important;
}
body.classic-design-overlay #overlayActions button,
body.classic-design-overlay #overlayZoomControls button {
 background:#132e32!important;color:#f1f5f9!important;
 border:1px solid #23464b!important;border-radius:6px!important;
 box-shadow:none!important;font:650 10px/1.1 "Instrument Sans",sans-serif!important;
}
body.classic-design-overlay #overlayActions button:hover{
 background:#0d3b38!important;color:#00e5a3!important;
}
body.classic-design-overlay #overlayZoomControls button.active{
 background:#00e5a3!important;color:#0a1c1e!important;border-color:#00e5a3!important;
}
body.classic-design-overlay #overlayContent:not(.survive-overlay) .tile{
 background:#0f2629!important;border:1px solid #23464b!important;
 border-radius:8px!important;box-shadow:0 2px 6px #0006!important;
 color:#f1f5f9!important;
}
body.classic-design-overlay #overlayContent:not(.survive-overlay) .tile b{
 color:#f1f5f9!important;font-family:"Host Grotesk",sans-serif!important;
 font-weight:750!important;letter-spacing:-.035em!important;
}
body.classic-design-overlay #overlayContent:not(.survive-overlay) .tile small{
 color:#a9bec1!important;font-family:"Instrument Sans",sans-serif!important;
 font-weight:600!important;
}
body.classic-design-overlay #overlayChart{
 background:#0c2225!important;border:1px solid #23464b!important;
 border-radius:9px!important;
}
body.classic-design-overlay #overlayChart svg{
 background:#0c2225!important;
}
body.classic-design-overlay .overlay-profile-grade {
 background:#0f2629!important;color:#f1f5f9!important;
 border:2px solid #00e5a3!important;border-radius:6px!important;
 box-shadow:0 2px 7px #0006!important;text-shadow:none!important;
}
body.classic-design-overlay .overlay-profile-grade .climb-hud-details{
 color:#a9bec1!important;text-shadow:none!important;
 font-family:"Instrument Sans",sans-serif!important;
}
body.classic-design-overlay #overlaySettings{
 background:#0f2629!important;color:#f1f5f9!important;
 border:1px solid #23464b!important;border-radius:9px!important;
 box-shadow:0 8px 20px #0006!important;
}
/* Pedalborn compact window proportions: 170px height × 80% available
   screen width (600–1600px). Keep the full original real telemetry layout:
   compact side readouts and a wide center elevation profile. */
body.classic-design-overlay:not(.expanded){
 padding:5px 9px 7px!important;
 overflow:hidden!important;
}
body.classic-design-overlay:not(.expanded) #overlayContent:not(.survive-overlay){
 display:grid!important;
 grid-template-columns:repeat(2,minmax(0,12%)) minmax(0,1fr) repeat(2,minmax(0,12%))!important;
 grid-template-rows:19px repeat(2,minmax(0,1fr))!important;
 gap:4px 7px!important;
 height:100%!important;
 min-height:0!important;
}
body.classic-design-overlay:not(.expanded) #overlayTop{
 grid-row:1!important;grid-column:1 / -1!important;
 display:flex!important;align-items:center!important;
 gap:8px!important;white-space:nowrap!important;
 min-width:0!important;
}
body.classic-design-overlay:not(.expanded) #overlayTop strong{
 flex:none!important;font-size:11px!important;
}
body.classic-design-overlay:not(.expanded) #overlayLabel{
 flex:1 1 auto!important;min-width:0!important;
 overflow:hidden!important;text-overflow:ellipsis!important;
 font-size:10px!important;
}
body.classic-design-overlay:not(.expanded) #overlayActions{
 gap:4px!important;flex:0 0 auto!important;
}
body.classic-design-overlay:not(.expanded) #overlayActions button{
 min-height:20px!important;padding:2px 5px!important;
 font-size:10px!important;line-height:1!important;
}
body.classic-design-overlay:not(.expanded) #overlayMetrics{
 display:contents!important;
}
body.classic-design-overlay:not(.expanded) #overlayContent:not(.survive-overlay) .tile{
 gap:2px!important;padding:3px 4px!important;
 min-height:0!important;min-width:0!important;
 align-items:center!important;justify-content:center!important;
 overflow:hidden!important;
}
body.classic-design-overlay:not(.expanded) #overlayContent:not(.survive-overlay) .tile b{
 font:750 clamp(13px,1.7vw,23px)/1.05 "Host Grotesk",sans-serif!important;
 letter-spacing:-.04em!important;max-width:100%!important;
 overflow:hidden!important;text-overflow:clip!important;
 font-variant-numeric:tabular-nums!important;white-space:nowrap!important;
}
body.classic-design-overlay:not(.expanded) #overlayContent:not(.survive-overlay) .tile small{
 font:600 clamp(9px,.75vw,11px)/1.1 "Instrument Sans",sans-serif!important;
 max-width:100%!important;
 white-space:nowrap!important;overflow:hidden!important;
 text-overflow:ellipsis!important;
}
body.classic-design-overlay:not(.expanded) #overlayContent:not(.survive-overlay) .tile[data-metric-key="elapsedTime"] b{
 font-size:clamp(12px,1.45vw,22px)!important;
}
body.classic-design-overlay:not(.expanded) #overlayChart{
 grid-column:3!important;grid-row:2 / span 2!important;
 min-width:0!important;min-height:0!important;
 overflow:hidden!important;position:relative!important;
 border-radius:8px!important;
}
body.classic-design-overlay:not(.expanded) #overlayChart .overlay-profile-graphic{
 width:100%!important;height:100%!important;min-height:0!important;
}
body.classic-design-overlay:not(.expanded) #overlayChart svg{
 width:100%!important;height:100%!important;display:block!important;
}
body.classic-design-overlay:not(.expanded) #overlayChart .overlay-profile-grade{
 top:6px!important;left:7px!important;
 padding:3px 5px!important;
 border:1px solid #00e5a3!important;
 background:#0f2629!important;color:#f1f5f9!important;
 border-radius:5px!important;box-shadow:none!important;
 font:750 clamp(12px,1.35vw,21px)/1.05 "Host Grotesk",sans-serif!important;
 letter-spacing:-.035em!important;
 max-width:calc(100% - 14px)!important;
}
body.classic-design-overlay:not(.expanded) #overlayChart .overlay-profile-grade .climb-hud-details{
 font:500 10px/1.1 "Instrument Sans",sans-serif!important;
 color:#a9bec1!important;
}
body.classic-design-overlay:not(.expanded) #overlayChart .overlay-profile-graphic{
 background:#0c2225!important;
}
@media(max-width:740px){
 body.classic-design-overlay:not(.expanded) #overlayActions{gap:2px!important}
 body.classic-design-overlay:not(.expanded) #overlayActions button{padding:2px 4px!important;font-size:9px!important}
 body.classic-design-overlay:not(.expanded) #overlayLabel{font-size:9px!important}
 body.classic-design-overlay:not(.expanded) #overlayTop strong{font-size:10px!important}
}

body.classic-design-overlay #overlayOpacity{accent-color:#00e5a3!important}
body.classic-design-overlay button:focus-visible{
 outline:2px solid #00e5a3!important;outline-offset:2px!important;
}
@media(prefers-reduced-motion:reduce){
 body.classic-design-overlay *{transition:none!important;animation:none!important}
}`;
