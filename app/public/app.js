// 1년 영수증 앱
// 첫 화면 + 장보기(진열대, 계산대, 장바구니). 쿠폰과 영수증은 다음 PR에서 옮겨요.
// 아직 저장 기능은 없어서 새로고침하면 처음부터 시작해요.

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
const fresh=()=>({step:'start',m:0,qi:0,phase:'answer',qid:null,qv:'행복',seen:[],ans:[],draft:'',star:0});
let S=fresh();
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
  <div class="grow"></div>
  <button class="btn pill" id="go">${S.ans.length?'처음부터 다시 계산하기':'1년 영수증 뽑으러 가기'}</button>`}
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


function vSoon() {
  return `<div class="grow"></div>
  <h1 class="hero-t" style="font-size:40px">COMING SOON</h1>
  <p class="hero-sub">12달 장보기 끝!<br>쿠폰과 영수증은 다음 PR에서 만나요</p>
  <div class="grow"></div>
  <button class="btn pill" id="back">첫 화면으로</button>`;
}

function render(){
  let v;
  if(S.step==='start')v=vStart();
  else if(S.step==='month')v=S.phase==='answer'?vAnswer():vRate();
  else v=vSoon();
  const key=S.step+(S.step==='month'?S.phase+S.m+S.qi:'');
  $('#app').innerHTML=v;
  if(key!==lastKey){$('#app').scrollTop=0;lastKey=key}
  bind();
}

function on(id,ev,fn){const el=document.getElementById(id);if(el)el.addEventListener(ev,fn)}
function bind(){
  on('go','click',()=>{S=fresh();S.step='month';startMonth();render()});
  on('back','click',()=>{S.step='start';render()});
  on('ans','input',e=>{S.draft=e.target.value;$('#cnt').textContent=S.draft.length;$('#put').disabled=!S.draft.trim()});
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
}

render();
