{
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12});
$$('.sube').forEach(e=>io.observe(e));
// Portada: el líquido sale del logo y se aquieta. Al tocar el logo lo absorbe; al tocarlo otra vez lo suelta de otro color
const hero=$('.hero'),tec=$('.teclas'),lz=$('#liquido'),gl=lz.getContext('webgl2',{premultipliedAlpha:true});
let U;
if(gl){
const VS='#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}';
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform vec4 logo;uniform float t,R,dpr,alto;uniform vec3 c1,c2,c3,dedo;
float caja(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
vec2 raiz(vec2 z){float m=length(z);return vec2(sqrt(max(0.,(m+z.x)*.5)),(z.y<0.?-1.:1.)*sqrt(max(0.,(m-z.x)*.5)));}
void main(){
 vec2 px=vec2(gl_FragCoord.x,alto-gl_FragCoord.y);
 vec2 p=(px-logo.xy)/logo.z;float h=logo.w/logo.z,d=max(0.,caja(p,vec2(1.,h)));
 // Curvas grandes: casi nada junto al logo, más fuertes al alejarse
 float a=smoothstep(0.,1.1,d);
 vec2 g=px-dedo.xy;p+=normalize(g+.01)*dedo.z*.32*exp(-dot(g,g)/pow(logo.z*.42,2.))*smoothstep(0.,.25,d); // el cursor empuja el líquido
 vec2 q=p+a*vec2(.34*sin(p.y*3.1+t*.9)+.13*sin(p.y*6.3-t*1.1+p.x),.24*sin(p.x*2.6-t*.8)+.10*cos(p.x*5.+t+p.y*2.));
 // Coordenadas elípticas: mu = distancia al logo, nu = vuelta alrededor de él
 vec2 z=q/.93,s1=raiz(z-vec2(1,0)),s2=raiz(z+vec2(1,0));
 vec2 w=z+vec2(s1.x*s2.x-s1.y*s2.y,s1.x*s2.y+s1.y*s2.x);
 float mu=log(length(w)),nu=atan(w.y,w.x),nu2=nu<0.?nu+6.28318:nu;
 float onda=1.1*sin(nu*2.)+.7*sin(nu*4.+t*.6)+1.2*sin(mu*5.-t*1.3+nu);
 float f1=nu*70./6.28318+onda,f2=nu2*70./6.28318+onda,fw=min(fwidth(f1),fwidth(f2))+1e-4;
 float n=mod(floor(f1),70.),f=fract(f1)-.5,k=mod(n,5.),az=fract(sin(n*12.9898)*43758.5453);
 // El frente avanza como una sola masa ondulada
 float borde=.4*smoothstep(0.,.3,R)+R*(.84+.10*sin(nu*3.+1.)+.08*sin(nu*7.-t*.7)+.05*az)-mu-f*f*.16*min(R*2.,1.); // el .4 hace que todo el contorno del logo empiece a soltar a la vez
 float e=min((.5-abs(f))/fw,borde/(fwidth(mu)+abs(f)*1.1*fw+1e-4))/dpr;
 vec3 c=k<.5||k>2.5&&k<3.5?c1:k>1.5&&k<2.5?c3:c2;
 c=mix(vec3(.07,.04,.086),c,smoothstep(.62,1.,e/min(2.6,.17/fw/dpr)));
 float al=smoothstep(0.,1.,borde/(fwidth(mu)+1e-4)/dpr);o=vec4(c*al,al);
}`;
const pr=gl.createProgram();for(const[k,x]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(k);gl.shaderSource(h,x);gl.compileShader(h);gl.attachShader(pr,h)}
gl.linkProgram(pr);
if(gl.getProgramParameter(pr,gl.LINK_STATUS)){gl.useProgram(pr);U=n=>gl.getUniformLocation(pr,n)}else console.warn(gl.getProgramInfoLog(pr));
}
const suave=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const colores=[ // el primero es el del logo; después van rotando
['#FF8A1F','#5B2A86','#F0663D'],
['#E9FBF1','#2FA36F','#FF8A1F'],
['#B79BE0','#5B2A86','#E9FBF1'],
['#F59BB0','#F0663D','#5B2A86']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),quieto=matchMedia('(prefers-reduced-motion:reduce)');
const LLENO=3.7;let color=0,fuera=true,R=0,t=0,energia=0,paso=null,antes=0,cuadro=0,vez=0;const dedo={x:0,y:0,f:0};
function pinta(){
 if(!U)return;
 const dpr=Math.min(devicePixelRatio||1,1.5),H=lz.getBoundingClientRect(),w=Math.round(H.width*dpr),h=Math.round(H.height*dpr);
 if(lz.width!==w||lz.height!==h){lz.width=w;lz.height=h}
 const E=tec.getBoundingClientRect();
 gl.viewport(0,0,w,h);
 gl.uniform4f(U('logo'),(E.left+E.width/2-H.left)*dpr,(E.top+E.height/2-H.top)*dpr,E.width/2*dpr,E.height/2*dpr);
 gl.uniform1f(U('t'),t);gl.uniform1f(U('R'),R);gl.uniform1f(U('dpr'),dpr);gl.uniform1f(U('alto'),h);
 gl.uniform3f(U('dedo'),dedo.x*dpr,dedo.y*dpr,dedo.f);
 colores[color].forEach((c,i)=>gl.uniform3f(U('c'+(i+1)),...rgb(c)));
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
}
function sigue(ahora){
 const dt=Math.min(.05,(ahora-antes)/1000||.016);antes=ahora;
 if(paso){paso.x+=dt/paso.s;R=paso.de+(paso.a-paso.de)*suave(paso.x);energia=Math.max(energia,1.5);if(paso.x>=1){const f=paso.fin;paso=null;f()}}
 t+=dt*energia;energia*=Math.exp(-dt*.75);dedo.f*=Math.exp(-dt*1.6);
 pinta();
 // Al aquietarse deja de dibujar: no gasta batería
 cuadro=paso||energia>.02?requestAnimationFrame(sigue):0;
}
const mueve=()=>{if(U&&!cuadro){antes=performance.now();cuadro=requestAnimationFrame(sigue)}};
const hasta=(a,s)=>new Promise(fin=>{if(!U)return fin();paso={de:R,a,s,x:0,fin};mueve()});
async function toca(){
 const yo=++vez;fuera=!fuera;tec.setAttribute('aria-label','Logo JOTA: '+(fuera?'absorber':'soltar')+' el líquido');
 if(quieto.matches){if(fuera)color=(color+1)%colores.length;R=fuera?LLENO:0;pinta();return}
 tec.classList.remove('cae');tec.classList.add('vibra');
 if(R>.02)await hasta(0,fuera?.3:.95);
 if(yo!==vez)return;
 if(fuera){color=(color+1)%colores.length;await hasta(LLENO,2)}
 if(yo===vez)tec.classList.remove('vibra');
}
tec.addEventListener('click',toca);
hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||quieto.matches)return;const H=hero.getBoundingClientRect();dedo.x=e.clientX-H.left;dedo.y=e.clientY-H.top;dedo.f=Math.min(1,dedo.f+.12);energia=Math.max(energia,.5);mueve()});
new ResizeObserver(()=>{if(!cuadro)pinta()}).observe(hero);
if(quieto.matches){R=LLENO;t=2;pinta()}else{tec.classList.add('cae');setTimeout(async()=>{if(vez)return;tec.classList.replace('cae','vibra'); // si 'cae' quedara puesta, se repetiría al terminar de vibrar
 await hasta(LLENO,2.2);if(!vez)tec.classList.remove('vibra')},1000)}
// La Nona Blanca: la sección entera toma los colores de la hora elegida
const horas=[['#F6F1E6','#3F5232','de mañana, con sol y jardín'],['#F3E2C4','#4A3320','de tarde, con cielo anaranjado'],['#1B2538','#F3EBD6','de noche, con las ventanas encendidas']];
$$('[data-h]').forEach(b=>b.addEventListener('click',()=>{const n=+b.dataset.h,s=$('#nona');
s.style.setProperty('--cf',horas[n][0]);s.style.setProperty('--ct',horas[n][1]);
$$('[data-h]').forEach(x=>x.setAttribute('aria-pressed',x===b));
$$('.capas img').forEach((m,i)=>{m.classList.toggle('ve',i===n);m.alt=i===n?'Fachada de La Nona Blanca '+horas[n][2]:'';m.toggleAttribute('aria-hidden',i!==n);if(i!==n)m.setAttribute('aria-hidden','true')})}));
// El mensaje se arma mientras la persona escribe
const f=$('#form'),arma=()=>{const n=$('#nombre').value.trim(),i=$('#idea').value.trim(),t=`Hola Jota${n?', soy '+n:''}${n?'. Necesito ':', necesito '}${$('#servicio').value}.${i?'\n'+i:''}`;$('#globo').textContent=t;$('#enviar').href='https://wa.me/5493777754905?text='+encodeURIComponent(t)};
f.addEventListener('input',arma);f.addEventListener('change',arma);f.addEventListener('submit',e=>{e.preventDefault();$('#enviar').focus()});arma();
}
