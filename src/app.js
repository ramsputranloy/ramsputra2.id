import { profile, sections, studies, disciplines, technologyLogos } from './content.js';
import { icon, monogram } from './icons.js';
import { mountTerminal } from './terminal.js';
import { getWeather, condition, hourlyReadout } from './weather.js';
import { mountInteractiveEffects } from './effects.js';

const $ = s => document.querySelector(s);
const sectionTag = (number, label) => `<div class="section-tag"><span>${number}</span><i></i>${label}</div>`;
const button = (label, action, style = 'primary', glyph = 'diagonal') => `<button class="button ${style}" data-action="${action}">${label}${icon(glyph)}</button>`;
const navLinks = ['about', 'projects', 'experience', 'skills'];
const navLabel = id => sections.find(s => s[0] === id)[1];

$('#app').innerHTML = `
  <canvas id="spatial-bg" aria-hidden="true"></canvas>
  <div class="cursor-aura" aria-hidden="true"></div>
  <div class="scroll-progress" aria-hidden="true"><div class="scroll-progress-bar"></div></div>
  <header class="header">
    <div class="header-inner">
      <a class="brand" href="#hero" data-nav="hero" aria-label="Rama Studio home">
        <span class="brand-symbol">${monogram}</span><span class="brand-type">Rama<span> / </span>Studio<small>Spatial 3D environment</small></span>
      </a>
      <nav class="quick-nav" aria-label="Primary navigation">${navLinks.map(id => `<a href="#${id}" data-nav="${id}">${navLabel(id)}</a>`).join('')}</nav>
      <div class="header-controls">
        <div class="theme-switcher" role="group" aria-label="3D Studio lighting mood">
          <button data-theme-pick="copper" aria-pressed="true" title="Copper Studio"><i class="swatch swatch-copper"></i><span>Copper</span></button>
          <button data-theme-pick="cyber" aria-pressed="false" title="Cyber Neon"><i class="swatch swatch-cyber"></i><span>Cyber</span></button>
          <button data-theme-pick="emerald" aria-pressed="false" title="Emerald Matrix"><i class="swatch swatch-emerald"></i><span>Emerald</span></button>
        </div>
        <button class="index-button" data-action="index" aria-haspopup="dialog">${icon('index', 17)} <span>Index</span><kbd> / </kbd></button>
      </div>
    </div>
  </header>
  <main>
    <section id="hero" class="hero">
      <div class="hero-inner page-width">
        <div class="hero-copy">
          ${sectionTag('02', 'Interactive 3D digital environment')}
          <h1>Rama<br>Putra<span>.</span></h1>
          <div class="role-line"><i></i>${profile.role}</div>
          <p>A personal spatial studio for programming, interactive 3D craft, multimedia, and visual design.</p>
          <div class="hero-actions">
            <a class="button primary" href="#projects" data-nav="projects">Explore projects ${icon('arrow')}</a>
            <button class="button outline" data-action="room">Enter 3D studio ${icon('cube', 17)}</button>
            <a class="button quiet" href="#about" data-nav="about">About me ${icon('diagonal', 16)}</a>
          </div>
        </div>
        <div class="form-viewport portrait-viewport">
          <div class="form-grid"></div><div class="form-orbit orbit-one"></div><div class="form-orbit orbit-two"></div>
          <div class="form-label"><span><i></i> <b id="visual-label">PORTRAIT ARCHIVE</b></span><span id="visual-figure">FIG. 01</span></div>
          <button class="portrait-frame tilt-surface" data-image="portrait" aria-label="View full portrait">
            <img src="/assets/portrait.webp" alt="Rama Putra portrait at night" fetchpriority="high">
            <span class="portrait-corner"></span>
          </button>
          <div class="emblem-widget">
            <div class="emblem-surface" tabindex="0" role="group" aria-label="Interactive 3D RP emblem. Drag or use arrow keys to rotate.">
              <canvas aria-hidden="true"></canvas><span class="emblem-fallback" hidden>${monogram}</span>
            </div>
            <div class="emblem-controls">
              <span>3D / RP</span>
              <button data-action="emblem-material" aria-label="Switch 3D emblem material" title="Switch 3D material: Copper / Obsidian / Holo">Cu</button>
              <button data-action="emblem-motion" aria-label="Pause emblem motion" title="Pause emblem motion">${icon('pause', 13)}</button>
              <button data-action="emblem-expand" aria-label="Expand 3D emblem" title="Expand 3D emblem" aria-pressed="false">${icon('expand', 13)}</button>
            </div>
          </div>
          <div class="form-footer"><span class="drag-label" id="visual-caption">RAMA PUTRA / 01</span><button data-image="portrait">${icon('expand', 14)} View portrait</button></div>
        </div>
      </div>
      <div class="hero-bottom page-width"><span>${icon('pin', 15)} Manado, North Sulawesi</span><a href="#identity" data-nav="identity">Scroll to explore 3D <b>↓</b></a><span class="bottom-index">01 — 11 / SPATIAL INDEX</span></div>
    </section>
    <section id="identity" class="identity section-width">
      ${sectionTag('01', 'Identity')}
      <div class="identity-name">Rama Putra <small>Personal identity</small></div>
      <div class="identity-meta"><small>Discipline</small><strong>Junior Programmer</strong></div>
      <div class="identity-meta"><small>Based in</small><strong>Manado, Indonesia</strong></div>
    </section>
    <section id="about" class="content-section section-width">
      <div class="section-intro">${sectionTag('03', 'About')}<h2>Code meets<br>visual craft<span>.</span></h2></div>
      <div class="about-body bento-card tilt-surface"><p class="lead">I’m Rama Putra, a junior programmer based in Manado, North Sulawesi, Indonesia.</p>
        <p>My interests bring programming together with multimedia and design, from building digital interfaces to working with cameras and visual documentation.</p>
        <div class="principle"><span>Studio principle</span><strong>Make the functional feel considered.</strong></div>
      </div>
    </section>
    <section id="projects" class="content-section section-width projects-section">
      <div class="section-heading">${sectionTag('04', 'Projects')}<h2>Project showcase<span>.</span></h2><p>Selected website screenshots and project details with spatial depth.</p></div>
      <div class="project-showcase"><div id="project-art"></div><div id="project-info" class="bento-card tilt-surface"></div></div>
      <div class="project-selector" aria-label="Select a study">${studies.map((s, i) => `<button data-study="${i}"><span>0${i + 1}</span>${s.title}</button>`).join('')}</div>
    </section>
    <section id="experience" class="content-section section-width experience-section">
      <div class="section-intro">${sectionTag('05', 'Experience')}<h2>Visual practice<span>.</span></h2><p>Camera operation, multimedia production, and visual documentation.</p></div>
      <div class="experience-board bento-card">
        <div class="photo-gallery">
          <button class="tilt-surface" data-image="gimbal"><img src="/assets/camera-gimbal.webp" alt="Camera gimbal documentation" loading="lazy"><span>01 / Gimbal ${icon('expand', 14)}</span></button>
          <button class="tilt-surface" data-image="master"><img src="/assets/camera-master.webp" alt="Camera tripod documentation" loading="lazy"><span>02 / Camera ${icon('expand', 14)}</span></button>
        </div>
        <div class="practice-list"><div><span>01</span> Camera operation</div><div><span>02</span> Multimedia production</div><div><span>03</span> Visual documentation</div></div>
        <div class="visual-mark"><img src="/assets/alphacast.webp" alt="Alphacast.id logo" loading="lazy"></div>
        <p class="note">Camera documentation from the supplied archive.</p>
      </div>
    </section>
    <section id="skills" class="content-section section-width">
      <div class="section-heading">${sectionTag('06', 'Skills')}<h2>Tools &amp; 3D disciplines<span>.</span></h2><p>Drag the 3D constellation or select a discipline node to inspect tools.</p></div>
      <div class="skills-layout">
        <div class="skills-panel bento-card">
          <div class="skill-tabs" role="group" aria-label="Skill category">${Object.keys(disciplines).map((k, i) => `<button data-skill="${k}" aria-pressed="${i === 0}">${k}</button>`).join('')}</div>
          <div id="skill-list"></div>
        </div>
        <div class="skills-3d-stage bento-card" aria-label="Interactive 3D skills constellation">
          <canvas aria-hidden="true"></canvas>
          <div class="skills-3d-readout"><span>NODE 01</span><strong>HTML</strong></div>
          <div class="skills-3d-hint">Drag to orbit · Click node</div>
        </div>
      </div>
    </section>
    <section id="weather" class="content-section section-width">
      <div class="section-heading">${sectionTag('07', 'Weather')}<h2>Manado atmosphere<span>.</span></h2><p>Current conditions and the next hours in Manado — synced to the 3D backdrop.</p></div>
      <div class="weather-panel tilt-surface"><div class="weather-visual"><video class="weather-video" muted loop playsinline preload="none" aria-hidden="true"></video><div class="weather-sun"></div><div class="weather-cloud"></div><div class="weather-rain"></div><span>MANADO / WITA</span></div><div id="weather-data" aria-live="polite"></div></div>
      <a class="source-link" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Weather data by Open-Meteo ${icon('diagonal', 13)}</a>
    </section>
    <section id="terminal" class="content-section section-width terminal-section">
      <div class="section-heading">${sectionTag('08', 'Terminal')}<h2>Command console<span>.</span></h2><p>Explore the studio or control 3D modes with portfolio commands.</p></div>
      <div class="terminal-window tilt-surface"><div class="terminal-bar"><span>${icon('terminal', 17)} Rama Studio console</span><i></i></div>
        <div class="terminal-output" role="log" aria-live="polite"></div>
        <form class="terminal-input"><label for="command">›</label><input id="command" autocomplete="off" spellcheck="false" placeholder="Type help, room, or theme cyber"><button type="submit">Run ${icon('arrow', 15)}</button></form>
      </div>
    </section>
    <section id="personal" class="content-section section-width personal-section">
      <div class="section-intro">${sectionTag('09', 'Personal Space')}<h2>A quieter space<span>.</span></h2><p>A personal corner of the studio, with a signature and an immersive room.</p></div>
      <div class="signature-panel tilt-surface">
        <video class="signature-background" muted loop playsinline preload="none" aria-hidden="true"></video>
        <div class="signature-content"><img src="/assets/autograph.webp" alt="Rama Putra autograph" loading="lazy">
          <div class="signature-actions"><button class="button outline" data-action="signature">${icon('play', 16)} Play autograph</button>${button('Enter 3D room', 'room', 'outline', 'cube')}</div>
        </div>
        <small>Autograph / RP</small><button class="background-toggle" data-action="background">Play background</button>
      </div>
    </section>
    <section id="bedroom" class="content-section section-width bedroom-section">
      <div class="section-intro">${sectionTag('10', 'Interactive Bedroom')}<h2>Enter the room<span>.</span></h2><p>Drag the live 3D studio diorama or launch full-screen exploration in first or third person with interactive lights, live monitor apps, and camera rig.</p>${button('Open 3D bedroom', 'room', 'primary', 'cube')}</div>
      <div class="room-preview bento-card">
        <div class="room-preview-grid"></div>
        <canvas class="room-preview-canvas" aria-label="Interactive 3D miniature studio room preview. Drag to rotate."></canvas>
        <span>LIVE 3D DIORAMA · DRAG TO ROTATE</span>
      </div>
    </section>
    <section id="contact" class="content-section section-width contact-section">
      <div class="section-intro">${sectionTag('11', 'Contact')}<h2>Get in touch<span>.</span></h2><p>Prepare a professional message for Rama.</p></div>
      <div id="contact-panel" class="bento-card"></div>
    </section>
  </main>
  <footer class="footer section-width"><span>Rama Studio / Spatial 3D personal environment</span><a href="#hero" data-nav="hero">Back to top ↑</a></footer>
  <dialog id="index-dialog" class="index-dialog"><div class="dialog-head"><div>${sectionTag('RP', 'Navigation')}<h2>Section index</h2></div><button class="close-button" data-close aria-label="Close index">${icon('close')}</button></div>
    <label class="index-search">${icon('search')}<input id="index-filter" placeholder="Find a section" autocomplete="off"></label><div id="index-list"></div>
  </dialog>
  <dialog id="study-dialog" class="study-dialog"><button class="close-button dialog-x" data-close aria-label="Close study">${icon('close')}</button><div id="study-detail"></div></dialog>
  <dialog id="image-dialog" class="image-dialog"><div class="image-dialog-head"><strong id="image-title"></strong><button class="close-button" data-close aria-label="Close image viewer">${icon('close')}</button></div><div id="image-content"></div><div class="image-dialog-nav"><button data-action="previous-image">${icon('left')} Previous</button><button data-action="next-image">Next ${icon('right')}</button></div></dialog>
  <dialog id="room-dialog" class="room-dialog"><div class="room-shell"><div class="room-header"><div><span class="micro">10 / SPATIAL ENVIRONMENT</span><strong>Interactive bedroom</strong></div><button class="close-button" data-close aria-label="Close bedroom">${icon('close')}</button></div><div id="room-mount"></div></div></dialog>
  <div class="toast" role="status" hidden></div>
`;

const effects = mountInteractiveEffects();

function navigate(id) {
  const target = document.getElementById(id);
  if (!target) return;
  if ($('#index-dialog').open) $('#index-dialog').close();
  if ($('#study-dialog').open) $('#study-dialog').close();
  if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
  target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
}

let toastTimer;
function toast(message) {
  const el = $('.toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied to clipboard'); }
  catch { toast('Clipboard unavailable in this browser'); }
}

function renderIndex(query = '') {
  const matches = sections.filter(s => s.join(' ').toLowerCase().includes(query.toLowerCase().trim()));
  $('#index-list').innerHTML = matches.length
    ? matches.map(([id, label, desc]) => `<button data-nav="${id}"><span class="index-number">${String(sections.findIndex(s => s[0] === id) + 1).padStart(2, '0')}</span><span><strong>${label}</strong><small>${desc}</small></span>${icon('arrow', 16)}</button>`).join('')
    : '<p class="empty">No matching sections.</p>';
}
$('#index-filter').addEventListener('input', e => renderIndex(e.target.value));
renderIndex();

let selected = 0;
function renderProject() {
  const s = studies[selected];
  $('#project-art').innerHTML = `<button class="project-image-button tilt-surface" data-image="project-${selected}" aria-label="View ${s.title} screenshot"><img src="${s.image}" alt="${s.title} website screenshot" loading="lazy"><span>${icon('expand', 16)} View screenshot</span></button>`;
  $('#project-info').innerHTML = `<span class="micro">PROJECT / 0${selected + 1}</span><h3>${s.title}</h3><p>${s.description}</p><div class="tech-list"><span>${s.category}</span></div>${button('Project details', 'study', 'outline', 'arrow')}`;
  document.querySelectorAll('[data-study]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.study) === selected)));
}

function openStudy() {
  const s = studies[selected];
  $('#study-detail').innerHTML = `<span class="micro">PROJECT / 0${selected + 1}</span><h2>${s.title}</h2><p>${s.description}</p>
    <button class="detail-image" data-image="project-${selected}"><img src="${s.image}" alt="${s.title} website screenshot"></button>
    ${s.url ? `<a class="source-link" href="${s.url}" target="_blank" rel="noreferrer">Visit project ${icon('diagonal', 14)}</a>` : ''}`;
  $('#study-dialog').showModal();
}
renderProject();

let skills3d = null;
let currentSkillCategory = 'Programming';
function highlightSkillRow(idx) {
  document.querySelectorAll('#skill-list .skill-row').forEach((row, i) => {
    row.classList.toggle('is-active', i === idx);
  });
}
function renderSkills(key) {
  currentSkillCategory = key;
  const list = disciplines[key];
  $('#skill-list').innerHTML = list.map((s, i) => `<button type="button" class="skill-row tilt-surface" data-skill-idx="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${technologyLogos[s] ? `<img src="/assets/${technologyLogos[s]}" alt="" loading="lazy">` : ''}<strong>${s}</strong></button>`).join('');
  document.querySelectorAll('[data-skill]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.skill === key)));
  skills3d?.setItems(list);
  highlightSkillRow(0);
}
renderSkills('Programming');

$('#skill-list').addEventListener('pointerover', e => {
  const row = e.target.closest('[data-skill-idx]');
  if (!row) return;
  const idx = Number(row.dataset.skillIdx);
  skills3d?.highlight(idx);
  highlightSkillRow(idx);
});
$('#skill-list').addEventListener('click', e => {
  const row = e.target.closest('[data-skill-idx]');
  if (!row) return;
  const idx = Number(row.dataset.skillIdx);
  skills3d?.highlight(idx);
  highlightSkillRow(idx);
});

let roomCleanup = null;
async function openRoom() {
  const dialog = $('#room-dialog'), mount = $('#room-mount');
  mount.innerHTML = '<div class="room-loading">Loading the 3D room…</div>';
  dialog.showModal();
  try {
    const { mountRoom } = await import('./room.js');
    if (!dialog.open) return;
    mount.replaceChildren();
    roomCleanup = mountRoom(mount);
  } catch (error) {
    console.warn('Room could not be opened', error);
    if (dialog.open) mount.innerHTML = '<div class="room-loading">The 3D room is unavailable in this browser. Close the room and try again with WebGL enabled.</div>';
  }
}
$('#room-dialog').addEventListener('close', () => {
  roomCleanup?.();
  roomCleanup = null;
  $('#room-mount').replaceChildren();
});

mountTerminal($('.terminal-window'), navigate, {
  openRoom,
  setTheme: effects.setTheme,
});

// Mount 3D modules asynchronously so initial render is instant
import('./spatial-bg.js').then(({ mountSpatialBackground }) => {
  mountSpatialBackground($('#spatial-bg'));
}).catch(err => console.warn('Spatial background unavailable', err));

let emblem = null;
let emblemExpanded = false;
const emblemMaterials = ['copper', 'obsidian', 'holo'];
const emblemMatLabels = { copper: 'Cu', obsidian: 'Ob', holo: 'Ho' };
let emblemMatIdx = 0;

import('./emblem.js').then(({ mountEmblem }) => {
  emblem = mountEmblem($('.emblem-surface'), playing => {
    const control = $('[data-action="emblem-motion"]');
    control.innerHTML = icon(playing ? 'pause' : 'play', 13);
    control.setAttribute('aria-label', playing ? 'Pause emblem motion' : 'Play emblem motion');
    control.title = playing ? 'Pause emblem motion' : 'Play emblem motion';
  });
}).catch(error => console.warn('3D emblem unavailable', error));

import('./skills3d.js').then(({ mountSkills3D }) => {
  skills3d = mountSkills3D($('.skills-3d-stage'), idx => {
    highlightSkillRow(idx);
  });
  skills3d.setItems(disciplines[currentSkillCategory]);
}).catch(error => console.warn('3D skills unavailable', error));

import('./room-preview.js').then(({ mountRoomPreview }) => {
  mountRoomPreview($('.room-preview'));
}).catch(error => console.warn('3D room preview unavailable', error));

const imageItems = [
  ['portrait', 'Rama Putra / Portrait', '/assets/portrait.webp'],
  ['gimbal', 'Camera / Gimbal', '/assets/camera-gimbal.webp'],
  ['master', 'Camera / Tripod', '/assets/camera-master.webp'],
  ...studies.map((s, i) => ['project-' + i, s.title, s.image]),
];
let imageIndex = 0;
function showImage(id) {
  const dialog = $('#image-dialog'), content = $('#image-content');
  if ($('#study-dialog').open) $('#study-dialog').close();
  if (id === 'signature') {
    $('#image-title').textContent = 'Rama Putra / Autograph';
    content.innerHTML = '<video class="signature-video" src="/assets/autograph.mp4" controls autoplay playsinline></video>';
    $('.image-dialog-nav').hidden = true;
  } else {
    imageIndex = Math.max(0, imageItems.findIndex(item => item[0] === id));
    const [, title, src] = imageItems[imageIndex];
    $('#image-title').textContent = title;
    content.replaceChildren();
    const img = document.createElement('img');
    img.src = src;
    img.alt = title;
    content.append(img);
    $('.image-dialog-nav').hidden = false;
  }
  if (!dialog.open) dialog.showModal();
}
function stepImage(direction) {
  imageIndex = (imageIndex + direction + imageItems.length) % imageItems.length;
  showImage(imageItems[imageIndex][0]);
}
$('#image-dialog').addEventListener('close', () => { $('#image-content').replaceChildren(); });
$('#image-dialog').addEventListener('keydown', e => {
  if ($('.image-dialog-nav').hidden) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); stepImage(-1); }
  if (e.key === 'ArrowRight') { e.preventDefault(); stepImage(1); }
});

let weatherData = null, weatherRequest = null;
async function refreshWeather() {
  weatherRequest?.abort();
  const request = new AbortController();
  weatherRequest = request;
  const timeout = setTimeout(() => request.abort(), 12000);
  $('#weather-data').innerHTML = '<div class="weather-message">Loading Manado conditions…</div>';
  try {
    const data = await getWeather(request.signal);
    if (weatherRequest !== request) return;
    weatherData = data;
    const c = data.current;
    const condKey = c.weather_code >= 51 ? 'rain' : c.weather_code >= 2 ? 'cloud' : 'clear';
    $('.weather-panel').dataset.condition = condKey;
    $('.weather-panel').dataset.day = c.is_day ? 'day' : 'night';
    dispatchEvent(new CustomEvent('studio:weather', { detail: { condition: condKey, isDay: !!c.is_day } }));
    updateWeatherVideo();
    $('#weather-data').innerHTML = `<div class="weather-current"><div><span class="micro">MANADO · CURRENT CONDITIONS</span><strong>${Math.round(c.temperature_2m)}°<small>C</small></strong></div><div><h3>${condition(c.weather_code)}</h3><p>Feels like ${Math.round(c.apparent_temperature)}°C</p></div></div>
      <div class="weather-metrics"><span>Humidity <b>${c.relative_humidity_2m}%</b></span><span>Wind <b>${c.wind_speed_10m} km/h</b></span><span>Precipitation <b>${c.precipitation} mm</b></span></div>
      <div class="hourly">${hourlyReadout(data).map(h => `<div><small>${h.time}</small><strong>${Math.round(h.temp)}°</strong><span>${condition(h.code)}</span></div>`).join('')}</div>
      <div class="weather-update"><span>Forecast time ${c.time.replace('T', ' ')} WITA</span><button data-action="refresh">Refresh ${icon('rotate', 14)}</button></div>`;
  } catch {
    if (weatherRequest !== request) return;
    $('#weather-data').innerHTML = `<div class="weather-message"><strong>Weather is unavailable.</strong><p>Check your connection and try again.</p><button class="button outline" data-action="refresh">Retry ${icon('rotate', 15)}</button></div>`;
  } finally { clearTimeout(timeout); }
}
refreshWeather();
setInterval(() => { if (!document.hidden) refreshWeather(); }, 600000);

const contact = $('#contact-panel');
contact.innerHTML = `<div class="contact-form"><label>Your name<input id="contact-name" placeholder="Name" maxlength="100"></label><label>Message<textarea id="contact-message" rows="4" placeholder="Write a professional message" maxlength="3000"></textarea></label>
  <div class="contact-actions"><button class="button primary" data-action="copy-message">Copy message ${icon('copy', 16)}</button>${profile.email ? `<button class="button outline" data-action="email">Open email ${icon('diagonal', 16)}</button>` : ''}</div>
  ${profile.email && profile.socials.length ? '' : `<p class="note">${[!profile.email ? 'An email address' : '', !profile.socials.length ? 'social links' : ''].filter(Boolean).join(' and ')} ${!profile.email && !profile.socials.length ? 'have' : 'has'} not been provided.</p>`}</div>`;
if (profile.socials.length) {
  const links = document.createElement('div');
  links.className = 'social-links';
  for (const social of profile.socials) {
    const a = document.createElement('a');
    a.href = social.url;
    a.textContent = social.label;
    a.target = '_blank';
    a.rel = 'noreferrer';
    links.append(a);
  }
  contact.append(links);
}

document.addEventListener('click', e => {
  const nav = e.target.closest('[data-nav]');
  if (nav) { e.preventDefault(); navigate(nav.dataset.nav); return; }
  const close = e.target.closest('[data-close]');
  if (close) { close.closest('dialog').close(); return; }
  const image = e.target.closest('[data-image]');
  if (image) { showImage(image.dataset.image); return; }
  const study = e.target.closest('[data-study]');
  if (study) { selected = Number(study.dataset.study); renderProject(); return; }
  const skill = e.target.closest('[data-skill]');
  if (skill) { renderSkills(skill.dataset.skill); return; }
  const action = e.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'index') { $('#index-filter').value = ''; renderIndex(); $('#index-dialog').showModal(); $('#index-filter').focus(); }
  if (action === 'study') openStudy();
  if (action === 'signature') showImage('signature');
  if (action === 'emblem-motion') emblem?.toggle();
  if (action === 'emblem-material') {
    emblemMatIdx = (emblemMatIdx + 1) % emblemMaterials.length;
    const matName = emblemMaterials[emblemMatIdx];
    emblem?.setMaterial(matName);
    const btn = $('[data-action="emblem-material"]');
    if (btn) btn.textContent = emblemMatLabels[matName];
    toast(`3D Emblem: ${matName}`);
  }
  if (action === 'emblem-expand') {
    emblemExpanded = !emblemExpanded;
    $('.portrait-viewport').classList.toggle('emblem-expanded', emblemExpanded);
    const control = $('[data-action="emblem-expand"]');
    control.setAttribute('aria-pressed', String(emblemExpanded));
    control.setAttribute('aria-label', emblemExpanded ? 'Return to portrait' : 'Expand 3D emblem');
    control.title = emblemExpanded ? 'Return to portrait' : 'Expand 3D emblem';
    control.innerHTML = icon(emblemExpanded ? 'close' : 'expand', 13);
    $('#visual-label').textContent = emblemExpanded ? 'STUDIO EMBLEM' : 'PORTRAIT ARCHIVE';
    $('#visual-figure').textContent = emblemExpanded ? 'FIG. 02' : 'FIG. 01';
    $('#visual-caption').textContent = emblemExpanded ? 'RP / INTERACTIVE OBJECT' : 'RAMA PUTRA / 01';
  }
  if (action === 'previous-image') stepImage(-1);
  if (action === 'next-image') stepImage(1);
  if (action === 'background') {
    const video = $('.signature-background'), btn = $('[data-action="background"]');
    if (!video.paused) { video.pause(); btn.textContent = 'Play background'; }
    else {
      if (!video.src) video.src = '/assets/pixel-background.mp4';
      video.play().then(() => { btn.textContent = 'Pause background'; }).catch(() => toast('Background video unavailable'));
    }
  }
  if (action === 'weather') navigate('weather');
  if (action === 'refresh') refreshWeather();
  if (action === 'room') openRoom();
  if (action === 'copy-message' || action === 'email') {
    const name = $('#contact-name').value.trim(), message = $('#contact-message').value.trim();
    if (!message) { $('#contact-message').focus(); toast('Write a message first'); return; }
    const draft = message + (name ? '\n\n' + name : '');
    if (action === 'copy-message') copy(draft);
    else location.href = 'mailto:' + profile.email + '?subject=' + encodeURIComponent('Portfolio enquiry') + '&body=' + encodeURIComponent(draft);
  }
});

let weatherVisible = false;
function updateWeatherVideo() {
  const video = $('.weather-video'), panel = $('.weather-panel');
  const show = weatherVisible && ['cloud', 'rain'].includes(panel.dataset.condition) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (show) {
    if (!video.src) video.src = '/assets/storm-light.mp4';
    video.play().catch(() => {});
  } else video.pause();
}
const mediaObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.target === $('.weather-panel')) { weatherVisible = entry.isIntersecting; updateWeatherVideo(); }
    if (entry.target === $('.signature-panel') && !entry.isIntersecting) {
      const video = $('.signature-background');
      video.pause();
      $('[data-action="background"]').textContent = 'Play background';
    }
  }
}, { threshold: 0.1 });
mediaObserver.observe($('.weather-panel'));
mediaObserver.observe($('.signature-panel'));

document.addEventListener('keydown', e => {
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA'].includes(e.target.tagName) && !document.querySelector('dialog[open]')) {
    e.preventDefault();
    $('[data-action="index"]').click();
  }
});

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', e => {
    if (e.target === dialog && dialog.id !== 'room-dialog') dialog.close();
  });
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('.content-section').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
}

let scrollPending = false;
function updateNav() {
  const current = [...document.querySelectorAll('main section[id]')].filter(el => el.getBoundingClientRect().top < 150).at(-1)?.id || 'hero';
  document.querySelectorAll('.quick-nav a').forEach(a => {
    if (a.dataset.nav === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  scrollPending = false;
}
addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateNav); } }, { passive: true });
addEventListener('popstate', () => { const el = document.getElementById(location.hash.slice(1) || 'hero'); el?.scrollIntoView({ behavior: 'instant' }); });
updateNav();
