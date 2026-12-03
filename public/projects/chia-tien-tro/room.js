const $ = id => document.getElementById(id);
const date = new Date();
const current = date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0');
const key = 'neto.room.v1';
let months = {};
try { months = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
const person = n => ({id:crypto.randomUUID(),name:'Người '+n});
const fee = (name,mode='total') => ({name,mode,price:'',start:'',end:'',excluded:[]});
const standardFees = [
  ['Tiền trọ','Tiền phòng'], ['Điện','Tiền điện'], ['Nước','Tiền nước'],
  ['Dịch vụ','Phí dịch vụ'], ['Wi-Fi','Wifi']
];
function ensureStandardFees(fees){
  const remaining=[...fees];
  const defaults=standardFees.map(([name,alias])=>{
    const index=remaining.findIndex(f=>f.standard===name || (!f.standard && [name,alias].some(label=>label.toLowerCase()===f.name.trim().toLowerCase())));
    const item=index<0 ? fee(name,name==='Nước'?'person':'total') : remaining.splice(index,1)[0];
    item.name=name;
    item.standard=name;
    return item;
  });
  return defaults.concat(remaining);
}
const fresh = () => ({room:'Phòng mình',members:[person(1),person(2)],fees:[]});
const modes = {total:'Tổng hóa đơn',person:'Giá mỗi người',power:'Công tơ điện (kWh)',water:'Công tơ nước (m³)'};
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => n.toLocaleString('vi-VN')+' đ';
let active = current, report = '';
function selectMonth(month) {
  if (!months[month]) {
    const prev = Object.keys(months).filter(m=>m<month).sort().pop();
    const next = prev ? structuredClone(months[prev]) : fresh();
    next.fees=ensureStandardFees(next.fees).filter(f=>f.standard);
    if(prev) for(const f of next.fees) {
      if(['power','water'].includes(f.mode)){f.start=f.end;f.end='';}
      else if(f.mode==='total' && ['Điện','Nước'].includes(f.name)) f.price='';
    }
    months[month]=next;
  }
  months[month].fees=ensureStandardFees(months[month].fees);
  active=month;
  if (!months[month].day?.startsWith(month+'-')) months[month].day=month+'-'+(month===current?String(date.getDate()).padStart(2,'0'):'01');
  $('month').value=months[month].day; draw();
}
const data = () => months[active];
function save(){try{localStorage.setItem(key,JSON.stringify(months));}catch{$('status').textContent='Trình duyệt chưa lưu được dữ liệu.';}}
const motionNames=new WeakMap();
let motionId=0;
function rowName(item){
  if(!motionNames.has(item)) motionNames.set(item,'room-row-'+(++motionId));
  return motionNames.get(item);
}
function draw(){
  const {room,members,fees}=data(); $('room').value=room;
  $('members').innerHTML=members.map((p,i)=>'<div class="row" style="view-transition-name:'+rowName(p)+'"><input aria-label="Tên người '+(i+1)+'" data-member="'+i+'" value="'+esc(p.name)+'"><button data-remove="'+i+'" '+(members.length===1?'disabled':'')+'>Xóa người</button></div>').join('');
  $('charges').innerHTML=fees.map((f,i)=>{
    const meter=['power','water'].includes(f.mode);
    const field=(k,label)=>k==='price' ? '<label>'+label+'<input type="text" inputmode="numeric" data-key="price" value="'+(f.price===''?'':Number(f.price).toLocaleString('vi-VN'))+'"></label>' : '<label>'+label+'<input type="number" min="0" step="'+(k==='price'?'1':'any')+'" data-key="'+k+'" value="'+esc(f[k])+'"></label>';
    return '<fieldset style="view-transition-name:'+rowName(f)+'" data-index="'+i+'"><legend>'+esc(f.name)+'</legend><div class="fields"><label>Tên khoản<input data-key="name" '+(f.standard?'readonly':'')+' value="'+esc(f.name)+'"></label><label>Cách tính<select data-key="mode">'+Object.entries(modes).map(([k,v])=>'<option value="'+k+'" '+(k===f.mode?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+field('price',meter?'Đơn giá (đ)':f.mode==='person'?'Giá/người (đ)':'Số tiền (đ)')+(meter?field('start','Chỉ số đầu')+field('end','Chỉ số cuối'):'')+'</div><p>Người chia khoản này</p><div class="people">'+members.map(p=>'<label><input type="checkbox" data-person="'+p.id+'" '+(f.excluded.includes(p.id)?'':'checked')+'><span>'+esc(p.name)+'</span></label>').join('')+'</div>'+(f.standard?'':'<button data-delete="'+i+'">Xóa khoản</button>')+'</fieldset>';
  }).join('');
  calculate();
}
function calculate(){
  $('bill').hidden=true; $('issue').textContent=''; window.dispatchEvent(new Event('room-date'));
  const {members,fees,room}=data(), rows=members.map(()=>[]); let total=0;
  for(const f of fees){
    const ids=members.map((p,i)=>f.excluded.includes(p.id)?-1:i).filter(i=>i>=0);
    const meter=['power','water'].includes(f.mode);
    const amount=Math.round(Number(f.price)*(meter?Number(f.end)-Number(f.start):f.mode==='person'?ids.length:1));
    if(!Number.isSafeInteger(total+amount)||amount<0||Number(f.price)<0||!Number.isInteger(Number(f.price))||(meter&&(Number(f.start)<0||Number(f.end)<0||Number(f.end)<Number(f.start)||(f.price!=='' && (f.start==='' || f.end===''))))||(Number(f.price)>0&&!ids.length)){
      $('results').textContent='Kiểm tra khoản '+f.name+': nhập số hợp lệ và chọn người chia.'; $('issue').textContent=$('results').textContent;$('copy').disabled=true;return;
    }
    total+=amount;
    ids.forEach((id,j)=>rows[id].push([f.name,Math.floor(amount/ids.length)+(j<amount%ids.length?1:0)]));
  }
  $('copy').disabled=false;
  report=room+' · '+data().day.split('-').reverse().join('/')+'\nTổng: '+money(total);
  $('results').innerHTML='<strong>Tổng phòng · '+money(total)+'</strong>'+members.map((p,i)=>{
    const line=p.name+' · '+money(rows[i].reduce((s,r)=>s+r[1],0));
    const parts=rows[i].map(([name,v])=>name+': '+money(v));report+='\n'+line+'\n'+parts.join(' · ');
    return '<details><summary>'+esc(line)+'</summary>'+parts.map(esc).join('<br>')+'</details>';
  }).join('');
}
$('month').onchange=e=>{const day=e.target.value;if(!day){e.target.value=data().day;return;}if(active!==day.slice(0,7))selectMonth(day.slice(0,7));data().day=day;e.target.value=day;calculate();save();};
$('room').oninput=e=>{data().room=e.target.value;save();calculate();};
$('members').oninput=e=>{const i=Number(e.target.dataset.member);data().members[i].name=e.target.value;document.querySelectorAll('.people').forEach(group=>group.children[i].lastChild.textContent=e.target.value);save();calculate();};
$('charges').oninput=e=>{
  const el=e.target,f=data().fees[el.closest('fieldset').dataset.index];
  if(el.dataset.person){f.excluded=f.excluded.filter(id=>id!==el.dataset.person);if(!el.checked)f.excluded.push(el.dataset.person);}
  else if(el.dataset.key){if(el.dataset.key==='price'){
      const left=el.value.slice(0,el.selectionStart).replace(/\D/g,'').length;
      const digits=el.value.replace(/\D/g,'').slice(0,15);
      el.value=digits?Number(digits).toLocaleString('vi-VN'):'';
      let pos=0,count=0;
      while(pos<el.value.length && count<left){if(/\d/.test(el.value[pos]))count++;pos++;}
      el.setSelectionRange(pos,pos);f.price=digits;
    }else f[el.dataset.key]=el.value;if(el.dataset.key==='name')el.closest('fieldset').querySelector('legend').textContent=el.value;}
  if(el.dataset.key==='mode')draw();else calculate();save();
};
document.onclick=e=>{
  const el=e.target,d=data();
  if(el.id==='add')d.members.push(person(d.members.length+1));
  else if(el.id==='extra')d.fees.push(fee('Khoản khác'));
  else if(el.dataset.remove!==undefined && d.members.length>1)d.members.splice(Number(el.dataset.remove),1);
  else if(el.dataset.delete!==undefined && !d.fees[Number(el.dataset.delete)]?.standard)d.fees.splice(Number(el.dataset.delete),1);
  else return;
  save();
  const redraw=()=>{
    draw();
    if (!el.isConnected) {
      const group=el.dataset.remove!==undefined?'members':'charges';
      const index=Number(el.dataset.remove ?? el.dataset.delete);
      const next=$(group).children[index] || $(group).lastElementChild;
      (next?.querySelector('input') || $(group==='members'?'add':'extra')).focus({preventScroll:true});
    }
  };
  if(document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.startViewTransition(redraw);
  }else redraw();
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(report);$('status').textContent='Đã sao chép kết quả.';}catch{window.prompt('Sao chép kết quả bên dưới',report);}};
selectMonth(current);

const runPrefix='neto.room.run.';
window.addEventListener('room-calculated',()=>{
  const time=Date.now();
  try{
    const recordKey=runPrefix+time+'.'+crypto.randomUUID();
    localStorage.setItem(recordKey,JSON.stringify({time,room:data().room,report}));
    window.dispatchEvent(new CustomEvent('rate-calculation',{detail:recordKey}));
  }catch{ $('status').textContent='Trình duyệt chưa lưu được lần tính này.'; }
});
function readRuns(){
  return Object.keys(localStorage).filter(k=>k.startsWith(runPrefix)).sort().reverse()
    .map(k=>JSON.parse(localStorage.getItem(k)));
}
function showReviews(){
  try{
    const standalone=Object.keys(localStorage).filter(k=>k.startsWith('neto.room.review.')).map(k=>JSON.parse(localStorage.getItem(k)));
    const reviews=readRuns().concat(standalone).filter(item=>item?.feedback).sort((a,b)=>b.time-a.time);
    $('reviewList').innerHTML=reviews.map(({room,time,feedback})=>
      '<article><strong>'+esc(feedback.name || 'Chưa ghi tên')+' · '+esc(feedback.stars)+'/5 ★</strong> · '+(room?esc(room)+' · ':'')+esc(new Date(time).toLocaleDateString('vi-VN'))+
      (feedback.comment?'<p>'+esc(feedback.comment)+'</p>':'')+'</article>'
    ).join('') || 'Chưa có đánh giá nào trên trình duyệt này.';
  }catch{ $('reviewList').textContent='Chưa đọc được đánh giá đã lưu.'; }
}
window.addEventListener('feedback-saved',showReviews);
function route(){
  const history=location.hash==='#history';
  const reviews=location.hash==='#reviews'; $('reviewsView').hidden=!reviews;
  const guide=location.hash==='#guide'; $('guideView').hidden=!guide; $('homeView').hidden=history || guide || reviews;$('historyView').hidden=!history;
  if(reviews) showReviews();
  if(history){
    let saved={};try{saved=JSON.parse(localStorage.getItem(key)) || {};}catch{}
    let runs='';
    try{
      runs=readRuns().map(item=>{
        const stamp=new Date(item.time).toLocaleString('vi-VN');
        return '<details><summary>'+esc(stamp+' · '+item.room)+'</summary><pre>'+esc(item.report)+'</pre>'+(item.feedback?'<p>'+esc(item.feedback.name || 'Chưa ghi tên')+' · '+esc(item.feedback.stars)+'/5</p><pre>'+esc(item.feedback.comment)+'</pre>':'')+'</details>';
      }).join('');
    }catch{}
    const drafts=Object.keys(saved).sort().reverse().map(m=>{
      const d=saved[m],day=d.day || m+'-01';
      return '<p><button data-month="'+esc(m)+'">'+esc(day.split('-').reverse().join('/')+' · '+d.room)+'</button></p>';
    }).join('');
    $('entries').innerHTML=(runs || '<p>Chưa có lần tính nào.</p>')+(drafts?'<h3>Bảng theo tháng</h3>'+drafts:'');
  }
}
$('entries').onclick=e=>{if(e.target.dataset.month){selectMonth(e.target.dataset.month);location.hash='home';}};
window.addEventListener('hashchange',()=>{route();document.querySelector('main').scrollIntoView({block:'start'});});route();
