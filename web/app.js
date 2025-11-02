const tabs = {
  auth: document.getElementById('auth-section'),
  menu: document.getElementById('menu-section'),
  reserve: document.getElementById('reserve-section')
};

document.getElementById('tab-auth').onclick = () => showTab('auth');
document.getElementById('tab-menu').onclick = () => showTab('menu');
document.getElementById('tab-reserve').onclick = () => showTab('reserve');

function showTab(name) {
  Object.values(tabs).forEach(el => el.classList.add('hidden'));
  tabs[name].classList.remove('hidden');
}

const authStatus = document.getElementById('auth-status');
let token = localStorage.getItem('token') || '';

function setToken(t) {
  token = t || '';
  if (t) localStorage.setItem('token', t); else localStorage.removeItem('token');
  authStatus.textContent = token ? 'Вы вошли' : 'Не авторизованы';
}

setToken(token);

// Auth
document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-pass').value;
  const res = await fetch(`${window.API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    authStatus.textContent = 'Ошибка регистрации';
    return;
  }
  const data = await res.json();
  setToken(data.token);
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-pass').value;
  const res = await fetch(`${window.API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  if (!res.ok) {
    authStatus.textContent = 'Ошибка входа';
    return;
  }
  const data = await res.json();
  setToken(data.token);
});

// Menu and preorder
const menuDate = document.getElementById('menu-date');
const menuList = document.getElementById('menu-list');
document.getElementById('refresh-menu').onclick = loadAvailability;

function todayStr() {
  const d = new Date();
  return d.toISOString().slice(0,10);
}
menuDate.value = todayStr();

async function loadMenu() {
  const res = await fetch(`${window.API_BASE}/api/menu`);
  return await res.json();
}

async function loadAvailability() {
  const date = menuDate.value;
  const [menu, avail] = await Promise.all([
    loadMenu(),
    fetch(`${window.API_BASE}/api/menu/availability?date=${date}`).then(r => r.json())
  ]);

  const remainingById = {};
  for (const a of avail) remainingById[a.menuItemId] = a.remaining;

  menuList.innerHTML = '';
  menu.forEach(item => {
    const card = document.createElement('div');
    card.className = 'card';
    const remaining = remainingById[item.id] ?? item.dailyLimit;
    card.innerHTML = `
      <h4>${item.name}</h4>
      <p>${item.description || ''}</p>
      <p><b>${(item.priceCents/100).toFixed(2)} ₽</b></p>
      <p>Доступно сегодня: ${remaining}</p>
      <div class="row">
        <input type="number" min="1" value="1" id="q_${item.id}" />
        <button id="b_${item.id}">Предзаказать</button>
      </div>
    `;
    card.querySelector(`#b_${item.id}`).onclick = async () => {
      if (!token) { alert('Войдите, чтобы предзаказать'); return; }
      const q = parseInt(card.querySelector(`#q_${item.id}`).value || '1', 10);
      const res = await fetch(`${window.API_BASE}/api/preorders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ menuItemId: item.id, forDate: date, quantity: q })
      });
      if (!res.ok) {
        const msg = await res.text();
        alert(msg || 'Ошибка предзаказа');
      } else {
        alert('Предзаказ создан');
        loadAvailability();
      }
    };
    menuList.appendChild(card);
  });
}

// Reservations
const reserveBtn = document.getElementById('reserve-btn');
const tableIdInput = document.getElementById('table-id');
const reserveStart = document.getElementById('reserve-start');
const reserveDuration = document.getElementById('reserve-duration');
const viewDate = document.getElementById('view-date');
const reservationsList = document.getElementById('reservations-list');

reserveStart.value = new Date().toISOString().slice(0,16);
viewDate.value = todayStr();

reserveBtn.onclick = async () => {
  if (!token) { alert('Войдите, чтобы бронировать'); return; }
  const body = {
    tableId: parseInt(tableIdInput.value, 10),
    reservedAtUtc: new Date(reserveStart.value).toISOString(),
    durationMin: parseInt(reserveDuration.value, 10)
  };
  const res = await fetch(`${window.API_BASE}/api/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const msg = await res.text();
    alert(msg || 'Ошибка бронирования');
  } else {
    alert('Бронь создана');
  }
};

document.getElementById('view-reservations').onclick = async () => {
  const tableId = parseInt(tableIdInput.value, 10);
  const date = new Date(viewDate.value).toISOString();
  const res = await fetch(`${window.API_BASE}/api/reservations?tableId=${tableId}&dateUtc=${encodeURIComponent(date)}`);
  const data = await res.json();
  reservationsList.innerHTML = '';
  data.forEach(r => {
    const div = document.createElement('div');
    const start = new Date(r.reservedAt);
    const end = new Date(start.getTime() + r.durationMin*60000);
    div.textContent = `Столик ${r.tableId}: ${start.toISOString()} - ${end.toISOString()}`;
    reservationsList.appendChild(div);
  });
};

// Initial
showTab('auth');
loadAvailability();


