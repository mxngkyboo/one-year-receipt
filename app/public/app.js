// 1년 영수증 앱
// 첫 화면 + 장보기(진열대, 계산대, 장바구니) + 쿠폰 + 영수증(출력, 서명, 이미지 받기)
// 진행 상황은 이 브라우저에 저장돼서, 새로고침해도 이어서 할 수 있어요.

// 질문 목록: [가치, 질문, 별점 문구]
const HINT=['새해 다짐','설날','새 학기, 봄','벚꽃','가정의 달','상반기 마무리','장마','여름휴가','추석','단풍','수능, 첫추위','크리스마스'];
const Q=[
['행복','이 달에 제일 크게 웃었던 순간은?','행복도는?'],['행복','이 달에 제일 많이 먹은 음식은?','맛은?'],['행복','이 달에 나를 신나게 한 노래는?','신남은?'],['행복','이 달에 가장 푹 쉰 날은?','꿀맛은?'],['행복','이 달에 받은 최고의 선물은?','기쁨은?'],['행복','이 달에 제일 잘 산 물건은?','만족도는?'],['행복','이 달에 본 것 중 최고의 콘텐츠는?','재미는?'],['행복','이 달의 소확행은?','행복도는?'],['행복','이 달에 가장 맛있었던 간식은?','맛은?'],['행복','이 달에 제일 자주 간 장소는?','애정도는?'],['행복','이 달에 나를 웃게 한 사진은?','행복도는?'],['행복','이 달에 제일 신났던 하루는?','신남은?'],['행복','이 달에 나에게 준 선물은?','만족도는?'],['행복','이 달에 제일 맛있게 먹은 한 끼는?','맛은?'],['행복','이 달에 가장 마음 편했던 순간은?','편안함은?'],
['성취','이 달에 해낸 일 중 제일 뿌듯한 건?','뿌듯함은?'],['성취','이 달에 새로 시작한 습관은?','꾸준함은?'],['성취','이 달에 끝낸 일 하나는?','후련함은?'],['성취','이 달에 칭찬받은 일은?','으쓱함은?'],['성취','이 달에 새로 배운 것 하나는?','성장한 느낌은?'],['성취','이 달에 미루지 않고 해낸 일은?','뿌듯함은?'],
['감사','이 달에 가장 고마웠던 사람은?','고마움은?'],['감사','이 달에 가장 많이 연락한 사람은?','친밀함은?'],['감사','이 달에 나를 도와준 사람은?','고마움은?'],['감사','이 달에 같이 밥 먹어서 좋았던 사람은?','즐거움은?'],['감사','이 달에 위로가 된 한마디는?','따뜻함은?'],['감사','이 달에 고마웠던 물건은?','고마움은?'],
['경험','이 달에 처음 해 본 건?','새로움은?'],['경험','이 달에 처음 가 본 곳은?','또 가고 싶은 정도는?'],['경험','이 달에 처음 먹어 본 음식은?','신기함은?'],['경험','이 달에 용기 내서 한 일은?','떨림은?'],['경험','이 달에 다녀온 나들이는?','즐거움은?'],['경험','이 달에 처음 만난 사람이나 모임은?','반가움은?']
].map(([v,q,r],i)=>({id:i,v,q,r}));
const OTHER=['성취','감사','경험'];

// 작은 도우미
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const won=n=>n.toLocaleString('ko-KR');

// 화면 상태
const fresh=()=>({step:'start',m:0,qi:0,phase:'answer',qid:null,qv:'행복',seen:[],ans:[],draft:'',star:0,coupon:'',name:''});
let S=fresh();

// 저장하기, 불러오기 (브라우저의 localStorage에 글자로 보관)
const KEY='receipt2026';
try{
  const saved=JSON.parse(localStorage.getItem(KEY));
  if(saved&&saved.ans){S=saved;if(S.step!=='start'){S.resumeStep=S.step;S.step='start'}}
}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let lastKey='';

// 질문 고르기, 다음 질문, 다음 달
const answered=()=>new Set(S.ans.map(a=>a.qid));
function pick(v,not){
  const done=answered();
  let pool=Q.filter(q=>q.v===v&&!done.has(q.id)&&!S.seen.includes(q.id)&&q.id!==not);
  if(!pool.length)pool=Q.filter(q=>q.v===v&&!done.has(q.id)&&q.id!==not);
  if(!pool.length)pool=Q.filter(q=>q.v===v);
  return pool[Math.floor(Math.random()*pool.length)].id;
}
function startMonth(){S.qi=0;S.qv='행복';S.qid=pick('행복');S.phase='answer';S.draft='';S.star=0}
function nextQ(){S.qi=1;S.qv=OTHER[Math.floor(Math.random()*3)];S.qid=pick(S.qv);S.phase='answer';S.draft='';S.star=0}
function nextMonth(){if(S.m>=11){S.step='coupon'}else{S.m++;startMonth()}}

function header(){const pct=Math.round((S.m+(S.qi?0.5:0))/12*100);
  return `<div class="row"><span class="mono">1년 장보기</span><span class="mono">${String(S.m+1).padStart(2,'0')}/12</span></div><div class="bar"><i style="width:${pct}%"></i></div>`}


// 첫 화면
function vStart(){
  const I=[['tee',4,34,70,62,'r',-8],['cup',27,16,36,60,'n',6],['book',41,36,56,72,'r',-4],['box',61,20,52,46,'r',8],['tag',76,44,66,38,'n',-6],['circle',12,108,48,48,'n',0],
    ['box',30,112,62,52,'r',5],['tee',52,108,68,60,'n',-6],['cup',68,96,38,60,'r',10],['tag',6,168,64,36,'r',4],['book',42,176,54,50,'r',-8],['circle',59,178,46,46,'r',0]];
  return `<div class="row"><span class="brand"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#e8432f"/><g transform="rotate(-8 16 16)"><path d="M9 5h14v20l-1.75 2-1.75-2-1.75 2-1.75-2-1.75 2-1.75-2-1.75 2-1.75-2z" fill="#fffdf7"/><rect x="12" y="8" width="8" height="2.5" fill="#1f4fa8"/><rect x="11" y="15" width="10" height="2" fill="#e8432f"/></g></svg>1년 영수증</span><span class="sticker">2026 연말 결산</span></div>
  <div class="grow"></div>
  <h1 class="hero-t">WHAT'S IN</h1>
  <div class="hero-basket"><div class="mini-rc" aria-hidden="true"><b>1년<br>영수증</b><i></i><i class="s"></i><i></i><i></i><i class="s"></i><i></i><i class="s"></i><i></i><em>TOTAL</em><u></u></div>${basketSvg()}${I.map(([sh,l,t,w,h,c,r],i)=>`<span class="sil s-${sh} ${c==='n'?'navy':''}" style="left:${l}%;top:${t}px;width:${w}px;height:${h}px;transform:rotate(${r}deg)">${i+1}월</span>`).join('')}
    <span class="star" style="right:-4px;top:-10px;font-size:22px">✦</span><span class="star" style="left:-2px;top:150px;font-size:16px">✦</span></div>
  <h1 class="hero-t">MY 2026</h1>
  <p class="hero-sub">열두 달의 순간을 장바구니에 담으면<br><b>1년 영수증</b>으로 계산해 드려요<br><span class="mono" style="font-size:12px">한 달에 질문 1개 + 보너스 1개, 약 15분</span></p>
  <input id="name" class="name-in" maxlength="10" placeholder="영수증에 찍을 이름 (선택)" value="${esc(S.name||'')}" autocomplete="off">
  <div class="grow"></div>
  <button class="btn pill" id="go">${S.ans.length?'처음부터 다시 계산하기':'1년 영수증 뽑으러 가기'}</button>${S.resumeStep?`<button class="link" id="resume">이어서 계산하기 (${S.m+1}/12)</button>`:''}`}
function basketSvg(){let g='';for(let x=44;x<=254;x+=18)g+=`<path d="M${x} 30V150"/>`;for(let y=44;y<=140;y+=16)g+=`<path d="M28 ${y}H268"/>`;
  return `<svg width="296" height="180" viewBox="0 0 296 180" aria-hidden="true"><g stroke="#b3b8bd" stroke-width="2.5" fill="none">${g}<rect x="26" y="28" width="244" height="124" rx="14" stroke="#a7adb3" stroke-width="5"/></g><rect x="2" y="44" width="16" height="92" rx="8" fill="#1a1a1a"/><rect x="278" y="44" width="16" height="92" rx="8" fill="#1a1a1a"/></svg>`}


// 장보기 화면
function cart(){const all=S.ans;
  return `<div class="cart" id="cart"><span class="cart-month">올해 장바구니</span><div class="cart-in">${all.length?all.map(a=>`<span class="ci" title="${a.m+1}월">${esc(a.text)}</span>`).join(''):'<span class="empty">하나씩 담으면 1년이 차곡차곡 쌓여요</span>'}</div><span class="cart-count">${new Set(all.map(a=>a.m)).size}/12달, ${all.length}개</span></div>`}
function vAnswer(){const q=Q[S.qid];
  return `${header()}
  <div class="shelf"><div class="product"><div class="ast">************************************</div>
    <div class="mrow"><span class="card-month ${S.qi===0?'pop':''}">${S.m+1}월</span><span class="hint">${esc(HINT[S.m])}<br>떠올려 보세요</span></div>
    <div class="row" style="justify-content:flex-start"><span class="sticker ${q.v==='행복'?'pink':''}">${q.v} 코너</span>${S.qi===0?'<span class="req">필수</span>':'<span class="opt">보너스 질문 (선택)</span>'}</div>
    <div class="q">${esc(q.q)}</div>
    <input id="ans" maxlength="30" placeholder="상품 이름을 붙여 주세요" value="${esc(S.draft)}" autocomplete="off">
    <div class="count"><span id="cnt">${S.draft.length}</span> / 30</div>
    <button class="reroll" id="reroll">↻ 기억 안 나요, 다른 질문 주세요</button><div class="ast">************************************</div>
  </div><div class="board"><span class="ptag"><b>?,???원</b><i></i></span></div></div>
  <div style="height:22px"></div>${cart()}<div class="grow" style="min-height:20px"></div>
  ${S.qi===1?`<div class="btn-row"><button class="btn2" id="skip">건너뛰기</button><button class="btn" id="put" ${S.draft.trim()?'':'disabled'}>가격표 붙이기</button></div>`
  :`<button class="btn" id="put" ${S.draft.trim()?'':'disabled'}>가격표 붙이기</button>`}`}

function vRate(){const q=Q[S.qid];const last=S.qi===1;const nxt=S.m>=11?'쿠폰 쓰러 가기':'다음 달로';
  return `${header()}
  <div class="aisle">계산대<small>가격을 매기고 바코드를 찍어요</small></div>
  <p class="q-mini">Q. ${esc(q.q)}</p>
  <div class="counter" id="counter"><div class="pack"><div class="row"><span class="sticker ${q.v==='행복'?'pink':''}">${q.v}</span><span class="card-month sm">${S.m+1}월</span></div>
    <b>${esc(S.draft)}</b><div class="bcode"></div><i class="laser"></i></div><span class="beep">삑!</span></div>
  <p class="rate-label">${esc(q.r)}</p>
  <div class="stars">${[1,2,3,4,5].map(n=>`<button data-s="${n}" class="${n<=S.star?'on':''}" aria-label="${n}점">★</button>`).join('')}</div>
  ${S.star?`<div class="price"><span>${q.v}</span><b>${won(S.star*1000)}원</b></div>`:'<p class="c" style="color:var(--navy);font-size:15px;font-weight:700">↑ 별을 눌러 가격을 매겨 주세요</p>'}
  <div style="height:22px"></div>${cart()}<div class="grow" style="min-height:20px"></div>
  <button class="btn" id="rated" ${S.star?'':'disabled'}>삑! 찍고 담기</button>
  ${!last&&S.star?`<button class="link" id="ratedSkip">보너스 질문 없이 담고 ${nxt}</button>`:''}`}

function beep(){try{const a=new(window.AudioContext||window.webkitAudioContext)();const o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=1750;g.gain.value=.04;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.13);setTimeout(()=>a.close(),400)}catch(e){}}


// 쿠폰, 영수증 화면
function vCoupon(){
  return `<div class="grow"></div><div class="title" style="font-size:40px;-webkit-text-stroke:2px var(--ink)">내년의 나에게<br>쿠폰 한 장</div>
  <p class="sub">영수증 맨 아래에 찍혀 나와요.</p><div style="height:20px"></div>
  <div class="coupon"><div class="burst">2027</div><div class="in">
    <span class="mono">COUPON</span>
    <textarea id="cp" rows="3" maxlength="60" placeholder="내년의 나에게 한 줄">${esc(S.coupon)}</textarea>
    <div class="row"><span style="font:12px Orbit,sans-serif">2027년에 사용 가능</span><span class="count"><span id="cnt">${S.coupon.length}</span> / 60</span></div></div></div>
  <div class="grow"></div>
  <button class="btn" id="print" ${S.coupon.trim()?'':'disabled'}>영수증 뽑기</button>`}

function calc(){
  const A=S.ans,price=a=>a.star*1000;
  const by={행복:0,성취:0,감사:0,경험:0};A.forEach(a=>by[a.v]+=price(a));
  const rest=OTHER.slice().sort((x,y)=>by[y]-by[x]);
  const total=A.reduce((s,a)=>s+price(a),0);
  const avg=A.length?(A.reduce((s,a)=>s+a.star,0)/A.length).toFixed(1):'0.0';
  let best=null;A.forEach(a=>{if(!best||a.star>best.star||(a.star===best.star&&a.m>=best.m))best=a});
  let shine=null,sv=-1;for(let m=0;m<12;m++){const xs=A.filter(a=>a.m===m);if(!xs.length)continue;const v=xs.reduce((s,a)=>s+a.star,0)/xs.length;if(v>=sv){sv=v;shine=m}}
  return {by,rest,total,avg,best,shine,count:A.length};
}
function vReceipt(){const r=calc();const d=new Date();
  const tot=Array.from({length:12},(_,m)=>S.ans.filter(a=>a.m===m).reduce((t,a)=>t+a.star*1000,0));let top=0;tot.forEach((v,m)=>{if(v>=tot[top])top=m});const chart={tot,top,max:Math.max(1,...tot)};
  let items='';for(let m=0;m<12;m++){const xs=S.ans.filter(a=>a.m===m);if(!xs.length)continue;
    items+=`<p class="mh">${m+1}월</p>`+xs.map(a=>`<div class="row it"><span>${esc(a.text)}</span><span>${won(a.star*1000)}</span></div>`).join('')}
  return `<p class="title c" style="font-size:30px;-webkit-text-stroke:2px var(--ink)">2026년 계산 완료!</p>
  <div class="printer ${printed?'done':'printing'}" id="printer"><div class="body"><span id="pstate">${printed?'출력 완료':'영수증 출력 중...'}</span><i></i></div><div class="slot"></div>
  <div class="paper"><div class="receipt">
    ${S.name?`<p class="c owner">${esc(S.name)}님의</p>`:''}<h2>1년 상점</h2><p class="c">2026 연말 결산</p><p class="c">발행일 ${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}</p>
    <div class="dash"></div><div class="row"><span>품목</span><span>금액</span></div><div class="dash"></div>
    ${items}
    <div class="dash"></div>
    <div class="row hl"><span>행복</span><span>${won(r.by['행복'])}원</span></div>
    ${r.rest.map(v=>`<div class="row"><span>${v}</span><span>${won(r.by[v])}원</span></div>`).join('')}
    <div class="dash"></div>
    <div class="row big"><span>총 결제</span><span>${won(r.total)}원</span></div>
    <div class="row"><span>담은 추억</span><span>${r.count}개</span></div>
    <div class="row"><span>평균 만족도</span><span>★${r.avg}</span></div>
    <div class="dash"></div>
    ${r.best?`<p>올해의 베스트 상품: ${r.best.m+1}월 ${esc(r.best.text)}</p>`:''}
    <div class="row"><span>월별 결제 금액</span><span>★ 최고 ${chart.top+1}월</span></div>
    <div class="chart" role="img" aria-label="월별 결제 금액 막대그래프, 최고는 ${chart.top+1}월 ${won(chart.tot[chart.top])}원">${chart.tot.map((v,m)=>`<div>${m===chart.top?'<b>★</b>':''}<i class="${m===chart.top?'top':v?'':'none'}" style="height:${v?Math.max(6,Math.round(v/chart.max*62)):2}px"></i><span>${m+1}</span></div>`).join('')}</div>
    <div class="dash"></div>
    <p class="mono">[COUPON] 2027년 사용 가능</p><p>${esc(S.coupon)}</p>
    <div class="dash"></div>
    <div class="row"><span>고객 서명</span><span>CARDHOLDER</span></div>
    <div class="sign">${S.sign?`<img src="${S.sign}" alt="내 서명">`:'<canvas id="sig" width="600" height="180" aria-label="서명란"></canvas><span class="sig-hint" id="sigHint">여기에 서명해 주세요</span>'}
      <div class="sig-line"><span>X</span><i></i></div>
      ${S.sign?'<div class="paid"><span><b>결제 완료</b>PAID<br>2026</span></div>':''}</div>
    <div class="dash"></div>
    <p class="c">올해도 수고했어요!</p><div class="bc"></div><p class="c" style="font-size:11px">THANK YOU FOR VISITING</p>
  </div><div class="zig" style="transform:rotate(180deg);margin-top:0"></div></div></div>
  <div class="grow"></div>
  ${S.sign?`<p class="printed-msg show">✂ 결제 완료! 올해도 수고했어요</p><button class="btn" id="saveImg">영수증 받기</button><button class="link" id="again">새로 계산하기</button>`
  :`<p class="printed-msg ${printed?'show':''}">✍ 영수증 맨 아래에 서명해 주세요</p>`}`}


async function receiptImage(){
  await document.fonts.ready;
  const W=360,P=22,K=2,NAVY='#1f4fa8',RED='#e8432f',SLIP='#fffdf7',BG='#f3ede1';
  const c=document.createElement('canvas');c.width=W*K;c.height=4000*K;const x=c.getContext('2d');x.scale(K,K);
  x.fillStyle=SLIP;x.fillRect(0,0,W,4000);x.textBaseline='top';
  let y=P;const F=(sz,w='')=>`${w} ${sz}px Orbit, "IBM Plex Sans KR", sans-serif`;
  const wrap=(t,max)=>{const out=[];let line='';for(const ch of t){if(x.measureText(line+ch).width>max&&line){out.push(line);line=ch}else line+=ch}if(line)out.push(line);return out};
  const center=(t,font,col=NAVY,h=20)=>{x.font=font;x.fillStyle=col;x.textAlign='center';x.fillText(t,W/2,y);x.textAlign='left';y+=h};
  const row=(l,r,font=F(13),col=NAVY,indent=0)=>{x.font=font;x.fillStyle=col;const rw=r?x.measureText(r).width+12:0;const ls=wrap(l,W-2*P-indent-rw);
    ls.forEach((t,i)=>{x.fillText(t,P+indent,y);if(i===0&&r){x.textAlign='right';x.fillText(r,W-P,y);x.textAlign='left'}y+=20})};
  const dots=()=>{y+=4;x.fillStyle=NAVY;for(let i=P;i<W-P;i+=6)x.fillRect(i,y,2,2);y+=10};
  const r=calc();const d=new Date();
  if(S.name)center(`${S.name}님의`,F(15,'bold'),NAVY,24);
  center('1년 상점','900 34px "Black Han Sans", "Apple SD Gothic Neo", sans-serif',NAVY,44);
  center('2026 연말 결산',F(13));center(`발행일 ${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`,F(13));
  dots();row('품목','금액');dots();
  for(let m=0;m<12;m++){const xs=S.ans.filter(a=>a.m===m);if(!xs.length)continue;row(`${m+1}월`,'',F(13,'bold'));xs.forEach(a=>row(a.text,won(a.star*1000),F(13),NAVY,14))}
  dots();
  x.fillStyle=RED;x.fillRect(P-6,y-2,W-2*P+12,24);row('행복',won(r.by['행복'])+'원',F(16,'bold'),SLIP);y+=4;
  r.rest.forEach(v=>row(v,won(r.by[v])+'원'));dots();
  row('총 결제',won(r.total)+'원',F(15,'bold'));row('담은 추억',r.count+'개');row('평균 만족도','★'+r.avg);dots();
  if(r.best)row(`올해의 베스트 상품: ${r.best.m+1}월 ${r.best.text}`,'');
  const tot=Array.from({length:12},(_,m)=>S.ans.filter(a=>a.m===m).reduce((t,a)=>t+a.star*1000,0));let top=0;tot.forEach((v,m)=>{if(v>=tot[top])top=m});const mx=Math.max(1,...tot);
  row('월별 결제 금액',`★ 최고 ${top+1}월`);y+=6;const gw=(W-2*P-11*4)/12,base=y+66;
  tot.forEach((v,m)=>{const h=v?Math.max(6,Math.round(v/mx*62)):2;const bx=P+m*(gw+4);x.fillStyle=m===top?RED:v?NAVY:'#ddd3c2';x.fillRect(bx,base-h,gw,h);x.font='10px "Space Mono", monospace';x.fillStyle=NAVY;x.textAlign='center';x.fillText(String(m+1),bx+gw/2,base+4);x.textAlign='left'});
  y=base+20;dots();
  row('[COUPON] 2027년 사용 가능','',F(13,'bold'));row(S.coupon||'');dots();
  row('고객 서명','CARDHOLDER');
  if(S.sign){const img=new Image();img.src=S.sign;await img.decode();x.drawImage(img,P,y,W-2*P,(W-2*P)*180/600)}
  const sy=y+(W-2*P)*180/600;x.font='bold 16px "Space Mono", monospace';x.fillStyle=NAVY;x.fillText('X',P,sy-24);x.fillRect(P+16,sy-10,W-2*P-16,1.5);
  if(S.sign){x.save();x.translate(W-P-56,sy-56);x.rotate(-14*Math.PI/180);x.strokeStyle=RED;x.lineWidth=3;x.beginPath();x.arc(0,0,50,0,Math.PI*2);x.stroke();
    x.fillStyle=RED;x.textAlign='center';x.font='22px "Black Han Sans", sans-serif';x.fillText('결제 완료',0,-20);x.font='bold 13px "Space Mono", monospace';x.fillText('PAID',0,6);x.fillText('2026',0,22);x.restore()}
  y=sy+6;dots();center('올해도 수고했어요!',F(13),NAVY,24);
  let bx=P;const bw=[2,1,3,1,1,2,1,3,2,1,1,2,3,1,2,1];let i=0;x.fillStyle=NAVY;while(bx<W-P){const w=bw[i%bw.length];if(i%2===0)x.fillRect(bx,y,w*1.5,40);bx+=w*1.5+1.5;i++}
  y+=48;center('THANK YOU FOR VISITING','10px "Space Mono", monospace',NAVY,22);
  const H=y+14,out=document.createElement('canvas');out.width=W*K;out.height=H*K;const o=out.getContext('2d');
  o.drawImage(c,0,0,W*K,H*K,0,0,W*K,H*K);o.fillStyle=BG;o.beginPath();o.moveTo(0,H*K);for(let zx=0;zx<=W;zx+=12){o.lineTo(zx*K,(H-7)*K+(zx%24?0:7*K));}o.lineTo(W*K,H*K);o.closePath();
  return out}
async function saveReceipt(){const btn=$('#saveImg');if(btn){btn.disabled=true;btn.textContent='영수증 준비 중...'}
  try{const cv=await receiptImage();const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='1년-영수증-2026.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    if(btn)btn.textContent='받았어요 ✓'}catch(e){if(btn){btn.textContent='저장 실패, 다시 눌러 주세요'}}
  finally{if(btn)setTimeout(()=>{btn.disabled=false;btn.textContent='영수증 받기'},1800)}}

function dialog(){return `<div class="dialog"><div class="card"><p class="q" style="font-size:18px">처음부터 다시 계산할까요?</p><p style="color:var(--mid);font-size:14px">지금까지 담은 기록이 모두 지워져요.</p><button class="btn" id="yes">네, 새로 계산할게요</button><button class="reroll" id="no">아니요</button></div></div>`}

let confirmOpen=false;
let printed=false,printing=false,printTimer=null;
function printSound(){try{const a=new(window.AudioContext||window.webkitAudioContext)();for(let i=0;i<22;i++){const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.value=180+Math.random()*60;g.gain.value=.025;o.connect(g);g.connect(a.destination);const t=a.currentTime+i*0.145;o.start(t);o.stop(t+.08)}setTimeout(()=>a.close(),3600)}catch(e){}}
function startPrint(){if(printed||printing)return;printing=true;printSound();
  const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;
  printTimer=setTimeout(()=>{printed=true;printing=false;document.querySelectorAll('.printed-msg').forEach(e=>e.classList.add('show'));const p=$('#printer');if(p){p.classList.remove('printing');p.classList.add('done');$('#pstate').textContent='출력 완료'};document.getElementById('sig')?.scrollIntoView({behavior:'smooth',block:'center'})},fast?0:3300)}

function render(){
  let v;
  if(S.step==='start')v=vStart();
  else if(S.step==='month')v=S.phase==='answer'?vAnswer():vRate();
  else if(S.step==='coupon')v=vCoupon();
  else v=vReceipt();
  const key=S.step+(S.step==='month'?S.phase+S.m+S.qi:'');
  $('#app').innerHTML=v+(confirmOpen?dialog():'');
  if(key!==lastKey){$('#app').scrollTop=0;lastKey=key}
  bind();save();
  if(S.step==='receipt')startPrint();else{printed=false;printing=false;clearTimeout(printTimer)}
}
function on(id,ev,fn){const el=document.getElementById(id);if(el)el.addEventListener(ev,fn)}
function bind(){
  on('go','click',()=>{if(S.ans.length){confirmOpen=true;render();return}const n=S.name;S=fresh();S.name=n;S.step='month';startMonth();render()});
  on('name','input',e=>{S.name=e.target.value.trim();save()});
  on('resume','click',()=>{S.step=S.resumeStep||'month';delete S.resumeStep;render()});
  on('ans','input',e=>{S.draft=e.target.value;$('#cnt').textContent=S.draft.length;$('#put').disabled=!S.draft.trim();save()});
  on('ans','keydown',e=>{if(e.key==='Enter'&&S.draft.trim()){S.phase='rate';render()}});
  on('reroll','click',()=>{if(!S.seen.includes(S.qid))S.seen.push(S.qid);S.qid=pick(S.qv,S.qid);render()});
  on('put','click',()=>{S.phase='rate';render()});
  on('skip','click',()=>{nextMonth();render()});
  document.querySelectorAll('.stars button').forEach(b=>b.addEventListener('click',()=>{S.star=+b.dataset.s;render()}));
  const commit=()=>{S.ans.push({m:S.m,qid:S.qid,v:Q[S.qid].v,text:S.draft.trim(),star:S.star})};
  const scanThen=after=>{const w=$('#counter');document.querySelectorAll('.btn,.link,.stars button').forEach(b=>b.disabled=true);w.classList.add('scanning');beep();$('#cart').classList.add('bump');
    const fast=matchMedia('(prefers-reduced-motion: reduce)').matches;setTimeout(()=>w.classList.add('drop'),fast?80:600);setTimeout(()=>{commit();after();render()},fast?200:1150)};
  on('rated','click',()=>scanThen(()=>{if(S.qi===0)nextQ();else nextMonth()}));
  on('ratedSkip','click',()=>scanThen(nextMonth));
  on('cp','input',e=>{S.coupon=e.target.value;$('#cnt').textContent=S.coupon.length;$('#print').disabled=!S.coupon.trim();save()});
  on('print','click',()=>{S.step='receipt';render()});
  on('again','click',()=>{confirmOpen=true;render()});
  on('saveImg','click',saveReceipt);
  const cv=document.getElementById('sig');
  if(cv){const ctx=cv.getContext('2d');ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#1f4fa8';let down=false,ink=false;
    const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
    cv.addEventListener('pointerdown',e=>{down=true;cv.setPointerCapture(e.pointerId);const[x,y]=pt(e);ctx.beginPath();ctx.moveTo(x,y)});
    let t=null;const finish=()=>{if(ink){S.sign=cv.toDataURL('image/png');render()}};
    cv.addEventListener('pointermove',e=>{if(!down)return;const[x,y]=pt(e);ctx.lineTo(x,y);ctx.stroke();if(!ink){ink=true;$('#sigHint').style.display='none'}});
    cv.addEventListener('pointerdown',()=>clearTimeout(t));
    const up=()=>{if(!down)return;down=false;clearTimeout(t);t=setTimeout(finish,900)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);}
  on('yes','click',()=>{confirmOpen=false;const n=S.name;S=fresh();S.name=n;S.step='month';startMonth();render()});
  on('no','click',()=>{confirmOpen=false;render()});
}

render();
