/** Share the approved Minecraft face with the author's *separate SVG documents*.
 *
 * Vite's outer-page @font-face never crosses an <object type="image/svg+xml">
 * document boundary. Illustrator references "Minecraft", which is not
 * installed on the player's machine; this is why Route/Devices text appeared
 * in a fallback face despite the main game shipping the correct WOFF2.
 *
 * Import the EXISTING font stylesheet as source text and copy ONLY its
 * @font-face rule into the already-loaded SVG document. No text, original
 * path, class, geometry or source artwork is modified.
 */
import universalFontCss from './pedalkin-universal-font.css?raw';

const SVG_NS='http://www.w3.org/2000/svg';
const STYLE_ID='pk-approved-minecraft-font';
const fontFace=universalFontCss.match(/@font-face\s*\{[^}]*\}/)?.[0]||'';
export function applyMinecraftFontToArtwork(svg:SVGSVGElement):boolean{
 if(svg.querySelector('#'+STYLE_ID))return true;
 if(!fontFace.includes('Pedalkin Minecraft')||
    !fontFace.includes('data:font/woff2;base64,'))return false;
 const doc=svg.ownerDocument;
 let defs=svg.querySelector<SVGDefsElement>('defs');
 if(!defs){
  defs=doc.createElementNS(SVG_NS,'defs');
  svg.insertBefore(defs,svg.firstChild);
 }
 const style=doc.createElementNS(SVG_NS,'style');
 style.setAttribute('id',STYLE_ID);
 style.textContent=fontFace+'\n'+
  'text, tspan {font-family:"Pedalkin Minecraft",monospace !important;font-weight:700 !important;}';
 defs.appendChild(style);
 // Font loading is asynchronous; the embedded face paints automatically when
 // ready. Do not block SVG load or input hitboxes on the font download.
 return true;
}
