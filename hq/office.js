/* Little World · hand-painted cutaway. Art is rasterized once at sprite resolution.
   Text and live state use the display resolution so labels stay sharp at zoom. */
(() => {
  'use strict';
  const W = 480, H = 300;
  const stations = [
    [240,170], [166,138], [240,106], [314,138], [92,170],
    [388,170], [166,202], [314,202], [240,234]
  ];
  const states = {idle:'#a4b2ce', running:'#58efc1', queued:'#bcaaff', review:'#ffcc80', done:'#74e5c3'};
  const inks = '#191c3c', milk = '#fff5ee';
  // Jacket, highlight, hair, hair highlight, complexion, shadow.
  const people = [
    ['#5740b6','#ab92ff','#272340','#544774','#ffc496','#d88871'],
    ['#227a93','#71deff','#673d44','#c6734d','#f4a87a','#ca6a59'],
    ['#be5239','#ffa06a','#23213a','#524056','#cc805a','#a84c42'],
    ['#397e80','#61ebcf','#c0bedb','#fff7e4','#f7bb93','#da8363'],
    ['#ac4079','#ff8fb9','#923d70','#f57ba0','#ffcaac','#d47770'],
    ['#7360cf','#b7a2ff','#543483','#a377d8','#c97e5c','#a9574a'],
    ['#b16a36','#ffce79','#302335','#774151','#ffbc85','#cc7563'],
    ['#355ba9','#78a2ff','#89483f','#e08353','#ffc8a2','#d78064'],
    ['#2a7072','#76debd','#232440','#4b5481','#db976e','#ae5b53']
  ];
  function paint() {
    const sheet = document.createElement('canvas');
    sheet.width=W; sheet.height=H;
    const c=sheet.getContext('2d');
    let seed=632;
    const rnd=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n);
    const q = Math.round;
    function box(x,y,w,h,color){
      c.fillStyle=color; c.fillRect(q(x),q(y),q(w),q(h));
    }
    function line(x,y,X,Y,color,thick=1){
      let n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
      for(let i=0;i<=n;i++) box(x+(X-x)*i/n,y+(Y-y)*i/n,1,thick,color);
    }
    function oval(x,y,w,h,color){
      for(let i=-h;i<=h;i++){
        let a=q(w*Math.sqrt(1-i*i/(h+.4)**2));
        box(x-a,y+i,2*a+1,1,color);
      }
    }
    function shine(x,y,r,color){
      let g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
      box(x-r,y-r,2*r,2*r,g);
    }
    // Diamond footprint defined by two half-widths and a front corner.
    function slab(x,y,a,b,h,top,left,right,edge){
      for(let i=-a;i<b;i++){
        let near=y-q(Math.abs(i)*3/7), far=y-q((i< b-a ? 2*a+i : 2*b-i)*3/7);
        box(x+i,far-h,1,near-far+1,top);
        box(x+i,near-h+1,1,h,i<0?left:right);
        if(edge) box(x+i,near-h,1,1,edge);
      }
    }
    function plant(x,y,s=1){
      c.save(); c.translate(x,y); c.scale(s,s);
      oval(0,0,11,4,'#27204966');
      box(-5,-8,10,9,inks); box(-4,-7,8,7,'#b2a6db'); box(-4,-7,4,6,'#ebe0fa');
      box(-6,-9,12,4,inks); box(-5,-8,10,2,'#f7e6ed');
      for(let [a,b,d,e] of [[-8,-17,-2,-11],[7,-21,1,-12],[-3,-26,0,-15],[9,-13,4,-10],[-8,-11,-3,-9],[2,-19,0,-10]]){
        line(0,-9,d,e,'#174758',2);
        oval((a+d)/2,(b+e)/2,3,4,'#185865');
        line(a,b,d,e,'#29a792',3); line(a+1,b,d+1,e,'#56dba9',2); box(a,b,2,2,'#9ef4bb');
      }
      c.restore();
    }
    box(0,0,W,H,'#131629');
    shine(240,167,240,'#6566bd64');
    for(let x=0;x<W;x+=10)for(let y=0;y<H;y+=10)box(x,y,1,1,'#929fd929');
    for(let i=0;i<36;i++){
      let x=rnd(W),y=rnd(H);
      box(x,y,1,1,'#aaaadc88');
      if(i%6===0){box(x-1,y,3,1,'#969ae288');box(x,y-1,1,3,'#969ae288');}
    }
    slab(240,294,235,235,6,'#101129','#101129','#101129');
    slab(240,288,234,234,13,'#626396','#343664','#282953','#8888cc');
    slab(240,281,234,234,2,'#868acb','#8075ce','#5651a7');
    slab(240,278,234,234,6,'#8889bc','#505384','#373b6e','#c4bff8');
    // Tile rows on the same 3:7 slope as the room.
    for(let i=0;i<19;i++)for(let j=0;j<19;j++){
      let x=240+(i-j)*12, y=269-(i+j)*36/7;
      slab(x,y,12,12,0,['#8786b7','#8283b4','#8988ba','#8283b4','#8180b2'][rnd(5)],'','','#7778ab');
    }
    function wall(right){
      c.save(); if(right){c.translate(W,0);c.scale(-1,1);}
      const base=x=>173-q((x-6)*3/7);
      function panel(x,z,w,h,color){
        for(let i=x;i<x+w;i++)box(i,base(i)-z-h,1,h,color);
      }
      panel(6,0,234,65,inks);
      panel(9,1,231,62,right?'#62659e':'#8184b9');
      for(let i=10;i<240;i+=23){
        panel(i,3,1,58,'#45477655');panel(i+1,3,1,58,'#b7b5eb55');
      }
      panel(6,61,234,5,'#c2bdec');panel(6,60,234,1,'#fff2ff');
      panel(6,57,234,3,'#474774');panel(6,56,234,1,'#a99adf');
      panel(6,0,234,6,'#414571');panel(6,5,234,2,'#aaaadd');
      panel(6,-5,234,5,'#31356738');
      panel(6,0,5,63,'#454775');panel(6,0,2,65,'#a7a3de');
      function windowBay(x,w){
        panel(x-2,14,w+4,41,'#a19dd7');panel(x-1,15,w+2,40,inks);
        for(let j=0;j<34;j++){
          panel(x+2,18+j,w-4,1,'rgb('+(193-j*4)+','+(133-j*2)+','+(208-j)+')');
        }
        for(let j=0;j<22;j++){let a=x+3+rnd(w-6);box(a,base(a)-37-rnd(14),1,1,milk);}
        if(right){
          oval(x+17,base(x+17)-43,5,5,'#ffe9bf');shine(x+17,base(x+17)-43,18,'#ffd2966b');
        }
        for(let k=0;k<2;k++)for(let i=x+2;i<x+w-3;){
          let n=Math.min(x+w-i-2,5+rnd(7)), h=(k?4:10)+rnd(12);
          let top=base(i)-18-h;
          box(i,top,n,h+1,k?'#333c76':'#6461ad');
          if(rnd(3)===0)box(i+1,top-4,1,5,'#53539a');
          for(let u=1;u<n-1;u+=3)for(let v=2;v<h-3;v+=4)if(rnd(3))
            box(i+u,top+v,1,2,rnd(2)?'#ffcd99':'#88baff');
          i+=n;
        }
        panel(x,15,w,3,inks);
        for(let i=x+q(w/3);i<x+w-4;i+=q(w/3)){
          panel(i,16,3,37,'#302f5a');panel(i,16,1,37,'#9294ce');
        }
        panel(x-2,12,w+5,3,'#4d4f87');panel(x-2,14,w+5,2,'#d5cbfc');
      }
      windowBay(23,85);
      if(!right){
        panel(123,5,57,45,inks);
        panel(125,6,53,42,'#444774');
        for(let r=0;r<3;r++){
          let z=8+14*r;
          for(let a=127;a<174;a+=5){
            let h=5+rnd(7);
            panel(a,z,4,h,['#e19080','#9c98ea','#71c4c6','#e8bccb','#c6c7ff'][rnd(5)]);
            panel(a,z+2,4,1,'#f8e5de');
          }
          panel(123,z-2,58,2,'#aea4db');
        }
        panel(123,49,58,2,'#e4d5ff');
        // Framed landscape.
        panel(193,22,31,29,inks);panel(195,24,27,25,'#dedcfe');
        panel(197,26,23,21,'#656abb');
        oval(205,base(205)-41,3,3,'#ffca89');
        for(let u=197;u<220;u++)panel(u,26,1,q(5+5*Math.sin(u/3)),'#a99af6');
      }else{
        panel(125,23,96,30,'#454579');panel(126,25,94,28,inks);
        panel(128,27,90,24,'#353365');
        panel(129,50,88,1,'#ab98fc');
        c.save(); c.translate(173,base(173)-38); c.transform(-1,3/7,0,1,0,0);
        c.font='900 15px monospace';c.textAlign='center';c.textBaseline='middle';
        c.shadowColor='#846aff';c.shadowBlur=7;c.fillStyle='#eae3ff';c.fillText('BORIS HQ',0,0);
        c.restore();
      }
      for(let x of [15,115,230]){
        panel(x,27,5,20,'#414475');panel(x+1,30,3,15,'#ffc395');panel(x+2,31,2,13,'#fff7db');
        shine(x,base(x)-38,21,'#ffbf7e67');
      }
      c.restore();
    }
    wall(false); wall(true);
    shine(72,136,75,'#ffb7c139');shine(409,132,80,'#90b9ff48');
    plant(34,176,1.35); plant(446,176,1.35);
    plant(206,102,.9); plant(274,102,.9);
    plant(122,144,.8); plant(358,144,.8);
    // Side cabinets and a small analog coffee maker.
    function cabinet(x,y){
      slab(x,y,19,10,16,'#c0bbed','#555383','#414571','#ede8ff');
      for(let d=0;d<2;d++){
        line(x-17,y-11+d*6,x-2,y-5+d*6,inks);
        line(x-12,y-12+d*6,x-7,y-10+d*6,'#d2cef8');
      }
    }
    cabinet(127,218);
    slab(125,194,8,6,14,'#4f507a',inks,'#353864','#7981b7');
    box(119,181,5,2,'#ff965a');box(119,185,5,5,'#dde6fe');box(121,185,3,1,'#87514c');
    plant(135,198,.55);
    cabinet(354,218);
    for(let d=0;d<3;d++)slab(350,194-d*3,9,5,3,'#fff3dc',['#976dd4','#6cd0bb','#f8a56e'][d],'#a5a6df');
    plant(363,198,.75);
    // Seating area on the front edge.
    function bench(mirror){
      c.save();if(mirror){c.translate(W,0);c.scale(-1,1);}
      slab(200,249,30,14,8,'#8e79ce','#52438c','#494781','#c5b2ff');
      for(let i=0;i<3;i++){
        let x=178+i*10,y=230+i*4;
        slab(x,y+5,9,9,3,'#b6a0fa','#7760c1','#5951a1','#dacaff');
        slab(x-7,y+9,10,3,11,'#ae96f2','#715ab7','#5c499f','#d4beff');
      }
      plant(161,230,.9);c.restore();
    }
    bench(false);bench(true);
    function worker(i){
      const [jacket,trim,hair,light,skin,shade]=people[i];
      let glasses=[0,3,6,7].includes(i);
      // Seat, casters, high back.
      box(-19,4,4,10,inks);box(-24,11,14,2,inks);box(-23,13,3,2,inks);box(-12,13,3,2,inks);
      box(-24,-12,13,17,inks);box(-26,-10,12,13,inks);
      box(-24,-10,10,12,'#47456e');box(-24,-10,2,12,trim);
      box(-22,1,23,6,inks);box(-21,2,20,2,'#555282');
      // Hoodie and collar.
      box(-18,-9,17,14,inks);box(-17,-8,15,11,jacket);box(-13,-8,9,5,trim);
      box(-14,-2,2,3,trim);box(-8,-2,1,3,milk);
      if(i===4||i===7){oval(-19,-13,5,9,inks);oval(-19,-14,4,7,hair);}
      if(i===4||i===6){oval(-16,-24,6,6,inks);oval(-16,-24,5,5,hair);box(-18,-28,5,2,light);}
      // Hair silhouette.
      box(-17,-26,15,18,inks);box(-20,-23,20,13,inks);box(-18,-25,17,15,hair);
      box(-19,-22,18,11,hair);box(-15,-26,11,1,hair);
      box(-16,-24,8,2,light);box(-18,-22,3,3,light);
      if(i===2||i===0||i===5){
        box(-16,-28,6,4,inks);box(-11,-29,5,4,inks);box(-6,-27,4,3,inks);
        box(-15,-27,5,3,hair);box(-10,-28,3,4,hair);box(-5,-26,2,2,hair);
        box(-12,-26,4,1,light);
      }
      box(-15,-18,16,9,inks);box(-13,-10,12,3,inks);box(-14,-18,14,9,shade);
      box(-12,-19,12,9,skin);box(-11,-10,10,2,skin);
      box(-16,-16,3,4,skin);box(-14,-20,4,4,hair);box(-10,-20,4,2,hair);
      box(-3,-21,3,2,hair);box(-12,-13,3,1,shade);box(-2,-13,2,1,shade);
      if(glasses){
        box(-12,-17,13,2,inks);box(-11,-17,6,5,inks);box(-4,-17,5,5,inks);
        box(-10,-16,4,3,'#7874aa');box(-3,-16,3,3,'#7874aa');
        box(-10,-16,2,1,'#ccedff');box(-3,-16,2,1,'#ccedff');
      }
      box(-8,-16,2,3,inks);box(-2,-16,2,3,inks);box(-6,-11,3,1,'#944d51');
      if(i===1||i===8){
        box(-20,-25,18,7,inks);box(-19,-24,16,5,jacket);box(-18,-24,12,2,trim);
        box(-13,-21,17,3,inks);box(-12,-21,15,2,trim);
      }
      if(i===0||i===2||i===4||i===8){
        box(-18,-24,3,11,inks);box(-16,-26,4,3,inks);box(-13,-27,7,2,trim);
        box(-17,-23,2,6,trim);box(-20,-18,7,8,inks);box(-19,-17,5,6,jacket);
        box(-18,-16,3,4,trim);box(-18,-16,2,1,milk);
      }
      if(i===3||i===5){box(-11,-20,5,2,light);box(-16,-21,7,2,light);}
      // Desk with metal legs, illuminated lip, keyboard and notebook.
      for(let [x,y] of [[-12,7],[10,16],[32,7]]){
        box(x,y-6,4,11,inks);box(x+1,y-5,1,9,'#918db9');box(x-1,y+4,6,2,inks);
      }
      slab(10,15,25,26,5,'#cabfea','#514f82','#39385c','#f7ecff');
      line(-13,6,9,15,inks);line(10,15,34,5,inks);
      line(-9,6,7,13,trim);
      slab(3,6,10,4,2,'#484967',inks,inks);
      for(let k=0;k<4;k++)line(-3+2*k,-1+k,1+2*k,-3+k,'#bcb6e8');
      box(-15,-5,7,7,inks);box(-14,-4,5,5,trim);
      box(-12,-1,9,5,inks);box(-12,-1,7,4,jacket);box(-7,-1,5,3,skin);
      box(-2,-7,6,4,inks);box(-1,-6,5,2,skin);
      slab(15,3,6,6,2,'#666893','#393857',inks);
      box(13,-10,4,11,inks);box(14,-8,2,8,'#74739b');
      // Displays use individual palettes and small app details.
      for(let x=4;x<26;x++){
        let y=-q((x-4)*3/7);
        box(x+2,y-16,1,16,'#5e6088');box(x,y-16,1,16,inks);
        box(x,y-16,1,1,'#a7a7ce');
        if(x>5&&x<24) {
          box(x,y-14,1,11,'#202b52');box(x,y-14,1,2,jacket);
          if(i===6||i===5)box(x,y-3-(x%4+1)*2,1,(x%4+1)*2,x%4===0?'#202b52':trim);
          else if(i===4||i===1)box(x,y-8+q(Math.sin(x/2)*2),1,3,trim);
          else for(let l=0;l<3;l++)if(x>7&&x<19+l*2&&rnd(6))box(x,y-11+l*3,1,1,[trim,'#77d9fa','#cbb5ff'][l]);
        }
      }
      shine(11,-11,19,trim+'35');
      box(21,-4,2,1,'#8df7d3');
      // Ceramic cup.
      box(23,-1,6,7,inks);box(28,0,3,4,inks);box(24,0,4,5,trim);
      box(24,0,4,1,'#613e4b');box(24,1,1,3,milk);
    }
    for(const i of [2,1,3,4,0,5,6,7,8]){
      let [x,y]=stations[i];
      oval(x,y+9,34,10,'#28255558');oval(x,y+8,26,8,'#2825554d');
      c.save();c.translate(x,y);if(x>240)c.scale(-1,1);
      worker(i);c.restore();
    }
    return sheet;
  }
  let scene;
  window.drawOffice=function(canvas,agents,selectedId,onSelect){
    scene ||= paint();
    const ctx=canvas.getContext('2d');
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    let hovered=-1, width=0, height=0, ratio=0, scale=1, dx=0, dy=0;
    function draw(){
      ctx.setTransform(1,0,0,1,0,0);
      ctx.fillStyle='#131629';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(scale,0,0,scale,dx,dy);
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(scene,0,0);
      const font=Math.max(7.2,Math.min(9.5,11*ratio/scale));
      ctx.font='700 '+font+'px system-ui, sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      agents.slice(0,9).forEach((a,i)=>{
        const [x,y]=stations[i], active=a.id===selectedId, over=i===hovered, color=states[a.status]||states.idle;
        if(active||over){
          ctx.lineWidth=active?1.2:.85;ctx.strokeStyle=active?'#fff1bc':'#eee9ff';
          ctx.beginPath();
          for(const [u,v,p,r] of [[-34,-26,6,6],[34,-26,-6,6],[-34,16,6,-6],[34,16,-6,-6]]){
            ctx.moveTo(x+u+p,y+v);ctx.lineTo(x+u,y+v);ctx.lineTo(x+u,y+v+r);
          }
          ctx.stroke();
        }
        const w=Math.ceil(ctx.measureText(a.name).width)+15,h=font+5;
        ctx.beginPath();ctx.roundRect(x-w/2,y+25-h/2,w,h,3);
        ctx.fillStyle=active?'#efe9ff':over?'#39365c':'#18192feb';ctx.fill();
        ctx.lineWidth=.7;ctx.strokeStyle=active?'#ffffff':over?'#f2e9ff':'#8888be';ctx.stroke();
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(x-w/2+5.5,y+25,2,0,2*Math.PI);ctx.fill();
        if(active){ctx.strokeStyle='#55557a';ctx.lineWidth=.55;ctx.stroke();}
        ctx.fillStyle=active?'#241c45':'#f3f2ff';ctx.fillText(a.name,x+3.3,y+25);
        if(a.status==='running'){
          const phase=reduce.matches?0:(Date.now()/1200+i*.17)%1;
          ctx.globalAlpha=1-phase;
          ctx.strokeStyle=color;ctx.lineWidth=.9;ctx.beginPath();ctx.arc(x-w/2+5.5,y+25,2+phase*3,0,2*Math.PI);ctx.stroke();
          ctx.globalAlpha=1;
        }
      });
    }
    function resize(){
      width=canvas.clientWidth||480;height=canvas.clientHeight||300;
      ratio=Math.min(3,window.devicePixelRatio||1);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      scale=Math.min(canvas.width/W,canvas.height/H);
      dx=(canvas.width-W*scale)/2;dy=(canvas.height-H*scale)/2;
      draw();
    }
    function locate(e){
      const r=canvas.getBoundingClientRect();
      const x=((e.clientX-r.left)*canvas.width/r.width-dx)/scale;
      const y=((e.clientY-r.top)*canvas.height/r.height-dy)/scale;
      return stations.findIndex(([a,b],i)=>agents[i]&&Math.abs(a-x)<36&&y>=b-31&&y<b+32);
    }
    function hover(i){
      if(i===hovered)return;
      hovered=i;canvas.style.cursor=i===-1?'':'pointer';draw();
    }
    const move=e=>hover(locate(e)),leave=()=>hover(-1),click=e=>{const i=locate(e);if(i>=0)onSelect(agents[i].id);};
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerleave',leave);
    canvas.addEventListener('click',click);
    window.addEventListener('resize',resize);
    resize();
    const clock=agents.some(a=>a.status==='running')?setInterval(()=>{
      if(!document.hidden&&!reduce.matches)draw();
    },100):null;
    return ()=>{
      clearInterval(clock);observer.disconnect();
      window.removeEventListener('resize',resize);
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',leave);
      canvas.removeEventListener('click',click);
      canvas.style.cursor='';
    };
  };
})();
