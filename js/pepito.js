// Sobre mí: al tocar a Pepito sonríe, la cámara entra por su ojo y adentro está la presentación
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const vi=document.querySelector('#sobre'),es=vi.querySelector('#escena'),den=vi.querySelector('.dentro'),partes=[...den.children],titulo=den.querySelector('h2'),aros=[...es.querySelectorAll('[data-r]')],serv=document.querySelector('#servicios');
  vi.classList.add('activo');titulo.tabIndex=-1;
  // Medidas del dibujo: centro del personaje, centro del ojo y radio de la pupila
  const CX=440,CY=470,OX=470,OY=268,PUPILA=17,tramo=(a,b,n)=>Math.min(1,Math.max(0,(n-a)/(b-a))),suave=n=>n*n*(3-2*n);
  let n=0,turno=0; // n: 0 dormido, 1 adentro. turno: cancela la animación anterior si empieza otra
  function pinta(v){
    n=v;
    const W=es.clientWidth||innerWidth,H=es.clientHeight,base=Math.min(W/780,(H-28)/860),z=Math.exp(suave(tramo(0,.68,n))*Math.log(11)),k=base*z,q=Math.min(1,(1-1/z)*1.1); // k: px por unidad del dibujo
    const x=CX+(OX-CX)*q,y=CY+(OY-CY)*q;
    es.setAttribute('viewBox',`${x-W/k/2} ${y-H/k/2} ${W/k} ${H/k}`);
    // La ventana nace dentro de la pupila y termina cubriendo la sección
    const tope=Math.hypot(W,H)/2+4,abre=tramo(.3,.68,n),r=PUPILA*.84*k*tramo(.22,.38,n),R=r+(tope-r)*abre**2.4;
    den.style.clipPath=abre<1?`circle(${R}px at calc(50% + ${(OX-x)*k}px) calc(50% + ${(OY-y)*k}px))`:'none';
    es.style.visibility=abre<1?'':'hidden';
    partes.forEach((e,i)=>e.style.opacity=suave(tramo(.58+i*.09,.73+i*.09,n)));
    den.inert=n<1; // los enlaces no se pueden tocar hasta que se ven
  }
  const mirada=(dx,dy)=>{for(const e of aros){const m=Math.max(0,1-e.dataset.r/215);e.setAttribute('transform',`translate(${(dx*m).toFixed(1)} ${(dy*m).toFixed(1)})`)}};
  const espera=ms=>new Promise(f=>setTimeout(f,ms));
  const anima=(ms,yo,paso)=>new Promise(f=>{let t0;requestAnimationFrame(function c(t){t0??=t;const p=Math.min(1,(t-t0)/ms);if(yo!==turno)return;paso(p);p<1?requestAnimationFrame(c):f()})});
  const duerme=()=>{turno++;vi.classList.remove('abierto');mirada(0,0);pinta(0)};
  const adentro=()=>{turno++;vi.classList.add('abierto');pinta(1)};

  const toca=vi.querySelector('.toca');
  // Dormido, el ojo entreabierto sigue al cursor
  toca.addEventListener('pointermove',e=>{const c=toca.getBoundingClientRect();mirada(((e.clientX-c.left)/c.width-.5)*110,((e.clientY-c.top)/c.height-.3)*60)});
  toca.addEventListener('pointerleave',()=>{if(!vi.classList.contains('abierto'))mirada(0,0)});
  // Las animaciones solo corren cuando se ve
  new IntersectionObserver(([e])=>vi.classList.toggle('visto',e.isIntersecting),{threshold:.35}).observe(vi);
  toca.addEventListener('click',async()=>{
    const yo=++turno;mirada(0,0);
    vi.classList.add('abierto');vi.scrollIntoView();
    es.animate([{transform:'none'},{transform:'scale(1.03,.96)'},{transform:'scale(.985,1.025)'},{transform:'none'}],{duration:420,easing:'ease-out'});
    await espera(650);if(yo!==turno)return; // un momento para ver la sonrisa
    await anima(2500,yo,pinta);
    titulo.focus({preventScroll:true});
  });
  den.querySelector('.volver').addEventListener('click',async e=>{
    e.preventDefault();
    const yo=++turno;
    await anima(1150,yo,p=>pinta(1-suave(p)));
    // Mira hacia arriba, toma impulso y la página sube
    es.animate([{transform:'none'},{transform:'translateY(1.2%) scale(1.015,.98)',offset:.45},{transform:'translateY(-1.6%) scale(.99,1.02)',offset:.75},{transform:'none'}],{duration:760,easing:'ease-in-out',delay:150});
    await anima(320,yo,p=>mirada(0,-46*suave(p)));
    await espera(430);if(yo!==turno)return;
    serv.scrollIntoView();
    const h=serv.querySelector('h2');h.tabIndex=-1;h.style.outline='none';h.style.boxShadow='none';h.focus({preventScroll:true});
    // Vuelve a dormirse cuando ya no se ve
    new IntersectionObserver(([v],o)=>{if(yo!==turno)o.disconnect();else if(!v.isIntersecting){o.disconnect();duerme()}}).observe(vi);
  });
  // Contacto abre directo; Sobre mí siempre pasa por Pepito
  document.querySelector('.menu a[href="#contacto"]').addEventListener('click',adentro);
  document.querySelector('.menu a[href="#sobre"]').addEventListener('click',()=>{const c=vi.getBoundingClientRect();if(c.top>innerHeight||c.bottom<0)duerme()});
  addEventListener('resize',()=>pinta(n));
  if(location.hash==='#contacto')adentro();else pinta(0);
}
