(() => {
  'use strict';
  const config = window.KJT_CONFIG;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const escapeHTML = (text) => String(text).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy-address]');
    if (!button) return;
    const address = button.dataset.copyAddress;
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      window.prompt('이메일 주소를 복사해 주세요.', address);
      return;
    }
    let status = $('#email-copy-status');
    if (!status) {
      status = document.createElement('div');
      status.id = 'email-copy-status';
      status.setAttribute('role', 'status');
      document.body.append(status);
    }
    status.textContent = '이메일 주소를 복사했습니다.';
    status.hidden = false;
    window.clearTimeout(status.hideTimer);
    status.hideTimer = window.setTimeout(() => { status.hidden = true; }, 3000);
  });
  const menu = $('.menu-toggle');
  const nav = $('#main-nav');
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(isOpen));
  });
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });
  const wideScreen = window.matchMedia('(min-width: 901px)');
  wideScreen.addEventListener?.('change', (event) => { if (event.matches) closeMenu(); });

  let activeCategory = 'all';
  const applyFilters = () => {
    const query = ($('#case-search')?.value || '').trim().toLocaleLowerCase('ko');
    let count = 0;
    $$('.work-card').forEach((card) => {
      const categoryMatches = activeCategory === 'all' || card.dataset.categories.split(' ').includes(activeCategory);
      const searchText = (card.dataset.search || card.textContent).toLocaleLowerCase('ko');
      const visible = categoryMatches && searchText.includes(query);
      card.hidden = !visible;
      /* 2026-12-23 아델라인: 분야별 순서 (data-rank="events:1 international:2") */
      const rank = (card.dataset.rank || '').split(' ').find((r) => r.split(':')[0] === activeCategory);
      card.style.order = rank ? rank.split(':')[1] : (activeCategory === 'all' ? '' : '100');
      if (visible) count++;
    });
    const counter = $('#portfolio-count');
    if (counter) counter.textContent = `${count}개 사례`;
    const empty = $('#case-empty');
    if (empty) empty.hidden = count > 0;
  };
  $$('.filter').forEach((button) => button.addEventListener('click', () => {
    activeCategory = button.dataset.filter;
    $$('.filter').forEach((filter) => {
      const active = filter === button;
      filter.classList.toggle('active', active);
      filter.setAttribute('aria-pressed', String(active));
    });
    applyFilters();
  }));
  /* 2026-12-23 아델라인: cases.html#분야 로 들어오면 해당 분야 선택 */
  const hashFilter = location.hash.slice(1);
  if (hashFilter) { const target = $$('.filter').find((b) => b.dataset.filter === hashFilter); if (target) target.click(); }

  $('#case-search')?.addEventListener('input', applyFilters);
  $('#case-reset')?.addEventListener('click', () => {
    $('#case-search').value = '';
    const all = $$('.filter').find((button) => button.dataset.filter === 'all');
    if (all) all.click();
    $('#case-search').focus();
  });

  const serviceSelect = $('#inquiry-service');
  const selectService = (service) => {
    if (Object.hasOwn(config.services, service)) {
      serviceSelect.value = service;
      serviceSelect.dispatchEvent(new Event('change'));
    }
  };
  $$('[data-service]').forEach((link) => link.addEventListener('click', () => {
    selectService(link.dataset.service);
    const scope = $('#inquiry-scope');
    if (scope && link.dataset.scope) scope.value = link.dataset.scope;
    const request = link.dataset.inquiry;
    if (request) {
      const message = $('#inquiry-message');
      const existing = message.value.trim();
      if (!existing) message.value = link.dataset.inquiryMessage || `${request} 관련 상담을 희망합니다.`;
      else if (!existing.includes(request)) message.value = `${existing}\n\n추가 문의: ${request}`;
      message.setCustomValidity('');
      $('#inquiry-status').textContent = '선택하신 업무를 문의 항목에 반영했습니다. 필요한 내용을 덧붙여 주세요.';
    }
  }));
  const dialog = $('#project-dialog');
  let projectTrigger = null;
  const closeProject = () => {
    if (dialog.open) dialog.close();
  };
  const openProject = (key, trigger) => {
    const project = config.projects[key];
    if (!project) return;
    projectTrigger = trigger;
    const image = project.image ? `<img class="project-image" src="${escapeHTML(project.image)}" alt="${escapeHTML(project.alt)}">` : '';
    $('#project-content').innerHTML = `<article class="project-detail"><p class="eyebrow">${escapeHTML(project.category)}</p><h2 id="project-title">${escapeHTML(project.title)}</h2><p class="project-summary">${escapeHTML(project.summary)}</p>${image}${project.videoUrl ? `<p><a class="button navy" href="${escapeHTML(project.videoUrl)}" target="_blank" rel="noopener noreferrer">행사 영상 보기 ↗</a></p>` : ''}<dl class="project-facts"><dt>사례 구분</dt><dd>${escapeHTML(project.type)}</dd><dt>시기·범위</dt><dd>${escapeHTML(project.period)}</dd><dt>주요 내용</dt><dd>${escapeHTML(project.focus)}</dd></dl>${project.detailUrl ? `<p><a class="text-link" href="${escapeHTML(project.detailUrl)}">방문 프로그램·현장 사진 보기 ↗</a></p>` : ''}<h3>살펴볼 포인트</h3><ul>${project.points.map((point) => `<li>${escapeHTML(point)}</li>`).join('')}</ul><p class="project-source-note">${escapeHTML(project.note)}</p><a class="text-link" id="project-inquire" href="#contact">관련 서비스 문의하기 <span aria-hidden="true">↗</span></a></article>`;
    $('#project-inquire').addEventListener('click', () => { selectService(project.service); closeProject(); });
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    dialog.scrollTop = 0;
    document.body.classList.add('modal-open');
    $('#project-close').focus();
  };
  $$('[data-project-open]').forEach((button) => button.addEventListener('click', () => openProject(button.dataset.projectOpen, button)));
  /* 2026-12-24 아델라인: 메인 분야별 대표 사례 = 사례 페이지 각 분야 1번 (자동) */
  const repCards = $$('.work-card[data-field]');
  if (repCards.length) {
    fetch('cases.html', { cache: 'no-cache' }).then((r) => r.ok ? r.text() : '').then((html) => {
      if (!html) return;
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const all = [...doc.querySelectorAll('.portfolio-grid .work-card')];
      repCards.forEach((rep) => {
        const more = rep.querySelector('.field-more');
        const key = (more?.getAttribute('href') || '').split('#')[1];
        if (!key) return;
        const rankOf = (c) => { const r = (c.dataset.rank || '').split(' ').find((x) => x.split(':')[0] === key); return r ? Number(r.split(':')[1]) : 100; };
        const pick = all.map((c, i) => ({ c, i })).filter(({ c }) => (c.dataset.categories || '').split(' ').includes(key))
          .sort((a, b) => rankOf(a.c) - rankOf(b.c) || a.i - b.i)[0]?.c;
        if (!pick) return;
        const card = document.importNode(pick, true);
        card.removeAttribute('data-rank');
        card.style.order = '';
        card.dataset.field = rep.dataset.field;
        const label = card.querySelector('.work-meta span');
        if (label) label.textContent = rep.dataset.field;
        if (more) card.appendChild(more);
        card.querySelectorAll('[data-project-open]').forEach((b) => b.addEventListener('click', () => openProject(b.dataset.projectOpen, b)));
        rep.replaceWith(card);
      });
    }).catch(() => {});
  }
  $('#project-close').addEventListener('click', closeProject);
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeProject();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    projectTrigger?.focus();
  });

  const kakaoLink = $('#kakao-link');
  try {
    const url = config.kakaoUrl ? new URL(config.kakaoUrl) : null;
    if (url && url.protocol === 'https:' && (url.hostname === 'pf.kakao.com' || url.hostname === 'open.kakao.com')) {
      kakaoLink.href = url.href;
      kakaoLink.target = '_blank';
      kakaoLink.rel = 'noopener noreferrer';
      kakaoLink.hidden = false;
    }
  } catch { /* 설정값이 유효하지 않으면 HTML에 지정된 링크를 유지합니다. */ }

  let toastTimer;
  const notify = (message) => {
    const toast = $('#toast');
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4200);
  };
  const form = $('#inquiry-form');
  const other = $('#inquiry-other');
  const syncOther = () => {
    const shown = serviceSelect.value === 'other';
    $('#inquiry-other-wrap').hidden = !shown;
    other.disabled = !shown;
  };
  serviceSelect.addEventListener('change', syncOther);
  syncOther();
  const inquiryService = () => serviceSelect.value === 'other'
    ? other.value.trim() || '기타'
    : config.services[serviceSelect.value] || config.services.general;
  const getBrief = () => {
    const field = (name) => form.elements.namedItem(name).value.trim();
    const scopeLabels = {discuss: '상담 후 함께 결정', partial: '필요한 부분 업무', full: '전체 기획 및 운영', ongoing: '협회·단체 정기 업무지원'};
    const scopeValue = form.elements.namedItem('scope')?.value || 'discuss';
    return `더케이제이티 프로젝트 문의\n\n의뢰 범위: ${scopeLabels[scopeValue] || scopeLabels.discuss}\n관심 서비스: ${inquiryService()}\n성함·소속: ${field('name') || '미정'}\n회신 연락처: ${field('reply') || '발신 이메일로 회신 희망'}\n행사일·희망 납기: ${field('schedule') || '협의 희망'}\n장소·참석 규모: ${field('scale') || '미정'}\n예산 범위: ${field('budget') || '협의 희망'}\n\n문의 내용:\n${field('message') || '상담 내용을 입력해 주세요.'}`;
  };
  const showManualCopy = (text) => {
    $('#copy-fallback').hidden = false;
    const area = $('#copy-fallback-text');
    area.value = text;
    area.focus();
    area.select();
  };
  const copy = async (text) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      $('#copy-fallback').hidden = true;
      notify('복사했습니다. 메일이나 메신저에 붙여 넣어 주세요.');
      return true;
    } catch {
      showManualCopy(text);
      notify('아래 선택된 내용을 직접 복사해 주세요.');
      return false;
    }
  };
  $('#copy-email').addEventListener('click', () => copy(config.email));
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const status = $('#inquiry-status');
    const fields = [['#inquiry-name', '성함 또는 소속을 적어 주십시오.'], ['#inquiry-reply', '회신받으실 이메일 또는 전화번호를 적어 주십시오.'], ['#inquiry-message', '문의 내용을 적어 주십시오.']];
    for (const [sel, msg] of fields) { const el = $(sel); el.setCustomValidity(el.value.trim() ? '' : msg); }
    const consent = $('#inquiry-consent');
    consent.setCustomValidity(consent.checked ? '' : '개인정보 수집·이용에 동의해 주십시오.');
    if (!form.reportValidity()) return;
    const button = $('#inquiry-submit');
    const field = (name) => (form.elements.namedItem(name)?.value || '').trim();
    const scopeLabels = {discuss: '상담 후 함께 결정', partial: '필요한 부분 업무', full: '전체 기획 및 운영', ongoing: '협회·단체 정기 업무지원'};
    const payload = {
      name: field('name'), reply: field('reply'), message: field('message'),
      service: inquiryService(), scope: scopeLabels[field('scope')] || scopeLabels.discuss,
      schedule: field('schedule'), scale: field('scale'), budget: field('budget'),
      website: field('website'), consent: consent.checked, page: location.pathname
    };
    button.disabled = true;
    status.textContent = '문의를 보내고 있습니다.';
    try {
      const res = await fetch('/api/inquiry', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)});
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'send failed');
      form.reset();
      syncOther();
      status.textContent = '문의가 접수되었습니다. 확인 후 연락드리겠습니다.';
      notify('문의가 접수되었습니다.');
    } catch {
      status.textContent = '문의를 보내지 못했습니다. 잠시 후 다시 시도하시거나 010-6326-2107, kj2107@thekjt.com으로 연락 주십시오.';
    } finally {
      button.disabled = false;
    }
  });
  ['#inquiry-name', '#inquiry-reply'].forEach((sel) => $(sel).addEventListener('input', (event) => event.target.setCustomValidity('')));
  $('#inquiry-consent').addEventListener('change', (event) => event.target.setCustomValidity(''));
  $('#inquiry-message').addEventListener('input', (event) => event.target.setCustomValidity(''));

  if ('IntersectionObserver' in window) {
    const links = [...nav.querySelectorAll('a')];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          if (link.getAttribute('aria-current') === 'page') return;
          if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, {rootMargin: '-15% 0px -65% 0px', threshold: 0});
    $$('main section[id]').forEach((section) => observer.observe(section));
  }
})();

// Payment account: copy only after the visitor clicks.
(() => {
 const button = document.getElementById('copy-bank');
 if (!button) return;
 button.addEventListener('click', async () => {
  const status = document.getElementById('bank-copy-status');
  const fallback = document.getElementById('bank-copy-fallback');
  try {
   await navigator.clipboard.writeText('110-603-388732');
   status.textContent = '계좌번호를 복사했습니다.';
   fallback.hidden = true;
  } catch {
   status.textContent = '계좌번호를 선택해 직접 복사해 주세요.';
   fallback.hidden = false;
   const input = document.getElementById('bank-account-select');
   input.focus(); input.select();
  }
 });
})();

/* 2026-12-26 아델라인: 메인에서 로고를 누르면 브라우저 새로고침(F5)과 같이 메인을 다시 불러옴 */
(() => {
  const onMain = location.pathname === '/' || /\/index(\.html)?$/.test(location.pathname);
  if (!onMain) return;
  document.querySelectorAll('a.brand').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      if (location.hash || location.search) { location.href = '/'; } else { location.reload(); }
    });
  });
})();
