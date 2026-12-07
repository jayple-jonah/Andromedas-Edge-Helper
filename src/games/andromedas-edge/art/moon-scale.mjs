// Representative wooden moon only. Rulebook p5 placement/mask ~16.79 mm; community ~18 ±1 mm.
// Wood diameter 18 mm and thickness 3 mm remain provisional, not verified caliper measurements.
import {fixedView65,mmToWorld} from './physical-scale.mjs';
export const moonSample=Object.freeze({diameter:18,thickness:3,pad:.25});
export function moonMetrics(d=moonSample.diameter,h=moonSample.thickness){const {sin,cos}=fixedView65,pad=moonSample.pad;return {d,h,w:d+2*pad,frameH:d*sin+h*cos+2*pad,groundContactY:h*cos/2/(d*sin+h*cos+2*pad)};}
export function moonSampleWorld(){const m=moonMetrics();return {w:mmToWorld(m.w),h:mmToWorld(m.frameH),physicalWidth:mmToWorld(m.d),physicalDepth:mmToWorld(m.d),physicalHeight:mmToWorld(m.h),groundContactY:m.groundContactY,contactFootprint:[.43,.29]};}
