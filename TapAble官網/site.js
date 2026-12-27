(() => {
  'use strict';
  const steps = Array.from(document.querySelectorAll('.step'));
  const guide = document.querySelector('#guide-image');
  const caption = document.querySelector('#guide-caption');
  const hint = document.querySelector('.mobile-hint');
  const labels = steps.map(step => step.querySelector('.mobile-label').textContent);
  hint.textContent = steps[0].querySelector('.explain').textContent;
  document.querySelector('.product-layout').classList.add('interactive');

  function displayStep(index) {
    const current = steps[index];
    steps.forEach(step => step.setAttribute('aria-pressed', String(step === current)));
    guide.src = 'assets/' + current.dataset.image;
    guide.alt = current.dataset.alt;
    caption.textContent = labels[index];
    hint.textContent = current.querySelector('.explain').textContent;
  }
  steps.forEach((step, index) => {
    step.addEventListener('click', () => displayStep(index));
    step.addEventListener('keydown', event => {
      const targets = {ArrowDown: index+1, ArrowRight: index+1, ArrowUp: index-1, ArrowLeft: index-1, Home: 0, End: steps.length-1};
      if (!Object.hasOwn(targets, event.key)) return;
      event.preventDefault();
      const next = (targets[event.key] + steps.length) % steps.length;
      steps[next].focus();
      displayStep(next);
    });
  });
})();

(() => {
  const navigation = document.querySelector('#navigation');
  const toggle = document.querySelector('.menu-button');
  const navLinks = [...navigation.querySelectorAll('a')];
  const areas = navLinks.map(a => document.querySelector(a.hash));
  const awardSection = document.querySelector('#awards');
  const filterGroup = awardSection.querySelector('.filters');
  const bar = document.querySelector('.bar');
  const narrow = matchMedia('(max-width:900px)');
  function openMenu(open) {
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open ? '關閉導覽選單' : '開啟導覽選單');
    toggle.querySelector('use').setAttribute('href',open ? '#close-icon':'#menu-icon');
    navigation.classList.toggle('open',open);
  }
  toggle.addEventListener('click',() => {
    const next = !navigation.classList.contains('open');
    openMenu(next);
    if (next) navLinks[0].focus({preventScroll:true});
  });
  navigation.addEventListener('click',event => {
    const link = event.target.closest('a');
    if (!link) return;
    openMenu(false);
    const dest = document.querySelector(link.hash);
    dest.setAttribute('tabindex','-1');
    dest.focus({preventScroll:true});
  });
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      openMenu(false);
      toggle.focus();
    }
  });
  function dismiss(event) {
    if (navigation.classList.contains('open') && !navigation.contains(event.target) && !toggle.contains(event.target)) openMenu(false);
  }
  document.addEventListener('click',dismiss);
  document.addEventListener('focusin',dismiss);
  narrow.addEventListener('change',()=>openMenu(false));
  let queued = false;
  function markLocation() {
    queued = false;
    const y = bar.offsetHeight + Math.min(100,innerHeight * .14);
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    const filters = filterGroup.getBoundingClientRect();
    const usingFilters = filters.top >= bar.offsetHeight && filters.bottom <= innerHeight && filterGroup.contains(document.activeElement);
    let active = areas.findIndex(section => {
      const rect = section.getBoundingClientRect();
      return rect.top <= y && rect.bottom > y;
    });
    if (atBottom) active = areas.length - 1;
    if (usingFilters) active = areas.indexOf(awardSection);
    navLinks.forEach((link,index) => {
      if (index === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function update(){
    if (!queued) {
      queued = true;
      requestAnimationFrame(markLocation);
    }
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  filterGroup.addEventListener('focusin',update);
  filterGroup.addEventListener('focusout',update);
  const choices = [...document.querySelectorAll('[data-choice]')];
  const awards = [...document.querySelectorAll('[data-region]')];
  choices.forEach(button => button.addEventListener('click',() => {
    const chosen = button.dataset.choice;
    choices.forEach(option => option.setAttribute('aria-pressed',String(option === button)));
    awards.forEach(el => el.hidden = chosen !== 'all' && el.dataset.region !== chosen);
    const count = awards.filter(el => !el.hidden).length;
    document.querySelector('#result-count').textContent = button.textContent + '，共 ' + count + ' 項紀錄';
    document.querySelector('.region-note').hidden = chosen === 'tw';
    update();
  }));
})();

