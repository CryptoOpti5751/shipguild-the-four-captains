// Original vector scenery, rasterized once per texture. Coordinates are relative to the waterline.
export function paint(scene,key,w,h,fn){
  const tex=scene.textures.createCanvas(key,w,h)
  const c=tex.context
  c.translate(w/2,h/2)
  fn(c)
  tex.refresh()
}
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const tau=Math.PI*2
export function ink(c){
  function path(fill,stroke,width){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function poly(points,fill,stroke,width=1){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    if(fill)c.closePath()
    path(fill,stroke,width)
  }
  function oval(x,y,w,h,fill,stroke,width=1){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);path(fill,stroke,width)
  }
  function glow(x,y,w,h,color){
    const g=c.createRadialGradient(x,y,0,x,y,w)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.save();c.translate(x,y);c.scale(1,h/w);c.translate(-x,-y)
    oval(x,y,w,w,g);c.restore()
  }
  const line=(a,color,w)=>poly(a,null,color,w)
  return {poly,oval,line,glow}
}
export function sea(c){
  const r=random(91), {line}=ink(c)
  const n=1024, data=c.createImageData(n,n)
  const field=new Float32Array(n*n)
  for(let f=4;f<=512;f*=2){
    const rows=f, cols=Math.max(2,f/4)
    const grid=Float32Array.from({length:rows*cols},()=>r()-.5)
    const at=(i,j)=>grid[(j%rows)*cols+i%cols]
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const u=x*cols/n, v=y*rows/n
      const i=u|0,j=v|0,a=u-i,b=v-j
      field[y*n+x]+=((at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b)*Math.pow(f,-.19)
    }
  }
  for(let i=0;i<n*n;i++){
    const v=field[i], wave=Math.max(0,field[i]-field[(i+n)%field.length]-.065)
    data.data.set([4+wave*85,37+v*30+wave*210,56+v*38+wave*255,255],i*4)
  }
  c.putImageData(data,0,0)
  for(let i=0;i<700;i++){
    const x=r()*1024-512,y=r()*1024-512
    line([x,y,x+6,y-1,x+28*r(),y], '#85e2ff24',1)
  }
}
export function vessel(c){
  const {poly,line,glow,oval}=ink(c)
  oval(-3,6,36,15,'#001324aa')
  for(const side of [-1,1]){
    c.save();c.scale(1,side)
    poly([-27,4,-31,17,-14,18,25,8,40,0,-25,0],'#15344b','#84d8ec',2)
    poly([-21,4,-24,12,-8,13,35,0,-12,0],'#d9f2ed')
    poly([-14,1,-10,8,5,7,18,0],'#16445c')
    line([-21,15,0,11,17,7],'#c8ee10',3)
    glow(-29,12,20,8,'#69ffffdd')
    line([-29,8,-29,15],'#eeffff',3)
    c.restore()
  }
  poly([-7,0,-2,-6,13,0,-2,6],'#41c8fb')
  line([-25,0,-9,0],'#f5a32a',4)
}
export function island(c,id,a){
  const r=random(id.charCodeAt(0)),{oval,poly,line,glow}=ink(c)
  const dark='#071627', edge='#548398', light='#bddde2'
  const metal=c.createLinearGradient(0,-180,60,70)
  metal.addColorStop(0,'#60829a');metal.addColorStop(1,'#132f43')
  function lamp(x,y,color=a,s=1){
    glow(x,y,24*s,22*s,color+'99')
    oval(x,y,4*s,3*s,'#fffde6',color,2)
  }
  function drum(x,y,w,h,color=a){
    const d=w*.33
    const g=c.createLinearGradient(x-w,y,x+w,y)
    ;['#284559','#547489','#172b41','#0a1b2f'].forEach((v,i)=>g.addColorStop(i/3,v))
    oval(x,y,w,d,dark,edge,2)
    poly([x-w,y,x-w,y-h,x+w,y-h,x+w,y],g)
    oval(x,y-h,w,d,metal,light,1.5)
    oval(x,y-h,w*.85,d*.85,dark,color,2)
    for(let i=-.86;i<.94;i+=.23){
      const b=y+d*Math.sqrt(1-i*i)
      line([x+w*i,b-3,x+w*i,b-h+5],dark,2)
      line([x+w*i,b-h*.65,x+w*i,b-h*.38],color,Math.max(2,w*.084))
    }
  }
  function beam(x,y,h){
    poly([x-8,y,x-2,y-h,x+2,y-h,x+8,y],dark,edge,2)
    line([x,y-4,x,y-h],a,2);lamp(x,y-h)
  }
  function rock(x,y,w,h){
    poly([x-w,y,x-w*.55,y-h*.77,x+w*.15,y-h,x+w*.49,y-h*.72,x+w,y,x,y+w*.29], '#112036','#34556b')
    poly([x-w,y,x-w*.55,y-h*.77,x+w*.15,y-h,x-w*.14,y-h*.23,x,y+w*.29],'#385169')
    poly([x-w*.55,y-h*.77,x+w*.15,y-h,x+w*.49,y-h*.72,x,y-h*.63],id==='D'?'#cc5726':'#59728b')
    if(id==='D')line([x-w*.6,y-h*.69,x,y-h*.44,x-w*.18,y-h*.15,x,y],'#ff812a',2)
  }
  glow(0,0,420,200,a+'77')
  for(let i=0;i<38;i++){
    const x=r()*530-265
    glow(x,65+r()*75,3+r()*9,40+r()*110,a+'33')
  }
  for(let i=0;i<8;i++)oval(0,0,280+i*8,107+i*5,null,'#9cdffe23',1)
  oval(0,0,312,119,'#0311259a')
  if(id==='K'){
    // Tall bridge, catamaran stabilizers and luminous armoured prow
    for(const y of [-75,66]){
      poly([-239,y-15,110,y-24,235,y-2,110,y+23,-240,y+17,-275,y],metal,edge,3)
      line([-236,y+11,110,y+16,211,y],a,5)
    }
    poly([-285,-41,316,-21,246,49,134,72,-218,60],dark,edge,3)
    poly([-285,-41,-181,-88,133,-84,316,-21,109,35,-230,20],metal,light,2)
    line([-242,33,110,49,294,-7],a,6)
    for(let i=0;i<21;i++)line([-204+16*i,43+i*.55,-195+16*i,43+i*.55],light,3)
    for(let i=0;i<3;i++){
      const x=-185+i*93,y=-15-i*31
      poly([x,y,x+64,y+6,x+60,y-79,x+20,y-52],dark,edge,3)
      line([x+22,y-43,x+47,y-62,x+56,y-12],a,3)
    }
    drum(-66,-27,86,88);drum(-66,-119,55,40)
    beam(-66,-161,106)
    for(let j=0;j<3;j++)line([-127+j*10,-185-j*21,-5-j*10,-185-j*21],light,3)
    for(let x=97;x<205;x+=63){drum(x,-18,29,29);line([x,-49,x+58,-60],light,7)}
    lamp(282,-20)
    return
  }
  for(let i=0;i<42;i++){
    const t=i*tau/42
    rock(Math.cos(t)*245,Math.sin(t)*86,24+r()*32,18+r()*45)
  }
  if(id==='D'){
    oval(0,0,232,82,'#9d562f','#ffb94c',4)
    for(let i=0;i<22;i++)rock(r()*370-185,r()*42-64,20+r()*42,30+r()*124)
    for(const x of [-124,110]){
      line([x,28,x,-129,x+91,-165,x,-111,x,28],'#171d2d',18)
      line([x,28,x,-129,x+91,-165,x,-111,x,28],a,4)
      line([x+88,-161,x+88,-68,x+73,-55,x+68,-69],dark,5)
      drum(x,31,38,42);lamp(x+91,-165)
    }
    c.rotate(-.16)
    poly([-209,-21,93,22,191,1,120,79,-127,66],'#542a24','#ec9657',4)
    for(let x=-150;x<136;x+=26)line([x,63,x-12,-r()*51],'#b96a48',8)
    line([-33,36,-71,-99,-88,-123],'#341b21',11)
    poly([-67,-89,-38,0,39,-18,0,-32,32,-43],'#ebbf84')
    glow(0,45,200,65,'#ff641888')
    return
  }
  drum(0,13,207,44)
  if(id==='S'){
    for(let i=0;i<9;i++){
      const x=(i-4)*60,y=Math.cos(i)*32,h=54+r()*112
      drum(x,y,19,h,'#f45cfa')
      line([x-13,y-h,x+8,y-h-20,x+14,y-h],light,4)
    }
    drum(0,6,104,51)
    const g=c.createRadialGradient(-41,-107,4,0,-62,99)
    g.addColorStop(0,'#e5ffff');g.addColorStop(.4,'#7551c8');g.addColorStop(1,'#151843')
    oval(0,-83,86,78,g,'#edaaff',3)
    for(let j=1;j<=3;j++)oval(0,-83,j*24,78,null,'#f5bcff81',2)
    for(let i=0;i<3;i++)oval(0,-66-i*22,107+i*15,29+i*12,null,'#ed76ffbe',2)
    lamp(0,-160,'#ff6aed',2)
  }else{
    const port=id==='H'
    for(const side of [-1,1]){
      const x=side*158
      for(let j=0;j<5;j++)drum(x+side*(j-2)*33,-48+10*j,29,48+r()*55,port?'#ffcd78':a)
      drum(x,5,37,117)
      if(port){
        drum(x,-119,29,23,'#ffd681')
        poly([x-35,-144,x,-182,x+35,-144,x,-134],metal,light,2)
        lamp(x,-181,'#ffca64',1.6)
      }else{
        beam(x,-114,99)
        line([x-35,-172,x+35,-172],a,4)
        for(let j=1;j<=3;j++)oval(x,-200,j*20,j*9,null,a+'a0',2)
      }
      // Timber piers with gilded end lights
      for(let j=0;j<12;j++){
        const u=side*(119+j*6), v=27+j*8
        poly([u-35,v,u,v-10,u+35,v,u,v+10],'#845e47','#291f25')
        if(j%3===0)lamp(u+side*24,v,'#ffbf69',.68)
      }
    }
    drum(0,22,93,74)
    drum(0,-58,69,48)
    if(port){
      drum(0,-111,43,58,'#ffe98c')
      poly([-54,-173,0,-242,54,-173,0,-158],metal,a,2)
      beam(0,-219,44)
      for(const s of [-1,1])poly([0,-136,s*310,-210,s*305,-157], '#fffdb42a')
      lamp(0,-139,'#fff7a6',2)
      oval(0,84,59,26,dark,a,2)
      for(let i=0;i<8;i++){
        const t=i*tau/8
        poly([0,84,Math.cos(t)*55,84+Math.sin(t)*24,Math.cos(t+.5)*12,84+Math.sin(t+.5)*6],i%2?a:light)
      }
    }else{
      beam(0,-101,153)
      c.translate(0,-179);c.rotate(-.43)
      oval(0,0,84,41,'#1b5140',a,4)
      for(let i=1;i<5;i++)oval(0,0,16*i,8*i,null,a,1)
      line([-80,0,0,-55,80,0],light,3);lamp(0,-55)
    }
  }
}
