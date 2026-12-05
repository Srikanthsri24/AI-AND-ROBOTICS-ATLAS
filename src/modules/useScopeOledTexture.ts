import{useEffect,useMemo}from'react';
import{DataTexture,RGBAFormat,UnsignedByteType,NearestFilter,SRGBColorSpace}from'three';
import type{ScopeCaptureState}from'../data/scope-capture-controller';
import{scopeDisplayRaster,scopeDisplayRgba}from'../data/scope-display-raster';
/** One texture/buffer owner through capture/HOLD updates, with crisp native pixels. */
export default function useScopeOledTexture(frame:ScopeCaptureState,powered:boolean){const texture=useMemo(()=>{const t=new DataTexture(new Uint8Array(8192*4),128,64,RGBAFormat,UnsignedByteType);t.magFilter=NearestFilter;t.minFilter=NearestFilter;t.generateMipmaps=false;t.colorSpace=SRGBColorSpace;t.flipY=false;return t;},[]);useEffect(()=>{(texture.image.data as Uint8Array).set(scopeDisplayRgba(scopeDisplayRaster(frame),powered));texture.needsUpdate=true;},[texture,frame,powered]);useEffect(()=>()=>texture.dispose(),[texture]);return texture;}
