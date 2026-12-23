// Dernière étape de l'image : exposition, courbe de couleurs, étalonnage, vignettage, grain, et effets d'impact.
import * as T from 'three';
export const passeFinale=()=>({uniforms:{tDiffuse:{value:null},ex:{value:1.42},co:{value:1.34},sa:{value:1.28},om:{value:new T.Color('#ffffff')},ha:{value:new T.Color('#ffffff')},t:{value:0},vi:{value:.16},fl:{value:0},ce:{value:new T.Vector2(.5,.5)},ab:{value:0},fc:{value:new T.Color('#fff')},gr:{value:0},gn:{value:0},asp:{value:1.78},fo:{value:0},tF:{value:null},uF:{value:new T.Vector4(1,1,0,0)},im:{value:0},no:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform sampler2D tF;uniform vec4 uF;uniform float fo,no,im,ex,co,sa,t,vi,fl,ab,gr,asp,gn;uniform vec3 om,ha,fc;uniform vec2 ce;varying vec2 u;



  // courbe franche : blancs propres, couleurs vives, comme un celluloïd
  vec3 agx(vec3 c){c=max(c,0.)*.74;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.2126,.7152,.0722));c=l+(c-l)*(sa*.86);return clamp(c,0.,1.);}
  void main(){vec2 d=u-ce;vec3 c;
   if(ab>.001){vec3 s=vec3(0.);float w=0.;for(int i=0;i<7;i++){float k=float(i)/6.;vec2 q=ce+d*(1.-ab*.075*k);s+=vec3(texture2D(tDiffuse,q+d*ab*.018).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q-d*ab*.018).b);w+=1.;}c=mix(texture2D(tDiffuse,u).rgb,s/w,.35+.45*smoothstep(.12,.6,length(d)));}else c=texture2D(tDiffuse,u).rgb;
   float al=1.;if(fo>.5){al=clamp(texture2D(tDiffuse,u).a,0.,1.);c/=max(al,.02);} // studio : les combattants se posent sur un décor peint
   if(no>.01){float m=max(c.r,max(c.g,c.b));c*=mix(1.,mix(.30,1.,smoothstep(.75,1.9,m)),no);} // ultime : seule la lumière du jutsu reste
   c*=ex;c=agx(c);c=mix(vec3(0.),vec3(1.),pow(max(c,0.),vec3(1./2.2)));
   float l=dot(c,vec3(.3,.59,.11));c=mix(c*mix(om,vec3(1.),smoothstep(0.,.45,l)),c*mix(vec3(1.),ha,smoothstep(.5,1.,l)),step(.45,l));c=mix(c,vec3(l),gr);
   if(im>.5){float g=smoothstep(.30,.36,l);c=mix(vec3(1.),vec3(.03,.02,.05),g);} // image d'impact, comme dans un dessin animé
   vec2 q=(u-.5)*vec2(min(asp,1.78)/1.78,1.);c*=1.-vi*pow(length(q)*1.32,2.6);
   if(fo>.5)c=mix(texture2D(tF,u*uF.xy+uF.zw).rgb,c,al);c=mix(c,fc,fl);c+=(fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*gn;gl_FragColor=vec4(c,1.);}`});
