const searchField = document.querySelector('#search-input');
const results = document.querySelector('#search-results');
const entries = window.medicineNotes.map((note) => ({
  ...note,
  titleKey: note.title.toLowerCase(),
  bodyKey: note.body.replace(/<[^>]+>/g,'').toLowerCase(),
}));

function updateSearch() {
  const terms = searchField.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  results.replaceChildren();
  results.hidden = terms.length === 0;
  if (!terms.length) return;

  const matches = entries
    .filter((note) => terms.every((term) => note.titleKey.includes(term) || note.bodyKey.includes(term) || note.group.includes(term)))
    .sort((a, b) => terms.filter((term) => b.titleKey.includes(term)).length - terms.filter((term) => a.titleKey.includes(term)).length)
    .slice(0, 12);

  if (!matches.length) {
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    message.textContent = '没有找到相关笔记';
    results.append(message);
    return;
  }

  for (const note of matches) {
    const link = document.createElement('a');
    link.href = note.path;
    link.textContent = note.title;
    const group = document.createElement('small');
    group.textContent = note.group;
    link.append(group);
    results.append(link);
  }
}

searchField.addEventListener('input', updateSearch);
searchField.addEventListener('focus', updateSearch);
searchField.addEventListener('keydown', (event) => {
  const first = results.querySelector('a');
  if (results.hidden || !first) return;
  if (event.key === 'Enter') first.click();
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    first.focus();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || results.hidden) return;
  if (results.contains(document.activeElement)) searchField.focus();
  results.hidden = true;
});
document.addEventListener('focusin', (event) => {
  if (!event.target.closest('.search')) results.hidden = true;
});
document.addEventListener('pointerdown', (event) => {
  if (!event.target.closest('.search')) results.hidden = true;
});

const main=document.querySelector('main'), home=main.innerHTML;
function renderNote(){
 const key=location.hash.split('#')[1];
 if(key==='main')return;
 const note=entries.find(n=>n.path==='#'+key);
 results.hidden=true; searchField.value='';searchField.blur();
 document.querySelector('.layout').classList.toggle('note-layout',!!note);
 document.title=note?note.title+' · 物理因子治疗':'物理因子治疗';
 main.innerHTML=home;
 if(note){
  main.innerHTML='<article class="note"><p class="note-context"><a href="#home">物理因子治疗</a> / <span></span></p><h1></h1><div class="note-body"></div></article>';
  main.querySelector('span').textContent=note.group;
  main.querySelector('h1').textContent=note.title;
  main.querySelector('.note-body').innerHTML=note.body;
 }
 for(const a of document.querySelectorAll('nav a')){
  if(note && a.hash===note.path)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 for(const d of document.querySelectorAll('nav details'))d.open=!!d.querySelector('[aria-current]');
 window.scrollTo(0,0);
 const anchor=location.hash.split('#')[2];
 if(anchor)document.getElementById(decodeURIComponent(anchor))?.scrollIntoView();
}
window.addEventListener('hashchange',renderNote);
renderNote();
