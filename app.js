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
  goal: '断网时别只弹“登录失败”，给用户一个重试按钮。',
  items: ['只有网络异常才显示重试按钮。密码输错了，还是提示重新输入。', '提示放在密码框下方。用户点“重新尝试”时，保留表单内容。', '我在登录表单里加了“重新尝试”。按钮和断网提示放在一起。', '核对过了，密码错误不会触发网络重试。', '断网、密码错误、空表单，三个用例都通过了。', '请断开网络再登录，恢复连接后点“重新尝试”，检查是否需要重新填表。'],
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

// Two families of Bézier curves gather into the task window.
const strands = Array.from({length: 55}, (_, i) => {
  const u = i / 54;
  return `<path d="M-15 ${45+u*370} C160 ${30+u*520} 226 ${540-u*390} 540 ${411+u*86} S1050 ${586-u*530} 1460 ${52+u*350}"/>`;
}).join('');
$('.stream').innerHTML = `<defs><linearGradient id="thread"><stop stop-color="var(--blue)"/><stop offset=".28" stop-color="var(--aqua)"/><stop offset=".69" stop-color="var(--blue)"/><stop offset="1" stop-color="var(--violet)"/></linearGradient></defs><g stroke="url(#thread)">${strands}</g>`;
$$('[data-case]').forEach(button => button.onclick = () => {
  stop();
  task = Number(button.dataset.case);
  move(0);
  if (narrow()) $('#cases').scrollIntoView({block: 'start'});
});
$('#advance').onclick = () => { stop(); move((step + 1) % names.length) };
function renderDemo() {
  const d = scenarios[task];
  $$('[data-case]').forEach((el, i) => el.setAttribute('aria-pressed', i === task));
  $('#goal').textContent = d.goal;
  $('#advance').innerHTML = (step === 5 ? '重新体验' : '下一步：' + names[step + 1]) + icon('ArrowRight');
  $('#demo').style.setProperty('--progress', ((step + 1) / names.length * 100) + '%');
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
$('#footer-demo').onclick = e => {
  e.preventDefault();
  $('#watch').click()
};
$('#footer-release').onclick = e => {
  e.preventDefault();
  $('#release').click()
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
  if (v.step != null) move(+v.step);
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
  ['Workflow', '工序编排', '这次改动需要设计评审？把它拖到开发前面。', 'task', '新建任务'],
  ['CalendarClock', '自动化任务', '把简报安排在站会前。上次跑没跑，翻一下运行记录。', 'auto', '查看任务'],
  ['Blocks', '插件中心', '查看工作台装了哪些插件，按项目需要调整配置。', 'plugin', '浏览插件'],
  ['ChartNoAxesCombined', '空间概览', '排期前，先看还有多少需求待开发，分别在谁手里。', 'manage', '查看看板']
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
const motionButton = $('#motion');

function motion(state) {
  still = state;
  document.documentElement.classList.toggle('still', still);
  motionButton.title = still ? '开启页面动效' : '关闭页面动效';
  motionButton.setAttribute('aria-label', motionButton.title);
  motionButton.setAttribute('aria-pressed', !still);
  if (still) stop()
}
motionButton.onclick = () => motion(!still);
reduce.addEventListener('change', e => motion(e.matches));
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
