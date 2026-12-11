const slides = [...document.querySelectorAll('.slide')];
const select = document.querySelector('#slide-select');
const counter = document.querySelector('#counter');
const prev = document.querySelector('#prev');
const next = document.querySelector('#next');
let current = 0;

slides.forEach((slide, index) => select.add(new Option(slide.querySelector('h1').textContent, index)));

function show(index, syncAddress = true) {
  current = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((slide, i) => {slide.hidden = i !== current;});
  select.value = current;
  counter.textContent = (current + 1) + ' / ' + slides.length;
  prev.disabled = current === 0;
  next.disabled = current === slides.length - 1;
  if (syncAddress) history.replaceState(null, '', '#' + slides[current].id);
  window.scrollTo({top:0,behavior:'instant'});
}
function fromAddress() {
  show(slides.findIndex(s => '#' + s.id === location.hash), false);
}
prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
select.addEventListener('change', () => show(Number(select.value)));
window.addEventListener('hashchange', fromAddress);
document.addEventListener('keydown', event => {
  if (event.target.closest('button, a, summary, input, textarea, select')) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    show(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
const resources = {
  f1:'Райымбек даңғылы, 210. «Н» ауласы, ГП–3. Зертханада толық парақты және аула фрагментін ашып, қажет өлшемді таңдаңыз.',
  f2:'Екі нұсқаны бірдей баға дерегімен салыстырыңыз. Материал, еңбек пен тасымалды бөлек жазыңыз. Қажет болса, мұғалімнен шығын картасын сұраңыз.',
  f3:'Өсімдік үшін күнге қажеттілік пен ересек өлшемді тексеріңіз немесе судың сіңуін салыстырыңыз. Ғылыми деректің шешімге қалай әсер еткенін түсіндіріңіз.'
};
const resourceButtons = [...document.querySelectorAll('[data-resource]')];
resourceButtons.forEach(button => {
  button.setAttribute('aria-pressed','false');
  button.addEventListener('click', () => {
    resourceButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelector('#resource-output').textContent = resources[button.dataset.resource];
  });
});
fromAddress();
