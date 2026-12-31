'use strict';
// Pixel World • orthographic islands. Local 3D coordinates are x, depth, elevation.
const Studio = (() => {
 const symbols=[
 'M-9 0h18M0-9v18M-6-6 6 6M6-6-6 6',
 'M4 4l6 6M6-2a8 8 0 1 0-16 0 8 8 0 0 0 16 0',
 'M-5-6l-6 6 6 6M5-6l6 6-6 6M2-9l-4 18',
 'M-10 5 0-10 10 5 0 10zM0-10V2l10 3M0 2l-10 3',
 'M-9 8l3-12 9-6 7 7-6 9zM-9 8 0-1m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 'M-10-4h5l13-6V7L-5 3h-5zM-5 3l2 7h4L-1 4',
 'M-10 8h20M-8 4V0M-2 4V-5M4 4V-2M10 4V-10',
 'M-11-4 0-9 11-4 0 1zM-7 0v6l7 3 7-3V0M11-4v9',
 'M0-10 9-7v7q0 6-9 11-9-5-9-11v-7zM-4 0l3 3 6-7'];
 const glyph=i=>'<path d="'+symbols[i]+'" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>';

 const PI=Math.PI,T=PI*2,cos=Math.cos,sin=Math.sin;
 let ctx;const angle=.51,ca=cos(angle),sa=sin(angle);
 const point=(x,z,h=0)=>[x*ca-z*sa,(x*sa+z*ca)*.48-h*.877];
 const tint=(col,f)=>'#'+col.slice(1).match(/../g).map(c=>Math.min(255,Math.round(parseInt(c,16)*f)).toString(16).padStart(2,'0')).join('');
 function poly(coords,color){
   ctx.beginPath();coords.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle=color;ctx.fill();if(color.length===7){ctx.lineWidth=.48;ctx.strokeStyle=color;ctx.stroke()}
 }
 function line(x,y,X,Y,c,w=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 function oval(x,y,w,h,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,T);ctx.fill()}
 function ring(x,z,y,w,h,c,v=1){ctx.beginPath();ctx.ellipse(x,z,y,w,0,0,T);ctx.lineWidth=v;ctx.strokeStyle=c;ctx.stroke()}
 function bar(a,b,c,w){line(...point(...a),...point(...b),c,w)}
 function block(x,z,h,w,d,t,c){
   const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,H=h+t;
   const u=point(l,a,H),v=point(r,a,H),m=point(r,b,H),n=point(l,b,H);
   poly([point(l,b,h),point(r,b,h),m,n],tint(c,.88));
   poly([point(r,b,h),point(r,a,h),v,m],tint(c,.64));
   poly([u,v,m,n],tint(c,1.09));
 }
 function drum(x,z,h,r,top,t,col,n=10){
   const rim=[],base=[];
   for(let k=0;k<n;k++){
     const a=T*k/n;
     rim.push(point(x+top*cos(a),z+top*sin(a),h+t));base.push(point(x+r*cos(a),z+r*sin(a),h))
   }
   for(let k=0;k<n;k++){
     const j=(k+1)%n;
     if(base[k][0]>base[j][0])poly([base[k],base[j],rim[j],rim[k]],tint(col,.73-.25*cos(T*(k+.5)/n)))
   }
   if(top)poly(rim,tint(col,1.1))
 }
 function pine(x,z,size=1){
   const [a,b]=point(x,z);oval(a+3,b,9*size,4*size,'#164d4755');
   block(x,z,0,3,3,10*size,'#78493f');
   for(let i=0;i<3;i++)drum(x,z,(5+i*6)*size,(9-i*1.7)*size,0,(14-i)*size,['#178067','#2ea766','#78c963'][i],7);
 }
 function shrub(x,z,k){
   const [a,b]=point(x,z);oval(a,b,7,3,'#17465d45');
   for(let i=0;i<3;i++)drum(x+i*3-3,z,0,3,2,3+(i%2)*3,k%2?'#4ec875':'#b1d95a',6)
 }
 const white='#fff1ca',ink='#253752',wood='#985442',gold='#ffb633',red='#f5553d',blue='#347cbc';
 function windowPane(x,z,y,w=5,h=7){
   block(x,z,y,w+2,.8,h+2,wood);block(x,z+.55,y+1,w,.6,h,ink);
   block(x,z+1,y+2,w-1,.4,h-2,'#69e1f8');block(x,z+1.3,y+1,.7,.3,h,white);
 }
 function roof(x,z,h,w,d,c){
   const a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2;
   poly([point(b,l,h),point(b,r,h),point(b,z,h+15)],wood);
   poly([point(a,r,h),point(b,r,h),point(b,z,h+15),point(a,z,h+15)],c);
   for(let j=0;j<5;j++){
     let y=h+j*3-1,Z=r-j*d/10;
     bar([a,Z,y],[b,Z,y],tint(c,.72),1.5);
     for(let k=0;k<5;k++)bar([a+w*k/5,Z,y],[a+w*k/5,Z-d/10,y+3],tint(c,.88),.65)
   }
   bar([a,z,h+15],[b,z,h+15],tint(c,1.23),2.7);
   bar([b,r,h],[b,z,h+15],tint(c,.72),2);
 }
 function house(x,z,w,d,h,c,wall=white){
   block(x,z,0,w+3,d+3,4,'#8590ab');block(x,z,4,w,d,h-4,wall);
   const Z=z+d/2;
   for(const dx of [-1,1]){
     block(x+dx*(w/2-1),Z,4,2.5,2,h-4,wood);
     windowPane(x+dx*w*.31,Z,7,5,8)
   }
   block(x,Z+.4,4,10,1,14,wood);block(x,Z+1,4,7,1,12,ink);
   block(x,Z+3,0,12,6,2,'#c8bdab');block(x,Z+1,2,11,3,2,white);
   roof(x,z,h,w+6,d+6,c);
 }
 function tower(x,z,h,c){
   block(x,z,0,19,18,h,'#d5d4ce');block(x,z,h-4,22,21,4,ink);windowPane(x,z+9,h-17,3,8);
   drum(x,z,h,17,0,20,c,4);drum(x,z,h+19,2,1,5,gold,6)
 }
 function structure(i){
   const [a,b]=point(2,0);oval(a+6,b+1,31,13,'#36655b46');
   if(i===0){
     drum(0,0,0,21,18,5,ink);drum(0,0,5,16,14,11,white);
     drum(0,0,16,14,12,11,red);drum(0,0,27,12,11,10,white);
     drum(0,0,37,11,10,8,red);drum(0,0,45,16,16,4,ink);
     drum(0,0,49,10,10,11,'#ffe880');drum(0,0,60,14,2,10,red);drum(0,0,70,2,1,6,gold);
     for(let j=0;j<4;j++){const x=10*cos(j*PI/3),z=10*sin(j*PI/3);bar([x,z,49],[x,z,60],ink,1.6)}
     block(0,15,4,7,1,9,ink);windowPane(0,12,29,3,4);
     house(-21,4,21,16,14,red);
   }else if(i===1){
     drum(0,0,0,25,25,6,ink);drum(0,0,6,22,22,15,white);drum(0,0,21,25,25,3,gold);
     for(let j=0;j<6;j++)drum(0,0,24+j*3,22*cos(j*PI/12),22*cos((j+1)*PI/12),3,'#568aff',14);
     bar([0,0,36],[21,-4,53],ink,10);bar([16,-3,49],[20,-4,53],gold,12);bar([20,-4,53],[22,-4,55],'#c5faff',9);
     windowPane(0,22,7,6,8);block(16,13,5,6,4,11,ink)
   }else if(i===2){
     house(0,0,42,30,21,'#3f637f','#e98551');
     for(let j=0;j<2;j++){let x=11+j*11,h=50-j*12;block(x,-6,17,8,8,h-17,'#ad5d51');block(x,-6,h,10,10,4,ink);block(x,-6,h-3,9,9,2,white)}
     block(0,17,4,9,2,8,'#ff652e');block(0,18,4,5,2,5,'#ffdf44')
   }else if(i===3){
     drum(0,0,0,19,13,38,'#ffedc5',8);drum(0,0,38,19,0,18,red,8);block(0,18,1,8,2,13,wood);
     drum(0,0,5,19,19,3,wood);windowPane(-9,13,13,3,5)
   }else if(i===4){
     for(let j=0;j<4;j++)block(j%2?12:-12,j<2?-8:8,0,4,4,15,wood);
     block(0,0,13,41,32,3,wood);block(0,0,16,29,23,13,white);
     windowPane(-6,12,17,6,8);windowPane(6,12,17,6,8);roof(0,0,29,38,30,'#db5094');
     for(let j=0;j<6;j++)block(11,18+j*1.7,13-2.3*j,9,2.5,2,wood);
     drum(0,0,46,6,6,2,gold)
   }else if(i===5){
     house(0,-4,41,25,23,'#138d98');
     for(let j=0;j<7;j++){let x=j*6-18;block(x,16,17,6,14,3,j%2?white:red);block(x,23,14,6,1,4,j%2?white:red)}
     block(0,20,0,40,7,7,wood);
     for(let j=0;j<9;j++)drum(j*4-16,20,7,2.4,1.7,4,[gold,'#aada3e',red][j%3],6)
   }else if(i===6){
     block(0,0,0,48,32,4,ink);block(0,-3,4,40,20,21,'#bfc3c9');
     for(let x=-18;x<=18;x+=9){block(x,12,4,5,5,21,white);block(x,12,22,7,7,3,gold)}
     block(0,0,25,46,34,4,white);roof(0,0,29,49,36,'#e49126');block(0,19,0,27,7,2,'#c5bcae');
   }else if(i===7){
     house(-4,0,43,27,25,'#3978cb');tower(16,-2,34,'#3374b3');
     block(-6,15,13,13,1,8,white);block(-6,16,13,1,1,8,wood)
   }else{
     house(0,-4,38,25,25,'#874aca','#b8c6dc');tower(-17,7,30,'#824eb4');tower(17,7,30,'#824eb4');
     block(0,11,0,12,3,16,ink);for(let j=0;j<4;j++)block(-4+j*3,13,6,1,1,10,gold)
   }
 }
 function island(i){
   oval(0,20,82,33,'#89e8dc66');oval(4,23,73,25,'#063e6666');
   ring(0,19,75,28,'#cbfff2aa',1.4);
   // Exposed bands of rock, sand and grass.
   for(const [h,r,u,y,c] of [[-17,49,54,5,'#ebc58a'],[-12,50,50,8,'#8c6b64'],[-4,51,51,4,'#78b744'],[-1,50,50,2,'#9dda57']])drum(0,0,h,r,u,y,c,12);
   for(let j=0;j<15;j++){
    const t=j*.93+i,x=cos(t)*42,z=sin(t)*42;
    if(j%3===0)shrub(x,z,i+j);
    else {let [a,b]=point(x,z,2);oval(a,b,2.2,1.2,j%3===1?'#ffffbe':'#ff9062')}
   }
   for(let j=0;j<6;j++)block(0,20+j*5,1,10,4.5,.45,'#eaca8d');
   pine(-30,-16,.85+.18*(i%3));if(i%3!==0)pine(-37,-6,.8);pine(24,-25,.90+.16*((i+1)%3));if(i!==2&&i!==6)pine(34,-17,.75);
   structure(i);
   if(i===5||i===1||i===6){shrub(-29,23,i);shrub(-27,29,i+1)}else pine(-28,24,.76);shrub(34,13,i);shrub(-20,33,i+1);
   for(let k=0;k<3;k++)block(21+k*4,29-k*3,1,4,5,3+k*1.2,'#9fa8a2');
   // A little flag at the end of the pier.
   bar([12,34,2],[12,34,19],ink,1.7);
   let [x,y]=point(12,34,19);poly([[x,y],[x+12,y+2],[x,y+7]],i%2?'#ff7849':'#f9545e')
 }
 function bridge(x,y,u,v,s){
   const dist=Math.hypot(u-x,v-y),nx=(u-x)/dist,ny=(v-y)/dist;
   if(dist<=100*s)return;
   ctx.save();ctx.translate(x,y+8*s);ctx.scale(1,.52);ctx.rotate(Math.atan2(ny/.52,nx));
   let n=Math.hypot(u-x,(v-y)/.52),a=42*s,b=n-a;
   line(a,5*s,b,5*s,'#053e5366',17*s);line(a,0,b,0,'#81543d',16*s);
   let steps=Math.ceil((b-a)/(6*s));for(let j=0;j<steps;j++){
     let X=a+(j+.5)*(b-a)/steps;
     line(X,-7*s,X,7*s,j%3===1?'#dba164':'#f2c485',(b-a)/steps*.83)
     if(j%5===0)for(let k of [-1,1])oval(X,k*7*s,2*s,3*s,'#75452e');
   }ctx.restore()
 }
 function createMap(canvas,surface){
   const display=canvas.getContext('2d',{alpha:false}),layer=document.createElement('canvas'),nodes=[...surface.querySelectorAll('.seat')];
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   let raf,last=0,W,H,S,R,points,selected=0,was=0,start=0,paused=reduced.matches,disposed=false;
   const time=()=>performance.now()/1000;
   const paintBase=()=>{
     ctx=layer.getContext('2d');ctx.setTransform(R,0,0,R,0,0);
     const grad=ctx.createLinearGradient(0,0,0,H);
     grad.addColorStop(0,'#49cecd');grad.addColorStop(.42,'#239eb7');grad.addColorStop(1,'#196998');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
     let seed=221;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
     for(let i=0;i<W*H/1200;i++){
       let x=rand()*W,y=rand()*H;
       line(x,y,x+3+rand()*19,y,rand()>.52?'#b6fff642':'#0455802d',.6+rand()*1.5);
     }
     for(const [px,py,k] of [[.045,.08,1],[.966,.28,.68],[.025,.71,.52],[.972,.87,1.1]]){
       ctx.save();ctx.translate(W*px,H*py);ctx.scale(S*k,S*k);
       oval(0,8,30,14,'#abfff645');
       drum(0,0,-6,19,13,8,'#7798a4',7);drum(0,0,2,13,13,3,'#89bd4d',7);
       pine(0,0,.76);drum(20,5,-5,7,3,6,'#8ca8aa',6);ctx.restore()
     }
     const pairs=surface.parentElement.clientWidth<650?[[0,1],[0,2],[1,3],[2,4],[3,5],[4,6],[5,7],[6,8],[3,4],[7,8]]:[[1,2],[2,3],[1,4],[4,6],[3,5],[5,8],[2,0],[4,0],[0,7],[5,0],[6,7],[7,8]];
     for(let [i,j] of pairs)bridge(...points[i],...points[j],S);
     for(let i=0;i<9;i++){
       let [x,y]=points[i],s=i===0?S*1.08:S;
       ctx.save();ctx.translate(x,y);ctx.scale(s,s);island(i);ctx.restore()
     }
   };
   function draw(t){
     if(disposed||!points)return;
     ctx=display;ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(layer,0,0);ctx.setTransform(R,0,0,R,0,0);
     for(let i=0;i<72;i++){
       const x=((i*.61803)%1)*W+sin(t+i)*4,y=((i*.77923)%1)*H;
       if(points.some(([a,b])=>Math.abs(a-x)<78*S&&Math.abs(b-y)<65*S))continue;
       const f=Math.max(0,sin(t*1.8+i*99))**5;
       if(f>.05){line(x-4*f,y,x+4*f,y,'#e4fffd',1.5);line(x,y-2*f,x,y+2*f,'#efffff',1)}
     }
     // Windmill rotor, forge smoke and lighthouse lamp are anchored in world space.
     let [x,y]=points[3], [dx,dy]=point(0,19,34);
     ctx.save();ctx.translate(x+dx*S,y+dy*S);ctx.scale(S,S);
     ctx.rotate(-.12);ctx.scale(.9,1);ctx.rotate(t*.8);
     for(let j=0;j<4;j++){ctx.rotate(PI/2);line(0,0,0,-25,wood,2.6);poly([[1,-7],[6,-12],[6,-25],[1,-25]],'#fff2ce');line(1,-25,6,-25,red,2)}
     oval(0,0,4,4,gold);ctx.restore();
     [x,y]=points[2];[dx,dy]=point(11,-6,54);
     for(let j=0;j<4;j++){
       const u=(t*.52+j*.25)%1;ctx.globalAlpha=.75*(1-u);
       oval(x+(dx+u*16)*S,y+(dy-22*u)*S,(3+u*5)*S,(3+u*4)*S,'#fffaee')
     }ctx.globalAlpha=1;
     [x,y]=points[0];oval(x,y-51*S,10*S,7*S,'#fff7ad77');oval(x+cos(t*2)*6*S,y-51*S,3*S,3*S,'#fffcd9');
     // Tiny sailboat follows the coast; wing joints animate independently.
     const compact=surface.parentElement.clientWidth<650;const bx=W*(compact?.50+.025*sin(t*.16):.32+.037*sin(t*.16)),by=H*(compact?.38:.33+.025*cos(t*.27));
     ctx.save();ctx.translate(bx,by);ctx.scale(S*.76,S*.76);
     oval(0,3,19,4,'#b7fff1aa');poly([[-16,-3],[15,-3],[9,3],[-9,3]],'#804232');line(-13,-2,13,-2,gold,2);
     line(0,0,0,-26,wood,1.5);poly([[-2,-25],[-2,-5],[-14,-5]],'#fff2ca');poly([[2,-21],[12,-6],[2,-6]],'#ff7744');ctx.restore();
     for(let i=0;i<3;i++){
       let xx=(W*((compact?.46:.56)+i*.022)+sin(t*.2)*W*(compact?.025:.075)),yy=H*(compact?.63:.665)+sin(i*3+t*.74)*8+6*i;
       let wing=3+sin(t*5+i)*3;
       for(let d of [-1,1])line(xx,yy,xx+d*6*S,yy-wing*S,'#f8ffff',1.8*S)
     }
     const u=paused||!start?1:Math.min(1,Math.max(0,(t-start)/.52)),f=u*u*(3-2*u);
     x=points[was][0]*(1-f)+points[selected][0]*f+30*S;y=points[was][1]*(1-f)+points[selected][1]*f+13*S;
     ctx.save();ctx.translate(x,y);ctx.scale(S,S);oval(0,2,9,3,'#17364866');ctx.translate(0,-Math.sin(u*PI)*27-Math.abs(sin(t*1.9))*1.7);
     block(0,0,0,9,7,8,'#ff6c3d');block(0,0,7,13,11,11,'#ffcc43');
     block(0,6,9,11,1,7,ink);block(-2.6,7,11,1.7,1,3,white);block(2.6,7,11,1.7,1,3,white);
     block(0,0,18,4,4,2,red);ctx.restore()
   }
   function frame(ms){if(disposed||paused||document.hidden)return;if(ms-last>=40){draw(ms/1000);last=ms}raf=requestAnimationFrame(frame)}
   function resume(){cancelAnimationFrame(raf);if(!paused&&!document.hidden)raf=requestAnimationFrame(frame)}
   function resize(){
     W=surface.clientWidth;H=surface.clientHeight;if(!W||!H)return;
     R=Math.min(Math.max(devicePixelRatio||1.0,1.4),2,Math.sqrt(4200000/(W*H)));canvas.width=layer.width=Math.round(W*R);canvas.height=layer.height=Math.round(H*R);
     const narrow=surface.parentElement.clientWidth<650;
     const positions=narrow?[[50,10],[25,30],[75,30],[25,50],[75,50],[25,70],[75,70],[25,90],[75,90]]:[[50,50],[22,18],[50,16],[78,18],[15,50],[85,50],[22,82],[50,83],[78,82]];
     S=narrow?Math.min(W/335,H/782):Math.min(W/810,H/468);
     points=positions.map(([xp,yp],i)=>{
        let x=W*xp/100,y=H*yp/100;
        const n=nodes[i];n.style.left=x+'px';n.style.top=y+'px';n.style.width=134*S+'px';n.style.height=124*S+'px';
        n.style.setProperty('--label',Math.min(S*34,(narrow?.091:.15)*H-18)+'px');
        return [x,y]
     });
     paintBase();draw(paused?0:time());
   }
   const observer=new ResizeObserver(()=>{if(surface.clientWidth!==W||surface.clientHeight!==H)resize()});observer.observe(surface);resize();resume();
   const pauseButton=document.querySelector('[data-cmd="motion"]');
   function sync(){if(!pauseButton)return;pauseButton.innerHTML=paused?'▶':'Ⅱ';pauseButton.setAttribute('aria-label',paused?tr('Gerakkan dunia','Play motion'):tr('Jeda gerakan','Pause motion'));pauseButton.title=pauseButton.getAttribute('aria-label')}
   function pause(on){paused=on;sync();resume();draw(paused?0:time())}
   const pref=e=>pause(e.matches);
   pause(reduced.matches||surface.dataset.paused==='true');
   reduced.addEventListener('change',pref);document.addEventListener('visibilitychange',resume);
   const listeners=nodes.map((n,i)=>{const fn=()=>{if(i===selected)return;was=selected;selected=i;start=time();if(paused)draw(0)};n.addEventListener('focus',fn);n.addEventListener('pointerenter',fn);return fn});
   return {resize,toggle(){pause(!paused);return paused},stop(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();reduced.removeEventListener('change',pref);document.removeEventListener('visibilitychange',resume);nodes.forEach((n,i)=>{n.removeEventListener('focus',listeners[i]);n.removeEventListener('pointerenter',listeners[i])})}}
 }
 return {glyph,createMap};
})();
