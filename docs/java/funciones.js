const MAX_AMOUNT = 9999999999999999999;
const betsData = {}, centenaData = {}, parletData = {}, tripletaData = {};
const input = document.getElementById('inputBets'), processBtn = document.getElementById('processBtn');
const clearBtn = document.getElementById('clearBtn'), errorMsg = document.getElementById('errorMsg');
const numbersList = document.getElementById('numbersList');
const totalsSummary = document.getElementById('totalsSummary'), categoryTotals = document.getElementById('categoryTotals');
const centenaList = document.getElementById('centenaList'), parletList = document.getElementById('parletList'), tripletaList = document.getElementById('tripletaList');

let CONFIG = {
  fijo: 70,
  centena: 300,
  parlet: 400,
  tripleta: 70,  // <-- agregué este
  descuento: 25
};

function generateNumberList(){
  numbersList.innerHTML = '';
  for(let i=0;i<100;i++){
    const num = i.toString().padStart(2,'0');
    const div = document.createElement('div');
    div.className = 'number-row';
    div.id = `row-${num}`;
    div.innerHTML = `<div class="number">${num}</div>
                     <div class="amount" id="amount-${num}">0</div>
                     <div class="pay" id="pay-${num}">0</div>`;
    numbersList.appendChild(div);
  }
}
generateNumberList();

function formatNumber(n){
  return Number(n).toLocaleString('es-ES',{minimumFractionDigits:0, maximumFractionDigits:0});
}

function updateNumberList(){
  let total = 0, topAmount = 0;
  for(let i=0;i<100;i++){
    const num = i.toString().padStart(2,'0');
    const amt = betsData[num]||0;
    document.getElementById(`amount-${num}`).textContent = formatNumber(amt);
    document.getElementById(`pay-${num}`).textContent = formatNumber(amt * CONFIG.fijo);
    const row = document.getElementById(`row-${num}`);
    row.classList.toggle('highlight', amt>0);
    topAmount = Math.max(topAmount, amt);
    total += amt;
  }

  for(let i=0;i<100;i++){
    const num = i.toString().padStart(2,'0');
    const row = document.getElementById(`row-${num}`);
    row.classList.remove('top-earner');
    if((betsData[num]||0) === topAmount && topAmount > 0){
      row.classList.add('top-earner');
    }
  }
  return total;
}

function updateSpecialLists(){
  centenaList.innerHTML = ''; parletList.innerHTML = ''; tripletaList.innerHTML = '';

  const maxCentenaMonto = Math.max(...Object.values(centenaData), 0);
  Object.keys(centenaData).sort().forEach(k => {
    const monto = centenaData[k];
    const div = document.createElement('div');
    div.className = 'special-item';
    if(monto === maxCentenaMonto && maxCentenaMonto > 0) div.classList.add('top-earner');
    div.textContent = `${k} - ${formatNumber(monto)} / Paga ${formatNumber(monto * CONFIG.centena)}`;
    centenaList.appendChild(div);
  });

  const maxParletMonto = Math.max(...Object.values(parletData), 0);
  Object.keys(parletData).sort().forEach(k => {
    const monto = parletData[k];
    const div = document.createElement('div');
    div.className = 'special-item';
    if(monto === maxParletMonto && maxParletMonto > 0) div.classList.add('top-earner');
    const [a, b] = k.split('*');
    div.textContent = `${a} * ${b} - ${formatNumber(monto)} / Paga ${formatNumber(monto * CONFIG.parlet)}`;
    parletList.appendChild(div);
  });

  let maxTripletaMonto = 0;
  Object.values(tripletaData).forEach(t => {
    const total = (t.monto1 || 0) + (t.monto2 || 0);
    if (total > maxTripletaMonto) maxTripletaMonto = total;
  });

Object.keys(tripletaData).sort().forEach(k => {
  const t = tripletaData[k];
  const monto1 = t.monto1 || 0;
  const monto2 = t.monto2 || 0;
  const total = monto1 + monto2;

  const div = document.createElement('div');
  div.className = 'special-item';
  if (total === maxTripletaMonto && total > 0) {
    div.classList.add('top-earner');
  }
  // Nuevo formato solicitado:
  // parejas - 30 - 30 pagas XXX - XXX
  div.textContent = `${k} - ${formatNumber(monto1)} - ${formatNumber(monto2)} pagas ${formatNumber(monto1 * CONFIG.tripleta)} - ${formatNumber(monto2 * CONFIG.tripleta)}`;
  tripletaList.appendChild(div);
});
}

function sum(obj){ return Object.values(obj).reduce((a,b)=>a+b,0); }

function safeAdd(obj,key,value){
  if(value > MAX_AMOUNT) value = MAX_AMOUNT;
  if(obj[key]) obj[key] += value;
  else obj[key] = value;
}

function safeAddBets(key,value){
  if(value > MAX_AMOUNT) value = MAX_AMOUNT;
  betsData[key] = (betsData[key] || 0) + value;
}

function err(lineNumber, tipo){
  errorMsg.style.display = 'block';
  errorMsg.textContent = `Error en línea ${lineNumber+1}: 
    formato incorrecto (${tipo}).`;
}

function processLine(line, i) {
  line = line.trim();
  if (!line) return { valid: false, error: null }; // Línea vacía no es error

  let m;

  function processGeneralBet(line, i) {
  line = line.trim();
  if (!line) return true;
  let m;

  m = line.match(/^del\s+(\d{1,2})\s*(?:-|_|con|al|=|\s)?\s*(\d{1,2})\s*(?:-|_|con|al|=|\s)?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|_|con|al|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|al|=)\s*(\d+(?:\.\d+)?))?$/i);
  if (m) {
    const desde = parseInt(m[1], 10);
    const hasta = parseInt(m[2], 10);
    const m0 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
    const m1 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
    const m2 = Math.min(parseFloat(m[5]), MAX_AMOUNT) || 0;
    
    if (isNaN(desde) || isNaN(hasta) || desde > hasta || desde < 0 || hasta > 99) {
      err(i, 'rango inválido');
      return false;
    }
    for (let n = desde; n <= hasta; n++) {
      safeAddBets(n.toString().padStart(2, '0'), m0);
    }
    const key = `del ${desde} al ${hasta}`;
    if (m1 || m2) {
      if (!tripletaData[key]) tripletaData[key] = { monto1: 0, monto2: 0 };
      tripletaData[key].monto1 = Math.min(tripletaData[key].monto1 + m1, MAX_AMOUNT);
      tripletaData[key].monto2 = Math.min(tripletaData[key].monto2 + m2, MAX_AMOUNT);
    }
    return true;
  }
    

    
  m = line.match(/^(?:T|Terminal|Term|terminales)\s*(\d)\s*(?:-|_|con|\\=|\s)?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|_|con|\\=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|\\=)\s*(\d+(?:\.\d+)?))?$/i);
  if (m) {
    const terminalDigit = m[1];
    const m0 = Math.min(parseFloat(m[2]), MAX_AMOUNT) || 0;
    const m1 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
    const m2 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
    if (isNaN(m0) || m0 < 0) {
      err(i, 'monto terminal inválido');
      return false;
    }

    for (let n = 0; n <= 9; n++) {
      safeAddBets(`${n}${terminalDigit}`, m0);
    }

    const key = `terminales ${terminalDigit}`;
    if (m1 || m2) {
      if (!tripletaData[key]) tripletaData[key] = { monto1: 0, monto2: 0 };
      tripletaData[key].monto1 = Math.min(tripletaData[key].monto1 + m1, MAX_AMOUNT);
      tripletaData[key].monto2 = Math.min(tripletaData[key].monto2 + m2, MAX_AMOUNT);
    }
    return true;
  }

  m = line.match(/^(\d{1,2})\s*(?:-|_|con|=|\s)?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?$/i);
  if (m) {
    const num = m[1].padStart(2, '0');
    const m0 = Math.min(parseFloat(m[2]), MAX_AMOUNT) || 0;
    const m1 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
    const m2 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;

    if (isNaN(m0) || m0 < 0) {
      err(i, 'monto línea inválido');
      return false;
    }
    safeAddBets(num, m0);
    const key = num;
    if (m1 || m2) {
      if (!tripletaData[key]) tripletaData[key] = { monto1: 0, monto2: 0 };
      tripletaData[key].monto1 = Math.min(tripletaData[key].monto1 + m1, MAX_AMOUNT);
      tripletaData[key].monto2 = Math.min(tripletaData[key].monto2 + m2, MAX_AMOUNT);
    }
    return true;
  }
  return false;
}

m = line.match(/^(\d{1,3})\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?)\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?)\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?)$/i);
  if(m){
    const num=m[1].padStart(2,'0');
    const mF=Math.min(parseFloat(m[2]), MAX_AMOUNT);
    const m1=Math.min(parseFloat(m[3]), MAX_AMOUNT);
    const m2=Math.min(parseFloat(m[4]), MAX_AMOUNT);
    if([mF,m1,m2].some(v=>isNaN(v) || v<0)){err(i,'tripleta');return false;}
    safeAddBets(num, mF);
    if(!tripletaData[num]) tripletaData[num] = {monto1:0, monto2:0};
    tripletaData[num].monto1 = Math.min(tripletaData[num].monto1 + m1, MAX_AMOUNT);
    tripletaData[num].monto2 = Math.min(tripletaData[num].monto2 + m2, MAX_AMOUNT);
    return true;
  }

m = line.match(/^(?:P|Parejas|pares|dobles|las parejas)\s*(?:-|_|con|=|\s)?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?$/i);
if(m){
  const m0 = Math.min(parseFloat(m[1]), MAX_AMOUNT) || 0;
  const m1 = Math.min(parseFloat(m[2]), MAX_AMOUNT) || 0;
  const m2 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
  if(isNaN(m0) || m0<0){ err(i,'parejas'); return false; }
  const count = 10; // 00,11,...99
  for(let j=0; j<10; j++){
    safeAddBets(`${j}${j}`, m0);
  }
  if(m1 || m2){
    if(!tripletaData['parejas']) tripletaData['parejas'] = {monto1:0, monto2:0};
    tripletaData['parejas'].monto1 = Math.min((tripletaData['parejas'].monto1 || 0) + m1, MAX_AMOUNT);
    tripletaData['parejas'].monto2 = Math.min((tripletaData['parejas'].monto2 || 0) + m2, MAX_AMOUNT);
  }
  return true;
}

m = line.match(/^(?:T|Terminal|los terminales|term|Term|terminales)\s*(?:-|_|con|=|\s)?\s*(\d)(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?$/i);
if(m){
  const d = m[1]; // el dígito terminal
  const m0 = Math.min(parseFloat(m[2]), MAX_AMOUNT) || 0;
  const m1 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
  const m2 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
  if(isNaN(m0) || m0 < 0){ err(i,'terminal'); return false; }
  for(let j=0; j<10; j++){
    safeAddBets(`${j}${d}`, m0);
  }
  if(m1 > 0 || m2 > 0) {
    const key = `terminales ${d}`;
    if(!tripletaData[key]) tripletaData[key] = {monto1:0, monto2:0};
    tripletaData[key].monto1 = Math.min(tripletaData[key].monto1 + m1, MAX_AMOUNT);
    tripletaData[key].monto2 = Math.min(tripletaData[key].monto2 + m2, MAX_AMOUNT);
  }
  return true;
}

m = line.match(/^(los\s+ceros(?:\s+chiquitos)?|ceros\s+chiquitos|los\s+cero\s+chiquito)\s*(?:-|_|con|=|\s)?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?$/i);
if(m){
  const m0 = Math.min(parseFloat(m[2]), MAX_AMOUNT) || 0;
  const m1 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
  const m2 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
  if(isNaN(m0) || m0<0){ err(i,'ceros chiquitos'); return false; }
  const count = 10;
  for(let j=0; j<=9; j++){
    safeAddBets(j.toString().padStart(2,'0'), m0);
  }
  if(m1 || m2){
    if(!tripletaData['los ceros']) tripletaData['los ceros'] = {monto1:0, monto2:0};
    tripletaData['los ceros'].monto1 = Math.min((tripletaData['los ceros'].monto1 || 0) + m1, MAX_AMOUNT);
    tripletaData['los ceros'].monto2 = Math.min((tripletaData['los ceros'].monto2 || 0) + m2, MAX_AMOUNT);
  }
  return true;
}

m = line.match(/^los\s+(\d{1,2})\s*(?:-|_|con|=|\s)?\s*(\d+(?:\.\d+)?)(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?(?:\s*(?:-|_|con|=)\s*(\d+(?:\.\d+)?))?$/i);
if(m){
  const baseNum = parseInt(m[1],10);
  const m0 = Math.min(parseFloat(m[2]), MAX_AMOUNT) || 0;
  const m1 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
  const m2 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
  if(isNaN(m0) || m0<0){ err(i,'los línea'); return false; }
  if(baseNum < 0 || baseNum > 99){ err(i,'los número fuera de rango'); return false; }
  const count = 10;
  for(let j=0; j<10; j++){
    const num = (baseNum - (baseNum % 10) + j).toString().padStart(2,'0');
    safeAddBets(num, m0);
  }
  const key = `los ${baseNum - (baseNum % 10)}`;
  if(m1 || m2){
    if(!tripletaData[key]) tripletaData[key] = {monto1:0, monto2:0};
    tripletaData[key].monto1 = Math.min((tripletaData[key].monto1 || 0) + m1, MAX_AMOUNT);
    tripletaData[key].monto2 = Math.min((tripletaData[key].monto2 || 0) + m2, MAX_AMOUNT);
  }
  return true;
}

m = line.match(/^del\s+(\d{1,2})\s+al\s+(\d{1,2})\s*(?:-|_|con)?\s*(\d+(?:\.\d+)?)(?:[-_](\d+(?:\.\d+)?))?(?:[-_](\d+(?:\.\d+)?))?$/i);
if(m){
  const desde = parseInt(m[1], 10);
  const hasta = parseInt(m[2], 10);
  const m0 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
  const m1 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
  const m2 = Math.min(parseFloat(m[5]), MAX_AMOUNT) || 0;
  if(isNaN(desde) || isNaN(hasta) || desde > hasta || desde < 0 || hasta > 99){ err(i, 'del rango inválido'); return false; }
  for(let n=desde; n<=hasta; n++){
    safeAddBets(n.toString().padStart(2,'0'), m0);
  }
  const key = `del ${desde} al ${hasta}`;
  if(m1 || m2){
    if(!tripletaData[key]) tripletaData[key] = {monto1:0, monto2:0};
    tripletaData[key].monto1 = Math.min((tripletaData[key].monto1 || 0) + m1, MAX_AMOUNT);
    tripletaData[key].monto2 = Math.min((tripletaData[key].monto2 || 0) + m2, MAX_AMOUNT);
  }
  return true;
}

m = line.match(/^(\d{1,2})\s*[\*xX×]\s*(\d{1,2})\s*(?:-|_|=|\s*[cC][oO][nN]\s*)\s*(\d+(?:\.\d+)?)$/i);
if (m) {
  const a = m[1].padStart(2, '0');
  const b = m[2].padStart(2, '0');
  const monto = Math.min(parseFloat(m[3]), MAX_AMOUNT);
  if (isNaN(monto) || monto < 0) { err(i, 'parlet monto'); return false; }

  const key = `${a}*${b}`;
  if (parletData[key]) parletData[key] += monto;
  else parletData[key] = monto;

  if (!window.totalRecogido) window.totalRecogido = 0;
  window.totalRecogido += monto;

  return true;
}

// Centena: acepta solo un número de 3 dígitos seguido de un único monto, sin montos extras
m = line.match(/^(\d{3})\s*(?:-|_|=|\s*[cC][oO][nN]\s*)\s*(\d+(?:\.\d+)?)$/i);
if(m){
  // Verificar que no haya montos extra adicionales
  const centenaFullMatch = m[0];
  if(line.trim() !== centenaFullMatch.trim()) {
    err(i, 'las centenas no admiten montos extras');
    return false;
  }

  const cent = m[1];
  const monto = Math.min(parseFloat(m[2]), MAX_AMOUNT);
  if(isNaN(monto) || monto < 0){
    err(i,'centena monto inválido');
    return false;
  }
  safeAdd(centenaData, cent, monto);
  return true;
}


m = line.match(/^\(\s*(\d{1,2})\s*(?:\s*(?:al|-|–)\s*(\d{1,2}))?\s*\)\s*(?:=|-|_|con)\s*(\d+(?:\.\d+)?)(?:\s*(?:=|-|_|con)\s*(\d+(?:\.\d+)?))?(?:\s*(?:=|-|_|con)\s*(\d+(?:\.\d+)?))?$/i);
if(m){
  const ini = parseInt(m[1], 10);
  const fin = m[2] !== undefined ? parseInt(m[2], 10) : null;
  const m0 = Math.min(parseFloat(m[3]), MAX_AMOUNT) || 0;
  const m1 = Math.min(parseFloat(m[4]), MAX_AMOUNT) || 0;
  const m2 = Math.min(parseFloat(m[5]), MAX_AMOUNT) || 0;

  if (isNaN(ini) || (fin !== null && (isNaN(fin) || ini > fin || ini < 0 || fin > 99)) || m0 < 0) {
    err(i, 'bloque (X)/(XX)/(XXalYY) inválido'); return false;
  }

  let numeros = [];

  if (m[1].length === 1 && fin === null) {
    for(let j=0; j<10; j++){
      numeros.push(`${j}${ini}`);
    }
    var nombre = `terminales ${ini}`;
  }

  // (XXalYY) o variantes de rango
  else if (fin !== null) {
    for(let n = ini; n <= fin; n++) {
      numeros.push(n.toString().padStart(2, '0'));
    }
    var nombre = `del ${ini} al ${fin}`;
  }

    else if (m[1].length === 2 && ini % 10 === 0) {
    for(let j=0; j<10; j++) {
      numeros.push((ini + j).toString().padStart(2, '0'));
    }
    var nombre = `los ${ini}`;
  }

  else {
    err(i, 'bloque no válido (ni terminal, ni línea, ni rango)'); return false;
  }

  for(const num of numeros) {
    safeAddBets(num, m0);
  }

  if(m1 > 0 || m2 > 0){
    if(!tripletaData[nombre]) tripletaData[nombre] = {monto1:0, monto2:0};
    tripletaData[nombre].monto1 = Math.min((tripletaData[nombre].monto1 || 0) + m1, MAX_AMOUNT);
    tripletaData[nombre].monto2 = Math.min((tripletaData[nombre].monto2 || 0) + m2, MAX_AMOUNT);
  }

  return true;
}

m = line.match(/^(\d{2})\s*al\s*(\d{2})(?:\s*(?:=|-|_|con)\s*(\d+(?:\.\d+)?))?(?:\s*(?:=|-|_|con)\s*(\d+(?:\.\d+)?))?(?:\s*(?:=|-|_|con)\s*(\d+(?:\.\d+)?))?$/i);
if (m) {
  const desde = parseInt(m[1], 10);
  const hasta = parseInt(m[2], 10);
  const monto1 = Math.min(parseFloat(m[3] || 0), MAX_AMOUNT);
  const monto2 = Math.min(parseFloat(m[4] || 0), MAX_AMOUNT);
  const monto3 = Math.min(parseFloat(m[5] || 0), MAX_AMOUNT);

  if (desde > hasta || desde < 0 || hasta > 99) {
    err(i, 'Error en rango del XX al XX');
    return false;
  }

  for (let n = desde; n <= hasta; n++) {
    const numero = n.toString().padStart(2, '0');
    safeAddBets(numero, monto1);
  }

  if (monto2 || monto3) {
    const clave = `del ${desde} al ${hasta}`;
    if (!tripletaData[clave]) tripletaData[clave] = { monto1: 0, monto2: 0 };
    tripletaData[clave].monto1 = Math.min((tripletaData[clave].monto1 || 0) + monto2, MAX_AMOUNT);
    tripletaData[clave].monto2 = Math.min((tripletaData[clave].monto2 || 0) + monto3, MAX_AMOUNT);
  }

  return true;
}

  m = line.match(/^(\d{1,2})(?:-|_|=|\s*[cC][oO][nN]\s*)(\d+(?:\.\d+)?)$/i);  
  if(m){
    const num = m[1].padStart(2,'0');
    const monto = Math.min(parseFloat(m[2]), MAX_AMOUNT);
    if(isNaN(monto) || monto < 0){ err(i,'línea número monto'); return false; }
    safeAddBets(num, monto);
    return true;
  }
  err(i,'formato desconocido');
  return false;
}

function processBets() {
  errorMsg.style.display = 'none';
  errorMsg.textContent = '';

  const lines = input.value.split('\n');
  const invalidLines = [];
  let hasValidBets = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const backupBets = {...betsData};
    const backupCentena = {...centenaData};
    const backupParlet = {...parletData};
    const backupTripleta = {...tripletaData};
    const oldTotalRecogido = window.totalRecogido;

    const exito = processLine(line, i);
    
    if (exito) {
      hasValidBets = true;
    } else {
      Object.assign(betsData, backupBets);
      Object.assign(centenaData, backupCentena);
      Object.assign(parletData, backupParlet);
      Object.assign(tripletaData, backupTripleta);
      window.totalRecogido = oldTotalRecogido;
      invalidLines.push(lines[i]); // mantener la línea original como está
    }
  }

  input.value = invalidLines.join('\n');
  input.style.color = invalidLines.length ? 'red' : 'inherit';

  if (hasValidBets) updateAndSave();

  if (invalidLines.length > 0) {
    errorMsg.style.display = 'block';
    errorMsg.textContent = `${invalidLines.length} jugada(s) no procesadas. Revísalas.`;
  }
}



function updateUI(){
  const totalBets = updateNumberList();
  updateSpecialLists();

  const totalCentenas = sum(centenaData);
  const totalParlets = sum(parletData);
  let totalTripletas = 0;
  Object.entries(tripletaData).forEach(([key, t]) => {
  const base = (t.monto1 || 0) + (t.monto2 || 0);
  let multiplicador = 1;

  if (
    key.startsWith('los ') ||
    key.startsWith('del ') ||
    key.startsWith('terminales') ||
    key.toLowerCase() === 'parejas'
  ) {
    multiplicador = 10;
  }

  totalTripletas += base * multiplicador;
});

const grandTotal = totalBets + totalCentenas + totalParlets + totalTripletas;
const discount = grandTotal * (CONFIG.descuento / 100);
const neto = grandTotal - discount;

totalsSummary.innerHTML = `
  💰 Total: <strong>${formatNumber(grandTotal)}</strong><br>
  🔻 Desc: <strong>-${formatNumber(discount)}</strong><br>
  ✅ Neto: <strong>${formatNumber(neto)}</strong>
`;

categoryTotals.innerHTML = `
  Apuestas normales: ${formatNumber(totalBets)}<br>
  Centenas: ${formatNumber(totalCentenas)}<br>
  Parlet: ${formatNumber(totalParlets)}<br>
  Tripletas: ${formatNumber(totalTripletas)}
`;

}

let pagos = [];
let totalPremios = 0;

function sumarPago() {
  const input = document.getElementById("montoPagoInput");
  const valor = parseFloat(input.value);

  if (isNaN(valor) || valor <= 0) {
    alert("Ingresa un número válido");
    return;
  }

  pagos.push(valor);
  totalPremios += valor;

  document.getElementById("listaPagos").value = pagos.join(" + ");
  document.getElementById("totalPagos").textContent = totalPremios.toFixed(2);
  input.value = '';
}

function restarDelNeto() {
  const netoTexto = document.querySelector("#totalsSummary").textContent;
  const match = netoTexto.match(/Neto:\s*\$?\s*([0-9,.]+)/i);

  if (!match) {
    alert("No se encontró el Neto.");
    return;
  }

  const neto = parseFloat(match[1].replace(/,/g, ''));
  const diferencia = neto - totalPremios;
  const resultado = document.getElementById("resultadoNeto");

  if (diferencia >= 0) {
    resultado.textContent = `✅ Ganancia: $${diferencia.toFixed(2)}`;
    resultado.style.color = "green";
  } else {
    resultado.textContent = `❌ Pérdida: $${Math.abs(diferencia).toFixed(2)}`;
    resultado.style.color = "red";
  }
}

processBtn.addEventListener('click', processBets);
clearBtn.addEventListener('click', clearData);

function saveToStorage() {
  localStorage.setItem('betsData', JSON.stringify(betsData));
  localStorage.setItem('centenaData', JSON.stringify(centenaData));
  localStorage.setItem('parletData', JSON.stringify(parletData));
  localStorage.setItem('tripletaData', JSON.stringify(tripletaData));
  localStorage.setItem('inputBetsValue', input.value);
  if(window.totalRecogido !== undefined) {
    localStorage.setItem('totalRecogido', window.totalRecogido);
  }
}

function loadFromStorage() {
  const betsStr = localStorage.getItem('betsData');
  const centStr = localStorage.getItem('centenaData');
  const parletStr = localStorage.getItem('parletData');
  const tripletaStr = localStorage.getItem('tripletaData');
  const inputVal = localStorage.getItem('inputBetsValue');
  const totalRec = localStorage.getItem('totalRecogido');

  if(betsStr) {
    Object.assign(betsData, JSON.parse(betsStr));
  }
  if(centStr) {
    Object.assign(centenaData, JSON.parse(centStr));
  }
  if(parletStr) {
    Object.assign(parletData, JSON.parse(parletStr));
  }
  if(tripletaStr) {
    Object.assign(tripletaData, JSON.parse(tripletaStr));
  }
  if(inputVal) {
    input.value = inputVal;
  }
  if(totalRec) {
    window.totalRecogido = parseFloat(totalRec);
  }
}

function updateAndSave() {
  updateUI();
  saveToStorage();
}

function aplicarConfiguracion() {
  const fijo = parseFloat(document.getElementById('precioFijo').value) || 70;
  const centena = parseFloat(document.getElementById('precioCentena').value) || 300;
  const parlet = parseFloat(document.getElementById('precioParlet').value) || 400;
  const tripleta = parseFloat(document.getElementById('precioTripleta').value) || 70;
  const descuento = parseFloat(document.getElementById('porcentajeDescuento').value) || 0;

  CONFIG.fijo = fijo;
  CONFIG.centena = centena;
  CONFIG.parlet = parlet;
  CONFIG.tripleta = tripleta;
  CONFIG.descuento = descuento;

  localStorage.setItem('precioFijo', fijo);
  localStorage.setItem('precioCentena', centena);
  localStorage.setItem('precioParlet', parlet);
  localStorage.setItem('precioTripleta', tripleta);
  localStorage.setItem('descuento', descuento);

  updateUI();
}

function limpiarJugada(linea) {
  const esTripleta = /^\d{2,3}-\d{2,3}-\d{2,3}$/.test(linea.trim());
  const esJugadaNormal = /^\d{1,2}-\d+$/.test(linea.trim());
  const esComandoEspecial = /(ceros|terminales|parejas|del \d{2} al \d{2}|los \d{2})/i.test(linea.trim());

  return esTripleta || esJugadaNormal || esComandoEspecial;
}

function procesarTodoElTexto() {
  const textarea = document.getElementById('jugadas');
  const lineas = textarea.value.split('\n');
  const lineasValidas = lineas.filter(linea => limpiarJugada(linea));
  textarea.value = lineasValidas.join('\n');

  processBets(); // ← Aquí llamas a lo que tú ya tienes
}
function clearData() {
  for(const k in betsData) delete betsData[k];
  for(const k in centenaData) delete centenaData[k];
  for(const k in parletData) delete parletData[k];
  for(const k in tripletaData) delete tripletaData[k];
  window.totalRecogido = 0;
  input.value = '';
  numbersList.innerHTML = '';
  centenaList.innerHTML = '';
  parletList.innerHTML = '';
  tripletaList.innerHTML = '';
  totalsSummary.textContent = '';
  categoryTotals.textContent = '';
  generateNumberList();

  localStorage.clear();

  updateUI();

  // Limpiar resumen de pagos
  pagos = [];
  totalPremios = 0;

  const listaPagos = document.getElementById('listaPagos');
  const totalPagos = document.getElementById('totalPagos');
  const resultadoNeto = document.getElementById('resultadoNeto');

  if (listaPagos) listaPagos.value = '';
  if (totalPagos) totalPagos.textContent = '0';
  if (resultadoNeto) resultadoNeto.textContent = '';
}


window.addEventListener('load', () => {
  loadFromStorage();
  updateUI();
});

