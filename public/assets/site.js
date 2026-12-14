import {calculateGst, formatPaise} from './gst.js';

const menu = document.querySelector('.menu-button');
const nav = document.querySelector('#navigation');
const toggles = [...document.querySelectorAll('.dropdown-button')];
function setDropdown(button,open) {
  button.setAttribute('aria-expanded',String(open));
  document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
}
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  nav.classList.toggle('open',open);
  if (!open) toggles.forEach(button=>setDropdown(button,false));
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
for (const button of toggles) {
  button.addEventListener('click',()=>{
    const open = button.getAttribute('aria-expanded')==='false';
    toggles.forEach(toggle=>setDropdown(toggle,toggle===button && open));
  });
}
document.addEventListener('click',event=>{
  if (!event.target.closest('.nav-item')) toggles.forEach(button=>setDropdown(button,false));
});
document.addEventListener('keydown',event=>{
  if (event.key!=='Escape') return;
  const open = toggles.find(button=>button.getAttribute('aria-expanded')==='true');
  if (open) {
    setDropdown(open,false);
    open.focus();
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width:1100px)').addEventListener('change',()=>setMenu(false));

const motionPreference = matchMedia('(prefers-reduced-motion:reduce)');
if (!motionPreference.matches && 'IntersectionObserver' in window) {
  // Keep content visible even if the optional animation module fails to load.
  import('./vendor/framer-motion-dom-mini.js').then(()=>{
    if (motionPreference.matches || !window.Motion?.animate) return;
    const observer = new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (motionPreference.matches || entry.boundingClientRect.top < innerHeight*.45) return;
        window.Motion.animate(entry.target, {
          opacity:[.35,1],
          translate:['0 10px','none'],
        }, {duration:.38, delay:Number(entry.target.dataset.revealDelay), ease:'easeOut'});
      });
    },{threshold:.08});
    document.querySelectorAll('.card,.about-grid,.partner,.office,.resource-grid > a').forEach((element,index)=>{
      element.dataset.revealDelay = String(index%3*.04);
      observer.observe(element);
    });
  }).catch(()=>{});
}

const gst = document.querySelector('#gst');
if (gst) {
  const results = document.querySelector('#gst-results');
  gst.addEventListener('input',()=>{ results.hidden = true; });
  gst.addEventListener('submit',event=>{
    event.preventDefault();
    const values = new FormData(gst);
    const result = calculateGst(values.get('amount'),values.get('rate'),values.get('mode')==='inclusive');
    for (const [id,value] of Object.entries(result)) document.getElementById(id).textContent = formatPaise(value);
    results.hidden = false;
  });
}

const category = document.querySelector('#category');
if (category) {
  const checklist = document.querySelector('#checklist');
  const fields = [...checklist.querySelectorAll('fieldset')];
  function updateChecklist() {
    for (const field of fields) field.hidden = field.id!==category.value;
    const active = document.getElementById(category.value);
    const total = active.querySelectorAll('input').length;
    const complete = active.querySelectorAll('input:checked').length;
    const progress = document.querySelector('#progress');
    progress.max = total;
    progress.value = complete;
    document.querySelector('#completion').textContent = `${complete} of ${total} complete`;
  }
  checklist.addEventListener('change',updateChecklist);
  document.querySelector('#print-checklist').addEventListener('click',()=>window.print());
  updateChecklist();
}

const search = document.querySelector('#article-search');
if (search) {
  const filter = document.querySelector('#article-category');
  const articles = [...document.querySelectorAll('.article-card')];
  function updateArticles() {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    for (const article of articles) {
      article.hidden = !article.textContent.toLowerCase().includes(query) || Boolean(filter.value && filter.value!==article.dataset.category);
      if (!article.hidden) shown++;
    }
    document.querySelector('#article-status').textContent = shown ? `${shown} ${shown===1?'article':'articles'}` : 'No articles match your search.';
  }
  search.addEventListener('input',updateArticles);
  filter.addEventListener('change',updateArticles);
  updateArticles();
}

const enquiry = document.querySelector('#enquiry');
if (enquiry) {
  const {name,message,service,partner} = Object.fromEntries(
    ['name','message','service','partner'].map(key=>[key,enquiry.elements.namedItem(key)])
  );
  const params = new URLSearchParams(location.search);
  const output = document.querySelector('#enquiry-output');
  const draft = document.querySelector('#enquiry-draft');
  const status = document.querySelector('#enquiry-status');
  for (const [field,value] of [[service,params.get('service') ?? params.get('topic')],[partner,params.get('partner')]]) {
    if ([...field.options].some(option=>option.value===value)) field.value = value;
  }
  enquiry.addEventListener('input',event=>{
    if (event.target===name || event.target===message) event.target.setCustomValidity('');
    if (event.target!==draft) {
      output.hidden = true;
      status.textContent = 'Your draft stays in this browser.';
    }
  });
  enquiry.addEventListener('submit',event=>{
    event.preventDefault();
    for (const field of [name,message]) field.setCustomValidity(field.value.trim()?'':'Please enter a value.');
    if (!enquiry.reportValidity()) return;
    const lines = ['BBSS & Co. enquiry', 'Area of support: '+service.selectedOptions[0].textContent];
    if (partner.value) lines.push('Partner: '+partner.selectedOptions[0].textContent);
    lines.push('',message.value.trim(),'','From: '+name.value.trim());
    draft.value = lines.join('\n');
    output.hidden = false;
    status.textContent = 'Your draft is ready to copy.';
  });
  document.querySelector('#copy-enquiry').addEventListener('click',async ()=>{
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Enquiry copied.';
    } catch {
      draft.focus();
      draft.select();
      status.textContent = 'The draft is selected. Use your browser’s copy command.';
    }
  });
}

const regulatory = document.querySelector('[data-regulatory-updates]');
if (regulatory) {
  const controls = regulatory.querySelector('.regulatory-controls');
  const buttons = [...controls.querySelectorAll('[data-regulatory-filter]')];
  const search = controls.querySelector('[data-regulatory-search]');
  const cards = [...regulatory.querySelectorAll('[data-update-category]')];
  const status = regulatory.querySelector('[data-regulatory-status]');
  const limit = Number(regulatory.dataset.updateLimit ?? Infinity);

  function filterUpdates() {
    const category = buttons.find(button=>button.getAttribute('aria-pressed')==='true').dataset.regulatoryFilter;
    const query = search?.value.trim().toLowerCase() ?? '';
    let shown = 0;
    for (const card of cards) {
      card.hidden = shown>=limit || Boolean(category && category!==card.dataset.updateCategory) || !card.textContent.toLowerCase().includes(query);
      if (!card.hidden) shown++;
    }
    status.textContent = shown
      ? (search ? `${shown} ${shown===1?'update':'updates'}` : '')
      : 'No updates match this selection.';
  }

  for (const button of buttons) {
    button.addEventListener('click',()=>{
      for (const option of buttons) option.setAttribute('aria-pressed',String(option===button));
      filterUpdates();
    });
  }
  search?.addEventListener('input',filterUpdates);
  controls.hidden = false;
  filterUpdates();

  const emptyDeadlines = regulatory.querySelector('[data-no-deadlines]');
  if (emptyDeadlines) {
    const today = new Intl.DateTimeFormat('en-CA',{dateStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date());
    const filingDates = [...regulatory.querySelectorAll('[data-filing-date]')];
    for (const deadline of filingDates) deadline.hidden = deadline.dataset.filingDate<today;
    emptyDeadlines.hidden = filingDates.some(deadline=>!deadline.hidden);
  }
}
