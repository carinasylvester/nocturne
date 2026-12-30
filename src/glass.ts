// All coordinates use campaign pixels with the bottle body centered at the origin.
export const vertexShader = `
varying vec3 local, world, N, face;
void main(){
  local=position;
  face=normal;
  N=normalMatrix*normal;
  vec4 p=modelMatrix*vec4(position,1.);
  world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const common = `
uniform sampler2D photo, plate;
uniform vec2 center, size;
uniform float angle, extent, kind;
varying vec3 local, world, N, face;
vec2 coord(vec2 p){return (center+vec2(p.x,-p.y))/vec2(1672.,941.);}
vec3 source(vec2 p){return texture2D(photo,coord(p),-.55).rgb;}
`;
export const background =
  common +
  `
void main(){
 vec2 p=world.xy;
 vec2 d=abs(p)-size*.5;
 float coverage=(1.-smoothstep(6.,44.,d.x))*(1.-smoothstep(4.,28.,d.y));
 // Preserve the photographed, rotationally symmetric cap and collar.
 float neck=smoothstep(.153,.19,abs(p.x)/size.x);
 float above=p.y-size.y*.5;
 coverage*=mix(1.-smoothstep(-2.,1.,above),1.-smoothstep(6.,18.,above),neck);
 if(kind>2.5 && p.y<0.)coverage=(1.-smoothstep(6.,55.,d.x))*(1.-smoothstep(74.,99.,d.y));
 vec3 base=texture2D(plate,coord(p)).rgb;
 float contact=exp(-pow(abs(p.x)/(extent*.89),4.)-pow(abs(p.y+size.y*.49)/14.,2.));
 base*=1.-contact*.78;
 if(kind>2.5&&p.y<-size.y*.5){
  float v=-p.y-size.y*.5;
  float u=(p.x+sin(v*.32)*2.)/extent;
  base=mix(base,source(vec2(u*.5*size.x,p.y)),.75*(1.-smoothstep(.91,1.,abs(u)))*exp(-v*.018));
 }
 gl_FragColor=vec4(base,coverage);
}`;
export const glass =
  common +
  `
// Reconstruct unprinted glass between the rows of foil on the reverse and sides.
vec3 clearGlass(vec2 uv){
 float y=uv.y;
 vec3 c=source(uv*size);
 float region=(1.-smoothstep(.335,.35,abs(uv.x)))*smoothstep(-.11,-.084,y)*(1.-smoothstep(.203,.22,y));
 vec3 a=source(vec2(uv.x,.222)*size);
 vec3 b=source(vec2(uv.x,-.115)*size);
 return mix(c,mix(b,a,smoothstep(-.115,.222,y)),region);
}
void main(){
 vec3 n=normalize(N);
 vec3 f=normalize(face);
 float turn=abs(sin(angle));
 float x=world.x/extent;
 float y=local.y/size.y;
 float u=local.x/size.x;
 float side=-local.z/size.x/.55*sign(f.x);
 float rim=pow(1.-max(n.z,0.),3.);
 float edge=smoothstep(.12,.87,abs(f.x));
 vec2 uv=vec2(x*.5,y);
 vec3 envelope=clearGlass(uv);
 vec3 front=f.z>0.?source(vec2(u,y)*size):clearGlass(vec2(-u,y));
 vec3 flank=clearGlass(vec2(side,y));
 vec3 c=mix(front,flank,edge);
 float profile=smoothstep(.82,1.,turn);
 c=mix(c,envelope,profile*.8);
 // Retain the lensing at the silhouette and in the heavy glass foot.
 float outside=smoothstep(.81,.98,abs(x));
 float foot=1.-smoothstep(-.46,-.295,y);
 float shoulder=smoothstep(.39,.5,y);
 c=mix(c,envelope,max(outside,max(shoulder,foot*.79))*smoothstep(0.,.35,turn));
 vec3 light=kind>2.5?vec3(.78,.9,1.):vec3(1.,.81,.51);
 vec3 reflected=reflect(vec3(0.,0.,-1.),n);
 float r=reflected.x+.075*x+.03*sin(y*6.);
 float strip=exp(-abs(r-.72)*80.)+.48*exp(-abs(r+.83)*30.);
 float soft=exp(-abs(r+.58)*7.);
 float bevel=abs(f.x*f.z)*2.;
 vec3 scene=texture2D(plate,coord(world.xy+reflected.xy*105.)).rgb;
 c*=1.-turn*(.15*edge+.16*bevel);
 c+=turn*(light*(strip*.61+soft*.13+rim*.32)+scene*(.09+.23*bevel));
 c+=light*pow(max(0.,1.-abs(r-.72)*7.),5.)*turn*.34;
 gl_FragColor=vec4(c,1.);
}`;
