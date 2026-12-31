/* A figure lit by two lamps, drawn at four pixels per character. The page then prints it in text, which starts out as this very file.
   A and B are the shapes to blend, K how far along. P is where it stands and its size, V which way it faces.
   X and Y are the colours of the two lamps, E is where the eyes look and how shut they are,
   G whether it is happy, O the beat in the headphones. */
export const figure = `precision highp float;
uniform vec2 R, V, C; uniform vec3 P, X, Y, E; uniform float A, B, K, T, L, G, O;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 d=b-a,e=p-a;float h=clamp(dot(e,d)/dot(d,d),0.,1.);return length(e-d*h)-mix(r1,r2,h);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}

float phones(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);
  float d=length(vec2((length((p.xy-vec2(0.,.1))/vec2(.85,.8))-1.)*.8,max(abs(p.z+.05)-.07,0.)))-.05;
  d=smax(d,.05-p.y,.03);vec3 c=q-vec3(.8,.06,-.05);
  d=smin(d,cyl(c.yxz,.27,.1,.06),.04);return smax(d,-(length(vec2(length(c.yz)-.15,c.x-.11))-.03),.01);
}
/* The visor's outline, seen from the front: below zero is glass. */
float visor(vec2 p){vec2 q=abs(p-vec2(0.,.07))-vec2(.59,.4)+.3;return length(max(q,0.))+min(max(q.x,q.y),0.)-.3;}
float head(vec3 p){
  p.y-=.12;
  float d=box(p-vec3(0.,.08,-.04),vec3(.77,.69,.68),.54),v=visor(p.xy);
  if(p.z>0.)d+=.03*smoothstep(.035,0.,abs(v))-.012*smoothstep(.0,-.05,v);
  d=min(d,phones(p));
  d=min(d,cap(p,vec3(0.,-.5,-.06),vec3(0.,-.95,-.06),.24,.24));
  d=min(d,length(vec2(length(p.xz-vec2(0.,-.06))-.29,p.y+.76))-.075);
  float body=ell(p-vec3(0.,-1.5,-.1),vec3(.98,.68,.52));
  return smin(d,body,.06);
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
/* The sun coming up over two hills. */
float dawn(vec3 p){
  p.y+=.12;vec3 o=p-vec3(0.,.12,-.1);float d=length(o)-.46;
  float a=atan(o.x,o.y),n=.5236;a-=n*clamp(floor(a/n+.5),-3.,3.);float l=length(o.xy);
  d=min(d,cap(vec3(sin(a)*l,cos(a)*l,o.z),vec3(0.,.64,0.),vec3(0.,.86,0.),.055,.04));
  d=min(d,smax(ell(p-vec3(-.42,-.56,.12),vec3(.78,.5,.36)),-.62-p.y,.05));
  return min(d,smax(ell(p-vec3(.5,-.62,.34),vec3(.66,.38,.32)),-.62-p.y,.05));
}
/* A ring left open where the tick runs out of it. */
float tick(vec3 p){
  float a=atan(p.y,p.x)-.62,r=length(p.xy);a=abs(mod(a+3.1416,6.2832)-3.1416);
  float d=a>.46?length(vec2(r-.78,p.z))-.12:length(vec3(r*cos(a)-.78*cos(.46),r*sin(a)-.78*sin(.46),p.z))-.12;
  return min(d,min(cap(p,vec3(-.36,.06,0.),vec3(-.04,-.27,0.),.12,.12),cap(p,vec3(-.04,-.27,0.),vec3(.78,.6,0.),.12,.12)));
}
/* A paper kite leaning into the wind, with two sticks across it and bows on its tail. */
float bow(vec3 p){p=abs(p);return max(box(p-vec3(.11,0.,0.),vec3(.11,.09,.045),.02),(p.y-p.x*.75-.02)*.8);}
float kite(vec3 p){
  p.xy=rot(-.38)*p.xy;p.y-=.4;
  vec3 q=vec3(abs(p.x),p.y,p.z+.12*p.x*p.x);
  vec2 n=q.y>0.?normalize(vec2(.62,.62)):normalize(vec2(.8,.62));
  float d=max(dot(vec2(q.x,abs(q.y)),n)-.62*n.x,abs(q.z)-.045)-.02;
  d=smax(d,-max(abs(abs(q.x)*.9+abs(q.y+.02)*.9-.27)-.018,.02-q.z),.01);
  d=min(d,cap(q,vec3(0.,.6,.05),vec3(0.,-.78,.05),.032,.032));
  d=min(d,length(vec2(length(vec2(q.x,q.y+.62))-.88,q.z-.05))-.028+step(.63,q.x)*.3+step(q.y,0.)*.3);
  float y=p.y+.8,w=.1*sin(y*7.+T*2.);
  d=min(d,max(length(vec2(p.x-w,p.z))-.026,max(y,-y-.58))*.7);
  float c=clamp(floor((-y)/.21+.5),1.,2.);
  return min(d,bow(vec3(p.x-.1*sin(-c*1.47+T*2.),y+c*.21+.03,p.z))*.8);
}
float shape(float i,vec3 p){
  if(i<.5)return head(p);if(i<1.5)return key(p);if(i<2.5)return bowl(p);if(i<3.5)return brackets(p);
  if(i<4.5)return robot(p);if(i<5.5)return disks(p);if(i<6.5)return bubble(p);if(i<7.5)return paper(p);
  if(i<8.5)return helix(p);if(i<9.5)return chip(p);if(i<10.5)return dawn(p);if(i<11.5)return tick(p);return kite(p);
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
  if(dot(p,p)<1.6||max(A,B)>7.5)for(int i=0;i<64;i++){d=map(ro+rd*t);if(d<.003){hit=true;break;}t+=d*.82;if(t>6.4)break;}
  if(hit){
    vec3 q=ro+rd*t;vec2 e=vec2(.006,-.006);
    vec3 n=normalize(e.xyy*map(q+e.xyy)+e.yyx*map(q+e.yyx)+e.yxy*map(q+e.yxy)+e.xxx*map(q+e.xxx));
    float ao=clamp(.12+map(q+n*.09)*6.+map(q+n*.22)*1.5,0.,1.);
    n.xz=n.xz*ry;n.yz=n.yz*rx;
    float a=max(dot(n,normalize(vec3(.85,.45,.5))),0.),b=max(dot(n,normalize(vec3(-.95,.1,.35))),0.);
    float s=pow(max(dot(n,normalize(vec3(.4,.35,1.))),0.),18.),rim=pow(1.-max(n.z,0.),2.5);
    col=X*pow(a,1.25)*1.05+Y*pow(b,1.15)*1.05+vec3(1.,.93,.88)*s*.5+mix(Y,vec3(1.),.3)*rim*.22+vec3(.05,.06,.13);
    col*=ao;col=pow(col,vec3(1.35))*1.25;
    solid=1.;col=mix(col,col*1.5+X*.1,mix(step(8.5,A)*step(A,9.5),step(8.5,B)*step(B,9.5),K));
    // How much of the robot is here: its face fades in as another shape turns into it.
    float robot=smoothstep(.45,1.,mix(step(A,.5),step(B,.5),K));
    if(robot>0.){
      vec3 bare=col;
      vec3 o=q-vec3(0.,.12,0.);float v=visor(o.xy);
      col+=(mix(X,Y,smoothstep(.2,-.2,o.x))*.22+.03)*max(n.z,0.)*ao;
      if(phones(o)<.008){
        float ring=length(vec2(length(o.yz-vec2(.06,-.05))-.15,abs(o.x)-.91));
        col=col*.6+vec3(.03,.035,.06)+(o.x>0.?X:Y)*(smoothstep(.02,.07,.09-ring)*(.7+O*.9)+smoothstep(.84,.9,abs(o.x))*(.12+O*.35));
      }else if(o.z>.2&&v<-.012){
        // The glass: nearly black, with the lamps along its edge and a soft sweep of light.
        float far=smoothstep(12.,4.,P.z),sweep=o.x+o.y*.8-.36;
        col=(o.x>0.?X:Y)*(.5*smoothstep(-.09,-.012,v)*far+.12*smoothstep(.09,.05,abs(sweep))*far)+vec3(.004);
        // The eyes: two soft bars that look around and blink, or curl up when happy.
        vec2 g=vec2(abs(o.x-E.x*.09)-.215,o.y-.1-E.y*.07);
        float open=.15*(1.-E.z*.86);vec2 h=abs(g)-vec2(.078,open)+min(.078,open);
        float bar=length(max(h,0.))+min(max(h.x,h.y),0.)-min(.078,open);
        vec2 u=g+vec2(0.,.055);float curl=u.y>0.?abs(length(u)-.105)-.044:length(vec2(abs(u.x)-.105,u.y))-.044;
        float eye=G>.5?curl:bar;
        vec3 light=mix(vec3(.55,.9,1.),mix(Y,X,smoothstep(-.3,.3,o.x)),.12);
        col+=light*(2.1*smoothstep(.012,-.012,eye)+.3*exp(-max(eye,0.)*17.)*far);
        // A small smile, only when happy.
        vec2 m=vec2(o.x-E.x*.09,o.y+.13-E.y*.07);float grin=m.y<0.?abs(length(m)-.08)-.027:length(vec2(abs(m.x)-.08,m.y))-.027;
        col+=light*2.*smoothstep(.01,-.01,grin)*step(.5,G);
      }
      col=mix(bare,col,robot);
      float low=smoothstep(-1.12,-.5,p.y*2.6);if(seed>mix(2.,low*1.1+.02,robot)){col*=.12;solid=.3;}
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
