/* A figure lit by two lamps, drawn at four pixels per character. The page then prints it in text, which starts out as this very file.
   A and B are the shapes to blend, K how far along. P is where it stands and its size, V which way it faces.
   X and Y are the colours of the two lamps, E is where the eyes look and how shut they are, J how far the mouth is open,
   H how wide the smile is, G how far the sunglasses have dropped, O the beat in the headphones. */
export const figure = `precision highp float;
uniform vec2 R, V, C; uniform vec3 P, X, Y, E; uniform float A, B, K, T, L, J, H, G, O;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 d=b-a,e=p-a;float h=clamp(dot(e,d)/dot(d,d),0.,1.);return length(e-d*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}

float phones(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);float d=length(vec2(length(p.xy-vec2(0.,.2))-.77,max(abs(p.z+.08)-.05,0.)))-.045;
  d=smax(d,.08-p.y,.03);vec3 c=q-vec3(.67,.0,-.08);
  d=smin(d,cyl(c.yxz,.215,.085,.05),.03);return smax(d,-(length(vec2(length(c.yz)-.12,c.x-.095))-.028),.01);
}
float shades(vec3 p){
  p.y-=(1.-G)*1.5;p.z+=(1.-G)*.2;vec3 q=vec3(abs(p.x),p.yz);
  vec3 c=q-vec3(.215,.04,.655);c.z+=q.x*q.x*.55;c.x+=c.y*.12;
  float d=box(c,vec3(.19,.118,.024),.022);
  d=min(d,cap(q,vec3(0.,.09,.665),vec3(.08,.095,.655),.02,.02));
  return min(d,cap(q,vec3(.38,.1,.56),vec3(.63,.07,-.05),.022,.018));
}
float head(vec3 p){
  p.y-=.12;vec3 q=vec3(abs(p.x),p.yz),m=q;m.y-=H*(q.x*q.x*2.4-.006)*(1.+p.x*2.2);m.x*=1.-H*.12;m.z+=H*q.x*q.x*.5;
  float d=ell(p-vec3(0.,.3,-.14),vec3(.6,.62,.74));
  d=smin(d,ell(p-vec3(0.,-.1,.1),vec3(.49,.66,.5)),.2);
  d=smin(d,ell(p-vec3(0.,-.5,.2),vec3(.33,.27,.33)),.2);
  d=smin(d,length(q-vec3(.31,-.12+H*.035,.37+H*.025))-.13-H*.012,.17);
  d=smin(d,cap(q,vec3(.09,.205+H*.02,.56),vec3(.33,.2,.44),.05,.042),.12);
  d=smax(d,-(length(q-vec3(.205,.055,.68))-.125),.14);
  d=smin(d,length(q-vec3(.2,.045,.475))-.105,.012);
  d=smin(d,cap(q,vec3(.1,.115,.56),vec3(.3,.105,.5),.022,.022),.04);
  d=smin(d,cap(p,vec3(0.,.17,.56),vec3(0.,-.16,.75),.04,.072),.07);
  d=smin(d,length(q-vec3(.075,-.185,.645))-.05,.05);
  d=smin(d,ell(p-vec3(0.,-.4,.5),vec3(.2,.13,.13)),.1);
  d=smin(d,ell(m-vec3(0.,-.352,.615),vec3(.145,.036,.07)),.035);
  d=smin(d,ell(m-vec3(0.,-.436,.605),vec3(.12,.046,.07)),.035);
  d=smax(d,-cap(m,vec3(0.,-.391-J*.03,.69),vec3(.15-J*.05,-.392-J*.015,.61),.008+J*.04,.007+J*.015),.018);
  d=smin(d,length(p-vec3(0.,-.64,.46))-.1,.14);
  float ear=ell(q-vec3(.6,.02,-.1),vec3(.06,.18,.12));ear=smax(ear,-ell(q-vec3(.66,.03,-.06),vec3(.05,.11,.07)),.04);
  d=smin(d,ear,.05);
  d=smin(d,cap(p,vec3(0.,-.4,-.2),vec3(0.,-1.35,-.3),.3,.3),.16);
  d=smin(d,ell(p-vec3(0.,-1.62,-.3),vec3(1.15,.42,.42)),.3);
  d=min(d,phones(p));if(G>.01)d=min(d,shades(p));
  return d;
}
float key(vec3 p){
  p.xy=rot(-.62)*p.xy;vec3 q=p-vec3(0.,.5,0.);
  float d=length(vec2(length(q.xy)-.36,q.z))-.115;
  d=smin(d,cap(p,vec3(0.,.1,0.),vec3(0.,-1.,0.),.085,.085),.08);
  d=min(d,box(p-vec3(.2,-.88,0.),vec3(.18,.07,.06),.02));
  return min(d,box(p-vec3(.16,-.64,0.),vec3(.14,.07,.06),.02));
}
float bowl(vec3 p){
  p.yz=rot(.42)*p.yz;p.y-=.12;
  float d=smax(abs(length(p)-.82)-.05,p.y,.05);
  d=min(d,cyl(p-vec3(0.,-.84,0.),.3,.07,.03));
  d=min(d,length(p-vec3(-.32,.02,.12))-.33);d=min(d,length(p-vec3(.34,.0,.2))-.29);d=min(d,length(p-vec3(.06,.1,-.3))-.34);
  return min(d,cap(p,vec3(.06,.4,-.3),vec3(.14,.62,-.3),.03,.02));
}
float brackets(vec3 p){
  float r=.095;vec3 q=vec3(abs(p.x),p.yz);
  float d=cap(vec3(q.x,abs(p.y),p.z),vec3(1.06,0.,0.),vec3(.58,.48,0.),r,r);
  return min(d,cap(p,vec3(-.2,-.68,0.),vec3(.2,.68,0.),r,r));
}
float robot(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);p.y+=.08;q.y+=.08;
  float d=box(p,vec3(.74,.58,.5),.2);
  d=smax(d,-box(p-vec3(0.,.03,.54),vec3(.58,.38,.12),.1),.04);
  d=min(d,length(q-vec3(.25,.1,.43))-.12);
  d=min(d,cap(q,vec3(0.,-.18,.44),vec3(.18,-.13,.44),.03,.03));
  d=min(d,cap(q,vec3(.7,0.,0.),vec3(.88,0.,0.),.14,.14));
  d=min(d,cap(p,vec3(0.,.5,0.),vec3(0.,.86,0.),.03,.03));
  return min(d,length(p-vec3(0.,.94,0.))-.1);
}
float disks(vec3 p){
  p.yz=rot(.42)*p.yz;float y=p.y-.5*clamp(floor(p.y/.5+.5),-1.,1.);
  float d=cyl(vec3(p.x,y,p.z),.7,.18,.05);
  return min(d,length(vec3(abs(p.x)-.0,y,p.z)-vec3(.42,.0,.57))-.05);
}
float bubble(vec3 p){
  p.y-=.1;float d=box(p,vec3(.92,.58,.2),.2);
  d=smin(d,cap(p,vec3(-.42,-.45,0.),vec3(-.66,-.9,0.),.17,.02),.12);
  float x=p.x-.42*clamp(floor(p.x/.42+.5),-1.,1.);
  return smax(d,-(length(vec3(x,p.y,p.z-.2))-.12),.03);
}
float paper(vec3 p){
  p.yz=rot(-.1)*p.yz;float d=box(p-vec3(0.,0.,.03*sin(p.x*5.)),vec3(.72,.9,.05),.03);
  d=min(d,box(p-vec3(0.,.62,.1+.03*sin(p.x*5.)),vec3(.56,.11,.05),.02));
  d=min(d,box(p-vec3(-.3,.12,.1),vec3(.26,.25,.05),.02));
  float y=p.y+.52-.17*clamp(floor((p.y+.52)/.17+.5),-1.,1.);
  d=min(d,box(vec3(p.x,y,p.z-.09),vec3(.56,.035,.04),.01));
  y=p.y-.13-.17*clamp(floor((p.y-.13)/.17+.5),-1.,1.);
  return min(d,box(vec3(p.x-.31,y,p.z-.09),vec3(.25,.035,.04),.01));
}
float helix(vec3 p){
  p.xy=rot(.16)*p.xy;float y=p.y;p.xz=rot(y*2.1+T)*p.xz;
  float d=min(length(p.xz-vec2(.5,0.)),length(p.xz+vec2(.5,0.)))-.12;
  p.y=mod(y,.3)-.15;return min(d,cap(p,vec3(-.5,0.,0.),vec3(.5,0.,0.),.04,.04))*.72;
}
float chip(vec3 p){
  p.yz=rot(-.6)*p.yz;p.xy=rot(.5)*p.xy;
  float d=box(p,vec3(.72,.72,.1),.04);
  d=min(d,box(p-vec3(0.,0.,.13),vec3(.36,.36,.08),.03));
  d=smax(d,-(length(p-vec3(-.54,.54,.13))-.07),.02);
  vec3 q=abs(p);if(q.x<q.y)q.xy=q.yx;
  float y=q.y-.2*clamp(floor(q.y/.2+.5),0.,3.);
  d=min(d,box(vec3(q.x-.84,y,p.z),vec3(.16,.05,.035),.01));
  y=abs(q.y-.2);return min(d,box(vec3(q.x-.54,y,p.z-.1),vec3(.14,.03,.03),.01));
}
float shape(float i,vec3 p){
  if(i<.5)return head(p);if(i<1.5)return key(p);if(i<2.5)return bowl(p);if(i<3.5)return brackets(p);
  if(i<4.5)return robot(p);if(i<5.5)return disks(p);if(i<6.5)return bubble(p);if(i<7.5)return paper(p);
  if(i<8.5)return helix(p);return chip(p);
}
float map(vec3 p){
  if(K<.001)return shape(A,p);if(K>.999)return shape(B,p);
  return mix(shape(A,p),shape(B,p),K);
}
void main(){
  vec2 f=(gl_FragCoord.xy-.5*R)*vec2(C.x/C.y,1.)/R.y,p=(f-P.xy)/P.z;
  float seed=hash(floor(gl_FragCoord.xy*.5)),busy=sin(K*3.14159);
  vec3 col=vec3(0.);float solid=0.;
  vec3 ro=vec3(p*2.6,4.),rd=normalize(vec3(p*.32,-1.));
  mat2 ry=rot(V.x),rx=rot(V.y);
  ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;
  float t=2.2,d=1.;bool hit=false;
  if(dot(p,p)<1.6||A>7.5)for(int i=0;i<64;i++){d=map(ro+rd*t);if(d<.003){hit=true;break;}t+=d*.82;if(t>6.4)break;}
  if(hit){
    vec3 q=ro+rd*t;vec2 e=vec2(.006,-.006);
    vec3 n=normalize(e.xyy*map(q+e.xyy)+e.yyx*map(q+e.yyx)+e.yxy*map(q+e.yxy)+e.xxx*map(q+e.xxx));
    float ao=clamp(.12+map(q+n*.09)*6.+map(q+n*.22)*1.5,0.,1.);
    n.xz=n.xz*ry;n.yz=n.yz*rx;
    float a=max(dot(n,normalize(vec3(.85,.45,.5))),0.),b=max(dot(n,normalize(vec3(-.95,.1,.35))),0.);
    float s=pow(max(dot(n,normalize(vec3(.4,.35,1.))),0.),18.),rim=pow(1.-max(n.z,0.),2.5);
    col=X*pow(a,1.25)*1.05+Y*pow(b,1.15)*1.05+vec3(1.,.93,.88)*s*.5+mix(Y,vec3(1.),.3)*rim*.22+vec3(.05,.06,.13);
    col*=ao;col=pow(col,vec3(1.35))*1.25;
    solid=1.;if(A>8.5)col=col*1.5+X*.1;
    if(A+B<.5){
      vec3 o=q-vec3(0.,.12,0.);
      // A soft light from the front keeps the mouth and eyes from falling into shadow.
      col+=(mix(X,Y,smoothstep(.2,-.2,o.x))*.3+.03)*max(n.z,0.)*(.45+.55*ao);
      if(phones(o)<.008){
        float ring=length(vec2(length(o.yz-vec2(0.,-.08))-.12,abs(o.x)-.765));
        col=col*.55+vec3(.03,.035,.06)+(o.x>0.?X:Y)*(smoothstep(.06,.02,ring)*(.7+O*.9)+smoothstep(.7,.77,abs(o.x))*(.15+O*.35)*step(o.y,.26));
      }
      if(G>.01&&shades(o)<.008){
        vec3 g=o;g.y-=(1.-G)*1.5;vec2 e=vec2(g.x-sign(g.x)*.215,g.y-.04);
        float edge=max(abs(e.x+sign(g.x)*e.y*.12)/.19,abs(e.y)/.118),slash=e.x+e.y*.9-sin(T*1.7)*.12;
        vec3 tint=mix(mix(Y,X,smoothstep(-.3,.3,g.x)),vec3(1.),.45);
        col=vec3(.004)+tint*(.9*smoothstep(.034,.022,abs(slash))+.6*smoothstep(.014,.006,abs(slash-.07)));
        if(edge>.8||g.z<.5)col=vec3(1.,.97,.93)*(edge>.8&&g.z>.5?.95:.5);
      }float side=sign(o.x);vec3 w=o-vec3(.2*side,.045,.475);
      if(length(w)<.1105&&w.z>.03){
        vec2 g=w.xy-vec2(E.x*.03,.004+E.y*.022);float r=length(g),lid=.037+E.y*.01-w.x*w.x*2.6-E.z*.1,low=-.047+H*.012+w.x*w.x*2.2+E.z*.012;vec3 skin=col;
        float ray=.75+.25*sin(atan(g.y,g.x)*26.);
        col=mix(mix(skin,vec3(.66,.67,.72)*(.42+a*.4+b*.35),.75),mix(Y,vec3(.75,.95,1.),.5)*1.15*ray*(.55+.45*smoothstep(.062,.04,r)),smoothstep(.062,.057,r));
        col=mix(col,vec3(0.),smoothstep(.025,.0235,r));
        col+=vec3(1.)*smoothstep(.0085,.006,length(g-vec2(.017,.019)))*smoothstep(60.,12.,P.z);
        col*=.45+.55*smoothstep(0.,.016,lid-w.y);
        if(w.y>lid||w.y<low)col=skin*(.3+.6*smoothstep(0.,.012,max(w.y-lid,low-w.y)));
      }
      float low=smoothstep(-1.12,-.5,p.y*2.6);if(seed>low*1.1+.02){col*=.12;solid=.3;}
    }
    if(seed<busy*.55){col*=.12;solid=.3;}
  }
  col*=L;
  gl_FragColor=vec4(col,solid*L);
}`;

/** Prints the figure: each small pixel becomes one character, heavier where the light is stronger. */
export const print = `precision highp float;
uniform sampler2D S, G, W; uniform vec2 R, N, M; uniform vec3 X, Y, U; uniform float T, Q, I;
float h(float x){return fract(sin(x*91.7)*4375.5);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),g=px/R*N,c=floor(g),u=fract(g);
  // A click sends a ring through the letters. On arrival, each column falls into place.
  vec2 away=(px-U.xy)/R.y;float far=length(away),ring=exp(-pow((far-U.z*1.1)*9.,2.))*max(0.,1.-U.z);
  vec2 push=away/max(far,.001)*ring*.11;push.x*=R.y/R.x;push.y+=(1.-I)*(1.-I)*(h(c.x)*1.4+.1);
  vec4 cell=texture2D(S,vec2(c.x+.5,N.y-c.y-.5)/N-vec2(push.x,-push.y));
  vec3 col=cell.rgb*(1.+ring*1.6)*step(h2(c),I*1.05);
  float up=c.y+floor(T*(1.5+4.*h(c.x*1.3)));
  col+=step(.9972,h2(vec2(c.x,up)))*mix(Y,X,px.x/R.x)*.42;
  vec2 m=(px-M)/R.y;col+=Y*.42*exp(-dot(m,m)*26.)*.62;
  vec4 back=texture2D(S,vec2(px.x/R.x,1.-px.y/R.y)-vec2(push.x,-push.y));vec3 glow=back.rgb*.34*I;float veil=back.a*.94*I;
  float l=max(col.r,max(col.g,col.b));if(l<.03){gl_FragColor=vec4(glow,max(veil,max(glow.r,max(glow.g,glow.b))));return;}
  float r=h(c.y),x=c.x+floor(T*(.4+2.2*r))*sign(r-.5)+floor(ring*40.);
  float id=floor(texture2D(W,(vec2(x,c.y+floor(h(c.y+3.)*90.))+.5)/vec2(256.,Q)).a*255.+.5);
  float k=l>.62?2.:l>.26?1.:0.;
  vec2 a=(vec2(mod(id,32.),floor(id/32.)+k*8.)+clamp(u,.02,.98))/vec2(32.,24.);
  float ink=texture2D(G,a).a;vec3 o=glow+pow(col,vec3(.75))*1.25*ink;gl_FragColor=vec4(o,clamp(max(max(veil,ink*l*1.6),max(glow.r,max(glow.g,glow.b))),0.,1.));
}`;
