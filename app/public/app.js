// 1년 영수증 앱
// 지금은 첫 화면만 있어요. 장보기 화면은 다음 PR에서 옮겨요.
const $ = s => document.querySelector(s);

// 화면 상태. 다음 PR에서 답, 별점, 쿠폰 등이 여기에 늘어나요.
let S = { step: 'start', m: 0, ans: [] };

function vStart(){
  const resume=S.resumeStep?`<button class="link" id="resume">이어서 계산하기 (${S.m+1}/12)</button>`:'';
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
  <button class="btn pill" id="go">${S.ans.length?'처음부터 다시 계산하기':'1년 영수증 뽑으러 가기'}</button>${resume}`}
function basketSvg(){let g='';for(let x=44;x<=254;x+=18)g+=`<path d="M${x} 30V150"/>`;for(let y=44;y<=140;y+=16)g+=`<path d="M28 ${y}H268"/>`;
  return `<svg width="296" height="180" viewBox="0 0 296 180" aria-hidden="true"><g stroke="#b3b8bd" stroke-width="2.5" fill="none">${g}<rect x="26" y="28" width="244" height="124" rx="14" stroke="#a7adb3" stroke-width="5"/></g><rect x="2" y="44" width="16" height="92" rx="8" fill="#1a1a1a"/><rect x="278" y="44" width="16" height="92" rx="8" fill="#1a1a1a"/></svg>`}

function vSoon() {
  return `<div class="grow"></div>
  <h1 class="hero-t" style="font-size:40px">COMING SOON</h1>
  <p class="hero-sub">장보기 화면은 공사 중이에요<br>다음 PR에서 만나요</p>
  <div class="grow"></div>
  <button class="btn pill" id="back">첫 화면으로</button>`;
}

function render() {
  $('#app').innerHTML = S.step === 'start' ? vStart() : vSoon();
  $('#app').scrollTop = 0;
  const go = document.getElementById('go');
  if (go) go.addEventListener('click', () => { S.step = 'month'; render(); });
  const back = document.getElementById('back');
  if (back) back.addEventListener('click', () => { S.step = 'start'; render(); });
}

render();
