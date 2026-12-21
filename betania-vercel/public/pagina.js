const nav = document.querySelector('nav');
const trigger = document.querySelector('.toggle');
function toggleNav(show) {
  nav.classList.toggle('open',show);
  trigger.setAttribute('aria-expanded',String(show));
  trigger.setAttribute('aria-label',show ? 'Fechar menu' : 'Abrir menu');
}
trigger.addEventListener('click',()=>toggleNav(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!trigger.contains(e.target)) toggleNav(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {toggleNav(false);trigger.focus()}
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleNav(false)});
matchMedia('(max-width:1020px)').addEventListener('change',()=>toggleNav(false));
const links = Array.from(nav.querySelectorAll('a'));
const sections = links.map(a=>document.querySelector(a.hash));
let ticking=false;
function setActive(){
  let active=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=window.innerHeight*.38) active=i});
  if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-3)active=links.length-1;
  links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  ticking=false;
}
setActive();
window.addEventListener('scroll',()=>{if(!ticking) {requestAnimationFrame(setActive);ticking=true}},{passive:true});
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const observer = new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.remove('wait');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.appear').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight) {
      el.classList.add('wait');
      observer.observe(el);
      el.addEventListener('focusin',()=>el.classList.remove('wait'));
    }
  });
}

function iniciarAvaliacoes(){
  const panel=document.querySelector('.review-panel');
  const list=panel.querySelector('#comentarios');
  const slides=Array.from(list.children);
  if(slides.length<2)return;
  const controls=panel.querySelector('.review-controls');
  const count=controls.querySelector('.review-count');
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0, touch=null;
  function show(index,direction){
    active=(index+slides.length)%slides.length;
    slides.forEach((slide,i)=>{slide.hidden=i!==active});
    count.textContent=(active+1)+' / '+slides.length;
    if(direction&&!reduceMotion.matches){
      slides[active].animate([
        {opacity:0,transform:'translateX('+direction*16+'px)'},
        {opacity:1,transform:'translateX(0)'}
      ],{duration:320,easing:'ease-out'});
    }
  }
  const step=delta=>show(active+delta,delta);
  controls.querySelector('.prev').addEventListener('click',()=>step(-1));
  controls.querySelector('.next').addEventListener('click',()=>step(1));
  controls.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();
      step(event.key==='ArrowLeft'?-1:1);
    }
  });
  panel.addEventListener('pointerdown',e=>{
    touch=e.isPrimary&&e.pointerType==='touch'&&!e.target.closest('button')?e:null;
  });
  panel.addEventListener('pointercancel',()=>{touch=null});
  panel.addEventListener('pointerup',e=>{
    if(!touch||touch.pointerId!==e.pointerId)return;
    const dx=e.clientX-touch.clientX,dy=e.clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))step(dx<0?1:-1);
  });
  show(0,0);
  list.classList.add('ready');
  controls.hidden=false;
}
iniciarAvaliacoes();

const pedido=document.querySelector('#pedido');
const {nome,celular,email,autorizado,website}=pedido.elements;
const erro=document.querySelector('#form-erro');
const enviar=pedido.querySelector('button');
const textoBotao=enviar.querySelector('span');
const recebido=document.querySelector('#recebido');
const continuar=document.querySelector('#continuar');
function nationalNumber(value){
  let n=value.replace(/\D/g,'');
  if(n.startsWith('55')&&n.length===13)n=n.slice(2);
  if(n.length===12&&n[0]==='0')n=n.slice(1);
  return n;
}
function formatNumber(){
  const n=nationalNumber(celular.value);
  if(/^\d{11}$/.test(n))celular.value='('+n.slice(0,2)+') '+n.slice(2,7)+'-'+n.slice(7);
}
celular.addEventListener('blur',formatNumber);
pedido.addEventListener('input',e=>{
  e.target.setCustomValidity('');
  erro.replaceChildren();
});
pedido.addEventListener('submit',async e=>{
  e.preventDefault();
  if(enviar.disabled)return;
  const fone=nationalNumber(celular.value);
  nome.setCustomValidity(nome.value.trim().length>=2&&/\p{L}/u.test(nome.value)&&!/[<>]/.test(nome.value)?'':'Informe seu nome.');
  celular.setCustomValidity(/^[1-9]\d9\d{8}$/.test(fone)&&! /^(\d)\1{10}$/.test(fone)?'':'Informe o DDD e os nove dígitos do celular.');
  email.setCustomValidity(/^[^@\s<>]+@[^@\s<>.]+(?:\.[^@\s<>.]+)+$/u.test(email.value.trim())?'':'Informe um e-mail válido.');
  if(!pedido.reportValidity())return;
  const dados={nome:nome.value.trim(),celular:'55'+fone,email:email.value.trim(),autorizado:autorizado.checked,website:website.value};
  enviar.disabled=true;
  textoBotao.textContent='Enviando…';
  erro.replaceChildren();
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),12000);
  try{
    const result=await fetch('/api/contato',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(dados),signal:abort.signal});
    if(!result.ok||!(await result.json()).ok)throw Error();
  }catch{
    erro.textContent='Não foi possível confirmar o envio. Tente novamente ou ';
    const link=document.createElement('a');
    link.href='https://api.whatsapp.com/send?phone=5591981425222';
    link.textContent='fale diretamente pelo WhatsApp.';
    link.style.textDecoration='underline';
    erro.append(link);
    return;
  }finally{
    clearTimeout(timer);
    enviar.disabled=false;
    textoBotao.textContent='Enviar e abrir o WhatsApp';
  }
  pedido.reset();
  pedido.hidden=true;
  recebido.hidden=false;
  recebido.focus({preventScroll:true});
  window.location.assign(continuar.href);
});
