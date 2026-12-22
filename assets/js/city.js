// Draws the flight: dusk over Los Angeles, down to one lit window at USC, and in to the classroom where the workbench is.
// Plain WebGL2. Everything is computed on the visitor's GPU, so it moves at their screen's own speed.
import { buildCity, GROUND, FV } from './city-geo.js';
import { LIGHT_V, LIGHT_F } from './lights.js';

const T = 19 * Math.PI / 180, PH = 32 * Math.PI / 180, RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- the camera move ---------- */
// One shot, driven by progress 0 to 1. It holds at five stations, then flies down to the bench.
// progress, distance to the target, pitch, field of view, swing, where the target sits on screen (x, y), then the target (u, v, z)
export const STATION = [0, .08, .16, .24, .32];
const FLY = [[.46, 400, 9.5, 36, -3.2, .06, -.08, 0, 0, 0], [.62, 70, 19, 40, -1.2, .02, 0, 0, 0, 0], [.75, 15, 28, 42, 0, 0, .02, 0, 0, 0], [.84, 4.4, 32, 43, 0, 0, 0, 0, 0, 0], [.88, 2.7, 32, 43, 0, 0, 0, 0, 0, 0]];
const WIDE = [
  [0, 3420, 2.9, 25, 0, .10, -.46, 0, 0, 0],
  [.08, 2300, 4.2, 30, 5, .10, -.66, 40, -300, 60],
  [.16, 1250, 2.2, 38, -9, .16, -.66, 60, -520, 90],
  [.24, 1350, 30, 40, 9, .16, -.02, 60, -430, 60],
  [.32, 820, 8.5, 38, -4, -.12, -.70, 0, 0, 0],
];
const TALL = [
  [0, 3420, 2.9, 25, -11, .30, -.50, 0, 0, 0],
  [.08, 2300, 4.5, 28, 3, 0, -.30, 40, -300, 60],
  [.16, 1250, 2.5, 34, -7, 0, -.30, 60, -520, 90],
  [.24, 1350, 30, 34, 6, 0, -.05, 60, -430, 60],
  [.32, 820, 9, 34, -4, 0, -.25, 0, 0, 0],
];
const IN = .88, SHOT = [1920 / 1200, 1080 / 2160]; // the shapes of the two still pictures
function track(K, i, f = v => v) { // monotone cubic, so the camera never jerks or overshoots
  const x = K.map(k => k[0]), y = K.map(k => f(k[i])), n = x.length, d = [], m = [];
  for (let j = 0; j < n - 1; j++) d.push((y[j + 1] - y[j]) / (x[j + 1] - x[j]));
  m[0] = 0; m[n - 1] = d[n - 2];
  for (let j = 1; j < n - 1; j++) m[j] = d[j - 1] * d[j] <= 0 ? 0 : 2 * d[j - 1] * d[j] / (d[j - 1] + d[j]);
  return p => {
    let j = 0; while (j < n - 2 && p > x[j + 1]) j++;
    const h = x[j + 1] - x[j], t = clamp((p - x[j]) / h), t2 = t * t, t3 = t2 * t;
    return y[j] * (2 * t3 - 3 * t2 + 1) + m[j] * h * (t3 - 2 * t2 + t) + y[j + 1] * (3 * t2 - 2 * t3) + m[j + 1] * h * (t3 - t2);
  };
}
const shot = K => ({ dist: track(K, 1, Math.log), pitch: track(K, 2), fov: track(K, 3), yaw: track(K, 4), px: track(K, 5), py: track(K, 6), o: [track(K, 7), track(K, 8), track(K, 9)] });

/* ---------- shaders ---------- */
const COMMON = `#version 300 es
precision highp float;
#define SUN vec2(.309,-.951)
uniform mat4 M; uniform vec3 eye,showP,showC; uniform float time,haze,night,hdr;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.5);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7585+p.y*7.13);}
float fw(float v){return -230.+560.*smoothstep(600.,3600.,v)-130.*sin(v*.0021);}
vec3 sky(vec3 d){
  float s=max(dot(normalize(d.xy+1e-5),SUN),0.),k=max(d.z,0.)/.34;
  vec3 hor=mix(vec3(.17,.030,.055),vec3(2.3,.50,.050),pow(s,16.)),mid=mix(vec3(.050,.012,.070),vec3(.42,.040,.085),pow(s,11.)),top=vec3(.0040,.0055,.032);
  vec3 a=mix(hor,mid,smoothstep(0.,.30,k)); a=mix(a,top,smoothstep(.16,.86,k));
  vec3 b=mix(vec3(.040,.018,.040)+vec3(.11,.028,.018)*pow(s,9.),vec3(.0075,.0085,.032),smoothstep(0.,.42,k)); b=mix(b,vec3(.0016,.0028,.012),smoothstep(.25,1.1,k));
  return mix(a,b,night);
}
vec3 basin(vec3 d,float g){float ax=d.x/max(-d.y,.2);return sky(vec3(d.xy,.02))*mix(.34,.62,night)+vec3(.008,.007,.022)*(1.-night*.6)+vec3(.13,.056,.028)*exp(-ax*ax*7.)*g;} // the haze where the ground meets the mountains
vec3 air(vec3 c,vec3 P){
  vec3 r=P-eye; float L=length(r); vec3 d=r/L;
  float low=exp(-max(P.z,0.)/130.); // the marine layer sits in the basin
  float a=mix((1.-exp(-L/haze))*mix(.50,.36,night)*(.62+.6*low),1.,smoothstep(5200.,10500.,L)); vec3 f=basin(d,smoothstep(1500.,9000.,L));
  f+=showC*.0000008*exp(-dot(P-showP,P-showP)/260000.);
  return mix(c,f,clamp(a,0.,1.));
}
vec3 tone(vec3 c){c*=1.08;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 untone(vec3 v){v=pow(clamp(v,0.,.995),vec3(2.2));vec3 a=2.51-2.43*v,b=.03-.59*v,c=-.14*v;return (-b+sqrt(b*b-4.*a*c))/(2.*a)/1.08;}
vec3 fin(vec3 c){return hdr>.5?min(c,60.):tone(c);} // straight to the screen, or on to the bloom and tone pass
`;
const SKY_V = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,1.,1.);}`;
const NOISE = `
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n1(p);p=mat2(1.62,1.18,-1.18,1.62)*p+7.1;a*=.5;}return s;}`;
const RAY = `uniform vec4 view; uniform vec3 R,U,B; uniform vec2 pan; vec3 ray(){vec2 q=gl_FragCoord.xy/view.xy*2.-1.-pan;return normalize(R*q.x*view.z*view.w+U*q.y*view.w-B);}`;
const CLOUD_F = COMMON + NOISE + RAY + `
out vec4 o;
float dens(vec2 p,float w){ // long banks of cloud, combed out by the wind
  vec2 q=p*vec2(.52,.21)+vec2(time*.004,0.); float a=fbm(q*1.1+3.7),b=fbm(q*2.3+vec2(a*1.9,a*1.1)+11.),c=fbm(p*vec2(1.9,.62)+b*2.4+vec2(time*.006,2.));
  return smoothstep(.40-w,.86,a*.46+b*.36+c*.24);
}
void main(){
  vec3 d=ray(); float h=d.z,s=max(dot(normalize(d.xy),SUN),0.); vec3 c=sky(d); if(h<.004){o=vec4(c,1.);return;}
  vec2 p=d.xy/(h+.055)*vec2(1.,1.)*.92; float w=.05*(1.-night*.8),near=smoothstep(.012,.075,h);
  float k=dens(p,w); vec2 sd=SUN*.34; float k2=dens(p+sd,w);
  float lit=clamp((k-k2)*1.9+.36,0.,1.),thick=smoothstep(.1,.9,k); // the side toward the sun burns, the belly goes violet
  vec3 hot=mix(vec3(.30,.034,.070),vec3(3.0,.60,.085),pow(s,9.)),cool=mix(vec3(.020,.008,.036),vec3(.095,.014,.040),pow(s,3.));
  vec3 cl=mix(cool,hot,lit*lit*(1.1-h*1.3)); vec3 nc=vec3(.010,.009,.022)+vec3(.045,.020,.024)*exp(-h*9.);
  cl=mix(cl,nc,night); c=mix(c,cl,k*near*mix(.93,.55,night)*(1.-.30*thick*(1.-lit)));
  float g=acos(clamp(dot(d,normalize(vec3(SUN,-.03))),-1.,1.)); c+=(vec3(3.2,.80,.10)*exp(-g*11.)*.8+vec3(9.,3.6,.9)*exp(-g*46.))*(1.-night)*(1.-night); // where the sun went down
  o=vec4(c,k*near);
}`;
const SKY_F = COMMON + NOISE + RAY + `out vec4 o; uniform sampler2D clouds;
float ridge(float x,float s){float a=1.-abs(n1(vec2(x*6.,s))*2.-1.),b=1.-abs(n1(vec2(x*17.,s+3.))*2.-1.),c=1.-abs(n1(vec2(x*46.,s+8.))*2.-1.);return a*.52+b*.30+c*.14+n1(vec2(x*150.,s))*.04;}
void main(){
  vec3 d=ray(); vec4 cs=texture(clouds,gl_FragCoord.xy/view.xy); vec3 c=cs.rgb; float h=d.z;
  vec2 sp=vec2(d.x/ -d.y,h)*170.; vec2 si=floor(sp); float st=h1(si+3.); vec2 sc=fract(sp)-.5-vec2(h1(si+9.)-.5,h1(si+17.)-.5)*.7;
  float mag=smoothstep(.966,1.,st); c+=mix(vec3(1.,.82,.64),vec3(.66,.8,1.),h1(si+5.))*mag*mag*mag*6.*exp(-dot(sc,sc)*mix(260.,90.,mag))*smoothstep(.05,.22,h)*(.65+.35*sin(time*1.3+st*900.))*(1.-cs.a)*mix(.12,1.3,night);
  float a=d.x/max(-d.y,.2),e=fwidth(h)+.0004;
  float r1=.011+.030*ridge(a*.9+4.,2.)*smoothstep(-.9,.1,a+.35),r2=.004+.017*ridge(a*1.3,9.);
  c=mix(c,sky(vec3(d.xy,.03))*mix(.36,.5,night)+vec3(.012,.010,.034)*(1.-night*.7),smoothstep(r1+e,r1-e,h)*.90);
  c=mix(c,sky(vec3(d.xy,.02))*mix(.28,.42,night)+vec3(.010,.010,.026)*(1.-night*.7),smoothstep(r2+e,r2-e,h)*.97);
  c+=vec3(.20,.085,.045)*exp(-h*h*1400.)*exp(-a*a*7.)*mix(.5,.9,night); c=mix(c,basin(d,1.),smoothstep(.024,.0005,h));
  c+=showC*.0000010*exp(-pow(distance(d,normalize(showP-eye))*4.,2.))*smoothstep(0.,.07,h);
  c*=1.+(h1(gl_FragCoord.xy+fract(time)*61.)-.5)*.022; o=vec4(fin(c),1.);
}`;
const CITY_V = COMMON + `layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 q; layout(location=3) in vec4 c; layout(location=4) in vec4 x;
out vec3 P; out vec3 N; out vec2 Q; flat out vec4 C; flat out vec3 X;
void main(){
  P=p; float s=x.w/255.; if(s>0.){float g=sin(time*1.1+p.y*.07+p.x*.05)+.5*sin(time*2.3+p.x*.4);P.x+=s*s*g*.55;P.z+=s*s*s*sin(time*2.9+p.x*1.7+p.y)*.16;}
  N=n; Q=q; C=c; X=vec3(x.x,x.y/255.,x.z/255.); gl_Position=M*vec4(P,1.);
}`;
const CITY_F = COMMON + `in vec3 P; in vec3 N; in vec2 Q; flat in vec4 C; flat in vec3 X; out vec4 o; uniform float open;
vec3 lamp(float r){return r<.52?vec3(1.,.60,.27):r<.8?vec3(1.,.80,.54):vec3(.72,.86,1.);}
// Look through the glass into a small room behind it.
vec3 room(vec2 f,vec2 s,float dep,vec3 n,float id,vec3 L){
  vec3 rd=normalize(P-eye),t=vec3(n.y,-n.x,0.); vec3 r=vec3(dot(rd,t),rd.z,max(dot(rd,-n),.02)); vec2 a=f*s;
  float tx=((r.x>0.?s.x:0.)-a.x)/(abs(r.x)<1e-4?1e-4:r.x),ty=((r.y>0.?s.y:0.)-a.y)/(abs(r.y)<1e-4?1e-4:r.y),tz=dep/r.z,m=min(tx,min(ty,tz));
  vec3 h=vec3(a,0.)+r*m; vec3 wall=mix(vec3(.86,.74,.62),mix(vec3(.50,.60,.66),vec3(.72,.42,.34),step(.5,fract(id*13.))),step(.45,fract(id*7.)));
  vec3 c=wall; if(m==ty)c=r.y>0.?vec3(.95,.9,.84):vec3(.30,.20,.15); float l=.35+.9/(1.+dot(h-vec3(s*vec2(.5,.86),dep*.5),h-vec3(s*vec2(.5,.86),dep*.5))*.42);
  if(m==tz){vec2 k=h.xy/s;float pic=step(abs(k.x-.3-.4*fract(id*5.)),.11)*step(abs(k.y-.56),.13);c=mix(c,vec3(.2,.17,.22)+.3*vec3(fract(id*3.),fract(id*11.),fract(id*17.)),pic);
    float sofa=step(k.y,.27)*step(abs(k.x-.5),.34);c=mix(c,vec3(.16,.13,.17),sofa);}
  return c*L*l;
}
vec3 lit(vec3 a){
  float day=1.-night; vec3 k=vec3(1.9,.56,.16)*max(dot(N,normalize(vec3(.90,-.38,.12))),0.)*.75*day;
  vec3 s=(vec3(.050,.046,.115)*(.75+.25*N.z)+vec3(.030,.014,.036)*max(N.y,0.))*mix(1.,.30,night);
  vec3 g=showP-P; float gl=dot(g,g); vec3 show=showC*max(dot(N,g/sqrt(gl))*.8+.2,0.)/(gl+9000.);
  return a*(k+s+show+vec3(1.,.42,.13)*mix(.34,.55,night)*exp(-max(P.z-(${GROUND.toFixed(1)}),0.)/9.)*(1.-N.z*.85));
}
vec3 facade(){
  float sd=C.a; vec2 s=vec2(mix(2.7,4.4,fract(sd*7.3)),mix(3.5,4.2,fract(sd*3.1))),q=Q/s,id=floor(q),f=fract(q),w=fwidth(q); float px=max(w.x,w.y);
  vec2 m=vec2(mix(.07,.24,fract(sd*11.7)),mix(.15,.29,fract(sd*5.3))),a=smoothstep(m-w,m+w,f)*(1.-smoothstep(1.-m-w,1.-m+w,f));
  float win=mix(a.x*a.y,(1.-2.*m.x)*(1.-2.*m.y),smoothstep(.3,.9,px)),r=h1(id+floor(sd*255.)*3.7),row=h1(vec2(id.y,sd*97.)); r=mix(r,row,.42);
  float on=mix(step(r,X.z*.92+.04),X.z,smoothstep(.5,1.5,px)); float hue=h1(id*1.7+sd*41.),pw=mix(.45+1.3*h1(id*3.1+5.),1.,smoothstep(.5,1.5,px));
  vec3 L=mix(lamp(hue),vec3(1.,.68,.40),smoothstep(.5,1.5,px))*pw*.92; L*=L*.55+.5; L*=mix(1.15,2.1,night)*mix(1.,.58,smoothstep(.5,1.5,px))*mix(1.,.72+.9*step(.82,h1(id+sd*9.)),smoothstep(1.2,.4,px));
  if(px<.06&&on>.5)L=mix(room(f,s,4.6,N,hue,L)*.8,L,smoothstep(.03,.06,px));
  vec3 rf=reflect(normalize(P-eye),N); vec3 gl=sky(normalize(vec3(rf.xy,abs(rf.z)+.05)))*.42+vec3(.003,.004,.010); vec3 sq=normalize(showP-P); gl+=showC*.0000042*pow(max(dot(rf,sq),0.),24.);
  vec3 c=mix(lit(C.rgb),mix(gl,L,on),win); return c+C.rgb*C.rgb*X.y*(.22+.6*exp(-Q.y/22.));
}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float ln(float e,float h,float w){return smoothstep(h+w,h-w,e)*min(1.,(h*1.2)/max(w,.001));}
vec3 ground(){
  vec2 p=P.xy-vec2(0.,14.),B=vec2(112.,176.),g=p/B,c=floor(g),f=(fract(g)-.5)*B,e=B*.5-abs(f),w=fwidth(p)*.9+.02; w=min(w,vec2(60.));
  vec2 k=floor(p/vec2(17.,23.)),kf=fract(p/vec2(17.,23.)); float far=smoothstep(4.,16.,max(w.x,w.y)); float r=h1(k);
  vec2 tq=p/5.2; float tree=n2(tq)*.6+n2(tq*2.7)*.4; vec3 lot=mix(mix(vec3(.0035,.0055,.0065),vec3(.010,.010,.017),step(.62,r)*.8)*(.5+1.1*smoothstep(.35,.75,tree)),vec3(.0065,.0070,.0125),far);
  float st=max(ln(e.x,8.5,w.x),ln(e.y,8.5,w.y)); float big=max(ln(e.x,8.5,w.x)*step(h1(vec2(floor(g.x+.5),3.)),.3),ln(e.y,8.5,w.y)*step(h1(vec2(5.,floor(g.y+.5))),.34));
  vec2 l=vec2(fract(p.x/52.)-.5,fract(p.y/58.)-.5); float pool=mix(.45+.8*exp(-min(l.x*l.x*step(e.y,e.x)+l.y*l.y*step(e.x,e.y),1.)*18.),.82,far);
  vec3 a=lot+vec3(.30,.115,.030)*st*(.16+.62*big)*pool*pool*1.25;
  if(far<.5){float dash=step(.5,fract(max(p.x*step(e.y,e.x),p.y*step(e.x,e.y))/9.))*(ln(e.x,.12,w.x)+ln(e.y,.12,w.y));a+=vec3(.12,.09,.05)*dash*.5*(1.-far*2.);}
  float d=abs(P.x-fw(P.y)),wf=fwidth(P.x-fw(P.y))+.1,fr=smoothstep(27.+wf,27.-wf,d)*step(-900.,p.y); a=mix(a,vec3(.018,.014,.018)+vec3(.16,.062,.020)*exp(-d*d/420.)*.7,fr*.95);
  vec3 sg=showP-P; float sl=dot(sg,sg); a*=mix(1.15,1.75,night); return a+(vec3(.02)+a*.6)*showC*(sg.z/sqrt(sl))/(sl+9000.);
}
vec3 loft(){
  if(X.y<.5){ // brick
    vec2 b=Q/vec2(.23,.076); b.x+=.5*mod(floor(b.y),2.); vec2 w=fwidth(b),f=fract(b); float m=smoothstep(.0,.06+w.x,f.x)*smoothstep(.0,.16+w.y,f.y),fl=smoothstep(.25,.7,max(w.x,w.y));
    vec3 a=C.rgb*(.72+.5*mix(h1(floor(b)),.5,fl))*mix(mix(.62,1.,m),.9,fl); vec3 c=lit(a)*1.7;
    vec2 d=vec2(Q.x,Q.y-1.65); return c+a*vec3(1.,.55,.24)*(.30*exp(-dot(d,d)*.045)*open);
  }
  vec2 s=vec2(3.4,3.1),f=Q/s; float on=step(h1(vec2(C.a*71.,3.)),.62); vec3 L=lamp(C.a)*.85;
  vec3 rd=reflect(normalize(P-eye),N),gl=sky(normalize(vec3(rd.xy,abs(rd.z)+.04)))*.40+.004,c=mix(gl,room(f,s,5.2,N,C.a,L)*.62+gl*.10,on);
  vec2 k=f*vec2(4.,4.),w=fwidth(k),g=abs(fract(k-.5)-.5); float bar=max(smoothstep(.045+w.x,.045-w.x,g.x),smoothstep(.045+w.y,.045-w.y,g.y)); return mix(c,lit(vec3(.13,.12,.15)),bar*(1.-smoothstep(.3,.9,max(w.x,w.y))));
}
vec3 clay(){ // barrel tiles in rows
  vec2 t=Q/vec2(.26,.40),w=fwidth(t); float fl=smoothstep(.35,.9,max(w.x,w.y));
  float b=sin(fract(t.x)*3.1416),row=smoothstep(0.,.14+w.y,fract(t.y)),r=h1(floor(t));
  return lit(C.rgb*mix((.42+.62*b)*mix(.62,1.,row)*(.82+.36*r),.78,fl))*1.35;
}
vec3 turf(){ // lawn, or brick paving when X.y is set, with the lamps along the walk
  vec2 p=P.xy; vec3 a;
  if(X.y>.5){vec2 b=p/vec2(.24,.12);b.x+=.5*mod(floor(b.y),2.);vec2 w=fwidth(b),f=fract(b);float m=smoothstep(0.,.08+w.x,f.x)*smoothstep(0.,.16+w.y,f.y),fl=smoothstep(.3,.8,max(w.x,w.y));a=C.rgb*(.75+.4*mix(h1(floor(b)),.5,fl))*mix(mix(.55,1.,m),.85,fl);}
  else a=C.rgb*(.5+.8*(n2(p*.45)*.6+n2(p*1.7)*.4));
  float pool=0.; if(abs(p.x)<46.&&p.y>4.&&p.y<156.){vec2 d=vec2(abs(p.x)-5.6,mod(p.y-3.5,17.)-8.5);pool=exp(-dot(d,d)/26.);}
  float door=exp(-p.x*p.x/70.-max(p.y-${FV.toFixed(1)},0.)*.2)*step(p.y,40.);
  return lit(a)+a*vec3(1.,.62,.34)*(pool*2.2+door*.9);
}
void main(){
  int k=int(X.x+.5); vec3 c;
  if(k==1)c=facade(); else if(k==5)c=ground(); else if(k==6)c=clay(); else if(k==7)c=turf(); else if(k==4)c=C.rgb*C.rgb*X.y*mix(3.2,4.6,night); else if(k==3)c=loft();
  else if(k==2){float r=n2(P.xy*.9),r2=n2(P.xy*.16),r3=n2(P.xy*3.1);c=lit(mix(vec3(.16,.13,.12),vec3(.055,.065,.055),smoothstep(.35,.65,r*.5+r2*.5))*(.6+.8*r3))*1.1;}
  else c=lit(C.rgb)+C.rgb*C.rgb*X.y*(.75+.25*N.y)*mix(1.,.55,N.z);
  o=vec4(fin(air(c,P))+(hdr>.5?0.:(h1(gl_FragCoord.xy)-.5)/220.),1.);
}`;
const DOT_V = COMMON + `layout(location=0) in vec3 p; layout(location=1) in vec3 c; layout(location=2) in vec4 a; uniform float px,maxPt,glow,gain; out vec4 K;
void main(){
  vec3 P=p; float s=a.x,m=a.y,b=1.;
  if(m>1.5&&m<2.5){P.y=-900.+3250.*fract(a.z+time*a.w/3250.);P.x=fw(P.y)+p.x;b=smoothstep(2340.,2150.,P.y);}
  else if(m>3.5&&m<4.5)P.y=-900.+3000.*fract(a.z+time*a.w/3000.);
  else if(m>4.5&&m<5.5)P.x=-900.+1800.*fract(a.z+time*a.w/1800.);
  else if(m>6.5){float t=fract(a.z+time*.0085);P=vec3(1900.-3800.*t,-2300.+500.*a.z,560.-300.*t);b=.35+1.4*pow(max(sin(time*6.+a.z*9.),0.),24.);}
  if(m>.5&&m<1.5)b=.62+.38*sin(time*(1.+a.z*2.)+a.z*80.); if(m>2.5&&m<3.5)b=.25+.9*smoothstep(.2,.9,sin(time*1.9+a.z*6.3)); if(m>5.5&&m<6.5)b=glow;
  b*=1.-smoothstep(3000.,5500.,-P.y+a.z*700.); // the farthest lights thin out into the haze
  gl_Position=M*vec4(P,1.); float L=distance(P,eye),r=s*px/L; float lo=m>5.5&&m<6.5?7.:1.5; b*=exp(-L/(haze*2.2)); if(r<lo){b*=mix(1.,r/lo,.62);r=lo;}
  b*=1.-smoothstep(maxPt*.55,maxPt,r); gl_PointSize=min(r*2.,maxPt*2.); K=vec4(c*b*gain,1.); if(b<=.003||L<2.)gl_Position=vec4(2.,2.,2.,1.);
}`;
const DOT_F = `#version 300 es
precision mediump float; in vec4 K; out vec4 o; void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float i=exp(-r*13.)+.20*(1.-r)*(1.-r);o=vec4(K.rgb*i*.95+vec3(exp(-r*42.))*K.rgb*.5,0.);}`;
const ROOM_V = COMMON + `layout(location=0) in vec3 p; layout(location=1) in vec2 q; out vec3 P; out vec2 Q; void main(){P=p;Q=q;gl_Position=M*vec4(p,1.);}`;
const ROOM_F = COMMON + `in vec3 P; in vec2 Q; out vec4 o; uniform vec4 col; uniform sampler2D tex; uniform float mode,settle,dim,far;
// mode 0 wall, 1 bench surface, 2 a model, 4 glass, 5 steel
void main(){
  vec4 c=mode>1.5&&mode<2.5?texture(tex,Q)*col.a:vec4(col.rgb*col.a,col.a); if(c.a<.004)discard;
  if(mode>3.5&&mode<4.5){o=vec4(hdr>.5?untone(col.rgb)*col.a:c.rgb,c.a);return;}
  vec3 d=P-vec3(0.,-.1,1.25); float l=.50+.95/(1.+dot(d,d)*.42); vec3 w=mix(vec3(1.06,.80,.54),vec3(1.10,.78,.50)*.95,dim)*l;
  float flatK=settle; if(mode<.5){w*=.86;if(mode>.1){vec2 b=vec2(P.x/.17,0.);float i=floor(b.x);b.y=P.y/1.5+h1(vec2(i,2.));float g=min(fract(b.x),1.-fract(b.x))*.17;w*=.80+.34*h1(vec2(i,floor(b.y)))-.22*smoothstep(.007,.002,g);}}
  vec3 v=mix(c.rgb*w*far,c.rgb,flatK); if(hdr>.5)v=untone(v/max(c.a,.004))*c.a; o=vec4(v,c.a);
}`;

// Bloom: the bright parts, shrunk five or six times and added back, so light spreads the way it does in a lens
const POST = `#version 300 es
precision highp float; uniform sampler2D tex; uniform vec2 px; in vec2 uv; out vec4 o;
`;
const POST_V = `#version 300 es
out vec2 uv; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const DOWN_F = POST + `uniform float first; vec3 s(float x,float y){return texture(tex,uv+vec2(x,y)*px).rgb;} float w(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b))*first);}
void main(){vec3 a=s(0.,0.),b=s(-1.,-1.),c=s(1.,-1.),d=s(-1.,1.),e=s(1.,1.),f=s(-2.,0.),g=s(2.,0.),h=s(0.,-2.),i=s(0.,2.),j=s(-2.,-2.),k=s(2.,-2.),l=s(-2.,2.),m=s(2.,2.);
  vec3 g0=(b+c+d+e)*.25,g1=(j+f+h+a)*.25,g2=(h+k+a+g)*.25,g3=(f+a+l+i)*.25,g4=(a+g+i+m)*.25; float w0=.5*w(g0),w1=.125*w(g1),w2=.125*w(g2),w3=.125*w(g3),w4=.125*w(g4); o=vec4((g0*w0+g1*w1+g2*w2+g3*w3+g4*w4)/(w0+w1+w2+w3+w4),1.);}`;
const UP_F = POST + `uniform float k; vec3 s(float x,float y){return texture(tex,uv+vec2(x,y)*px).rgb;}
void main(){o=vec4((s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.))/16.*k,1.);}`;
const LENS_F = POST + `uniform sampler2D glow; uniform float time,bloom,shade;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.5);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7585+p.y*7.13);}
vec3 tone(vec3 c){c*=1.08;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
void main(){
  vec2 d=uv-.5; float r=dot(d,d); vec3 c=texture(tex,uv).rgb,g=texture(glow,uv).rgb; c=mix(c,g,.040*bloom)+g*.022*bloom;
  c*=mix(1.,smoothstep(1.05,.18,r*1.35),shade); // darker toward the corners
  o=vec4(tone(c)+(h1(gl_FragCoord.xy+fract(time)*71.)-.5)*(1.4/255.+shade*.010),1.);
}`;

// A soft dark patch behind each shape, so the towers behind it don't show through the lights
const DIM_V = COMMON + `uniform vec3 at,side; uniform vec2 size; out vec2 q; void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=M*vec4(at+side*q.x*size.x+vec3(0.,0.,q.y*size.y),1.);}`;
const DIM_F = `#version 300 es
precision highp float; in vec2 q; out vec4 o; uniform float k; void main(){vec2 d=max(abs(q)-.62,0.)/.38;float a=smoothstep(1.,0.,length(d));o=vec4(vec3(1.-k*a*a),1.);}`;
function program(gl, v, f) {
  const p = gl.createProgram(), s = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([t, src]) => { const h = gl.createShader(t); gl.shaderSource(h, src); gl.compileShader(h); gl.attachShader(p, h); return h; });
  gl.linkProgram(p);
  return { p, s, u: new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k))) }) };
}

/* the classroom's chalkboard, clock and pennant, drawn once */
function paintRoom(texture) {
  const pad = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d'); draw(x, w, h); return texture(c); };
  const chalk = (x, w, h) => { // rough it up the way chalk sits on a board
    const d = x.getImageData(0, 0, w, h), p = d.data; let s = 9;
    for (let i = 0; i < p.length; i += 4) { s = (s * 16807) % 2147483647; const r = s / 2147483647; if (p[i] > 90) { const k = .55 + .45 * r; p[i] = 38 + (p[i] - 38) * k; p[i + 1] = 56 + (p[i + 1] - 56) * k; p[i + 2] = 46 + (p[i + 2] - 46) * k; } }
    x.putImageData(d, 0, 0);
  };
  return {
    board: pad(1024, 342, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2A4034'); g.addColorStop(1, '#1F3329'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,.035)'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(80 + i * 112, 120 + (i % 3) * 60, 120, 34, -.12, 0, 7); x.fill(); } // old erasing
      x.strokeStyle = x.fillStyle = 'rgba(238,240,228,.92)'; x.lineWidth = 3; x.lineCap = 'round';
      x.beginPath(); x.moveTo(60, 50); x.lineTo(60, 290); x.lineTo(330, 290); x.stroke(); // a scatter plot and its fitted line
      for (const [u, v] of [[92, 262], [110, 240], [128, 252], [150, 222], [168, 230], [184, 200], [204, 210], [222, 176], [240, 186], [258, 150], [276, 160], [296, 124], [312, 132], [140, 236], [232, 196]]) { x.beginPath(); x.arc(u, v, 4.5, 0, 7); x.fill(); }
      x.lineWidth = 3.5; x.beginPath(); x.moveTo(78, 272); x.lineTo(324, 112); x.stroke();
      x.font = '500 30px "Instrument Sans", sans-serif'; x.fillText('ŷ = β₀ + β₁x', 120, 84);
      x.font = '600 34px "Instrument Sans", sans-serif'; x.fillText('Gradient descent', 392, 76); x.lineWidth = 2.5; x.beginPath(); x.moveTo(392, 88); x.lineTo(640, 86); x.stroke();
      x.font = '500 30px "Instrument Sans", sans-serif'; x.fillText('θ ← θ − α ∇J(θ)', 392, 146); x.fillText('J(θ) = ½m Σ (h(xᵢ) − yᵢ)²', 392, 206); x.fillText('α = 0.01', 392, 266);
      const L = [[730, [110, 190, 270]], [830, [80, 150, 220, 290]], [930, [150, 230]]]; x.lineWidth = 1.6; // a small network
      for (let i = 0; i < 2; i++) for (const a of L[i][1]) for (const b of L[i + 1][1]) { x.beginPath(); x.moveTo(L[i][0], a); x.lineTo(L[i + 1][0], b); x.stroke(); }
      x.lineWidth = 3; for (const [u, vs] of L) for (const v of vs) { x.fillStyle = '#24392E'; x.beginPath(); x.arc(u, v, 15, 0, 7); x.fill(); x.stroke(); }
      x.fillStyle = 'rgba(255,170,160,.9)'; x.font = '600 26px "Instrument Sans", sans-serif'; x.fillText('Fight On!', 860, 40);
      chalk(x, w, h);
    }),
    clock: pad(128, 128, x => {
      x.fillStyle = '#2A2626'; x.beginPath(); x.arc(64, 64, 63, 0, 7); x.fill(); x.fillStyle = '#F4F1EA'; x.beginPath(); x.arc(64, 64, 55, 0, 7); x.fill();
      x.strokeStyle = '#2A2626'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; x.lineWidth = i % 3 ? 2 : 4; x.beginPath(); x.moveTo(64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44); x.lineTo(64 + Math.sin(a) * 52, 64 - Math.cos(a) * 52); x.stroke(); }
      const hand = (a, l, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + Math.sin(a) * l, 64 - Math.cos(a) * l); x.stroke(); };
      hand(6.67 / 12 * 2 * Math.PI, 28, 5); hand(40 / 60 * 2 * Math.PI, 42, 3); x.strokeStyle = '#B8281A'; hand(.4, 46, 1.5);
    }),
    pennant: pad(256, 104, x => {
      x.fillStyle = '#990000'; x.beginPath(); x.moveTo(10, 2); x.lineTo(252, 52); x.lineTo(10, 102); x.closePath(); x.fill();
      x.fillStyle = '#FFCC00'; x.fillRect(0, 0, 10, 104); x.font = '700 40px "Special Gothic Expanded One", "Instrument Sans", sans-serif'; x.fillText('USC', 26, 66);
    }),
  };
}

// Where each shape hangs, seen from its station: which shape, where on screen (x, y), its height, the widest it may be, how far off, a slight turn, and the color it throws on the city
const HANG = {
  wide: [[1, .50, .42, .66, .78, 3300, -.18, [.55, .72, 1.3]], [2, .44, .16, 1.26, .8, 1500, -.34, [.5, .95, .9]], [3, .44, .05, 1.34, .82, 1500, .30, [.7, .75, 1.35]], [4, .43, -.02, 1.38, .82, 1000, -.12, [.30, .48, 1.6]], [5, .46, .27, .90, .84, 900, -.20, [.75, .7, 1.1]]],
  tall: [[1, .02, .47, .62, 1.62, 3300, -.12, [.55, .72, 1.3]], [2, 0, .40, .74, 1.4, 1500, -.30, [.5, .95, .9]], [3, 0, .40, .76, 1.5, 1500, .26, [.7, .75, 1.35]], [4, 0, .42, .70, 1.6, 1050, -.10, [.30, .48, 1.6]], [5, 0, .42, .56, 1.66, 900, -.14, [.75, .7, 1.1]]],
};

export async function createCity(canvas, { narrow, small, bench, geo, lights }) {
  const gl = canvas.getContext('webgl2');
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const prog = { cloud: program(gl, SKY_V, CLOUD_F), sky: program(gl, SKY_V, SKY_F), city: program(gl, CITY_V, CITY_F), dots: program(gl, DOT_V, DOT_F), dim: program(gl, DIM_V, DIM_F), show: program(gl, LIGHT_V(COMMON), LIGHT_F), room: program(gl, ROOM_V, ROOM_F), down: program(gl, POST_V, DOWN_F), up: program(gl, POST_V, UP_F), lens: program(gl, POST_V, LENS_F) };
  [geo, lights] = await Promise.all([geo || buildCity({ narrow, small }), lights]);
  if (par) while (Object.values(prog).some(o => !gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 16));
  for (const [k, o] of Object.entries(prog)) if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { console.warn('city', k, gl.getProgramInfoLog(o.p), ...o.s.map(h => gl.getShaderInfoLog(h))); return null; }
  const paths = [WIDE, TALL].map(K => shot([...K, ...FLY]));

  const vao = (data, attrs, idx) => {
    const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [loc, size, type, norm, stride, off] of attrs) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, stride, off); }
    if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
    gl.bindVertexArray(null); return { a, b };
  };
  const F = gl.FLOAT, city = vao(geo.verts, [[0, 3, F, false, 32, 0], [1, 3, gl.BYTE, true, 32, 12], [2, 2, F, false, 32, 16], [3, 4, gl.UNSIGNED_BYTE, true, 32, 24], [4, 4, gl.UNSIGNED_BYTE, false, 32, 28]], geo.idx);
  const dots = vao(geo.points, [[0, 3, F, false, 40, 0], [1, 3, F, false, 40, 12], [2, 4, F, false, 40, 24]]), nDots = geo.points.length / 10, nIdx = geo.idx.length;
  const roomBuf = vao(new Float32Array(30), [[0, 3, F, false, 20, 0], [1, 2, F, false, 20, 12]]), maxPt = Math.min(110, gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] / 2);

  /* the light show: one buffer that holds every shape, read twice, for where each light is coming from and going to */
  const showVao = gl.createVertexArray(), showBuf = gl.createBuffer(), rndBuf = gl.createBuffer();
  gl.bindVertexArray(showVao); gl.bindBuffer(gl.ARRAY_BUFFER, rndBuf); gl.bufferData(gl.ARRAY_BUFFER, lights.rnd, gl.STATIC_DRAW); gl.vertexAttribPointer(4, 4, F, false, 16, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, showBuf); gl.bufferData(gl.ARRAY_BUFFER, lights.buf, gl.STATIC_DRAW); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  let reading = '';
  const readShapes = (a, b) => { if (reading === a + ' ' + b) return; reading = a + ' ' + b; gl.bindBuffer(gl.ARRAY_BUFFER, showBuf); [a, b].forEach((k, i) => { const o = k * lights.N * lights.stride; gl.vertexAttribPointer(i * 2, 4, F, false, lights.stride, o); gl.vertexAttribPointer(i * 2 + 1, 4, gl.UNSIGNED_BYTE, true, lights.stride, o + 16); }); };

  /* where a frame is drawn before it reaches the screen */
  const empty = gl.createVertexArray(); let RT = null;
  const target = (w, h, fmt = gl.RGBA16F, type = gl.HALF_FLOAT) => { const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  function targets(W, H) {
    if (RT?.W === W && RT.H === H) return RT;
    if (RT) { for (const x of [RT.scene, RT.cloud, ...RT.mips]) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } gl.deleteFramebuffer(RT.ms); RT.rb.forEach(r => gl.deleteRenderbuffer(r)); }
    const n = Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0), ms = gl.createFramebuffer(), rb = [gl.RGBA16F, gl.DEPTH_COMPONENT24].map((fmt, i) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fmt, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, ms); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, r); return r; });
    const mips = []; for (let w = W >> 1, h = H >> 1; mips.length < 7 && Math.min(w, h) > 6; w >>= 1, h >>= 1) mips.push(target(w, h));
    return RT = { W, H, ms, rb, scene: target(W, H), cloud: target(Math.ceil(W / 3), Math.ceil(H / 3)), mips };
  }
  const full = (o, tex, w, h, to) => { gl.useProgram(o.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to); gl.viewport(0, 0, w, h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.t); gl.uniform1i(o.u.tex, 0); gl.uniform2f(o.u.px, 1 / tex.w, 1 / tex.h); };
  function lens(W, H, t, bloom, shade) {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, RT.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, RT.scene.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(empty); const M = RT.mips;
    if (bloom > 0) {
      M.forEach((m, i) => { full(prog.down, i ? M[i - 1] : RT.scene, m.w, m.h, m.f); gl.uniform1f(prog.down.u.first, i ? 0 : .35); gl.drawArrays(gl.TRIANGLES, 0, 3); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = M.length - 1; i > 0; i--) { full(prog.up, M[i], M[i - 1].w, M[i - 1].h, M[i - 1].f); gl.uniform1f(prog.up.u.k, .78); gl.drawArrays(gl.TRIANGLES, 0, 3); } gl.disable(gl.BLEND);
    }
    const o = prog.lens; full(o, RT.scene, W, H, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, M[0].t); gl.uniform1i(o.u.glow, 1); gl.uniform1f(o.u.time, t); gl.uniform1f(o.u.bloom, bloom); gl.uniform1f(o.u.shade, shade); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  }

  /* textures: the models exactly as the page draws them  */
  const texture = src => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  };
  const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].filter(r => r.type !== CSSRule.FONT_FACE_RULE && r.type !== CSSRule.KEYFRAMES_RULE).map(r => r.cssText).join('\n'); } catch { return ''; } }).join('\n');
  const cards = new Map(); let shadeKey = '';
  let face = null; // the web font as a data URL: images can't fetch one
  const font = () => face ||= (async () => { try { const r = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(c => [c, s.href]); } catch { return []; } }).find(([c]) => c.type === CSSRule.FONT_FACE_RULE && c.cssText.includes('Instrument')); const b = await (await fetch(new URL(/url\("?([^")]+)/.exec(r[0].cssText)[1], r[1]))).blob(); const u = await new Promise(k => { const f = new FileReader(); f.onload = () => k(f.result); f.readAsDataURL(b); }); return `@font-face{font-family:"Instrument Sans";font-weight:400 700;src:url(${u})}`; } catch { return ''; } })();
  async function paintCards() {
    const lights = document.documentElement.dataset.lights || 'on'; if (shadeKey === lights) return; shadeKey = lights;
    await Promise.all([...bench.querySelectorAll('.model')].map(async m => {
      const art = m.querySelector('svg'), s = art.cloneNode(true), [, , w, h] = art.getAttribute('viewBox').split(' ').map(Number), W = small ? 360 : 640, H = Math.round(W * h / w);
      s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', W); s.setAttribute('height', H); s.dataset.lights = lights; s.style.cssText = `width:${W}px;height:${H}px;overflow:hidden`;
      const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = css + (art.querySelector('text') ? await font() : ''); s.prepend(st);
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
      try { await img.decode(); } catch { return; }
      const c = Object.assign(document.createElement('canvas'), { width: W, height: H }); c.getContext('2d').drawImage(img, 0, 0, W, H);
      const old = cards.get(m); cards.set(m, texture(c)); if (old) gl.deleteTexture(old);
    }));
  }

  /* where the page's bench sits, so the camera can land on it exactly */
  let land = null, quads = [];
  const rgb = v => { const m = /^#(..)(..)(..)$/.exec(v.trim()); return m ? m.slice(1).map(x => parseInt(x, 16) / 255) : [1, 1, 1]; };
  function measure(frame) {
    const tall = getComputedStyle(bench.querySelector('.tall')).display !== 'none', svg = bench.querySelector(tall ? '.tall' : '.wide'), vb = svg.getAttribute('viewBox').split(' ').map(Number), box = svg.getBoundingClientRect(), cv = canvas.getBoundingClientRect(), fr = (frame || canvas).getBoundingClientRect(), st = { left: cv.left, top: fr.top, width: cv.width, height: cv.height }; // the bench as it will sit when its section reaches the top
    if (!box.width || !st.width) return;
    const w = tall ? 78 : 160, d = tall ? 34 : 62, rows = tall ? 3 : 1, ROW = 53, cx = (w / 2 * Math.cos(T) - d / 2 * Math.sin(T)), cy = (w / 2 * Math.sin(T) + d / 2 * Math.cos(T)) * Math.sin(PH) + (tall ? ROW : 0), ppm = box.width / vb[2] * 100;
    const X = box.left - st.left + (cx - vb[0]) / vb[2] * box.width, Y = box.top - st.top + (cy - vb[1]) / vb[3] * box.height;
    land = { S: ppm / (st.height / 2), px: X / st.width * 2 - 1, py: 1 - Y / st.height * 2 };
    const cs = getComputedStyle(document.documentElement), col = n => rgb(cs.getPropertyValue(n)), wall = col('--wall'); land.wall = wall; land.dim = document.documentElement.dataset.lights === 'off' ? 1 : 0;
    const K = (x, y, z, row = 0) => { const a = (x - w / 2) / 100, b = (y - d / 2) / 100; return [a * Math.cos(T) - b * Math.sin(T), a * Math.sin(T) + b * Math.cos(T), z / 100 - (tall ? (row - 1) * ROW / Math.cos(PH) / 100 : 0)]; };
    const q = [], add = (p, c, mode = 1, o = {}) => q.push({ p, c, mode, ...o });
    const slab = (x, y, z, ww, dd, h, t, f, s, row) => {
      add([K(x, y, z + h, row), K(x + ww, y, z + h, row), K(x + ww, y + dd, z + h, row), K(x, y + dd, z + h, row)], t);
      add([K(x, y + dd, z, row), K(x + ww, y + dd, z, row), K(x + ww, y + dd, z + h, row), K(x, y + dd, z + h, row)], f);
      add([K(x + ww, y + dd, z, row), K(x + ww, y, z, row), K(x + ww, y, z + h, row), K(x + ww, y + dd, z + h, row)], s);
    };
    const fl = tall ? -1.05 : -.62, bk = -3.1, sd = 5.2, up = 3.3, FI = FV - .35;
    add([[-sd, bk, fl], [sd, bk, fl], [sd, bk, up], [-sd, bk, up]], wall, 0);
    add([[-sd, bk, fl], [-sd, FI, fl], [-sd, FI, up], [-sd, bk, up]], wall, 0); add([[sd, FI, fl], [sd, bk, fl], [sd, bk, up], [sd, FI, up]], wall, 0);
    add([[-sd, FI, fl], [sd, FI, fl], [sd, bk, fl], [-sd, bk, fl]], wall, 0, { floor: [.66, .44, .29] }); add([[-sd, bk, up], [sd, bk, up], [sd, FI, up], [-sd, FI, up]], wall, 0);
    // what's in the room on the way in; it all clears as the camera settles
    const deco = { fade: 1 }, up1 = (u, z, w, h, c, v = bk + .03, m = 0) => add([[u, v, z], [u + w, v, z], [u + w, v, z + h], [u, v, z + h]], c, m, deco), flat = (u, v, w, d, c, z = fl + .004, m = 0) => add([[u, v + d, z], [u + w, v + d, z], [u + w, v, z], [u, v, z]], c, m, deco);
    const block = (u, v, w, d, z, h, c) => { flat(u, v, w, d, c.map(x => x * 1.12), z + h); up1(u, z, w, h, c, v + d); const s = u > 0 ? u : u + w; add([[s, v + d, z], [s, v, z], [s, v, z + h], [s, v + d, z + h]], c.map(x => x * .72), 0, deco); };
    const tex = (name, u0, u1, z0, z1, v = bk + .035) => q.push({ p: [[u0, v, z0], [u1, v, z0], [u1, v, z1], [u0, v, z1]], mode: 2, tex: name, fade: 1, uv: [0, 1, 1, 1, 1, 0, 0, 0] });
    up1(-2.56, .4, 5.12, 1.86, [.38, .26, .17]); tex('board', -2.44, 2.44, .5, 2.14); block(-2.5, bk, 5, .09, .42, .05, [.42, .30, .20]); // the chalkboard and its tray
    tex('clock', 3.3, 3.96, 2.3, 2.96); tex('pennant', -4.75, -3.15, 1.62, 2.26); // a clock at twenty to seven, and a pennant
    for (const s of [-1, 1]) for (const v of [-2.2, -.7, .8]) { const u = s > 0 ? 3.3 : -4.7; // desks down both walls, each with a chair
      block(u, v, 1.4, .62, fl + .72, .045, [.70, .55, .38]); for (const x of [u + .05, u + 1.31]) up1(x, fl, .04, .72, [.25, .24, .26], v + .58);
      const cu = u + .45; block(cu, v + .78, .5, .46, fl + .44, .04, [.20, .30, .52]); up1(cu, fl + .48, .5, .44, [.20, .30, .52], v + 1.22); for (const x of [cu + .03, cu + .43]) up1(x, fl, .035, .44, [.25, .24, .26], v + 1.2); }
    for (let i = 0; i < 9; i++) { const a = -1.15 + i * .29, L = .42 + (i % 3) * .1, x = 4.55, z = fl + .62; add([[x - .02, bk + .3, z], [x + .02, bk + .3, z], [x + Math.sin(a) * L + .03, bk + .3, z + Math.cos(a) * L * .9], [x + Math.sin(a) * L * .55 - .06 * Math.cos(a), bk + .3, z + Math.cos(a) * L * .6 + .06 * Math.sin(a)]], i % 2 ? [.27, .52, .32] : [.20, .42, .28], 0, deco); }
    block(4.36, bk + .14, .38, .32, fl, .62, [.70, .36, .24]); // a plant in the corner
    if (tall) for (const x of [1, 75]) add([K(x, 1, -166), K(x + 2, 1, -166), K(x + 2, 1, 0), K(x, 1, 0)], [.42, .30, .22], 0, deco);
    if (!tall) slab(3, 3, -60, w - 6, d - 6, 57, col('--pan-f'), col('--pan-f'), col('--pan-s'));
    for (let r = 0; r < rows; r++) slab(0, 0, -3, w, d, 3, col('--lam-t'), col('--lam-f'), col('--lam-s'), r);
    const ms = [...bench.querySelectorAll('.model')].sort((a, b) => a.style.zIndex - b.style.zIndex);
    for (const m of ms) {
      const b = m.querySelector('svg').getBoundingClientRect(), ly = parseFloat(m.style.getPropertyValue('--ly')) / 100, foot = (b.top - st.top + b.height * (ly - .08) - Y) / ppm; let best = 9, row = 0;
      for (let r = 0; r < rows; r++) { const e = foot - (tall ? (r - 1) * ROW / 100 : 0); if (Math.abs(e) < Math.abs(best)) { best = e; row = r; } }
      const v = best / Math.sin(PH), dep = v * Math.cos(PH) - (tall ? (row - 1) * ROW / 100 * Math.tan(PH) : 0), L = (b.left - st.left - X) / ppm, t = -(b.top - st.top - Y) / ppm, ww = b.width / ppm, hh = b.height / ppm;
      const at = (x, y) => [x, -Math.sin(PH) * y + Math.cos(PH) * dep, Math.cos(PH) * y + Math.sin(PH) * dep];
      q.push({ p: [at(L, t - hh), at(L + ww, t - hh), at(L + ww, t), at(L, t)], mode: 2, model: m, uv: [0, 1, 1, 1, 1, 0, 0, 0] });
    }
    quads = q;
  }

  const roomData = new Float32Array(20), order = [0, 1, 2, 3];
  function quad(p, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    order.forEach(i => { roomData.set(p[i], i * 5); roomData[i * 5 + 3] = uv[i * 2]; roomData[i * 5 + 4] = uv[i * 2 + 1]; });
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, roomData); gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
  }
  const m4 = new Float32Array(16); let look = null;
  const common = (o, t) => { gl.useProgram(o.p); gl.uniformMatrix4fv(o.u.M, false, m4); gl.uniform3f(o.u.eye, ...look.eye); gl.uniform3f(o.u.showP, ...look.showP); gl.uniform3f(o.u.showC, ...look.showC); gl.uniform1f(o.u.time, t); gl.uniform1f(o.u.haze, look.hz); gl.uniform1f(o.u.night, look.night); gl.uniform1f(o.u.hdr, look.hdr); };

  /* the camera at a moment in the shot */
  function camera(p, t, nx, ny, asp) {
    const slim = asp < 1, path = paths[+slim], away = smooth(STATION[4], .46, p), fit = Math.max(1, asp / SHOT[+slim]), k = mix(fit, 1, away), port = mix(+slim, clamp((1.15 - asp) / .6), away), e = smooth(IN, .985, p), D = Math.exp(path.dist(p)), wild = 1 - smooth(.42, .8, p), O = path.o.map(f => f(p));
    const yaw = (path.yaw(p) + (nx * 1.5 + Math.sin(t * .13) * .5) * wild) * RAD, pit = (path.pitch(p) + (ny * .5 + Math.sin(t * .1 + 1) * .12) * wild) * RAD;
    const fov = path.fov(p) * (1 + port * .5 * (1 - smooth(.2, .8, p))), f = 1 / Math.tan(fov * RAD / 2) * (1 - port * .34 * smooth(.6, .85, p)) * k, S = Math.exp(mix(Math.log(f / D), Math.log(land.S), e)), iD = (1 - e) / D;
    const px = mix(path.px(p) * mix(Math.max(1, SHOT[+slim] / asp), 1, away), land.px, e), py = mix((path.py(p) + .2) * k - .2, land.py, e);
    const cp = Math.cos(pit), sp = Math.sin(pit), cy = Math.cos(yaw), sy = Math.sin(yaw), B = [sy * cp, cy * cp, sp], R = [cy, -sy, 0], U = [R[1] * B[2] - R[2] * B[1], R[2] * B[0] - R[0] * B[2], R[0] * B[1] - R[1] * B[0]], eye = iD > 1e-5 ? B.map((v, i) => O[i] + v / iD) : B.map(v => v * 1e5);
    return { p, D, S, iD, f, px, py, B, R, U, O, eye, yaw, far: Math.hypot(...eye) };
  }
  /* where a shape hangs in the sky, so that it lands on the same part of the screen at its station whatever the window's shape */
  let hung = '', spots = [];
  function hangAll(asp) {
    const key = asp.toFixed(4); if (key === hung) return; hung = key;
    spots = HANG[asp < 1 ? 'tall' : 'wide'].map(([k, x, y, h, w, d, turn, c], i) => {
      const g = camera(STATION[i], 0, 0, 0, asp), n = lights.info[k], L = Math.min(h * d / g.f / n.size[1], w * d * asp / g.f / n.size[0]), dx = (x - g.px) * asp / g.f, dy = (y - g.py) / g.f;
      return { k, turn: turn + g.yaw, yaw: g.yaw, dim: [0, 0, .30, .28, .78, .55][k], c, size: L, at: g.eye.map((v, j) => v + (g.R[j] * dx + g.U[j] * dy - g.B[j]) * d), wide: n.size[0] * L, tall: n.size[1] * L };
    });
    spots.unshift({ k: 0, turn: 0, c: [0, 0, 0], size: 1, at: spots[0].at }); spots.push({ k: 6, turn: 0, c: [.07, .04, .016], size: 1, at: [0, 60, 90] });
  }

  /* one frame: progress through the shot, seconds, a small nudge from the pointer, and what the lights are doing */
  const NONE = new Float32Array(40);
  function draw(p, t, nx = 0, ny = 0, show = {}) {
    if (!land) return;
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, asp = W / H; hangAll(asp);
    const g = look = camera(p, t, nx, ny, asp), { D, S, iD, f, px, py, B, R, U, O, eye } = g, near0 = g.far;
    const outside = p < IN - .002, near = clamp(D * .03, .04, 12), dn = outside ? D - near : Math.min(2.6, iD > 0 ? 1 / iD - .05 : 2.6), df = outside ? -24000 : -9, wn = 1 - dn * iD, wf = 1 - df * iD, b = (-wn - wf) / (dn - df), a = -wn - b * dn;
    for (let i = 0; i < 3; i++) { m4[i * 4] = S / asp * R[i] - px * iD * B[i]; m4[i * 4 + 1] = S * U[i] - py * iD * B[i]; m4[i * 4 + 2] = b * B[i]; m4[i * 4 + 3] = -iD * B[i]; }
    [px, py, a, 1].forEach((v, r) => { m4[12 + r] = v - m4[r] * O[0] - m4[4 + r] * O[1] - m4[8 + r] * O[2]; });
    const { from = 0, to = 1, m = 0, m0 = m, sinceA = t, sinceB = sinceA, trail = NONE, burst = [0, 0, 0, 0], fade = 1, glow = fade } = show, sa = spots[from], sb = spots[to], em = m * m * (3 - 2 * m), air = smooth(15, 240, near0);
    look.hz = mix(4300, 7200, smooth(0, .4, p)); look.night = show.night ?? (.10 + .55 * smooth(0, .08, p) + .35 * smooth(.08, .2, p)); look.hdr = outside ? 1 : 0;
    look.showP = sa.at.map((v, i) => mix(v, sb.at[i], from ? em : 1)); look.showC = sa.c.map((v, i) => mix(v, sb.c[i], em) * 30000 * glow * (1 + 1.6 * Math.max(0, burst[3]) * Math.exp(-burst[2] * 3)));
    const open = smooth(.66, .79, p);
    if (outside) {
      targets(W, H); const o = prog.cloud, eyeOn = u => { gl.uniform3f(u.R, ...R); gl.uniform3f(u.U, ...U); gl.uniform3f(u.B, ...B); gl.uniform2f(u.pan, px, py); };
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(empty);
      if (p < .7) { gl.bindFramebuffer(gl.FRAMEBUFFER, RT.cloud.f); gl.viewport(0, 0, RT.cloud.w, RT.cloud.h); common(o, t); gl.uniform4f(o.u.view, RT.cloud.w, RT.cloud.h, asp, 1 / f); eyeOn(o.u); gl.drawArrays(gl.TRIANGLES, 0, 3); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, RT.ms); gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      common(prog.city, t); gl.uniform1f(prog.city.u.open, smooth(900, 60, near0)); gl.bindVertexArray(city.a); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_INT, 0);
      if (p < .7) { gl.bindVertexArray(empty); common(prog.sky, t); const u = prog.sky.u; gl.uniform4f(u.view, W, H, asp, 1 / f); eyeOn(u); gl.bindTexture(gl.TEXTURE_2D, RT.cloud.t); gl.uniform1i(u.clouds, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    } else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(...land.wall, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); }
    if (!outside || near0 < 900) { // indoors always: the lens flattens as the camera settles, which sends the eye far away
      const o = prog.room, far = outside ? mix(1.12, 1.7, smooth(5, 34, D)) : 1.12; common(o, t); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindVertexArray(roomBuf.a); gl.bindBuffer(gl.ARRAY_BUFFER, roomBuf.b); gl.uniform1f(o.u.settle, smooth(.865, .97, p)); gl.uniform1f(o.u.dim, land.dim); gl.uniform1f(o.u.far, far); gl.uniform1i(o.u.tex, 0);
      const k = smooth(.865, .95, p), warm = land.dim ? [.42, .30, .26] : [.78, .62, .48];
      quads.forEach((q, n) => {
        if (outside) gl.depthMask(n < 5); gl.uniform1f(o.u.mode, q.floor ? .25 : q.mode);
        if (q.mode === 2) { const tx = q.tex ? room[q.tex] : cards.get(q.model); if (!tx) return; gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform4f(o.u.col, 1, 1, 1, q.fade ? 1 - k : 1); }
        else { const c = q.mode === 0 ? (q.fade ? q.c.map((v, i) => mix(v, q.c[i], k)) : (q.floor || warm).map((v, i) => mix(v, q.c[i], k))) : q.c; gl.uniform4f(o.u.col, ...c, q.fade ? 1 - k : 1); }
        quad(q.p, q.uv);
      });
      if (k < 1) { // the ceiling lights
        gl.depthMask(false); gl.uniform1f(o.u.mode, 4); const a = 1 - k, z = 3.27;
        for (const [v0, v1] of [[-2.3, -2.08], [-.2, .02]]) { gl.uniform4f(o.u.col, .30, .28, .26, a); quad([[-1.45, v0 - .05, z], [1.45, v0 - .05, z], [1.45, v1 + .05, z], [-1.45, v1 + .05, z]]); gl.uniform4f(o.u.col, 1, .97, .88, a); quad([[-1.35, v0, z - .01], [1.35, v0, z - .01], [1.35, v1, z - .01], [-1.35, v1, z - .01]]); }
      }
      if (outside) {
        // the two window leaves swing in as you get close
        const an = open * 1.75, leaf = (s) => {
          const at = (x, z, off = 0) => [s * (1.7 - x * Math.cos(an)) - s * off * Math.sin(an) * 0, FV - .2 - x * Math.sin(an) + off, .1 + z], G = (x0, x1, z0, z1, off) => [at(x0, z0, off), at(x1, z0, off), at(x1, z1, off), at(x0, z1, off)];
          gl.uniform1f(o.u.mode, 4); gl.uniform4f(o.u.col, .85, .62, .60, .10 * (1 - open * .6)); quad(G(0, 1.7, 0, 2.5, 0));
          gl.uniform1f(o.u.mode, 5); gl.uniform4f(o.u.col, .20, .17, .19, 1);
          for (const x of [0, .83, 1.63]) quad(G(x, x + (x === .83 ? .04 : .07), 0, 2.5, .01)); for (const z of [0, .82, 1.64, 2.43]) quad(G(0, 1.7, z, z + (z === 0 || z > 2.4 ? .07 : .04), .012));
        };
        if (D < 260) { leaf(1); leaf(-1); gl.uniform4f(o.u.col, .20, .17, .19, 1); const y = FV - .18; quad([[-1.7, y, 2.6], [1.7, y, 2.6], [1.7, y, 2.68], [-1.7, y, 2.68]]);
          for (const [x, z] of [[-.95, 3.03], [0, 3.2], [.95, 3.03]]) quad([[-.02, y, 2.68], [.02, y, 2.68], [x + .02, y, z], [x - .02, y, z]]); }
      }
    }
    if (outside) {
      gl.depthMask(false); gl.enable(gl.BLEND);
      const back = glow => sp => { if (glow <= .01 || !sp.wide) return; const o = prog.dim; common(o, t); gl.bindVertexArray(empty); gl.uniform3f(o.u.at, sp.at[0] - Math.sin(sp.yaw) * sp.wide * .3, sp.at[1] - Math.cos(sp.yaw) * sp.wide * .3, sp.at[2]); gl.uniform3f(o.u.side, Math.cos(sp.yaw), -Math.sin(sp.yaw), 0); gl.uniform2f(o.u.size, sp.wide * .72, sp.tall * .66); gl.uniform1f(o.u.k, glow); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      const drawDim = () => { gl.blendFunc(gl.ZERO, gl.SRC_COLOR); back((sa.dim || 0) * (1 - smooth(0, .5, m)) * fade)(sa); back((sb.dim || 0) * smooth(.5, 1, m) * fade)(sb); gl.blendFunc(gl.ONE, gl.ONE); };
      gl.blendFunc(gl.ONE, gl.ONE); const o = prog.dots, u = prog.show.u; common(o, t); gl.uniform1f(o.u.px, S * D * H / 2 * .5); gl.uniform1f(o.u.maxPt, maxPt * H / 900); gl.uniform1f(o.u.glow, smooth(16, 110, D) * 1.25); gl.uniform1f(o.u.gain, mix(1, mix(1.5, 2.3, look.night), air));
      gl.bindVertexArray(dots.a); gl.drawArrays(gl.POINTS, 0, nDots);
      if (fade > 0) {
        drawDim();
        common(prog.show, t); gl.bindVertexArray(showVao); readShapes(sa.k, sb.k); for (const [q, x, since] of [['A', sa, sinceA], ['B', sb, sinceB]]) { const n = lights.info[x.k], sway = Math.sin(since * .42) * .20; gl.uniform4f(u[q], ...x.at, x.size); gl.uniform3f(u[q + 't'], n.kind, x.turn + sway, n.dot); gl.uniform2f(u[q + 'm'], ...n.mid); }
        gl.uniform2f(u.view, W, H); gl.uniform1f(u.m, m); gl.uniform1f(u.m0, m0); gl.uniform1f(u.proj, S); gl.uniform2f(u.since, sinceA, sinceB); gl.uniform1f(u.fade, fade); gl.uniform1f(u.many, lights.N);
        gl.uniform4fv(u['trail[0]'], trail); gl.uniform4f(u.burst, ...burst); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, lights.N);
      }
      lens(W, H, t, air, air * .9);
    }
    gl.bindVertexArray(null);
  }
  const where = P => { const c = [0, 1, 2, 3].map(r => m4[r] * P[0] + m4[4 + r] * P[1] + m4[8 + r] * P[2] + m4[12 + r]); return [c[0] / c[3], c[1] / c[3], c[3]]; };
  const room = paintRoom(texture);
  await paintCards(); measure();
  return { draw, measure, where, relight: paintCards, resize(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }, gl, stats: { verts: geo.count, tris: nIdx / 3, lights: nDots, show: lights.N } };
}
