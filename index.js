let currentProgram = '';
let currentStation = '';
let pointsData = JSON.parse(localStorage.getItem('pointsData')||'{}');

// ===== التنقل =====
function showProgram(program){
  currentProgram = program;
  document.querySelectorAll('.programDiv').forEach(d=>d.classList.add('hidden'));
  document.getElementById('stationSelect').classList.add('hidden');
  document.getElementById(program).classList.remove('hidden');
  if(program!=='pointsHistory') loadStationData(program);
}

function selectStation(stationNum){
  currentStation = 'Station'+stationNum;
  document.getElementById('stationSelect').classList.add('hidden');
  document.getElementById(currentProgram).classList.remove('hidden');
  loadStationData(currentProgram);
}

function backToMain(){
  if(currentProgram!=='pointsHistory') saveStationData(currentProgram);
  document.getElementById('stationSelect').classList.add('hidden');
  document.querySelectorAll('.programDiv').forEach(d=>d.classList.add('hidden'));
  document.getElementById('mainInterface').classList.remove('hidden');
}

// ===== حفظ واسترجاع بيانات النقاط =====
function savePoint(program,type){
  const nameInput=document.getElementById(program+'_'+(type==='station'?'stationName':'zeroName'));
  const xInput=document.getElementById(program+'_'+(type==='station'?'px':'zx'));
  const yInput=document.getElementById(program+'_'+(type==='station'?'py':'zy'));
  const name=nameInput.value.trim();
  const x=parseFloat(xInput.value);
  const y=parseFloat(yInput.value);
  if(!name||isNaN(x)||isNaN(y)) return alert('أدخل الاسم والإحداثيات بشكل صحيح');
  pointsData[name]={x,y};
  localStorage.setItem('pointsData',JSON.stringify(pointsData));
  alert('تم حفظ النقطة بنجاح');
}

// البحث التدريجي
function filterPoints(inputId){
  const val=document.getElementById(inputId).value.toLowerCase();
  return Object.entries(pointsData).filter(([name])=>name.toLowerCase().includes(val));
}

// ===== حفظ واسترجاع بيانات الوقفات =====
function saveStationData(program){
  if(!currentStation) return;
  let data={};
  if(program==='p1'){
    data={px:document.getElementById('p1_px').value,py:document.getElementById('p1_py').value,zx:document.getElementById('p1_zx').value,zy:document.getElementById('p1_zy').value,p1_points:p1_points};
  } else if(program==='p2'){
    data={px:document.getElementById('p2_px').value,py:document.getElementById('p2_py').value,zx:document.getElementById('p2_zx').value,zy:document.getElementById('p2_zy').value,p2_points:p2_points};
  } else if(program==='p3'){
    data={px:document.getElementById('p3_px').value,py:document.getElementById('p3_py').value,p3_points:p3_points};
  }
  localStorage.setItem(currentStation+'_'+program,JSON.stringify(data));
}

function loadStationData(program){
  if(!currentStation) return;
  let stored=localStorage.getItem(currentStation+'_'+program);
  if(!stored) return;
  let data=JSON.parse(stored);
  if(program==='p1'){ document.getElementById('p1_px').value=data.px; document.getElementById('p1_py').value=data.py; document.getElementById('p1_zx').value=data.zx; document.getElementById('p1_zy').value=data.zy; p1_points=data.p1_points||[]; p1_calculate(); }
  if(program==='p2'){ document.getElementById('p2_px').value=data.px; document.getElementById('p2_py').value=data.py; document.getElementById('p2_zx').value=data.zx; document.getElementById('p2_zy').value=data.zy; p2_points=data.p2_points||[]; p2_calculate(); }
  if(program==='p3'){ document.getElementById('p3_px').value=data.px; document.getElementById('p3_py').value=data.py; p3_points=data.p3_points||[]; updateP3Select(); p3_calculate(); }
}

// ===== البرنامج 1 =====
let p1_points=[];
function p1_addPoint(){
  const x=parseFloat(document.getElementById('p1_inputX').value);
  const y=parseFloat(document.getElementById('p1_inputY').value);
  if(isNaN(x)||isNaN(y)) return;
  p1_points.push({x,y});
  document.getElementById('p1_inputX').value=''; document.getElementById('p1_inputY').value='';
  p1_calculate();
  saveStationData('p1');
}

function p1_calculate(){
  const px=parseFloat(document.getElementById('p1_px').value);
  const py=parseFloat(document.getElementById('p1_py').value);
  const zx=parseFloat(document.getElementById('p1_zx').value);
  const zy=parseFloat(document.getElementById('p1_zy').value);
  const tbody=document.querySelector('#p1_resultTable tbody');
  tbody.innerHTML='';
  const baseX=px, baseY=py, zeroX=zx, zeroY=zy;
  p1_points.forEach((p, idx)=>{
    const vecZeroX=zeroX-baseX, vecZeroY=zeroY-baseY;
    const vecTargetX=p.x-baseX, vecTargetY=p.y-baseY;
    let dot=vecZeroX*vecTargetX + vecZeroY*vecTargetY;
    let magZero=Math.sqrt(vecZeroX**2+vecZeroY**2);
    let magTarget=Math.sqrt(vecTargetX**2+vecTargetY**2);
    let angleRad=Math.acos(dot/(magZero*magTarget));
    const cross=vecZeroX*vecTargetY - vecZeroY*vecTargetX;
    if(cross<0) angleRad=2*Math.PI - angleRad;
    const angleGrad=angleRad*(200/Math.PI);
    const dist=Math.sqrt((p.x-baseX)**2 + (p.y-baseY)**2);
    tbody.innerHTML += `<tr><td>${idx+1}</td><td>${p.x.toFixed(2)}</td><td>${p.y.toFixed(2)}</td><td>${dist.toFixed(2)}</td><td>${angleRad.toFixed(2)}</td></tr>`;
  });
}

// ===== البرنامج 2 =====
let p2_points=[];
function p2_addPoint(){
  const angle=parseFloat(document.getElementById('p2_inputAngle').value);
  const dist=parseFloat(document.getElementById('p2_inputDist').value);
  if(isNaN(angle)||isNaN(dist)) return;
  const px=parseFloat(document.getElementById('p2_px').value);
  const py=parseFloat(document.getElementById('p2_py').value);
  const zeroX=parseFloat(document.getElementById('p2_zx').value);
  const zeroY=parseFloat(document.getElementById('p2_zy').value);
  const angleRad=angle*(Math.PI/200);
  const x=px + dist*Math.cos(angleRad);
  const y=py + dist*Math.sin(angleRad);
  p2_points.push({x,y});
  document.getElementById('p2_inputAngle').value=''; document.getElementById('p2_inputDist').value='';
  p2_calculate();
  saveStationData('p2');
}

function p2_calculate(){
  const tbody=document.querySelector('#p2_resultTable tbody');
  tbody.innerHTML='';
  p2_points.forEach((p, idx)=>{
    const baseX=parseFloat(document.getElementById('p2_px').value);
    const baseY=parseFloat(document.getElementById('p2_py').value);
    const zx=parseFloat(document.getElementById('p2_zx').value);
    const zy=parseFloat(document.getElementById('p2_zy').value);
    const vecZeroX=zx-baseX, vecZeroY=zy-baseY;
    const vecTargetX=p.x-baseX, vecTargetY=p.y-baseY;
    let dot=vecZeroX*vecTargetX + vecZeroY*vecTargetY;
    let magZero=Math.sqrt(vecZeroX**2+vecZeroY**2);
    let magTarget=Math.sqrt(vecTargetX**2+vecTargetY**2);
    let angleRad=Math.acos(dot/(magZero*magTarget));
    const cross=vecZeroX*vecTargetY - vecZeroY*vecTargetX;
    if(cross<0) angleRad=2*Math.PI - angleRad;
    const angleGrad=angleRad*(200/Math.PI);
    const dist=Math.sqrt((p.x-baseX)**2 + (p.y-baseY)**2);
    tbody.innerHTML += `<tr><td>${idx+1}</td><td>${p.x.toFixed(2)}</td><td>${p.y.toFixed(2)}</td><td>${dist.toFixed(2)}</td><td>${angleGrad.toFixed(2)}</td></tr>`;
  });
}

// ===== البرنامج 3 - التحقيق =====
let p3_points=[];
let p3_newPoints=[];
function p3_addNewPoint(){
  const name=document.getElementById('p3_newName').value.trim();
  const x=parseFloat(document.getElementById('p3_newX').value);
  const y=parseFloat(document.getElementById('p3_newY').value);
  if(!name||isNaN(x)||isNaN(y)) return alert('أدخل الاسم والإحداثيات بشكل صحيح');
  p3_newPoints.push({name,x,y});
  pointsData[name]={x,y};
  localStorage.setItem('pointsData',JSON.stringify(pointsData));
  updateP3Select();
  document.getElementById('p3_newName').value='';
  document.getElementById('p3_newX').value='';
  document.getElementById('p3_newY').value='';
}

function updateP3Select(){
  const select=document.getElementById('p3_selectPoints');
  select.innerHTML='';
  Object.entries(pointsData).sort().forEach(([name,val])=>{
    const option=document.createElement('option');
    option.value=name;
    option.text=name;
    select.appendChild(option);
  });
}

function p3_addPoint(){
  const select=document.getElementById('p3_selectPoints');
  Array.from(select.selectedOptions).forEach(opt=>{
    const name=opt.value;
    const {x,y}=pointsData[name];
    p3_points.push({name,x,y});
  });
  p3_calculate();
}

function p3_calculate(){
  const tbody=document.querySelector('#p3_resultTable tbody');
  tbody.innerHTML='';
  const px=parseFloat(document.getElementById('p3_px').value);
  const py=parseFloat(document.getElementById('p3_py').value);
  const zx=parseFloat(document.getElementById('p3_zx').value);
  const zy=parseFloat(document.getElementById('p3_zy').value);
  p3_points.forEach(p=>{
    const vecZeroX=zx-px, vecZeroY=zy-py;
    const vecTargetX=p.x-px, vecTargetY=p.y-py;
    let dot=vecZeroX*vecTargetX + vecZeroY*vecTargetY;
    let magZero=Math.sqrt(vecZeroX**2+vecZeroY**2);
    let magTarget=Math.sqrt(vecTargetX**2+vecTargetY**2);
    let angleRad=Math.acos(dot/(magZero*magTarget));
    const cross=vecZeroX*vecTargetY - vecZeroY*vecTargetX;
    if(cross<0) angleRad=2*Math.PI - angleRad;
    const angleGrad=angleRad*(200/Math.PI);
    const dist=Math.sqrt((p.x-px)**2 + (p.y-py)**2);
    tbody.innerHTML += `<tr><td>${p.name}</td><td>${p.x.toFixed(2)}</td><td>${p.y.toFixed(2)}</td><td>${dist.toFixed(2)}</td><td>${angleGrad.toFixed(2)}</td></tr>`;
  });
}

// ===== التصدير لاكسل =====
function exportExcel(program){
  let table=document.querySelector('#'+program+'_resultTable');
  if(!table) return alert('لا توجد نتائج للتصدير');
  const wb=XLSX.utils.table_to_book(table,{sheet:'Sheet1'});
  XLSX.writeFile(wb, program+'_results.xlsx');
}

// ===== النقاط المدخلة سابقاً =====
function updatePointsHistory(){
  const search=document.getElementById('pointsHistorySearch').value.toLowerCase();
  const tbody=document.querySelector('#pointsHistoryTable tbody');
  tbody.innerHTML='';
  Object.entries(pointsData).sort().forEach(([name,{x,y}])=>{
    if(name.toLowerCase().includes(search)){
      tbody.innerHTML += `<tr><td>${name}</td><td>${x}</td><td>${y}</td><td><button onclick="removePointHistory('${name}')">إلغاء</button></td></tr>`;
    }
  });
}

function removePointHistory(name){
  delete pointsData[name];
  localStorage.setItem('pointsData',JSON.stringify(pointsData));
  updatePointsHistory();
}

document.getElementById('pointsHistorySearch').addEventListener('input',updatePointsHistory);