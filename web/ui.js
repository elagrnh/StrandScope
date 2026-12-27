'use strict';
const $ = id => document.getElementById(id);
let spec, params, data, fa = false, timer, version = 0;
const tr = text => text.split('|')[fa ? 1 : 0] || text.split('|')[0];
function mode() {
  $('mode').textContent = params.pixels ? tr('●  Local crop|●  برش محلی') :
    tr('●  Synthetic data|●  دادهٔ مصنوعی');
}
function labels() {
  document.documentElement.lang = fa ? 'fa' : 'en';
  document.documentElement.dir = fa ? 'rtl' : 'ltr';
  $('lang').textContent = fa ? 'English' : 'فارسی';
  $('csv').textContent = tr('↓  Export CSV|↓  دریافت CSV');
  $('controls').textContent = tr('Parameters|تنظیمات');
  $('reset').textContent = tr('↺ Reset|↺ بازنشانی');
  $('try').textContent = tr('Try this|آزمایش پیشنهادی');
  $('question').textContent = tr(spec.title);
  $('hint').textContent = tr(spec.hint);
  $('note').textContent = tr(spec.extra);
  $('open').hidden = spec.name !== 'StrandScope';
  $('open').textContent = tr('＋ Open local image|＋ انتخاب تصویر محلی');
  mode();
  $('sliders').replaceChildren();
  for (const [key,[name,min,max,step,unit]] of Object.entries(spec.controls)) {
    const label = document.createElement('label');
    label.innerHTML = '<div class="setting"><span>'+tr(name)+'</span><span class="value" dir="ltr"></span></div><input type="range">';
    const input = label.querySelector('input');
    const update = () => label.querySelector('.value').textContent = params[key]+' '+unit;
    Object.assign(input,{id:key,min,max,step,value:params[key]});
    input.oninput = () => { params[key]=+input.value; update(); refresh(); };
    update();
    $('sliders').append(label);
  }
  if (data) render();
}
function render() {
  $('metrics').innerHTML = spec.metrics.map((m,i) =>
    '<div class="stat">'+tr(m)+'<strong>'+data.metrics[i]+'</strong></div>').join('');
  plot(data);
  $('status').textContent = tr('● Local session|● اجرای محلی');
}
function panel(i,info,wide=false) {
  const box=document.createElement('article');
  if (wide) box.className='wide';
  box.innerHTML='<div class="bar"><h2>'+tr(spec.charts[i])+'</h2><span class="tick" dir="ltr">'+info+'</span></div><canvas></canvas>';
  $('plots').append(box);
  const el=box.querySelector('canvas'), w=el.clientWidth, h=el.clientHeight;
  el.width=w*2; el.height=h*2;
  el.setAttribute('aria-label',tr(spec.charts[i])+' '+info);
  const c=el.getContext('2d');
  c.scale(2,2);
  return {c,w,h};
}
async function request(path) {
  const result=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(params)});
  if (!result.ok) throw Error(result.status);
  return result;
}
function refresh() {
  clearTimeout(timer);
  const current=++version;
  $('csv').disabled=true;
  $('status').textContent=tr('Computing…|در حال محاسبه…');
  timer=setTimeout(async()=>{
    try {
      const result=await (await request('/run')).json();
      if (current!==version) return;
      data=result;
      render();
      $('csv').disabled=false;
    } catch (error) {
      if (current===version) $('status').textContent=tr('Check local server|اجرای سرور را بررسی کن');
      console.error(error);
    }
  },110);
}
$('csv').onclick=async()=>{
  try {
    const link=document.createElement('a');
    link.download=spec.name+'.csv';
    link.href=URL.createObjectURL(await (await request('/export')).blob());
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),3000);
  } catch { $('status').textContent=tr('Export failed|خطا در دریافت فایل'); }
};
$('lang').onclick=()=>{fa=!fa; labels();};
$('reset').onclick=()=>{params={...spec.defaults};labels();refresh();};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  e.target.value='';
  if (!file) return;
  try {
    if (file.size>10000000 || !['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error();
    const im=await createImageBitmap(file);
    const scale=Math.max(300/im.width,200/im.height);
    const el=document.createElement('canvas');
    el.width=300; el.height=200;
    const c=el.getContext('2d');
    c.fillStyle='white';c.fillRect(0,0,300,200);
    c.drawImage(im,(300-im.width*scale)/2,(200-im.height*scale)/2,im.width*scale,im.height*scale);
    im.close();
    const rgb=c.getImageData(0,0,300,200).data;
    params.pixels=Array.from({length:60000},(_,i)=>
      Math.round(.299*rgb[4*i]+.587*rgb[4*i+1]+.114*rgb[4*i+2]));
    mode(); refresh();
  } catch { $('status').textContent=tr('Use PNG, JPG or WebP ≤ 10 MB|تصویر معتبر تا ۱۰ مگابایت انتخاب کن'); }
};
window.onresize=()=>{if(data) plot(data);};
async function init() {
  spec=await (await fetch('/lab.json')).json();
  params={...spec.defaults};
  document.title=spec.name+' · elagrnh';
  document.querySelector('h1').textContent=spec.name;
  $('domain').textContent=spec.domain;
  document.documentElement.style.setProperty('--a',spec.accent);
  await document.fonts.ready;
  labels(); refresh();
}
init().catch(()=>{$('status').textContent='Start python app.py and open the printed URL.';});
