const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const icon = n => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + paths[n] + '</svg>';
const narrow = () => matchMedia('(max-width: 850px)').matches;
$$('[data-i]').forEach(el => el.outerHTML = icon(el.dataset.i));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let still = reduce.matches,
  playing = false,
  timer, task = 0,
  step = 2,
  selected = 2,
  chat = 0;
const scenarios = [{
  name: '用户登录模块优化',
  status: '进行中',
  color: 'blue',
  branch: 'feat/login',
  goal: '优化登录失败时的提示，让用户知道下一步该怎么做。',
  items: ['先整理登录失败的场景，明确每种情况对应的用户提示。', '把提示文案集中到同一处，登录表单根据状态显示对应操作。', '已完成登录状态梳理，正在更新提示文案和表单交互。', '已核对文案与设计稿，所有提示都提供了下一步操作。', '三组用例均已通过，覆盖输入为空、登录失败和网络异常。', '本次变更包含提示文案、重试交互和测试记录，可交给团队验收。'],
  files: ['登录体验需求.md', '登录交互方案.md', 'LoginForm.tsx', '代码审查记录.md', 'LoginForm.test.tsx', '登录模块交付清单.md'],
  snippet: "&lt;Notice role=&quot;status&quot;&gt;\n  {message}\n  &lt;Button&gt;重新尝试&lt;/Button&gt;\n&lt;/Notice&gt;"
}, {
  name: '数据看板交互设计',
  status: '待确认',
  color: 'orange',
  branch: 'feat/dashboard',
  goal: '给数据看板增加日期筛选，切换区间时保留已选成员。',
  items: ['已梳理筛选条件，默认展示最近一周，支持自定义时间段。', '日期与成员使用独立的筛选条件，切换日期保留成员。请确认方案。', '已将日期区间和成员筛选拆成两个独立的状态。', '已检查空数据提示和重置操作，两种场景都可恢复默认值。', '切换日期、保留成员与重置筛选三组用例均已通过。', '交互说明、筛选组件和测试记录已整理好，可供验收。'],
  files: ['看板需求.md', '筛选交互说明.md', 'DateRange.tsx', '审查意见.md', 'Range.test.tsx', '看板交付清单.md'],
  snippet: '&lt;DateRange\n  value={range}\n  onChange={setRange}\n/&gt;'
}, {
  name: '订单列表性能优化',
  status: '已完成',
  color: 'green',
  branch: 'perf/orders',
  goal: '调整订单列表的加载方式，避免翻页时重复加载已有数据。',
  items: ['已明确验收范围，重点关注分页切换和重复加载。', '按页缓存订单数据，筛选条件变化时清空对应缓存。', '已为列表加入分页缓存和加载状态。', '已确认缓存随筛选条件更新，翻页逻辑与展示层分离。', '翻页、筛选和空列表测试均已通过。', '改动已完成，交付包包含分页组件、评审结论和测试记录。'],
  files: ['订单列表需求.md', '分页方案.md', 'OrderList.tsx', '变更分析.md', 'List.test.tsx', '订单列表交付清单.md'],
  snippet: 'const rows = pages.get(page)\n  ?? await loadPage(page)\npages.set(page, rows)'
}];
const names = ['需求分析', '概要设计', '开发实现', '代码审查', '白盒测试', '交付确认'];
const symbols = ['FileText', 'PencilRuler', 'CodeXml', 'TextSearch', 'SquareTerminal', 'PackageCheck'];
const initial = [2, 1, 5];
const routes = {
  home: ['协作工作台', '点击左侧会话，查看 AI 的分析与产物'],
  task: ['新建任务', '选择工作目录，拖动右侧工序调整顺序'],
  space: ['团队空间', '展开团队，选择任务或工作目录'],
  manage: ['空间概览', '查看团队任务分布与研发效能示例'],
  plugin: ['插件中心', '浏览插件并查看配置'],
  cal: ['团队日历', '切换日、周、月视图'],
  auto: ['自动化任务', '选择任务，查看运行规则和记录'],
  chat: ['对话与产物', '滚动查看决策清单、风险和生成结果'],
  settings: ['设置', '查看工作台设置']
};
$('#rail').innerHTML = '<img src="assets/cecoder.svg" alt="Cecoder">' + [
  ['House', '我的', 'home'],
  ['PanelsTopLeft', '空间', 'space'],
  ['ChartNoAxesCombined', '管理', 'manage'],
  ['Blocks', '插件', 'plugin'],
  ['CalendarDays', '日历', 'cal'],
  ['Settings', '设置', 'settings']
].map(([i, t, k]) => '<button ' + (k === 'space' ? 'class="active" ' : '') + 'data-open="' + k + '">' + icon(i) + t + '</button>').join('');

function renderDemo() {
  const d = scenarios[task];
  const complete = step === 5,
    status = complete ? '已完成' : (step === 1 && task === 1 ? '待确认' : '进行中');
  $('#tasks').innerHTML = scenarios.map((a, i) => '<button aria-pressed="' + (task === i) + '" class="' + (task === i ? 'active' : '') + '" data-task="' + i + '"><strong>' + a.name + '</strong><small class="' + (task === i ? (complete ? 'green' : status === '待确认' ? 'orange' : 'blue') : a.color) + '">' + (task === i ? status : a.status) + '</small></button>').join('');
  $('#process').innerHTML = '<h3>' + d.name + '<span class="tag">' + status + '</span></h3><div class="meta">' + icon('GitBranch') + d.branch + ' <span>·</span> ' + icon('UsersRound') + ' 产品研发团队</div><div class="flow-head">工序进度<small>' + (complete ? 6 : step) + ' / 6 已完成</small></div><div class="flow-list">' + names.map((n, i) => {
    let done = i < step || complete,
      cur = i === step && !complete;
    return '<button data-step="' + i + '" aria-pressed="' + (i === selected) + '" class="' + (cur ? 'current ' : '') + (i === selected ? 'selected' : '') + '">' + (done ? icon('CircleCheck').replace('ico', 'ico done') : icon(cur ? 'CircleDashed' : 'Circle')) + n + '<span>' + (done ? '已完成' : cur ? status : '待开始') + '</span></button>'
  }).join('') + '</div>';
  $('#steps').innerHTML = names.map((n, i) => '<button data-jump="' + i + '" class="' + (i === selected ? 'on' : '') + '">' + icon(symbols[i]) + n + '</button>').join('');
  renderChat()
}

function renderChat() {
  const d = scenarios[task],
    i = selected,
    future = i > step;
  $$('[data-chat]').forEach(b => {
    b.classList.toggle('chosen', +b.dataset.chat === chat);
    b.setAttribute('aria-pressed', +b.dataset.chat === chat)
  });
  const next = future ? '演示这一步' : i === 5 ? '重新演示' : ('下一步 · ' + names[i + 1]);
  $('#chatBody').innerHTML = (chat ? '<div class="tree">' + icon('FolderOpen') + ' ' + d.branch + d.files.slice(0, step + 1).map((f, j) => '<button data-file="' + j + '" class="file ' + (i === j ? 'active' : '') + '">' + icon(f.endsWith('tsx') ? 'FileCode2' : 'FileText') + f + icon('ChevronRight') + '</button>').join('') + '</div><div class="snippet">' + (future ? '工序尚未开始' : i === 2 ? d.snippet : d.items[i]) + '</div>' : '<div class="bubble">' + d.goal + '</div><div class="bot"><img src="assets/eddy.svg" alt="">Cecoder AI</div><div class="response">' + (future ? '「' + names[i] + '」尚未开始。可以跳到这一步，预览预期结果。' : (playing && !still ? [...d.items[i]].map((ch, k) => '<span style="--d:' + k * 30 + 'ms">' + ch + '</span>').join('') : d.items[i])) + (future ? '' : '<button class="file" data-file="' + i + '">' + icon(d.files[i].endsWith('tsx') ? 'FileCode2' : 'FileText') + d.files[i] + icon('ChevronRight') + '</button>') + '</div>') + '<button class="suggest" id="next">' + next + icon(i === 5 && !future ? 'RotateCcw' : 'ArrowRight') + '</button>'
}

function move(i) {
  selected = step = i;
  chat = 0;
  renderDemo()
}

function choose(i) {
  task = i;
  move(initial[i])
}

function stop() {
  playing = false;
  $('#demo').classList.remove('playing');
  clearTimeout(timer);
  $('#play').innerHTML = icon('Play');
  $('#play').setAttribute('aria-label', '播放演示')
}

function play(fromStart = false) {
  if (playing) {
    stop();
    return
  }
  playing = true;
  if (fromStart || step === 5) move(0);
  else move(step);
  $('#demo').classList.add('playing');
  $('#play').innerHTML = icon('Pause');
  $('#play').setAttribute('aria-label', '暂停演示');

  function tick() {
    if (!playing) return;
    move(step + 1);
    if (step === 5) stop();
    else timer = setTimeout(tick, 3400)
  }
  timer = setTimeout(tick, 3400)
}

function goDemo() {
  $('#demo').scrollIntoView({
    block: 'center',
    behavior: still ? 'instant' : 'smooth'
  })
}
$('#watch').onclick = () => {
  goDemo();
  stop();
  play(true)
};
$('#play').onclick = () => play();
$('#demo').addEventListener('click', e => {
  let b = e.target.closest('button');
  if (!b || b.id === 'play' || b.classList.contains('expand')) return;
  stop();
  const v = b.dataset;
  if (v.task != null) choose(+v.task);
  if (v.chat != null) {
    chat = +v.chat;
    renderChat()
  }
  if (v.step != null) {
    selected = +v.step;
    chat = 0;
    renderDemo()
  }
  if (v.file != null) {
    selected = +v.file;
    chat = 1;
    renderDemo()
  }
  if (v.jump != null) move(+v.jump);
  if (b.id === 'next') move(selected > step ? selected : (selected + 1) % 6);
  if (!b.isConnected && e.detail === 0) {
    const attr = Object.keys(v)[0];
    $(attr ? '[data-' + attr + '="' + v[attr] + '"]' : '#next')?.focus({
      preventScroll: true
    })
  }
  if (narrow() && (v.step != null || v.jump != null || v.task != null)) $('.chat').scrollIntoView({
    block: 'nearest'
  })
});
let savedFocus;

function expand() {
  const active = $('#demo').classList.toggle('full');
  document.body.classList.toggle('locked', active);
  $('.expand').innerHTML = icon(active ? 'Minimize2' : 'Maximize2');
  $('.expand').title = active ? '退出放大' : '放大工作台';
  $('.expand').setAttribute('aria-label', $('.expand').title);
  $$('header,footer,main>.section,.end,.copy').forEach(el => el.inert = active);
  if (!active) {
    stop();
    savedFocus?.focus({
      preventScroll: true
    });
    if (savedFocus === $('.expand')) goDemo()
  } else {
    savedFocus = document.activeElement;
    $('#demo').scrollTop = 0;
    $(narrow() ? '.leave' : '.expand').focus({
      preventScroll: true
    })
  }
}
$('.leave').onclick = $('.expand').onclick = expand;
renderDemo();
const roles = [
  ['产品与设计', '把需求拆成可评审的工序', '写下目标，附上需求文档，为这项任务选择设计、评审与开发工序。顺序有变，直接拖动调整。', '体验工序编排', 'task', '新建工作任务', '工序编排', ['需求澄清', '交互设计', '设计评审', '开发实现']],
  ['研发与测试', '把代码变更和验证放在一起', '从项目目录打开文件，在对话里核对修改方案。沿着同一条任务记录，继续审查代码、补充测试。', '查看会话示例', 'chat', '登录模块优化', '变更文件', ['LoginForm.tsx', 'notice.ts', 'LoginForm.test.tsx', '变更记录.md']],
  ['团队管理', '及时发现卡住的工作', '在空间概览中查看工作项分布、成员任务状态与用时，找到需要协调的环节。', '查看空间概览', 'manage', '团队工作空间', '工作项统计', ['已登记', '待开发', '开发中', '已完成']]
];

function role(n) {
  $('#roles').innerHTML = roles.map(([label, title, desc, cta, key], i) => '<div class="role ' + (n === i ? 'sel' : '') + '"><button data-role="' + i + '" aria-expanded="' + (n === i) + '"><small>0' + (i + 1) + '</small>' + label + icon(i === n ? 'Minus' : 'Plus') + '</button>' + (n === i ? '<h3>' + title + '</h3><p>' + desc + '</p><button data-open="' + key + '" class="link">' + cta + icon('ArrowUpRight') + '</button>' : '') + '</div>').join('');
  let a = roles[n];
  $('#scene').innerHTML = '<div class="board"><div class="pane-head"><strong>' + icon(['SquarePlus', 'GitBranch', 'PanelsTopLeft'][n]) + ' ' + a[5] + '</strong><small>示例</small></div><h3>' + a[6] + '</h3><div class="' + (n === 2 ? 'bars' : 'rows') + '">' + a[7].map((t, i) => n === 2 ? '<div><span>' + [12, 21, 18, 36][i] + '</span><b style="height:' + [26, 49, 42, 86][i] + '%"></b>' + t + '</div>' : '<div style="animation-delay:' + i * .07 + 's">' + icon(n === 0 ? 'GripVertical' : 'FileCode2') + t + (n === 0 ? icon('ChevronsUpDown') : '<span class="green">+' + [24, 8, 12, 5][i] + '</span>') + '</div>').join('') + '</div></div>'
}
role(0);
const feats = [
  ['Workflow', '让流程适应项目', '按任务选择工序，调整顺序，把评审和交付确认留在流程里。', 'task', '编排工序'],
  ['CalendarClock', '让例行工作按时开始', '为站会简报、评审提醒设置运行时间，随时查看任务规则与记录。', 'auto', '探索自动化'],
  ['Blocks', '扩展团队的工具箱', '在插件中心管理扩展，查看内置工具和实验性插件的配置。', 'plugin', '浏览插件'],
  ['ChartNoAxesCombined', '看清团队的工作进度', '从空间概览查看任务状态和成员分布，为下一次排期提供依据。', 'manage', '查看看板']
];
$('.features').innerHTML = feats.map(([k, t, d, key, c], i) => '<button class="feature" data-open="' + key + '"><div class="art art' + i + '"><div class="orbit"></div>' + icon(k) + '</div><h3>' + t + '</h3><p>' + d + '</p><span class="link">' + c + icon('ArrowUpRight') + '</span></button>').join('');
const questions = [
  ['Cecoder 适合哪些团队？', '适合需要产品、设计、研发和测试共同交付软件的团队。个人可以从一次会话开始，团队可以按项目组织任务、工序与交付物。'],
  ['如何开始体验？', '选择「立即体验」即可进入本地工作台原型，无需注册。点击左侧已有会话查看分析过程，或选择「新任务」体验工序编排。手机上先进入示例任务，点顶部「完整工作台」即可查看桌面原型。'],
  ['能调整每项任务的工序吗？', '可以。在新建任务窗口中，可添加、移除和拖动工序，交付确认保留在最后。个人目录和团队空间的默认工序有所不同。'],
  ['演示会调用真实模型或提交代码吗？', '不会。官网使用预设任务展示协作过程，工作台是交互原型。对话、代码、运行记录与看板数据均为示例。体验时请使用示例资料。']
];
$('#questions').innerHTML = questions.map(([q, a]) => '<details><summary>' + q + icon('Plus') + '</summary><p>' + a + '</p></details>').join('');
$('#changes').innerHTML = [
  ['PanelsTopLeft', '团队工作空间', '按空间组织任务与会话，随时查看项目目录。', 'space'],
  ['Workflow', '工序编排', '从概要设计到交付确认，自定义每个任务的流程。', 'task'],
  ['CalendarDays', '日历与日程', '按日、周、月查看团队安排。', 'cal']
].map(([i, t, d, k]) => '<button data-open="' + k + '">' + icon(i) + '<span><strong>' + t + '</strong><small>' + d + '</small></span>' + icon('ChevronRight') + '</button>').join('');
$('#release').onclick = () => {
  stop();
  $('#news').showModal()
};
const viewer = $('#viewer'),
  screenBox = $('#screen');
const closeMenus = () => {
  $$('.dropdown').forEach(d => {
    d.classList.remove('open');
    d.firstElementChild.setAttribute('aria-expanded', 'false')
  })
};

function menu(on) {
  $('#nav').classList.toggle('show', on);
  $('.menu').setAttribute('aria-expanded', on);
  $('.menu').innerHTML = icon(on ? 'X' : 'Menu')
}
$('.menu').onclick = () => menu(!$('#nav').classList.contains('show'));
let panel = 'center',
  currentKey = '';

function frameSize() {
  const frame = screenBox.querySelector('iframe');
  if (!frame) return;
  const w = screenBox.clientWidth,
    h = screenBox.clientHeight;
  const compact = narrow(),
    fit = compact && panel === 'fit';
  const scale = compact ? (fit ? Math.min(w / 1240, h / 740) : Math.min(1, Math.max(.72, w / 640))) : Math.min(1, w / 1240, h / 740);
  const fw = Math.max(1240, Math.floor(w / scale)),
    fh = Math.max(740, Math.floor(h / scale));
  frame.style.cssText = 'width:' + fw + 'px;height:' + fh + 'px;transform:scale(' + scale + ');';
  frame.parentElement.style.cssText = 'width:' + Math.floor(fw * scale) + 'px;height:' + Math.floor(fh * scale) + 'px;overflow:hidden';
  const fraction = {
    left: 0,
    center: currentKey === 'chat' ? .73 : .5,
    right: 1,
    fit: 0
  } [panel];
  screenBox.scrollLeft = (screenBox.scrollWidth - w) * fraction;
  $$('#pan button').forEach(b => b.setAttribute('aria-pressed', b.dataset.pan === panel))
}
$('#pan').onclick = e => {
  if (e.target.dataset.pan) {
    panel = e.target.dataset.pan;
    frameSize()
  }
};

function view(key) {
  stop();
  if ($('#news').open) $('#news').close();
  if (key === 'home' && narrow()) {
    savedFocus = document.activeElement;
    choose(0);
    if (!$('#demo.full')) expand();
    return
  }
  if (key === 'desktop') key = 'home';
  currentKey = key;
  panel = key === 'home' || key === 'space' ? 'left' : key === 'task' ? 'right' : 'center';
  $('#vtitle').textContent = routes[key][0] + ' · 原型体验';
  $('#hint').textContent = routes[key][1];
  screenBox.innerHTML = '<div><iframe title="Cecoder 工作台" src="workspace.html?view=' + key + '"></iframe></div>';
  viewer.showModal();
  frameSize();
}
window.addEventListener('resize', frameSize);
viewer.onclose = () => {
  if (!viewer.open) screenBox.replaceChildren()
};
document.addEventListener('click', e => {
  const b = e.target.closest('button,a');
  const toggle = e.target.closest('.dropdown>button');
  if (toggle) {
    const d = toggle.parentNode,
      open = !d.classList.contains('open');
    closeMenus();
    d.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    return
  }
  closeMenus();
  if (!e.composedPath().includes($('.menu')) && $('#nav').classList.contains('show')) menu(false);
  if (e.target.tagName === 'DIALOG' && !e.target.contains(b)) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close()
  }
  if (!b) return;
  if (b.classList.contains('close')) b.closest('dialog').close();
  if (b.dataset.open) view(b.dataset.open);
  if (b.dataset.role != null) {
    role(+b.dataset.role);
    if (b.closest('#roles')) $('#roles [data-role="' + b.dataset.role + '"]').focus({
      preventScroll: true
    })
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('dialog[open]')) {
    closeMenus();
    menu(false);
    if ($('#demo.full')) expand()
  }
});
$('#top').onclick = () => window.scrollTo({
  top: 0
});
window.addEventListener('scroll', () => $('#header').classList.toggle('down', scrollY > 12), {
  passive: true
});


window.addEventListener('message', e => {
  if (e.source === screenBox.querySelector('iframe')?.contentWindow && e.data === 'cecoder:close') viewer.close()
});
const air = $('#air'),
  ctx = air.getContext('2d'),
  mist = $('#mist'),
  ridge = $('#ridge');
let W, H, dpr, particles = [],
  sparks = [],
  pointer = {
    x: 0,
    y: 0
  },
  dx = 0,
  dy = 0,
  last = 0,
  raf = 0,
  visible = true;

function size() {
  W = air.clientWidth;
  H = air.clientHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  air.width = W * dpr;
  air.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({
    length: Math.round(W * .32)
  }, () => ({
    x: Math.random() * .34,
    y: Math.random(),
    k: Math.random() * 6.28,
    r: Math.random() * 1.8 + .4,
    dir: Math.random() < .5 ? 1 : -1
  }));
  if (still) draw(0)
}

function draw(t) {
  if (!still && (!visible || document.hidden)) {
    raf = 0;
    return
  }
  if (!still) raf = requestAnimationFrame(draw);
  if (t && t - last < 30) return;
  last = t;
  dx += (pointer.x - dx) * .075;
  dy += (pointer.y - dy) * .075;
  const travel = still ? 0 : Math.min(56, scrollY * .09);
  mist.style.transform = 'translate3d(' + (-dx * 8) + 'px,' + (-dy * 5 + travel) + 'px,0)';
  ridge.style.transform = 'translate3d(' + (-dx * 19) + 'px,' + (-dy * 11 + travel * .3) + 'px,0)';
  ctx.clearRect(0, 0, W, H);
  const time = t / 1000;
  // Short-lived points of light at the edges of the scene.
  if (!still && sparks.length) {
    ctx.save();
    sparks = sparks.filter(s => t - s.t < 800);
    for (const s of sparks) {
      const u = Math.max(0, (t - s.t) / 800),
        r = s.size * (1 - u);
      ctx.globalAlpha = .8 * (1 - u);
      ctx.fillStyle = s.color;
      ctx.shadowColor = '#1983ff';
      ctx.shadowBlur = 5;
      const x = s.x + s.v * u * 16,
        y = s.y - u * 40;
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.fill()
    }
    ctx.restore()
  }
  for (const p of particles) {
    const a = (p.y + 1 - (time * (.018 + .005 * p.r)) % 1) % 1;
    const x = (p.dir === 1 ? p.x : 1 - p.x) * W + Math.cos(p.k + time * .6) * 11 - dx * p.r * 9;
    const y = H * (.12 + .61 * a + .3 * p.x) - dy * p.r * 5;
    ctx.fillStyle = a > .46 ? '#fff' : '#128cff';
    ctx.globalAlpha = Math.min(1, a * 5) * (1 - p.x * 2.8) * (.61 + .39 * Math.sin(time * 1.7 + p.k));
    ctx.fillRect(x, y, p.r, p.r);
  }
  for (let side = 0; side < 2; side++) {
    ctx.save();
    if (side) {
      ctx.translate(W, 0);
      ctx.scale(-1, 1)
    }
    const y0 = (side ? .46 : .49) * H;
    for (let j = 0; j < 4; j++) {
      const y = y0 + H * j * .041 + Math.sin(time * .65 + j) * 6 - dy * 9;
      const end = W * .42;
      const path = new Path2D();
      path.moveTo(-10, y);
      path.bezierCurveTo(W * .14, y + H * (side ? .18 : -.13), W * .15, y + H * (side ? -.19 : .21), end, y + H * .09);
      const grad = ctx.createLinearGradient(0, 0, end, 0);
      grad.addColorStop(0, '#ffffff4a');
      grad.addColorStop(.55, '#fff');
      grad.addColorStop(1, '#ffffff00');
      ctx.strokeStyle = grad;
      ctx.lineWidth = .85;
      ctx.globalAlpha = .48;
      ctx.stroke(path);
      const p = (time * .17 + j * .25 + side * .46) % 1;
      let line = ctx.createLinearGradient(0, 0, end, 0);
      line.addColorStop(Math.max(0, p - .23), '#ffffff00');
      line.addColorStop(p, '#fff');
      line.addColorStop(Math.min(1, p + .015), '#ffffff00');
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = Math.sin(Math.PI * p);
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 6;
      ctx.strokeStyle = line;
      ctx.stroke(path);
      ctx.shadowBlur = 0
    }
    ctx.restore()
  }
}

function start() {
  if (!still && !raf && visible && !document.hidden) raf = requestAnimationFrame(draw)
}

function motion(state) {
  still = state;
  document.documentElement.classList.toggle('still', still);
  const b = $('#motion');
  b.title = still ? '开启页面动效' : '关闭页面动效';
  b.setAttribute('aria-label', b.title);
  b.setAttribute('aria-pressed', !still);
  if (still) {
    cancelAnimationFrame(raf);
    raf = 0;
    dx = dy = 0;
    draw(0);
    stop()
  } else start()
}
$('#motion').onclick = () => motion(!still);
window.addEventListener('pointermove', e => {
  pointer.x = e.clientX / W * 2 - 1;
  pointer.y = e.clientY / innerHeight * 2 - 1;
  if (still || !visible || e.pointerType !== 'mouse' || Math.abs(pointer.x) < .55 || viewer.open) return;
  const y = e.clientY + scrollY - $('#header').offsetHeight;
  if (y < 0 || y > H * .78 || sparks.length > 28) return;
  const t = performance.now();
  if (t - (sparks.at(-1)?.t || 0) > 28) sparks.push({
    x: e.clientX,
    y,
    t,
    v: Math.random() * 2 - 1,
    size: 2 + Math.random() * 5,
    color: y > H * .35 ? 'white' : '#359bff'
  })
}, {
  passive: true
});
window.addEventListener('resize', size);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop();
  else start()
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  start()
}).observe(air);
reduce.addEventListener('change', e => motion(e.matches));
size();
motion(still);



const appear = new IntersectionObserver(entries => {
  for (const item of entries)
    if (item.isIntersecting) {
      if (!still) item.target.classList.add('arrive');
      appear.unobserve(item.target);
    }
}, {
  threshold: .08
});
$$('.section h2,.role-row,.feature,details,.end h2').forEach(el => appear.observe(el));
$$('.feature').forEach((el, i) => {
  el.style.setProperty('--delay', i * .075 + 's');
  el.addEventListener('pointermove', e => {
    if (still) return;
    const box = el.getBoundingClientRect();
    el.style.setProperty('--x', e.clientX - box.left + 'px');
    el.style.setProperty('--y', e.clientY - box.top + 'px');
  })
});
