// Draws the flight: dusk over Los Angeles, down to one lit window at USC, and in to the classroom where the workbench is.
// Plain WebGL2. Everything is computed on the visitor's GPU, so it moves at their screen's own speed.
import { buildCity, GROUND, FV } from './city-geo.js';

const T = 19 * Math.PI / 180, PH = 32 * Math.PI / 180, RAD = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ---------- the camera move ---------- */
// progress, distance to the bench, pitch, field of view, swing, then where the bench sits on screen
const KEYS = [
  [0, 3300, 3.5, 21, 0, .22, -.265], [.1, 3120, 3.5, 21.4, -.2, .21, -.26], [.3, 1350, 5.2, 29, -2.6, .12, -.18], [.46, 400, 9.5, 36, -3.2, .06, -.08],
  [.62, 70, 19, 40, -1.2, .02, 0], [.75, 15, 28, 42, 0, 0, .02], [.84, 4.4, 32, 43, 0, 0, 0], [.88, 2.7, 32, 43, 0, 0, 0],
];
const IN = .88;
function track(i, f = v => v) { // monotone cubic, so the camera never jerks or overshoots
  const x = KEYS.map(k => k[0]), y = KEYS.map(k => f(k[i])), n = x.length, d = [], m = [];
  for (let j = 0; j < n - 1; j++) d.push((y[j + 1] - y[j]) / (x[j + 1] - x[j]));
  m[0] = i === 1 ? 0 : d[0]; m[n - 1] = d[n - 2];
  for (let j = 1; j < n - 1; j++) m[j] = d[j - 1] * d[j] <= 0 ? 0 : 2 * d[j - 1] * d[j] / (d[j - 1] + d[j]);
  return p => {
    let j = 0; while (j < n - 2 && p > x[j + 1]) j++;
    const h = x[j + 1] - x[j], t = clamp((p - x[j]) / h), t2 = t * t, t3 = t2 * t;
    return y[j] * (2 * t3 - 3 * t2 + 1) + m[j] * h * (t3 - 2 * t2 + t) + y[j + 1] * (3 * t2 - 2 * t3) + m[j + 1] * h * (t3 - t2);
  };
}
const path = { dist: track(1, Math.log), pitch: track(2), fov: track(3), yaw: track(4), px: track(5), py: track(6) };

/* ---------- shaders ---------- */
const COMMON = `#version 300 es
precision highp float;
uniform mat4 M; uniform vec3 eye; uniform float time; uniform float haze;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.5);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7585+p.y*7.13);}
float fw(float v){return -230.+560.*smoothstep(600.,3600.,v)-130.*sin(v*.0021);}
vec3 sky(vec3 d){
  float s=max(dot(normalize(d.xy+1e-5),vec2(.78,-.626)),0.),k=max(d.z,0.)/.27;
  vec3 hor=mix(vec3(.40,.125,.10),vec3(1.15,.36,.085),pow(s,8.)),mid=mix(vec3(.105,.045,.135),vec3(.34,.085,.125),pow(s,6.)),top=vec3(.0065,.010,.042);
  vec3 c=mix(hor,mid,smoothstep(0.,.30,k)); return mix(c,top,smoothstep(.16,.92,k));
}
vec3 air(vec3 c,vec3 P){
  vec3 r=P-eye; float L=length(r); vec3 d=r/L;
  float a=mix((1.-exp(-L/haze))*.62,1.,smoothstep(5200.,10500.,L)); float ax=d.x/max(-d.y,.2); vec3 f=sky(vec3(d.xy,.02))*.34+vec3(.010,.010,.026)+vec3(.11,.047,.025)*exp(-ax*ax*7.)*smoothstep(1500.,9000.,L);
  return mix(c,f,a);
}
vec3 tone(vec3 c){c*=1.08;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
`;
const SKY_V = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,1.,1.);}`;
const SKY_F = COMMON + `uniform vec4 view; uniform vec3 R,U,B; uniform vec2 pan; out vec4 o;
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n1(p);p=p*2.03+7.1;a*=.5;}return s;}
float ridge(float x,float s){float a=1.-abs(n1(vec2(x*6.,s))*2.-1.),b=1.-abs(n1(vec2(x*17.,s+3.))*2.-1.),c=1.-abs(n1(vec2(x*46.,s+8.))*2.-1.);return a*.52+b*.30+c*.14+n1(vec2(x*150.,s))*.04;}
void main(){
  vec2 q=gl_FragCoord.xy/view.xy*2.-1.-pan; vec3 d=normalize(R*q.x*view.z*view.w+U*q.y*view.w-B);
  vec3 c=sky(d); float h=d.z,s=max(dot(normalize(d.xy),vec2(.78,-.626)),0.);
  vec2 w=vec2(d.x*3.4+time*.0016,h*30.-d.x*1.5)/(1.+h*3.); float wp=fbm(w*1.7+3.);
  float cl=fbm(w*vec2(1.5,1.25)+vec2(wp*.7,wp*1.3))*.72+fbm(w*vec2(5.,9.)+wp*2.)*.28; cl=smoothstep(.46,.70,cl)*smoothstep(.016,.06,h)*(1.-smoothstep(.15,.29,h));
  c=mix(c,mix(vec3(.20,.060,.105),vec3(1.0,.27,.10),pow(s,4.))*(1.15-h*3.),cl*.80);
  vec2 sp=vec2(d.x/ -d.y,h)*210.; vec2 si=floor(sp); float st=h1(si+3.); vec2 sc=fract(sp)-.5-vec2(h1(si+9.)-.5,h1(si+17.)-.5)*.7;
  c+=vec3(.8,.85,1.)*step(.972,st)*exp(-dot(sc,sc)*90.)*smoothstep(.10,.24,h)*(.6+.4*sin(time*1.7+st*900.))*(1.-cl);
  float a=d.x/max(-d.y,.2),e=fwidth(h)+.0004;
  float r1=.011+.030*ridge(a*.9+4.,2.)*smoothstep(-.9,.1,a+.35),r2=.004+.017*ridge(a*1.3,9.);
  c=mix(c,sky(vec3(d.xy,.03))*.42+vec3(.012,.010,.034),smoothstep(r1+e,r1-e,h)*.86);
  c=mix(c,sky(vec3(d.xy,.02))*.34+vec3(.010,.010,.026),smoothstep(r2+e,r2-e,h)*.96);
  c+=vec3(.20,.085,.045)*exp(-h*h*1400.)*exp(-a*a*7.)*.55;
  o=vec4(tone(c)+(h1(gl_FragCoord.xy+fract(time)*61.)-.5)/180.,1.);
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
  vec3 k=vec3(.62,.20,.075)*max(dot(N,normalize(vec3(.90,-.38,.12))),0.)*.75;
  vec3 s=vec3(.030,.037,.092)*(.75+.25*N.z)+vec3(.012,.008,.022)*max(N.y,0.);
  return a*(k+s+vec3(1.,.42,.13)*.30*exp(-max(P.z-(${GROUND.toFixed(1)}),0.)/9.)*(1.-N.z*.85));
}
vec3 facade(){
  float sd=C.a; vec2 s=vec2(mix(2.7,4.4,fract(sd*7.3)),mix(3.5,4.2,fract(sd*3.1))),q=Q/s,id=floor(q),f=fract(q),w=fwidth(q); float px=max(w.x,w.y);
  vec2 m=vec2(mix(.07,.24,fract(sd*11.7)),mix(.15,.29,fract(sd*5.3))),a=smoothstep(m-w,m+w,f)*(1.-smoothstep(1.-m-w,1.-m+w,f));
  float win=mix(a.x*a.y,(1.-2.*m.x)*(1.-2.*m.y),smoothstep(.3,.9,px)),r=h1(id+floor(sd*255.)*3.7),row=h1(vec2(id.y,sd*97.)); r=mix(r,row,.42);
  float on=mix(step(r,X.z*.92+.04),X.z,smoothstep(.5,1.5,px)); float hue=h1(id*1.7+sd*41.),pw=mix(.45+1.3*h1(id*3.1+5.),1.,smoothstep(.5,1.5,px));
  vec3 L=mix(lamp(hue),vec3(1.,.68,.40),smoothstep(.5,1.5,px))*pw*.92; L*=L*.55+.5;
  if(px<.06&&on>.5)L=mix(room(f,s,4.6,N,hue,L)*.8,L,smoothstep(.03,.06,px));
  vec3 rf=reflect(normalize(P-eye),N); vec3 gl=sky(normalize(vec3(rf.xy,abs(rf.z)+.05)))*.30+vec3(.003,.004,.010);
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
  return a;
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
  if(k==1)c=facade(); else if(k==5)c=ground(); else if(k==6)c=clay(); else if(k==7)c=turf(); else if(k==4)c=C.rgb*C.rgb*X.y*1.7; else if(k==3)c=loft();
  else if(k==2){float r=n2(P.xy*.9),r2=n2(P.xy*.16),r3=n2(P.xy*3.1);c=lit(mix(vec3(.16,.13,.12),vec3(.055,.065,.055),smoothstep(.35,.65,r*.5+r2*.5))*(.6+.8*r3))*1.1;}
  else c=lit(C.rgb)+C.rgb*C.rgb*X.y*(.75+.25*N.y)*mix(1.,.55,N.z);
  o=vec4(tone(air(c,P))+(h1(gl_FragCoord.xy)-.5)/220.,1.);
}`;
const DOT_V = COMMON + `layout(location=0) in vec3 p; layout(location=1) in vec3 c; layout(location=2) in vec4 a; uniform float px,maxPt,glow; out vec4 K;
void main(){
  vec3 P=p; float s=a.x,m=a.y,b=1.;
  if(m>1.5&&m<2.5){P.y=-900.+3250.*fract(a.z+time*a.w/3250.);P.x=fw(P.y)+p.x;b=smoothstep(2340.,2150.,P.y);}
  else if(m>3.5&&m<4.5)P.y=-900.+3000.*fract(a.z+time*a.w/3000.);
  else if(m>4.5&&m<5.5)P.x=-900.+1800.*fract(a.z+time*a.w/1800.);
  else if(m>6.5){float t=fract(a.z+time*.0085);P=vec3(1900.-3800.*t,-2300.+500.*a.z,560.-300.*t);b=.35+1.4*pow(max(sin(time*6.+a.z*9.),0.),24.);}
  if(m>.5&&m<1.5)b=.62+.38*sin(time*(1.+a.z*2.)+a.z*80.); if(m>2.5&&m<3.5)b=.25+.9*smoothstep(.2,.9,sin(time*1.9+a.z*6.3)); if(m>5.5&&m<6.5)b=glow;
  gl_Position=M*vec4(P,1.); float L=distance(P,eye),r=s*px/L; float lo=m>5.5&&m<6.5?7.:1.5; b*=exp(-L/(haze*2.2)); if(r<lo){b*=mix(1.,r/lo,.62);r=lo;}
  b*=1.-smoothstep(maxPt*.55,maxPt,r); gl_PointSize=min(r*2.,maxPt*2.); K=vec4(c*b,1.); if(b<=.003||L<2.)gl_Position=vec4(2.,2.,2.,1.);
}`;
const DOT_F = `#version 300 es
precision mediump float; in vec4 K; out vec4 o; void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;float i=exp(-r*13.)+.20*(1.-r)*(1.-r);o=vec4(K.rgb*i*.95+vec3(exp(-r*42.))*K.rgb*.5,0.);}`;
const ROOM_V = COMMON + `layout(location=0) in vec3 p; layout(location=1) in vec2 q; out vec3 P; out vec2 Q; void main(){P=p;Q=q;gl_Position=M*vec4(p,1.);}`;
const ROOM_F = COMMON + `in vec3 P; in vec2 Q; out vec4 o; uniform vec4 col; uniform sampler2D tex; uniform float mode,settle,dim,far;
// mode 0 wall, 1 bench surface, 2 a model, 4 glass, 5 steel
void main(){
  vec4 c=mode>1.5&&mode<2.5?texture(tex,Q)*col.a:vec4(col.rgb*col.a,col.a); if(c.a<.004)discard;
  if(mode>3.5&&mode<4.5){o=c;return;}
  vec3 d=P-vec3(0.,-.1,1.25); float l=.50+.95/(1.+dot(d,d)*.42); vec3 w=mix(vec3(1.06,.80,.54),vec3(1.10,.78,.50)*.95,dim)*l;
  float flatK=settle; if(mode<.5){w*=.86;if(mode>.1){vec2 b=vec2(P.x/.17,0.);float i=floor(b.x);b.y=P.y/1.5+h1(vec2(i,2.));float g=min(fract(b.x),1.-fract(b.x))*.17;w*=.80+.34*h1(vec2(i,floor(b.y)))-.22*smoothstep(.007,.002,g);}}
  o=vec4(mix(c.rgb*w*far,c.rgb,flatK),c.a);
}`;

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

export async function createCity(canvas, { narrow, small, bench }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
  if (!gl) return null;
  const par = gl.getExtension('KHR_parallel_shader_compile');
  const prog = { sky: program(gl, SKY_V, SKY_F), city: program(gl, CITY_V, CITY_F), dots: program(gl, DOT_V, DOT_F), room: program(gl, ROOM_V, ROOM_F) };
  const geo = buildCity({ narrow, small });
  if (par) while (Object.values(prog).some(o => !gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR))) await new Promise(r => setTimeout(r, 16));
  for (const [k, o] of Object.entries(prog)) if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { console.warn('city', k, gl.getProgramInfoLog(o.p), ...o.s.map(h => gl.getShaderInfoLog(h))); return null; }

  const vao = (data, attrs, idx) => {
    const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    for (const [loc, size, type, norm, stride, off] of attrs) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, stride, off); }
    if (idx) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
    gl.bindVertexArray(null); return { a, b };
  };
  const F = gl.FLOAT, city = vao(geo.verts, [[0, 3, F, false, 32, 0], [1, 3, gl.BYTE, true, 32, 12], [2, 2, F, false, 32, 16], [3, 4, gl.UNSIGNED_BYTE, true, 32, 24], [4, 4, gl.UNSIGNED_BYTE, false, 32, 28]], geo.idx);
  const dots = vao(geo.points, [[0, 3, F, false, 40, 0], [1, 3, F, false, 40, 12], [2, 4, F, false, 40, 24]]), nDots = geo.points.length / 10, nIdx = geo.idx.length;
  const roomBuf = vao(new Float32Array(30), [[0, 3, F, false, 20, 0], [1, 2, F, false, 20, 12]]), maxPt = Math.min(110, gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1] / 2);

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
  function measure() {
    const tall = getComputedStyle(bench.querySelector('.tall')).display !== 'none', svg = bench.querySelector(tall ? '.tall' : '.wide'), vb = svg.getAttribute('viewBox').split(' ').map(Number), box = svg.getBoundingClientRect(), st = canvas.getBoundingClientRect();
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
  const m4 = new Float32Array(16), common = (o, eye, t, hz) => { gl.useProgram(o.p); gl.uniformMatrix4fv(o.u.M, false, m4); gl.uniform3f(o.u.eye, ...eye); gl.uniform1f(o.u.time, t); gl.uniform1f(o.u.haze, hz); };

  /* one frame: progress 0 to 1, seconds, and a small nudge from the pointer */
  function draw(p, t, nx = 0, ny = 0) {
    if (!land) return;
    const W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, asp = W / H, port = clamp((1.15 - asp) / .6), e = smooth(IN, .985, p), D = Math.exp(path.dist(p)), wild = 1 - smooth(.5, .86, p);
    const sway = wild * smooth(0, 1, D / 600), yaw = (path.yaw(p) * (1 - port * .6) + nx * 1.1 * wild + Math.sin(t * .11) * .16 * sway) * RAD, pit = (path.pitch(p) + ny * .35 * wild + Math.sin(t * .083 + 1) * .05 * sway) * RAD;
    const fov = path.fov(p) * (1 + port * .5 * (1 - smooth(.2, .8, p))), f = 1 / Math.tan(fov * RAD / 2) * (1 - port * .34 * smooth(.6, .85, p)), S = Math.exp(mix(Math.log(f / D), Math.log(land.S), e)), iD = (1 - e) / D;
    const px = mix(path.px(p) * (1 - port * .8), land.px, e), py = mix(path.py(p) + port * -.13 * wild, land.py, e);
    const cp = Math.cos(pit), sp = Math.sin(pit), cy = Math.cos(yaw), sy = Math.sin(yaw), B = [sy * cp, cy * cp, sp], R = [cy, -sy, 0], U = [R[1] * B[2] - R[2] * B[1], R[2] * B[0] - R[0] * B[2], R[0] * B[1] - R[1] * B[0]], eye = iD > 1e-5 ? B.map(v => v / iD) : B.map(v => v * 1e5);
    const outside = p < IN - .002, near = clamp(D * .03, .04, 12), dn = outside ? D - near : Math.min(2.6, iD > 0 ? 1 / iD - .05 : 2.6), df = outside ? -24000 : -9, wn = 1 - dn * iD, wf = 1 - df * iD, b = (-wn - wf) / (dn - df), a = -wn - b * dn;
    for (let i = 0; i < 3; i++) { m4[i * 4] = S / asp * R[i] - px * iD * B[i]; m4[i * 4 + 1] = S * U[i] - py * iD * B[i]; m4[i * 4 + 2] = b * B[i]; m4[i * 4 + 3] = -iD * B[i]; }
    m4[12] = px; m4[13] = py; m4[14] = a; m4[15] = 1;
    const hz = mix(4300, 7200, smooth(0, .4, p)), open = smooth(.66, .79, p);
    gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(...land.wall, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (outside) {
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      common(prog.city, eye, t, hz); gl.uniform1f(prog.city.u.open, smooth(900, 60, D)); gl.bindVertexArray(city.a); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_INT, 0);
      if (p < .7) { common(prog.sky, eye, t, hz); const u = prog.sky.u; gl.uniform4f(u.view, W, H, asp, 1 / f); gl.uniform3f(u.R, ...R); gl.uniform3f(u.U, ...U); gl.uniform3f(u.B, ...B); gl.uniform2f(u.pan, px, py); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    } else gl.disable(gl.DEPTH_TEST);
    if (D < 900) {
      const o = prog.room, far = outside ? mix(1.12, 1.7, smooth(5, 34, D)) : 1.12; common(o, eye, t, hz); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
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
      const o = prog.dots; common(o, eye, t, hz); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.uniform1f(o.u.px, S * D * H / 2 * .5); gl.uniform1f(o.u.maxPt, maxPt * H / 900); gl.uniform1f(o.u.glow, smooth(16, 110, D) * 1.25);
      gl.bindVertexArray(dots.a); gl.drawArrays(gl.POINTS, 0, nDots);
    }
    gl.bindVertexArray(null);
  }
  const where = P => { const c = [0, 1, 2, 3].map(r => m4[r] * P[0] + m4[4 + r] * P[1] + m4[8 + r] * P[2] + m4[12 + r]); return [c[0] / c[3], c[1] / c[3], c[3]]; };
  const room = paintRoom(texture);
  await paintCards(); measure();
  return { draw, measure, where, relight: async () => { await paintCards(); measure(); }, resize(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } }, gl, stats: { verts: geo.count, tris: nIdx / 3, lights: nDots } };
}
