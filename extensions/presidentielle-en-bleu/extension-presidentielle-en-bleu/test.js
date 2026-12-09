const settings = { ...BLUE_SETTINGS };
const KEYS = ['hue', 'saturation', 'margin', 'minChroma', 'minLuma'];
const grid = document.getElementById('grid');
const cards = []; // { src (blob: URL), type, out (img) }

function showSettings() {
  document.getElementById('settings').textContent = JSON.stringify(settings);
}

function addCard(label, blob) {
  const src = URL.createObjectURL(blob);
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = '<div class="pair"><img alt="" /><img alt="" /></div><p class="name"></p>';
  const [before, after] = card.querySelectorAll('img');
  before.src = src;
  card.querySelector('.name').textContent = label;
  grid.append(card);
  const entry = { src, type: blob.type, out: after };
  cards.push(entry);
  render(entry);
}

async function render(entry) {
  entry.out.src = await blueifyUrl(entry.src, settings, entry.type, 600);
}

let timer = null;
for (const key of KEYS) {
  const input = document.getElementById(key);
  input.value = settings[key];
  input.addEventListener('input', () => {
    settings[key] = Number(input.value);
    showSettings();
    clearTimeout(timer);
    timer = setTimeout(() => cards.forEach(render), 150);
  });
}
showSettings();

document.getElementById('file').addEventListener('change', (e) => {
  for (const file of e.target.files) addCard(file.name, file);
});

(async () => {
  for (const c of CANDIDATES) {
    const res = await fetch(`https://www.quizz-du-berger.com/candidates/${c.slug}.png`);
    if (res.ok) addCard(c.nickname, await res.blob());
  }
})();
