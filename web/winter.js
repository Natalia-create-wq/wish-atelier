function paintWinter(){
 const c=document.querySelector('.winter');if(!c)return;
 const W=1500,H=360;c.width=W;c.height=H;const g=c.getContext('2d');let seed=181;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 function poly(pts,color){g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
 const glow=g.createLinearGradient(0,0,W,H);glow.addColorStop(0,'#62567e');glow.addColorStop(.50,'#957897');glow.addColorStop(1,'#b68f99');g.fillStyle=glow;g.fillRect(0,0,W,H);
 for(let i=0;i<260;i++){let x=rand()*W,y=rand()*H,r=rand()*1.7+.6;g.fillStyle='rgba(255,246,232,'+(.2+rand()*.6)+')';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(i%24===0){poly([[x,y-7],[x+1.5,y-1.5],[x+6,y],[x+1.5,y+1.5],[x,y+7],[x-1.5,y+1.5],[x-6,y],[x-1.5,y-1.5]],'#f9e9c8')}}
 function hill(base,amp,color,phase){const pts=[[0,H]];for(let x=0;x<=W;x+=10)pts.push([x,base+amp*Math.sin(x/195+phase)+10*Math.sin(x/90)]);pts.push([W,H]);poly(pts,color)}
 hill(299,30,'#c9aec5',2);
 function tree(x,y,h,col,snow){g.fillStyle=col;g.fillRect(x-h*.025,y-h*.42,h*.05,h*.42);for(let j=0;j<4;j++){let top=y-h+j*h*.15,bottom=top+h*(.38+j*.018),r=h*(.105+j*.036);poly([[x,top],[x+r*.58,top+h*.2],[x+r,bottom],[x+r*.4,bottom-3],[x,bottom+3],[x-r*.45,bottom-2],[x-r,bottom]],col);poly([[x,top],[x+r*.60,top+h*.21],[x+r*.12,top+h*.17],[x-r*.18,top+h*.20],[x-r*.5,top+h*.17]],snow)}}
 for(let i=0;i<95;i++){const x=rand()*W;if(x<430||x>1100)tree(x,311+Math.sin(x/200)*15,20+rand()*52,'#a68fa9','#d5c1d3')}
 hill(332,33,'#ecdae4',3);
 function house(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y-h,w,h);g.fillStyle='#8e7085';g.fillRect(x+w*.69,y-h*1.63,w*.11,h*.57);poly([[x-w*.12,y-h],[x+w*.47,y-h*1.78],[x+w*1.13,y-h]],'#80677d');poly([[x-w*.14,y-h-2],[x+w*.47,y-h*1.86],[x+w*1.15,y-h-2],[x+w*1.04,y-h+2],[x+w*.45,y-h*1.65],[x-w*.05,y-h+3]],'#faf0ef');for(let i=0;i<2;i++){let a=x+w*(.15+i*.47),b=y-h*.8;g.fillStyle='#ffe3aa';g.fillRect(a,b,w*.19,h*.39);g.fillStyle=col;g.fillRect(a+w*.09,b,1,h*.39);g.fillRect(a,b+h*.2,w*.19,1)}}
 house(139,315,55,34,'#a77f90');house(208,322,43,24,'#b393a4');house(1235,313,48,32,'#ae909c');house(1305,315,79,48,'#a27d91');
 for(const [x,y,h] of [[24,347,138],[95,334,100],[285,346,76],[345,351,52],[1418,346,124],[1473,358,164],[1175,347,72]])tree(x,y,h,'#796b89','#e2cdda');
 hill(366,24,'#fff5f5',2);
}
