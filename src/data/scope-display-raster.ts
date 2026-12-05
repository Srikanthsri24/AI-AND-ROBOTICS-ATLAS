import type{ScopeCaptureState}from'./scope-capture-controller';
/** Authored 5×7 teaching glyphs. Plot/grid coordinates follow wearable_scope.ino.
 * A set bit is an illuminated pixel; row zero is the top of the actual OLED. */
const font:Record<string,string[]>={
 L:['10000','10000','10000','10000','10000','10000','11111'],I:['11111','00100','00100','00100','00100','00100','11111'],V:['10001','10001','10001','10001','10001','01010','00100'],E:['11111','10000','10000','11110','10000','10000','11111'],H:['10001','10001','10001','11111','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],D:['11110','10001','10001','10001','10001','10001','11110'],'2':['01110','10001','00001','00010','00100','01000','11111'],'4':['00010','00110','01010','10010','11111','00010','00010'],m:['00000','00000','11010','10101','10101','10101','10101'],s:['00000','00000','01111','10000','01110','00001','11110'],'/':['00001','00010','00010','00100','01000','01000','10000'],a:['00000','00000','01110','00001','01111','10001','01111'],p:['00000','00000','11110','10001','11110','10000','10000'],l:['01100','00100','00100','00100','00100','00100','01110'],e:['00000','00000','01110','10001','11111','10000','01111'],' ':Array(7).fill('00000'),
};
export function scopeDisplayHeader(s:Pick<ScopeCaptureState,'hold'|'hasFrame'|'lastIntervalUs'|'intervalUs'>){return(s.hold?'HOLD  ':'LIVE  ')+(s.hasFrame?s.lastIntervalUs:s.intervalUs)/1000+' ms/sample';}
export function scopeDisplayRaster(s:Pick<ScopeCaptureState,'hold'|'hasFrame'|'lastIntervalUs'|'intervalUs'|'pixels'>){const data=new Uint8Array(128*64),set=(x:number,y:number)=>{if(x>=0&&x<128&&y>=0&&y<64)data[y*128+x]=1;};
 for(const [i,ch]of[...scopeDisplayHeader(s)].entries())for(const[y,row]of(font[ch]??font[' ']).entries())for(let x=0;x<5;x++)if(row[x]==='1')set(i*6+x,y);
 for(let x=0;x<128;x+=16)for(let y=12;y<64;y+=4)set(x,y);for(let y=12;y<64;y+=17)for(let x=0;x<128;x+=4)set(x,y);
 if(s.hasFrame){if(s.pixels.length!==128||s.pixels.some(p=>!Number.isInteger(p)||p<12||p>63))throw new RangeError('OLED needs 128 completed ADC plot rows');for(let x=1;x<128;x++){let x0=x-1,y0=s.pixels[x-1];const x1=x,y1=s.pixels[x],dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let err=dx+dy;for(;;){set(x0,y0);if(x0===x1&&y0===y1)break;const e2=2*err;if(e2>=dy){err+=dy;x0+=sx;}if(e2<=dx){err+=dx;y0+=sy;}}}}
 return data;
}
/** Explicitly reverses rows for WebGL's bottom-origin data texture, keeping the
 * source raster top-origin and independent of browser unpack-flip behavior. */
export function scopeDisplayRgba(bits:Uint8Array,powered:boolean){if(bits.length!==8192)throw new RangeError('OLED raster must be 128 × 64');const rgba=new Uint8Array(8192*4);for(let y=0;y<64;y++)for(let x=0;x<128;x++){const i=((63-y)*128+x)*4,on=powered&&bits[y*128+x]!==0;rgba[i]=on?173:7;rgba[i+1]=on?234:15;rgba[i+2]=on?246:20;rgba[i+3]=255;}return rgba;}
