/* The whole scene: sky, hills, water, the lit doorway and the person in front of it.
   N is how much night there is, W how much dawn, D the doorway (x, size), F the size of the person. */
export const sky = `precision highp float;
uniform vec2 R, M, D; uniform float T, N, W, F, H;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
vec3 tone(vec3 dusk, vec3 night, vec3 dawn){return mix(mix(dusk,night,N),dawn,W);}
float arch(vec2 p,float w,float t){vec2 q=vec2(abs(p.x),p.y);float top=t-w;return q.y<top?max(q.x-w,-q.y):length(vec2(q.x,q.y-top))-w;}
vec3 air(vec2 p){
  float y=clamp(p.y,0.,1.3);
  vec3 c=mix(tone(vec3(1.,.6,.34),vec3(.13,.1,.27),vec3(1.,.86,.68)),tone(vec3(.9,.31,.4),vec3(.085,.07,.21),vec3(1.,.77,.7)),smoothstep(0.,.13,y));
  c=mix(c,tone(vec3(.38,.16,.48),vec3(.05,.045,.15),vec3(.86,.77,.9)),smoothstep(.08,.32,y));
  c=mix(c,tone(vec3(.09,.07,.25),vec3(.025,.024,.085),vec3(.66,.74,.95)),smoothstep(.27,.8,y));
  float cl=fb(vec2(p.x*1.5+T*.012,y*7.+fb(p*2.)*1.2));
  cl=smoothstep(.45,.8,cl)*smoothstep(.02,.15,y)*smoothstep(.72,.25,y);
  c=mix(c,tone(vec3(1.,.6,.54),vec3(.2,.16,.36),vec3(1.,.95,.92)),cl*.45);
  vec2 s=p*70.,g=floor(s);float k=h(g);vec2 o=vec2(h(g+7.),h(g+13.))*.6+.2;
  float st=step(.955,k)*smoothstep(.02+.1*h(g+2.),0.,length(fract(s)-o))*(.6+.4*sin(T*1.4+k*900.));
  c+=st*smoothstep(.12,.7,y)*(.55+.45*N)*(1.-W);
  float m=.1+.12*fb(vec2(p.x*1.7+4.+M.x*.03,2.));
  c=mix(c,tone(vec3(.47,.2,.41),vec3(.085,.07,.18),vec3(.88,.7,.76)),smoothstep(.003,-.003,y-m));
  m=.035+.1*fb(vec2(p.x*2.7+11.+M.x*.06,7.));
  return mix(c,tone(vec3(.22,.1,.3),vec3(.045,.038,.11),vec3(.66,.5,.66)),smoothstep(.003,-.003,y-m));
}
vec3 scene(vec2 p){
  vec3 c=air(p);float e=2./(R.y*D.y);
  vec2 q=(p-vec2(D.x+M.x*.02*D.y,0.))/D.y;
  float o=arch(q,.165,.6),i=arch(q,.118,.545);
  c+=vec3(1.,.72,.42)*(.4-.2*W)*exp(-max(i,0.)*5.5);
  c=mix(c,mix(vec3(.13,.06,.2),vec3(.3,.13,.28),smoothstep(0.,.6,q.y))+W*vec3(.2,.1,.16),smoothstep(e,-e,o));
  c=mix(c,vec3(1.,.66,.36),smoothstep(.007+e,0.,abs(i))*.9);
  vec3 l=mix(vec3(1.,.97,.86),vec3(1.,.78,.48),smoothstep(0.,.6,length(q-vec2(0.,.12))));
  c=mix(c,mix(l,vec3(1.,.985,.93),W*.7),smoothstep(e,-e,i));
  if(F>.02){
    vec2 f=(q-vec2(.012,0.))/F;
    float bw=mix(.0062,.0105,smoothstep(.012,.066,f.y))*sqrt(clamp((.078-f.y)/.012,0.,1.));
    float b=max(abs(f.x)-bw,max(f.y-.078,-f.y));
    b=min(b,length((f-vec2(0.,.0855))*vec2(1.12,.95))-.0072);
    b=min(b,max(abs(f.x)-.003,abs(f.y-.078)-.004));
    b=max(b,-max(abs(f.x)-.0011*smoothstep(.03,0.,f.y),f.y-.03));
    c=mix(c,vec3(.12,.05,.17),smoothstep(e,-e,b));
  }
  return c;
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y;p.y-=H;vec3 c;
  if(p.y>0.)c=scene(p);
  else{
    float d=-p.y;
    float w=(n(vec2(p.x*7./(d+.12),1.6/(d+.03)-T*.55))-.5)+(n(vec2(p.x*22./(d+.1),5./(d+.03)-T*1.1))-.5)*.5;
    c=scene(vec2(p.x+w*.09*smoothstep(0.,.3,d),d*1.05+w*.05*d))*mix(vec3(.86,.8,.92),mix(vec3(.42,.34,.6),vec3(.8,.76,.92),W),smoothstep(0.,.32,d));
    c+=vec3(1.,.7,.4)*exp(-abs(p.x-D.x)*7./D.y)*smoothstep(.6,1.,.5+w)*exp(-d*2./D.y)*.45;
    c+=vec3(1.,.72,.5)*exp(-d*110.)*.22*(1.-.6*N);
  }
  c*=1.-.34*(1.-N)*(1.-W)*smoothstep(.1,-.8,p.x);
  c+=(h(gl_FragCoord.xy+fract(T))-.5)*.026;
  gl_FragColor=vec4(c,1.);
}`;
