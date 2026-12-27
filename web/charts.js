'use strict';
const cyan='#5ae9f1', purple='#ae89ff', pink='#ff5289', mint='#60edc0', gold='#ffb76c';
function line(c,x,y,u,v,color,width=1) {
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function dot(c,x,y,r,color) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
}
function text(c,msg,x,y,color='#aca5c4',align='center') {
  c.fillStyle=color;c.font='11px monospace';c.textAlign=align;c.fillText(msg,x,y);
}
function raster({c,w,h},matrix,colors,ceiling=1,stretch=false) {
  const a=matrix[0].length,b=matrix.length,buf=document.createElement('canvas');
  buf.width=a;buf.height=b;
  const g=buf.getContext('2d'),im=g.createImageData(a,b);
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){
    const f=Math.max(0,Math.min(1,matrix[j][i]/ceiling))*(colors.length-1);
    const k=Math.min(colors.length-2,Math.floor(f)),t=f-k;
    for(let n=0;n<3;n++) im.data[4*(j*a+i)+n]=colors[k][n]*(1-t)+colors[k+1][n]*t;
    im.data[4*(j*a+i)+3]=255;
  }
  g.putImageData(im,0,0);
  const scale=Math.min(w/a,h/b),width=stretch?w:a*scale,height=stretch?h:b*scale;
  const left=(w-width)/2,top=(h-height)/2;
  c.imageSmoothingEnabled=false;c.drawImage(buf,left,top,width,height);
  return {left,top,scale};
}
function plot(d) {
  $('plots').replaceChildren();$('plots').className='images';
  raster(panel(0,'300 × 200'),d.field,[[0,0,0],[255,255,255]],255);
  const p=panel(1,'8-neighbor');
  const {left,top,scale}=raster(p,d.field,[[6,4,17],[53,40,86],[100,70,152]],255);
  const bins=Array(10).fill(0);
  for(const [x,y,size] of d.dots) {
    const u=left+(x+.5)*scale,v=top+(y+.5)*scale;
    p.c.strokeStyle=cyan;p.c.lineWidth=1.3;p.c.beginPath();
    p.c.arc(u,v,(Math.sqrt(size/Math.PI)+2)*scale,0,2*Math.PI);p.c.stroke();
    dot(p.c,u,v,1.4,pink);
    bins[Math.min(9,Math.floor(size/10))]++;
  }
  const {w,h,c}=panel(2,'px  /  count',true);
  const dx=w/10;
  bins.forEach((v,i)=>{
    const x=dx*(i+.5),y=h-22-(h-41)*v/Math.max(1,...bins);
    c.fillStyle=i%2?purple:cyan;
    c.fillRect(x-.33*dx,y,.66*dx,h-22-y);
    text(c,v,x,y-6,'#eeeafa');text(c,i===9?'90+':(i*10)+'–'+(i*10+9),x,h-5);
  });
}
