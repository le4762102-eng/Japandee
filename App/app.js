const $=id=>document.getElementById(id),c=$('c'),g=c.getContext('2d'),msg=t=>$('msg').textContent=t;
// mỗi mục: [khóa, nhãn, mặc định, min|danh sách|kiểu, max, bước]
const UI={
'Nhạc':[['@song','Chọn nhạc'],['start','Cắt từ (giây)',0,0,600,1],['end','Đến (giây, 0 = hết bài)',0,0,600,1],['sens','Độ nhạy nhịp',1,.4,2.5,.1]],
'Nền':[['@bg','Ảnh nền'],['@vid','Video nền'],['dim','Làm tối',.3,0,.9,.05],['zoom','Nền nảy theo nhịp',.4,0,1,.05],['flash','Nháy sáng',0,0,1,.05]],
'Tên bài':[['text','Chữ (mỗi dòng một hàng)','Tên bài\nhát','area'],['@art','Ảnh chữ PNG'],['@font','Font chữ'],['fx','Hiệu ứng','Đập nhịp',['Đập nhịp','Glitch RGB','Lắc nghiêng','Đổi màu']],['size','Cỡ chữ',.13,.05,.25,.01],['bounce','Độ nảy',1,0,3,.1],['ty','Cao/thấp',.45,.1,.9,.01]],
'Logo':[['@logo','Chọn logo'],['ls','Cỡ',.18,.05,.6,.01],['lx','Ngang',.12,0,1,.01],['ly','Dọc',.08,0,1,.01]],
'Sóng & Hạt':[['wave','Kiểu sóng','Tắt',['Tắt','Đáy mờ','Đối xứng','Vòng tròn','Đường']],['color','Màu','#00e5ff','color'],['pt','Hạt','Bụi sáng',['Tắt','Bụi sáng','Tuyết','Đom đóm']]],
'Khung hình':[['ratio','Tỉ lệ','16:9',['16:9','9:16','1:1']],['res','Độ phân giải','720p',['720p','1080p']],['fps','FPS','30',['30','60']]]};
let saved={};try{saved=JSON.parse(localStorage.getItem('bs'))||{}}catch(e){}
const S={},M={};let au=new Audio(),ac,an,dest,rec,hit=0,font='',beat;
const keep=()=>{try{localStorage.setItem('bs',JSON.stringify(S))}catch(e){}};
function size(){const k=S.res=='1080p'?1.5:1;[c.width,c.height]={'16:9':[1280,720],'9:16':[720,1280],'1:1':[720,720]}[S.ratio].map(v=>v*k)}
for(const[tab,items]of Object.entries(UI)){
 const b=document.createElement('button'),p=document.createElement('section');b.textContent=tab;$('tabs').append(b);$('panels').append(p);
 b.onclick=()=>{for(const x of $('tabs').children)x.className=x==b?'on':'';for(const x of $('panels').children)x.className=x==p?'show':''};
 for(const[k,name,def,a,max,step]of items){
  const l=document.createElement('label');p.append(l);
  if(k[0]=='@'){l.className='file';l.textContent=name;const f=document.createElement('input');f.type='file';if(k=='@vid')f.accept='video/*';else if(k!='@song'&&k!='@font')f.accept='image/*';l.append(f);f.onchange=()=>f.files[0]&&load(k.slice(1),f.files[0]);continue}
  l.className='f';l.textContent=name;S[k]=saved[k]??def;
  const e=document.createElement(Array.isArray(a)?'select':a=='area'?'textarea':'input');
  if(Array.isArray(a))a.forEach(v=>e.add(new Option(v)));else if(a=='color')e.type='color';else if(a!='area'){e.type='range';e.min=a;e.max=max;e.step=step}
  e.id='k_'+k;e.value=S[k];l.append(e);const out=()=>{if(e.type=='range')l.firstChild.textContent=name+': '+S[k]};out();
  e.oninput=()=>{S[k]=e.type=='range'?+e.value:e.value;out();if(k=='ratio'||k=='res')size();keep()}}}
$('tabs').firstChild.click();size();
const LOOK={'🌌 Ngân hà':['#00e5ff','Vòng tròn','Bụi sáng','Đập nhịp',.1,200],'🌸 Sakura':['#ff7ab8','Đối xứng','Tuyết','Đập nhịp',.2,320],'🔥 Remix':['#ff5a1f','Đáy mờ','Đom đóm','Glitch RGB',.6,10],'🌈 Neon':['#b36bff','Đường','Bụi sáng','Đổi màu',.3,270]};
const set=(k,v)=>{const e=$('k_'+k);e.value=v;e.oninput()};
function look([col,wave,pt,fx,flash,hue]){set('color',col);set('wave',wave);set('pt',pt);set('fx',fx);set('flash',flash);S.hue=hue;keep()}
const any=a=>a[Math.random()*a.length|0];
for(const[name,v]of Object.entries(LOOK)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>look(v);$('looks').append(b)}
$('dice').onclick=()=>{const h=Math.random()*360|0;const t=document.createElement('canvas').getContext('2d');t.fillStyle=`hsl(${h} 100% 62%)`;look([t.fillStyle,any(['Vòng tròn','Đối xứng','Đáy mờ','Đường']),any(['Bụi sáng','Tuyết','Đom đóm']),any(['Đập nhịp','Glitch RGB','Lắc nghiêng','Đổi màu']),Math.random()*.4,h]);msg('🎲 Style mới, chưa ưng thì lắc tiếp.')};
const rings=[];
// dò nhịp: so độ tăng tiếng trầm với 1,5 giây vừa qua
function makeBeat(){let prev,h=[],peak=0,last=-1e9;return(m,now,sens)=>{let f=0;if(prev)m.forEach((v,i)=>f+=Math.max(0,v-prev[i]));prev=m;
 while(h.length&&now-h[0][0]>1500)h.shift();const n=h.length||1,av=h.reduce((a,x)=>a+x[1],0)/n,sd=Math.sqrt(h.reduce((a,x)=>a+(x[1]-av)**2,0)/n);h.push([now,f]);peak=Math.max(f,peak*.995);
 if(h.length<8||now-last<220||f<=av+1.3*sd/sens||f<peak*.15/sens)return 0;last=now;return Math.min(1,.4+.6*f/peak)}}
async function load(k,f){const url=URL.createObjectURL(f);try{
 if(k=='song'){rec?.state=='recording'&&rec.stop();au.src=url;beat=makeBeat();S.text=f.name.replace(/\.[^.]+$/,'');document.querySelector('textarea').value=S.text;keep();msg('Đã nạp nhạc.')}
 else if(k=='font'){const face=new FontFace('f'+Date.now(),await f.arrayBuffer());await face.load();document.fonts.add(face);font=face.family}
 else if(k=='vid'){const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src=url;v.play().catch(()=>{});M.vid=v;M.bg=null}
 else{const i=new Image();i.src=url;await i.decode();M[k]=i;if(k=='bg')M.vid=null}
}catch(e){msg('Không đọc được file này.')}}
function setup(){if(ac)return;ac=new(window.AudioContext||webkitAudioContext)();const s=ac.createMediaElementSource(au);an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;s.connect(an);s.connect(ac.destination);dest=ac.createMediaStreamDestination?.();dest&&s.connect(dest)}
async function play(){if(!au.src)return msg('Chọn nhạc trước.');setup();await ac.resume();if(au.currentTime<S.start||(S.end&&au.currentTime>=S.end))au.currentTime=S.start;M.vid?.play().catch(()=>{});await au.play().catch(()=>msg('Không phát được file này.'))}
const stop=()=>{au.pause();rec?.state=='recording'&&rec.stop()};
$('play').onclick=()=>au.paused?play():stop();au.onplay=()=>$('play').textContent='Dừng';au.onpause=()=>$('play').textContent='Phát';au.onended=stop;
au.ontimeupdate=()=>$('seek').value=au.currentTime/au.duration*1000||0;$('seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration};
$('rec').onclick=async()=>{if(rec?.state=='recording')return stop();if(!au.src)return msg('Chọn nhạc trước.');setup();if(!window.MediaRecorder||!dest||!c.captureStream)return msg('Máy này không quay được video.');
 au.currentTime=S.start;await play();const type=['video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t)),parts=[];
 rec=new MediaRecorder(new MediaStream([...c.captureStream(+S.fps).getVideoTracks(),...dest.stream.getAudioTracks()]),{mimeType:type,videoBitsPerSecond:6e6});
 rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>{$('rec').textContent='Xuất';const r=new FileReader();r.onload=()=>{window.webkit?.messageHandlers?.save?.postMessage({name:'song-nhac.'+(type.includes('mp4')?'mp4':'webm'),data:r.result.split(',').pop()});msg('Xong.')};r.readAsDataURL(new Blob(parts,{type}))};
 rec.start(1000);$('rec').textContent='Dừng';msg('Đang quay, giữ màn hình mở.')};
const P=Array.from({length:90},()=>[Math.random(),Math.random(),1+Math.random()*2.5,.0004+Math.random()*.0015]);
const freq=new Uint8Array(1024),low=new Float32Array(1024);
function draw(t){requestAnimationFrame(draw);const w=c.width,h=c.height,m=Math.min(w,h),live=!au.paused;
 if(S.end&&live&&au.currentTime>=S.end)stop();
 let b=0;if(an&&live){an.getByteFrequencyData(freq);an.getFloatFrequencyData(low);b=beat?.([...low.slice(2,10)].map(d=>10**(d/20)),t,S.sens)||0}else freq.fill(0);
 hit=Math.max(b,hit*.86);if(b>.6)rings.push(0);document.documentElement.style.setProperty('--beat',hit.toFixed(2));
 g.fillStyle='#070916';g.fillRect(0,0,w,h);const hu=S.hue??saved.hue??220;
 for(let i=0;i<3;i++){const x=w*(.5+.4*Math.sin(t/(4000+i*1300)+i*2)),y=h*(.5+.35*Math.cos(t/(5000+i*900)+i)),z=g.createRadialGradient(x,y,0,x,y,m*(.7+hit*.2));z.addColorStop(0,`hsla(${hu+i*45},95%,55%,.38)`);z.addColorStop(1,'#0000');g.fillStyle=z;g.fillRect(0,0,w,h)}
 const bg=M.vid?.videoWidth?M.vid:M.bg;if(bg){const bw=bg.videoWidth||bg.width,bh=bg.videoHeight||bg.height,k=Math.max(w/bw,h/bh)*(1+hit*S.zoom*.08);g.drawImage(bg,(w-bw*k)/2,(h-bh*k)/2,bw*k,bh*k)}
 g.fillStyle=`rgba(0,0,0,${S.dim})`;g.fillRect(0,0,w,h);g.fillStyle=`rgba(255,255,255,${hit*hit*S.flash*.4})`;g.fillRect(0,0,w,h);
 if(S.pt!='Tắt'){g.fillStyle=S.pt=='Đom đóm'?'#ffdc6ecc':'#fff8';for(const p of P){p[1]=(p[1]+(S.pt=='Tuyết'?p[3]:-p[3])*(1+hit*3)+1)%1;g.beginPath();g.arc(p[0]*w,p[1]*h,p[2]*m/720,0,7);g.fill()}}
 g.fillStyle=g.strokeStyle=S.color;g.lineWidth=m/220;const n=64,v=i=>freq[Math.floor((i/n)**1.6*370)+2]/255;
 if(S.wave=='Đường'){g.beginPath();for(let i=0;i<n;i++)g.lineTo(i/(n-1)*w,h*.8-v(i)*h*.2*(i%2?1:-1));g.stroke()}
 else if(S.wave!='Tắt')for(let i=0;i<n;i++){const x=(i+.2)*w/n,d=v(i)*h*.18+2;
  if(S.wave=='Đáy mờ'){g.globalAlpha=.45;g.fillRect(x,h-d,w/n*.5,d);g.globalAlpha=1}else if(S.wave=='Đối xứng')g.fillRect(x,h*.8-d/2,w/n*.6,d);
  else{const a=i/n*6.283,r=m*.25,R=r+d*.8;g.beginPath();g.moveTo(w/2+Math.cos(a)*r,h/2+Math.sin(a)*r);g.lineTo(w/2+Math.cos(a)*R,h/2+Math.sin(a)*R);g.stroke()}}
 for(let i=rings.length-1;i>=0;i--){const q=rings[i]+=.035;if(q>=1){rings.splice(i,1);continue}g.globalAlpha=(1-q)*.6;g.lineWidth=m/160*(1-q)+1;g.beginPath();g.arc(w/2,h*S.ty,m*(.12+q*.6),0,7);g.stroke()}g.globalAlpha=1;g.shadowColor=S.color;g.shadowBlur=14;
 const k=1+hit*.1*S.bounce;g.save();g.translate(w/2,h*S.ty);g.scale(k,k);if(S.fx=='Lắc nghiêng')g.rotate(Math.sin(t/110)*hit*.08);
 g.shadowColor='#fff';g.shadowBlur=8+hit*40;
 if(M.art){const f=Math.min(w*.7/M.art.width,h*.5/M.art.height)*S.size/.13;g.drawImage(M.art,-M.art.width*f/2,-M.art.height*f/2,M.art.width*f,M.art.height*f)}
 else{const L=S.text.split('\n'),fs=m*S.size;g.font=`700 ${fs}px ${font||'"Snell Roundhand",cursive'}`;g.textAlign='center';g.textBaseline='middle';
  L.forEach((s,i)=>{const y=(i-(L.length-1)/2)*fs;if(S.fx=='Glitch RGB'&&hit>.15){g.fillStyle='#f06';g.fillText(s,-hit*fs*.08,y,w*.85);g.fillStyle='#0ef';g.fillText(s,hit*fs*.08,y,w*.85)}
   g.fillStyle=S.fx=='Đổi màu'?`hsl(${t/20%360} 100% 80%)`:'#fff';g.fillText(s,0,y,w*.85)})}
 g.restore();
 if(M.logo){const f=m*S.ls/Math.max(M.logo.width,M.logo.height);g.drawImage(M.logo,w*S.lx-M.logo.width*f/2,h*S.ly-M.logo.height*f/2,M.logo.width*f,M.logo.height*f)}}
requestAnimationFrame(draw);
