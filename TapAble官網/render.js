/* 可變內容只從已核准的欄位輸出。公開檔案不可存放未授權資料。 */
(() => {
  'use strict';
  const data = window.TapAbleData;
  const cfg = data.config;
  const local = ['localhost','127.0.0.1','[::1]'].includes(location.hostname) || location.protocol === 'file:';
  const preview = local && (cfg.showPlaceholders === true || new URLSearchParams(location.search).get('preview') === '1');
  const find = selector => document.querySelector(selector);
  const text = s => typeof s === 'string' && s.trim().length > 0;
  const approved = row => row.verified === true && row.published === true;
  function linkOK(url) {
    try { return text(url) && new URL(url).protocol === 'https:'; }
    catch { return false; }
  }
  const media = path => text(path) && /^assets\/[\w/-]+\.[a-z0-9]+$/i.test(path);
  function el(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text(content)) node.textContent = content;
    return node;
  }
  function icon(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use = document.createElementNS(svg.namespaceURI,'use');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('icon');
    use.setAttribute('href','#v-'+id);
    svg.append(use);
    return svg;
  }
  function external(url,label,style='text-link') {
    const a = el('a',style,label);
    Object.assign(a,{href:url,target:'_blank',rel:'noopener noreferrer'});
    a.setAttribute('aria-label',label+'（另開分頁）');
    a.append(el('span','external','↗'));
    a.lastChild.setAttribute('aria-hidden','true');
    return a;
  }
  function photo(path,alt) {
    const img = el('img');
    Object.assign(img,{alt,loading:'lazy',src:path});
    img.addEventListener('error',()=>img.remove(),{once:true});
    return img;
  }
  function show(id, visible) {
    find('#'+id).hidden = !visible;
    document.querySelectorAll('a[href="#'+id+'"]').forEach(a=>a.hidden = !visible);
  }
  function previewLabel(list) {
    if (preview) list.before(el('p','preview-label','本機預覽限定 · 未確認的欄位不會公開'));
  }
  if (preview) {
    const robots = el('meta');
    robots.name='robots';
    robots.content='noindex';
    document.head.append(robots);
    document.title='預留版面預覽｜'+document.title;
  }

  const metrics = find('#metrics');
  let confirmed = 0;
  for (const m of data.impact) {
    const ok = approved(m) && [m.label,m.unit,m.asOf,m.venue,m.source,m.methodology].every(text)
      && Number.isInteger(m.sampleSize) && m.sampleSize>0 && Number.isFinite(m.value) && m.value>=0
      && (m.id!=='records' || ['台','項'].includes(m.unit))
      && (m.unit!=='%' || m.value<=100);
    if (!ok && !preview) continue;
    const card = el('article');
    card.append(el('h3','',m.label));
    if (ok) {
      confirmed++;
      card.append(el('strong','',m.value.toLocaleString('zh-TW')+' '+m.unit));
      const details = el('details');
      details.append(el('summary','','統計說明'),el('p','','截至 '+m.asOf+'，樣本數 '+m.sampleSize+'，場域為'+m.venue+'。'),
        el('p','','統計方式為'+m.methodology+'。'),el('p','','資料來自'+m.source+'。'));
      card.append(details);
    } else card.append(el('strong','','—'),el('p','','資料彙整中'));
    metrics.append(card);
  }
  if (confirmed) find('#impact-text').textContent='我們透過持續的使用者研究與實地測試，了解每一次產品改進，如何影響真實的操作體驗。';
  metrics.hidden = !metrics.childElementCount;
  previewLabel(metrics);
  show('impact', preview || cfg.enableImpact === true);

  const stories = find('#story-list');
  let interviews = 0;
  for (const s of data.stories) {
    const ok = approved(s) && s.consent?.text === true && text(s.quote);
    if (!ok && !preview) continue;
    const card = el('article');
    card.append(icon('quote'));
    if (!ok) {
      card.append(el('h3','','訪談內容待補'),el('p','','匿名受訪者資料待補'),el('p','','使用情境待補'));
      const slot = el('p','audio-slot','訪談音檔待補');
      slot.prepend(icon('audio'));
      card.append(slot);
    } else {
      interviews++;
      card.append(el('h3','',s.displayName || '匿名受訪者'),el('blockquote','',s.quote));
      if (s.consent.image===true && media(s.image) && text(s.imageAlt)) card.append(photo(s.image,s.imageAlt));
      for (const t of [s.background,s.scenario,s.interviewDate,s.challenge,s.improvement]) {
        if (text(t)) card.append(el('p','',t));
      }
      if (s.consent.transcript===true && text(s.transcript)) {
        if (s.consent.audio===true && media(s.audio)) {
          const audio = el('audio');
          audio.controls=true;
          audio.preload='none';
          audio.src=s.audio;
          audio.setAttribute('aria-label',card.querySelector('h3').textContent+'的訪談音檔');
          card.append(audio);
        }
        const details = el('details');
        details.append(el('summary','','閱讀訪談逐字稿'),el('p','transcript',s.transcript));
        card.append(details);
      }
    }
    stories.append(card);
  }
  if (interviews) find('#story-text').textContent='每一次的產品改進，都來自真實的使用經驗。';
  stories.hidden=!stories.childElementCount;
  previewLabel(stories);
  show('stories', preview || cfg.enableStories === true);
  if (find('#impact').hidden && !find('#stories').hidden) {
    const nav = find('#navigation [href="#impact"]');
    nav.href='#stories';
    nav.hidden=false;
  }

  for (const item of data.applications) {
    if (!Object.hasOwn(data.states,item.status) || !text(item.name) || !text(item.body)) continue;
    const entry = el('li');
    const status = el('span','state '+item.status,data.states[item.status]);
    const mark = {live:'check',security:'review'}[item.status] || item.status;
    status.prepend(icon(mark));
    const row = el('div','app-top');
    row.append(icon(item.icon),status);
    entry.append(row,el('h3','',item.name),el('p','',item.body));
    find('#application-list').append(entry);
  }
  const partners = find('#partner-list');
  for (const p of data.partners) {
    const ok = p.approved===true && p.published===true && text(p.name);
    if (!ok && !preview) continue;
    const entry=el('li');
    if (ok) {
      if (p.logoApproved===true && media(p.logo)) entry.append(photo(p.logo,''));
      entry.append(el('h3','',p.name));
      if (text(p.nameEn)) {
        const en = el('p','',p.nameEn);
        en.lang='en';
        entry.append(en);
      }
      if (text(p.category)) entry.append(el('p','',p.category));
      if (text(p.description)) entry.append(el('p','',p.description));
      if (linkOK(p.website)) entry.append(external(p.website,p.name+'官網'));
    } else entry.append(icon('photo'),el('h3','',p.category),el('p','','名稱與標誌待授權'));
    partners.append(entry);
  }
  previewLabel(partners);
  show('partners',preview || (cfg.enablePartners === true && partners.childElementCount>0));

  // 人名位於緊鄰的標題。照片缺漏、尚未授權或載入失敗時保留專業圖示。
  for (const slot of document.querySelectorAll('[data-member]')) {
    const record = data.portraits[slot.dataset.member];
    if (record?.approved !== true || !media(record.file)) continue;
    const img = photo(record.file,'');
    img.width=144;
    img.height=144;
    img.addEventListener('load',()=>slot.classList.add('has-image'),{once:true});
    slot.append(img);
  }
  for (const row of document.querySelectorAll('[data-award]')) {
    const a=data.awardExtras[row.dataset.award];
    if (a?.published!==true) continue;
    const extra=el('div','award-extra');
    const name=row.querySelector('.event').textContent;
    if (text(a.summary)) extra.append(el('p','',a.summary));
    if (media(a.awardPhoto)) extra.append(photo(a.awardPhoto,name+'得獎照片'));
    if (media(a.eventPhoto)) extra.append(photo(a.eventPhoto,name+'活動現場'));
    if (linkOK(a.announcement)) extra.append(external(a.announcement,'競賽公告'));
    if (linkOK(a.news)) extra.append(external(a.news,'新聞報導'));
    if (extra.childElementCount) row.append(extra);
  }
  const privacy=data.privacyQuestion;
  if (privacy.approved===true && privacy.published===true && text(privacy.answer)) {
    const details=el('details');
    details.id='faq-11';
    details.append(el('summary','',privacy.question),el('p','',privacy.answer));
    find('#faq-group-3 .notes').append(details);
  }
  for (const a of document.querySelectorAll('[data-network]')) {
    const url=cfg[a.dataset.network];
    if (linkOK(url)) a.href=url;
  }
  if (linkOK(cfg.orderingDemoUrl)) {
    const a=external(cfg.orderingDemoUrl,'體驗模擬點餐','btn outlined');
    a.dataset.event='click_product_demo';
    find('#order-link').append(a);
    find('#order-link').hidden=false;
  }
  if (cfg.enableBusinessForm===true && linkOK(cfg.businessFormUrl)) {
    const pilot=find('.pilot');
    delete pilot.dataset.network;
    pilot.href=cfg.businessFormUrl;
    pilot.setAttribute('aria-label','申請場域試辦，開啟合作表單（另開分頁）');
    find('#channel-note').textContent='申請試辦將開啟合作表單。洽詢合作與展示請透過 LINE 官方帳號聯繫。';
  }

  // 只允許固定事件名稱。未接入分析服務，不讀取訪客輸入或傳送資料。
  const events=new Set(['click_demo','click_line','click_instagram','click_youtube','click_business',
    'click_pilot','click_contact','click_product_demo','play_video','open_faq',
    'submit_feedback','submit_pilot','demo_complete']);
  window.trackEvent = name => {
    if (cfg.enableAnalytics!==true || preview || !events.has(name)) return;
    if (typeof window.TapAbleAnalytics==='function') window.TapAbleAnalytics(name);
  };
  if (cfg.enableAnalytics===true && !preview) {
    document.addEventListener('click',event=>{
      const a=event.target.closest('a');
      if (!event.isTrusted || !a || event.defaultPrevented) return;
      if (a.dataset.event) window.trackEvent(a.dataset.event);
      if (a.dataset.network) window.trackEvent('click_'+a.dataset.network);
    });
    document.querySelectorAll('#faq summary').forEach(summary=>summary.addEventListener('click',event=>{
      if (event.isTrusted && !summary.parentElement.open) {
        setTimeout(()=>{if (summary.parentElement.open) window.trackEvent('open_faq');},0);
      }
    }));
  }
})();
