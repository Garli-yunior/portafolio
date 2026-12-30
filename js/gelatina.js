// Servicios: cuando una tarjeta se apoya sobre la anterior, las dos rebotan apenas, como gelatina
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const filas=[...document.querySelectorAll('.pila li')],tarj=filas.map(l=>l.firstElementChild);
  const llego=l=>getComputedStyle(l).position==='sticky'&&l.getBoundingClientRect().top<=parseFloat(getComputedStyle(l).top)+1;
  const mueve=(e,cuadros,duration)=>e.animate(cuadros.map(transform=>({transform,easing:'ease-in-out'})),{duration});
  let antes=filas.map(llego),pide=0;
  const mira=()=>{
    pide=0;
    const ahora=filas.map(llego),i=ahora.findLastIndex((v,n)=>v&&!antes[n]);antes=ahora;
    if(i<1)return;
    // La que llega se aplasta y se estira cada vez menos; la de abajo se hunde un poco
    mueve(tarj[i],['none','scale(1.014,.978)','scale(.993,1.011)','scale(1.005,.994)','scale(.998,1.002)','none'],760);
    mueve(tarj[i-1],['none','translateY(5px)','translateY(-3px)','translateY(1px)','none'],640);
  };
  addEventListener('scroll',()=>{pide||=requestAnimationFrame(mira)},{passive:true});
}
