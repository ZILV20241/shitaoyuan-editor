(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const el = id => document.getElementById(id);
  const icons = {
    cube: 'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10',
    flat: 'M3 3h18v18H3ZM3 13h6m3-10v10h5m-5 4v4',
    undo: 'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4',
    redo: 'M16 4l5 5-5 5m5-5H10a6 6 0 0 0 0 12h4',
    folder: 'M2 6a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 11h20',
    save: 'M4 3h13l4 4v14H3V3Zm3 0v7h9V3M8 21v-7h8v7',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    list: 'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
    plus: 'M5 12h14M12 5v14',
    minus: 'M5 12h14',
    fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8Z',
    tag: 'M3 3h9l10 10-9 9L3 12ZM8 8h.5',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.3Q12 12.5 12 14m0 3v.2',
    choose: 'M4 3l16 10-7 1-4 7Z',
    hand: 'M6 12V6a1.6 1.6 0 1 1 3.2 0v5-7a1.6 1.6 0 1 1 3.2 0v7-6a1.6 1.6 0 1 1 3.2 0v7-4a1.6 1.6 0 1 1 3.2 0v6q0 8-7 8-4 0-6-4l-3-5q0-3 3-1l2 2',
    desk: 'M2 13h20M4 13v8m16-8v8M6 4h12v7H6ZM12 11v2m4 3h4',
    meeting: 'M3 8h18v9H3ZM7 8V5m5 3V4m5 4V5M5 20v-3m4 3v-3m6 3v-3m4 3v-3',
    training: 'M3 6h18M3 12h18M3 18h18M6 3v4m6-4v4m6-4v4m-9 2v4m12-4v4m-9 2v4m6-4v4m6-4v4',
    sofa: 'M4 12V8a3 3 0 0 1 6 0v4m0 4h4v-4a3 3 0 0 1 6 0v4M3 12h18v6H3ZM5 18v3m14-3v3',
    plant: 'M12 16Q2 16 3 6q9 0 9 10Zm0-3q-1-10 9-11 1 9-9 11ZM7 16h10l-1 6H8Z',
    screen: 'M3 4h18v13H3ZM8 21h8m-4-4v4M7 13l3-3 3 3 4-5',
    ruler: 'M2 16 16 2l6 6L8 22ZM6 12l3 3m1-7 3 3m1-7 3 3',
    close: 'M6 6l12 12M6 18 18 6',
    rotate: 'M20 10a8 8 0 1 0-1 7m1-13v6h-6',
    copy: 'M8 8h13v13H8ZM4 16H3V3h13v1',
    del: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
    pic: 'M3 4h18v16H3ZM3 18l6-6 4 4 4-6 4 6M8 8h.5'
  };
  const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key] || icons.desk}"/></svg>`;
  const btn = (text, key, classes = '') => `<button class="${classes}">${key ? icon(key) : ''}${text}</button>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);

  document.querySelectorAll('[data-i]').forEach(button => {
    button.innerHTML = icon(button.dataset.i) + button.innerHTML;
    if (button.title) button.setAttribute('aria-label', button.title);
  });

  const typeNames = {
    desk: '开放工位',
    meetingSet: '会议桌组',
    roundMeetingSet: '圆桌会议组',
    trainingSet: '培训桌椅组',
    sofaSet: '沙发休息组',
    receptionSet: '前台接待组',
    barSet: '吧台轻餐组',
    boothSet: '专注电话亭',
    screen: '展示屏幕',
    board: '书写白板',
    cabinet: '文件/设备柜',
    plant: '绿植'
  };

  const initialObjects = () => JSON.parse(JSON.stringify(FLOOR.objects));
  const storageKey = 'taoyuan-spatial-studio-v5';
  let items = initialObjects();
  let restored = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved?.version === 5 && Array.isArray(saved.objects) && saved.objects.every(item => item && typeNames[item.t])) {
      items = saved.objects;
      restored = true;
    }
  } catch (error) {
    console.info('本地方案不可用，使用初始设计');
  }

  let sequence = items.reduce((maximum, item) => Math.max(maximum, Number(String(item.id).slice(1)) || 0), 0);
  let past = [];
  let future = [];
  let picked = new Set();
  let activeZone = 'ALL';
  let mode = 'choose';
  let cameraFlat = true;
  let labels = true;
  let hover = null;
  let ghost = null;
  let drag = null;
  let measure = null;
  let marks = [];
  let dirty = true;
  let frame = 0;
  const touches = new Map();

  const zoneById = Object.fromEntries(FLOOR.zones.map(zone => [zone.id, zone]));
  const state = () => JSON.stringify(items);
  const selected = () => items.filter(item => picked.has(item.id));
  const typeName = item => typeNames[item.t] || '空间物件';
  const zoneName = id => zoneById[id] ? `${id} · ${zoneById[id].name}` : '公共区域';

  const view = { x: 0, z: 0, a: 0, e: Math.PI / 2, scale: 14, base: 14, W: 0, H: 0, ratio: 1 };
  const canvas = el('overlay');
  const context = canvas.getContext('2d');
  const renderer = makeRenderer(el('gl'));
  const aside = $('aside');
  const results = el('results');
  const menu = el('menu');
  const zonesPanel = el('zones');
  const search = el('search');
  const tip = el('tip');

  const projected = (x, z, y = 0) => ({
    x: view.W / 2 + ((x - view.x) * Math.cos(view.a) - (z - view.z) * Math.sin(view.a)) * view.scale,
    y: view.H / 2 + (((x - view.x) * Math.sin(view.a) + (z - view.z) * Math.cos(view.a)) * Math.sin(view.e) - y * Math.cos(view.e)) * view.scale
  });

  function ground(x, y, height = 0) {
    const u = (x - view.W / 2) / view.scale;
    const b = ((y - view.H / 2) / view.scale + height * Math.cos(view.e)) / Math.sin(view.e);
    return {
      x: view.x + Math.cos(view.a) * u + Math.sin(view.a) * b,
      z: view.z - Math.sin(view.a) * u + Math.cos(view.a) * b
    };
  }

  const round = value => Math.round(value * 10000) / 10000;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const rad = degrees => degrees * Math.PI / 180;

  function eventPoint(event) {
    const rectangle = canvas.getBoundingClientRect();
    return { x: event.clientX - rectangle.left, y: event.clientY - rectangle.top };
  }

  function zonePolygon(zone) {
    return zone.outline.map(([x, z]) => [zone.ox + x, zone.oz + z]);
  }

  function pointInPolygon(x, z, polygon) {
    let inside = false;
    for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
      const [xi, zi] = polygon[index];
      const [xj, zj] = polygon[previous];
      if (((zi > z) !== (zj > z)) && x < (xj - xi) * (z - zi) / ((zj - zi) || 1e-9) + xi) inside = !inside;
    }
    return inside;
  }

  function zoneAt(x, z) {
    return FLOOR.zones.find(zone => pointInPolygon(x, z, zonePolygon(zone))) || null;
  }

  function worldBounds(target) {
    if (target !== 'ALL') {
      const zone = zoneById[target];
      const points = zonePolygon(zone);
      const xs = points.map(point => point[0]);
      const zs = points.map(point => point[1]);
      return {
        l: Math.min(...xs),
        r: Math.max(...xs),
        t: Math.min(...zs),
        b: Math.max(...zs),
        x: zone.ox + zone.label[0],
        z: zone.oz + zone.label[1]
      };
    }
    const points = FLOOR.zones.flatMap(zonePolygon);
    const xs = points.map(point => point[0]);
    const zs = points.map(point => point[1]);
    const l = Math.min(...xs);
    const r = Math.max(...xs);
    const t = Math.min(...zs);
    const b = Math.max(...zs);
    return { l, r, t, b, x: (l + r) / 2, z: (t + b) / 2 - 0.3 };
  }

  function fit(target = 'ALL') {
    activeZone = target;
    const bounds = worldBounds(target);
    const width = bounds.r - bounds.l;
    const depth = bounds.b - bounds.t;
    const clockwise = Math.abs(Math.cos(view.a));
    const sideways = Math.abs(Math.sin(view.a));
    const docked = matchMedia('(min-width:1100px)').matches;
    const padding = view.W < 680 ? 30 : docked ? 62 : 46;
    const reserved = view.W < 680 ? 230 : docked ? 92 : 130;
    view.scale = Math.min(
      (view.W - padding) / Math.max(1, width * clockwise + depth * sideways),
      Math.max(view.H * 0.48, view.H - reserved) / Math.max(1, (width * sideways + depth * clockwise) * Math.sin(view.e) + 2.5)
    );
    if (target === 'ALL') view.base = view.scale;
    view.x = bounds.x;
    view.z = bounds.z;
    [...el('quick').children].forEach(button => button.classList.toggle('active', button.dataset.zone === target));
    updateOverview();
    draw(true);
  }

  function resize() {
    view.W = canvas.clientWidth;
    view.H = canvas.clientHeight;
    view.ratio = Math.min(2, Math.max(1.5, devicePixelRatio || 1));
    canvas.width = view.W * view.ratio;
    canvas.height = view.H * view.ratio;
    context.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    fit(activeZone);
  }

  function zoom(factor, x = view.W / 2, y = view.H / 2) {
    const before = ground(x, y);
    view.scale = clamp(view.scale * factor, Math.min(2, view.base * 0.72), 95);
    const after = ground(x, y);
    view.x += before.x - after.x;
    view.z += before.z - after.z;
    draw(true);
  }

  function setFlat(isFlat) {
    cameraFlat = isFlat;
    document.body.classList.toggle('flat-mode', isFlat);
    view.a = isFlat ? 0 : -0.34;
    view.e = isFlat ? Math.PI / 2 : 0.93;
    el('flat').classList.toggle('active', isFlat);
    el('three').classList.toggle('active', !isFlat);
    fit(activeZone);
  }

  function draw(change = false) {
    dirty ||= change;
    if (!frame) frame = requestAnimationFrame(render);
  }

  function render() {
    frame = 0;
    if (dirty) {
      renderer.update(items, picked, !!drag?.moved);
      dirty = false;
    }
    renderer.draw(view, items, picked, projected);
    paint();
    el('compass').querySelector('svg').style.transform = `rotate(${view.a}rad)`;
    const base = view.base || 1;
    el('scale').textContent = `${Math.round(view.scale / base * 100)}% · ${cameraFlat ? '平面' : '三维'}`;
  }

  function roundedPath(points, stroke, fill, lineWidth = 1.6) {
    context.beginPath();
    points.forEach(point => context.lineTo(point.x, point.y));
    if (fill) {
      context.closePath();
      context.fillStyle = fill;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = lineWidth;
      context.stroke();
    }
  }

  function projectedRectangle(object, height = 0, margin = 0) {
    const angle = rad(object.r);
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
      const x = i * (object.w / 2 + margin);
      const z = j * (object.d / 2 + margin);
      return projected(
        object.x + cosine * x - sine * z,
        object.z + sine * x + cosine * z,
        height
      );
    });
  }

  function overlayChip(x, y, text, accent = '#72d4b5', dark = false) {
    context.save();
    context.font = '650 12px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
    const width = context.measureText(text).width + 22;
    const height = 30;
    context.shadowColor = 'rgba(0,0,0,.42)';
    context.shadowBlur = 14;
    context.shadowOffsetY = 4;
    context.beginPath();
    context.roundRect(x - width / 2, y - height / 2, width, height, 10);
    context.fillStyle = dark ? 'rgba(13,32,28,.96)' : 'rgba(236,244,239,.98)';
    context.fill();
    context.shadowColor = 'transparent';
    context.strokeStyle = accent;
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = dark ? '#eef8f4' : '#142e27';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text, x, y + 0.5);
    context.restore();
  }

  function drawPinLabel(object) {
    const anchor = projected(object.x, object.z, 0);
    const x = anchor.x;
    const y = anchor.y + (Number(object.pinDy) || -28);
    const light = cameraFlat;
    context.save();
    context.font = '680 11px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
    const width = context.measureText(object.pin).width + 20;
    const height = 25;
    context.strokeStyle = object.accent;
    context.globalAlpha = 0.72;
    context.lineWidth = 1.1;
    context.beginPath();
    context.moveTo(anchor.x, anchor.y);
    context.lineTo(x, y < anchor.y ? y + height / 2 : y - height / 2);
    context.stroke();
    context.globalAlpha = 1;
    context.shadowColor = light ? 'rgba(31,59,51,.15)' : 'rgba(0,0,0,.45)';
    context.shadowBlur = 10;
    context.shadowOffsetY = 3;
    context.beginPath();
    context.roundRect(x - width / 2, y - height / 2, width, height, 8);
    context.fillStyle = light ? 'rgba(255,255,252,.97)' : 'rgba(12,31,27,.96)';
    context.fill();
    context.shadowColor = 'transparent';
    context.strokeStyle = object.accent;
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = light ? '#24423a' : '#eff8f4';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(object.pin, x, y + 0.5);
    context.fillStyle = object.accent;
    context.beginPath();
    context.arc(anchor.x, anchor.y, 2.6, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function drawZoneBadge(zone) {
    const point = projected(zone.ox + zone.label[0], zone.oz + zone.label[1], 0.2);
    const seats = items.filter(item => item.zone === zone.id).reduce((sum, item) => sum + (Number(item.seats) || 0), 0);
    const active = activeZone === zone.id;
    const compact = view.W < 680;
    const light = cameraFlat;
    const width = compact ? 142 : active ? 184 : 164;
    const height = compact ? 34 : 52;
    const codeWidth = zone.id.includes('-') ? 42 : 35;
    const x = point.x - width / 2;
    const nameX = x + 10 + codeWidth + 7;
    const y = point.y - height - (compact ? 11 : 16);
    context.save();
    context.shadowColor = 'rgba(0,0,0,.46)';
    context.shadowBlur = 18;
    context.shadowOffsetY = 5;
    context.beginPath();
    context.roundRect(x, y, width, height, compact ? 11 : 13);
    context.fillStyle = light
      ? active ? 'rgba(255,255,252,.99)' : 'rgba(249,251,248,.96)'
      : active ? 'rgba(16,40,35,.98)' : 'rgba(11,29,25,.92)';
    context.fill();
    context.shadowColor = 'transparent';
    context.strokeStyle = active ? zone.accent : light ? 'rgba(30,67,57,.18)' : 'rgba(215,238,230,.16)';
    context.lineWidth = active ? 1.7 : 1;
    context.stroke();
    if (compact) {
      context.fillStyle = zone.accent;
      context.beginPath();
      context.roundRect(x + 8, y + 7, codeWidth, 20, 6);
      context.fill();
      context.fillStyle = '#11271f';
      context.font = '750 9.5px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(zone.id.replace('-A', 'A').replace('-B', 'B'), x + 8 + codeWidth / 2, y + 17.5);
      context.textAlign = 'left';
      context.fillStyle = light ? '#203b34' : '#f2f8f5';
      context.font = '680 11px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
      context.fillText(zone.name, nameX, y + 17.5);
      context.strokeStyle = zone.accent;
      context.globalAlpha = 0.65;
      context.beginPath();
      context.moveTo(point.x, y + height);
      context.lineTo(point.x, point.y);
      context.stroke();
      context.globalAlpha = 1;
      context.fillStyle = zone.accent;
      context.beginPath();
      context.arc(point.x, point.y, 2.7, 0, Math.PI * 2);
      context.fill();
      context.restore();
      return;
    }
    context.fillStyle = zone.accent;
    context.beginPath();
    context.roundRect(x + 10, y + 10, codeWidth, 22, 7);
    context.fill();
    context.fillStyle = '#11271f';
    context.font = '750 10px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(zone.id.replace('-A', 'A').replace('-B', 'B'), x + 10 + codeWidth / 2, y + 21.5);
    context.textAlign = 'left';
    context.fillStyle = light ? '#203b34' : '#f2f8f5';
    context.font = '700 13px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
    context.fillText(zone.name, nameX, y + 17);
    context.fillStyle = light ? '#71847d' : '#9db1aa';
    context.font = '500 10.5px "Segoe UI Variable Text","Microsoft YaHei UI",sans-serif';
    context.fillText(zone.theme, nameX, y + 34);
    context.fillStyle = zone.accent;
    context.textAlign = 'right';
    context.fillText(seats ? `${seats} 座` : zone.type, x + width - 11, y + 34);
    context.strokeStyle = zone.accent;
    context.globalAlpha = 0.65;
    context.beginPath();
    context.moveTo(point.x, y + height);
    context.lineTo(point.x, point.y);
    context.stroke();
    context.globalAlpha = 1;
    context.fillStyle = zone.accent;
    context.beginPath();
    context.arc(point.x, point.y, 3.1, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  function paint() {
    context.clearRect(0, 0, view.W, view.H);
    if (labels) FLOOR.zones.forEach(drawZoneBadge);
    if (labels) {
      items
        .filter(object => object.pin && !picked.has(object.id) && (view.W >= 680 || activeZone === object.zone || view.scale > 24))
        .forEach(drawPinLabel);
    }

    for (const object of selected()) {
      roundedPath(projectedRectangle(object, 0.12, 0.12), '#84e4c6', 'rgba(102,218,184,.09)', 2);
      const top = projected(object.x, object.z, object.h + 0.25);
      overlayChip(top.x, top.y - 8, object.label || typeName(object), object.accent || '#72d4b5', true);
    }

    if (hover && !drag) {
      const point = projected(hover.x, hover.z, hover.h + 0.35);
      overlayChip(point.x, point.y - 8, hover.label || typeName(hover), hover.accent || '#72d4b5', true);
    }

    if (ghost) {
      const candidate = ghost.object;
      roundedPath(
        projectedRectangle(candidate, candidate.t === 'plant' ? candidate.h * 0.45 : candidate.h),
        ghost.valid ? '#78dfc0' : '#ff8678',
        ghost.valid ? 'rgba(109,222,190,.22)' : 'rgba(255,105,90,.18)',
        2
      );
      const label = projected(candidate.x, candidate.z, candidate.h + 0.4);
      overlayChip(label.x, label.y - 8, ghost.valid ? `放置 ${typeName(candidate)}` : '超出区域或与其他物件重叠', ghost.valid ? '#72d4b5' : '#ff8678', true);
    }

    const drawMeasure = (start, end) => {
      if (!start || !end) return;
      const dx = end.x - start.x;
      const dz = end.z - start.z;
      const first = projected(start.x, start.z, 0.05);
      const last = projected(end.x, end.z, 0.05);
      const middleX = projected(start.x + dx, start.z, 0.05);
      const middleZ = projected(start.x, start.z + dz, 0.05);
      roundedPath([first, middleX], '#ff7568', null, 2.2);
      roundedPath([middleX, last], '#5cd6aa', null, 2.2);
      const label = projected(start.x + dx / 2, start.z + dz / 2, 0.2);
      overlayChip(label.x, label.y - 20, `${Math.hypot(dx, dz).toFixed(2)} m · ${Math.abs(dx).toFixed(2)} × ${Math.abs(dz).toFixed(2)}`, '#e7b76e', true);
    };
    marks.forEach(mark => drawMeasure(mark.start, mark.end));
    if (measure) drawMeasure(measure.start, measure.current);
  }

  function tell(message) {
    const notice = el('notice');
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(tell.timer);
    tell.timer = setTimeout(() => { notice.hidden = true; }, 2800);
  }

  function save(show = false) {
    try {
      localStorage.setItem(storageKey, JSON.stringify({ version: 5, objects: items }));
      el('sync').textContent = `已保存到本机 ${new Date().toTimeString().slice(0, 5)}`;
      if (show) tell('方案已保存到本机，可在“文件”中导出备份');
      return true;
    } catch (error) {
      el('sync').textContent = '本机存储不可用';
      tell('本机存储失败，请导出 JSON 备份');
      return false;
    }
  }

  function focusPinned(zoneId, pin) {
    const object = items.find(item => item.zone === zoneId && item.pin === pin);
    if (!object) return;
    setTool('choose');
    select([object.id]);
    view.x = object.x;
    view.z = object.z;
    view.scale = Math.max(view.scale, Math.min(58, view.base * 2.75));
    draw(true);
  }

  function updateOverview() {
    el('undo').disabled = !past.length;
    el('redo').disabled = !future.length;
    const seats = items.reduce((sum, item) => sum + (Number(item.seats) || 0), 0);
    const meetingSets = items.filter(item => ['meetingSet', 'roundMeetingSet', 'trainingSet'].includes(item.t)).length;
    el('total').textContent = seats;
    el('legend').innerHTML = [
      ['#71d8b8', '功能区', '6'],
      ['#e7b76e', '规划面积', `${Math.round(FLOOR.meta.totalArea)}㎡`],
      ['#76bcdd', '工位', String(items.filter(item => item.t === 'desk').length)],
      ['#df9a70', '会议培训', String(meetingSets)]
    ].map(([color, label, value]) => `<span style="--color:${color}">${label}<b>${value}</b></span>`).join('');

    if (activeZone === 'ALL') {
      zonesPanel.innerHTML = `
        <div class="zone-kicker">PROGRAM OVERVIEW</div>
        <h3>六区总体策划</h3>
        <p>从接待与会议，到培训、项目和开放协作，功能按区域名称和面积进行组合。</p>
        <div class="metric-grid">
          <div><b>${FLOOR.zones.length}</b><span>独立区域</span></div>
          <div><b>${Math.round(FLOOR.meta.totalArea)}</b><span>规划面积 ㎡</span></div>
          <div><b>${items.length}</b><span>空间物件</span></div>
          <div><b>${seats}</b><span>规划座位</span></div>
        </div>
        <div class="program-list">${FLOOR.zones.map(zone => `<span style="--accent:${zone.accent}">${zone.id} · ${zone.theme}</span>`).join('')}</div>`;
    } else {
      const zone = zoneById[activeZone];
      const zoneObjects = items.filter(item => item.zone === zone.id);
      const zoneSeats = zoneObjects.reduce((sum, item) => sum + (Number(item.seats) || 0), 0);
      zonesPanel.innerHTML = `
        <div class="zone-kicker" style="color:${zone.accent}">${zone.id} · ${zone.type}</div>
        <h3>${zone.name}</h3>
        <p>${zone.brief}</p>
        <div class="metric-grid compact">
          <div><b>${zone.area}</b><span>面积 ㎡</span></div>
          <div><b>${zoneSeats}</b><span>规划座位</span></div>
        </div>
        <div class="program-list">${zone.program.map(name => {
          const pin = name === '20 人培训室' ? '培训室' : name === '8 人会议室' ? '会议室' : items.some(item => item.zone === zone.id && item.pin === name) ? name : '';
          return pin
            ? `<button type="button" data-pin="${pin}" style="--accent:${zone.accent}">${name}</button>`
            : `<span style="--accent:${zone.accent}">${name}</span>`;
        }).join('')}</div>`;
      zonesPanel.querySelectorAll('[data-pin]').forEach(button => {
        button.onclick = () => focusPinned(zone.id, button.dataset.pin);
      });
    }
  }

  function commit(before, message) {
    if (before === state()) return;
    past.push(before);
    if (past.length > 80) past.shift();
    future = [];
    save();
    updateOverview();
    panel();
    draw(true);
    if (message) tell(message);
  }

  function mutate(callback, message) {
    const before = state();
    callback();
    commit(before, message);
  }

  function history(back) {
    const from = back ? past : future;
    const to = back ? future : past;
    if (!from.length) return;
    to.push(state());
    items = JSON.parse(from.pop());
    picked.clear();
    panel();
    save();
    updateOverview();
    draw(true);
    tell(back ? '已撤销上一步' : '已重做');
  }

  function select(ids) {
    picked = new Set(ids);
    hover = null;
    panel();
    draw(true);
  }

  function dismiss() {
    select([]);
  }

  function validObject(object) {
    const angle = rad(object.r);
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
      const x = i * object.w / 2;
      const z = j * object.d / 2;
      return [object.x + cosine * x - sine * z, object.z + sine * x + cosine * z];
    });
    const zone = zoneAt(object.x, object.z);
    if (!zone) return false;
    return corners.every(([x, z]) => pointInPolygon(x, z, zonePolygon(zone)));
  }

  function overlaps(a, b) {
    return Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 0.08 && Math.abs(a.z - b.z) < (a.d + b.d) / 2 + 0.08;
  }

  function canPlace(object) {
    return validObject(object) && !items.some(item => overlaps(object, item));
  }

  function panel() {
    const array = selected();
    aside.hidden = !array.length;
    el('view').hidden = !!array.length;
    document.body.classList.toggle('editing', !!array.length);
    if (!array.length) return;
    if (array.length > 1) {
      aside.innerHTML = `
        <div class="row"><h2>已选 ${array.length} 项</h2>${btn('', 'close', 'close')}</div>
        <div class="panel-body scroll"><div class="sub">可整体移动、旋转、复制或删除</div><p>当前选择包含 ${[...new Set(array.map(typeName))].join('、')}。</p></div>
        <div class="panel-footer">
          <div class="row">${btn('旋转', 'rotate', 'rotate')}${btn('复制', 'copy', 'copy')}${btn('删除', 'del', 'danger')}</div>
          <hr><div class="row">${btn('完成', null, 'primary done')}</div>
        </div>`;
    } else {
      const object = array[0];
      const editableSeats = ['meetingSet', 'roundMeetingSet', 'trainingSet', 'sofaSet', 'barSet'].includes(object.t);
      aside.innerHTML = `
        <div class="row"><h2>${esc(object.label || typeName(object))}</h2>${btn('', 'close', 'close')}</div>
        <div class="panel-body scroll">
          <div class="sub">${zoneName(object.zone)} · ${typeName(object)}</div>
          <div class="fields">
            <label class="wide">空间名称<input data-key="label" maxlength="40" value="${esc(object.label)}"></label>
            <label>宽度 (m)<input data-key="w" type="number" step="0.1" min="0.3" value="${object.w}"></label>
            <label>进深 (m)<input data-key="d" type="number" step="0.1" min="0.3" value="${object.d}"></label>
            <label>高度 (m)<input data-key="h" type="number" step="0.05" min="0.2" value="${object.h}"></label>
            <label>旋转角度<input data-key="r" type="number" step="15" value="${object.r}"></label>
            ${editableSeats ? `<label class="wide">规划座位数<input data-key="seats" type="number" step="1" min="1" max="40" value="${object.seats}"></label>` : ''}
          </div>
          <p>${object.zone.startsWith('2409-') ? `${zoneById[object.zone].name}：${zoneById[object.zone].theme}` : `${zoneById[object.zone].name} · ${zoneById[object.zone].theme}`}</p>
        </div>
        <div class="panel-footer">
          <div class="row">${btn('旋转', 'rotate', 'rotate')}${btn('复制', 'copy', 'copy')}${btn('删除', 'del', 'danger')}</div>
          <hr><div class="row">${btn('定位', 'fit', 'locate')}${btn('完成', null, 'primary done')}</div>
        </div>`;
    }
    aside.querySelector('.close').onclick = dismiss;
    aside.querySelector('.done').onclick = dismiss;
    aside.querySelector('.rotate').onclick = rotateSelection;
    aside.querySelector('.copy').onclick = copySelection;
    aside.querySelector('.danger').onclick = deleteSelection;
    aside.querySelector('.locate')?.addEventListener('click', () => focusSelection());
    aside.querySelectorAll('[data-key]').forEach(input => {
      input.onchange = () => {
        if (array.length !== 1) return;
        const object = array[0];
        const key = input.dataset.key;
        const value = key === 'label' ? input.value.trim() : Number(input.value);
        if (key === 'label' && !value) {
          input.value = object.label;
          return;
        }
        if (key !== 'label' && (!Number.isFinite(value) || value <= 0)) {
          panel();
          return;
        }
        mutate(() => {
          if (key === 'r') object.r = ((value % 360) + 360) % 360;
          else if (key === 'seats') object.seats = Math.round(value);
          else if (key === 'h') object.h = value;
          else object[key] = value;
          if (key === 'w' || key === 'd') object.d = Math.min(object.d, 12);
        });
      };
    });
  }

  function rotateSelection() {
    if (!picked.size) return;
    mutate(() => selected().forEach(object => { object.r = (object.r + 90) % 360; }), '已旋转 90°');
  }

  function copySelection() {
    const source = selected();
    if (!source.length) return;
    const clones = source.map(object => ({ ...object, id: 'o' + (++sequence), label: `${object.label} 副本`, seats: object.seats || 0 }));
    for (const distance of [0.8, -0.8, 1.6, -1.6, 2.4, -2.4]) {
      const candidate = clones.map(object => ({ ...object, x: round(object.x + distance), z: round(object.z + distance) }));
      if (candidate.every(canPlace)) {
        const before = state();
        items.push(...candidate);
        picked = new Set(candidate.map(item => item.id));
        commit(before, '已复制，可拖动调整位置');
        return;
      }
    }
    tell('附近没有合适的空位');
  }

  function deleteSelection() {
    if (!picked.size) return;
    const count = picked.size;
    mutate(() => {
      items = items.filter(item => !picked.has(item.id));
      picked.clear();
    }, `已删除 ${count} 项`);
  }

  function focusSelection() {
    const array = selected();
    if (!array.length) return;
    view.x = array.reduce((sum, item) => sum + item.x, 0) / array.length;
    view.z = array.reduce((sum, item) => sum + item.z, 0) / array.length;
    view.scale = Math.max(view.scale, Math.min(40, view.base * 1.9));
    draw(true);
  }

  const defaults = {
    desk: { w: 1.22, d: 0.62, h: 0.76, seats: 1, label: '新增开放工位' },
    meetingSet: { w: 4.6, d: 1.8, h: 0.76, seats: 6, label: '新增会议桌' },
    trainingSet: { w: 5.8, d: 4.6, h: 0.76, seats: 16, label: '新增培训组' },
    sofaSet: { w: 4.6, d: 2.0, h: 0.83, seats: 6, label: '新增休息组' },
    plant: { w: 0.88, d: 0.88, h: 1.12, seats: 0, label: '新增绿植' },
    screen: { w: 3.0, d: 0.12, h: 1.45, seats: 0, label: '新增展示屏' }
  };

  function makeObject(type, x, z) {
    const definition = defaults[type];
    const zone = zoneAt(x, z);
    const object = {
      id: 'o' + (++sequence),
      t: type,
      zone: zone?.id || '',
      x: round(x),
      z: round(z),
      r: 0,
      ...definition,
      accent: zone?.accent || '#78d6b9'
    };
    return object;
  }

  function commitPlacement() {
    if (!ghost?.valid) {
      tell('请放置在专区空白位置');
      return;
    }
    const object = ghost.object;
    const before = state();
    items.push(object);
    picked = new Set([object.id]);
    commit(before, `已添加${typeName(object)}`);
  }

  function hitTest(point) {
    const position = ground(point.x, point.y);
    for (let index = items.length - 1; index >= 0; index--) {
      const object = items[index];
      const angle = -rad(object.r);
      const dx = position.x - object.x;
      const dz = position.z - object.z;
      const x = dx * Math.cos(angle) - dz * Math.sin(angle);
      const z = dx * Math.sin(angle) + dz * Math.cos(angle);
      const padding = ['meetingSet', 'trainingSet', 'sofaSet'].includes(object.t) ? 0.34 : 0.15;
      if (Math.abs(x) <= object.w / 2 + padding && Math.abs(z) <= object.d / 2 + padding) return object;
    }
    return null;
  }

  function cancelInteraction() {
    if (drag?.kind === 'object' && drag.before) items = JSON.parse(drag.before);
    drag = null;
    ghost = null;
    measure = null;
    draw(true);
  }

  function setTool(next) {
    mode = next;
    ghost = null;
    measure = null;
    drag = null;
    [...el('tools').children].forEach(button => button.classList.toggle('active', button.dataset.tool === next));
    canvas.style.cursor = next === 'choose' ? 'default' : next === 'hand' ? 'grab' : 'crosshair';
    tip.textContent = next === 'choose' ? '' : next === 'hand' ? '拖动画布平移 · Esc 退出' : next === 'ruler' ? '按住拖动测量 · Esc 退出' : `${typeName({ t: next })}：点击区域内空白位置放置 · Esc 退出`;
    tip.hidden = !tip.textContent;
    if (next === 'choose' && picked.size === 0) dismiss();
    draw();
  }

  const toolDefinitions = [
    ['choose', '选择', 'choose'],
    ['hand', '平移', 'hand'],
    ['desk', '工位', 'desk'],
    ['meetingSet', '会议桌', 'meeting'],
    ['trainingSet', '培训组', 'training'],
    ['sofaSet', '沙发', 'sofa'],
    ['plant', '绿植', 'plant'],
    ['screen', '展示屏', 'screen'],
    ['ruler', '测距', 'ruler']
  ];
  toolDefinitions.forEach(([key, text, iconKey]) => {
    const button = document.createElement('button');
    button.dataset.tool = key;
    button.innerHTML = `${icon(iconKey)}${text}`;
    button.onclick = () => setTool(key);
    el('tools').append(button);
  });

  [...FLOOR.zones, { id: 'ALL', name: '总览' }].forEach(zone => {
    const button = document.createElement('button');
    button.dataset.zone = zone.id;
    button.innerHTML = `${zone.id === 'ALL' ? icon('grid') : ''}${zone.id === 'ALL' ? '六区总览' : `${zone.id.replace('-A', 'A').replace('-B', 'B')} ${zone.name}`}`;
    button.onclick = () => {
      setTool('choose');
      view.a = cameraFlat ? 0 : -0.34;
      view.e = cameraFlat ? Math.PI / 2 : 0.93;
      fit(zone.id);
    };
    el('quick').append(button);
  });
  zonesPanel.hidden = false;

  function hidePopovers() {
    results.hidden = true;
    menu.hidden = true;
  }

  function find() {
    const query = search.value.trim().toLowerCase();
    const found = items.filter(item => [
      item.label,
      typeName(item),
      item.zone,
      zoneName(item.zone),
      zoneById[item.zone]?.theme
    ].join(' ').toLowerCase().includes(query));
    menu.hidden = true;
    results.hidden = false;
    results.innerHTML = `<p>找到 ${found.length} 个空间物件</p>`;
    found.forEach(item => {
      const button = document.createElement('button');
      button.innerHTML = `${icon(item.t === 'desk' ? 'desk' : item.t === 'plant' ? 'plant' : item.t === 'screen' ? 'screen' : 'meeting')}${esc(item.label || typeName(item))}<span>${zoneName(item.zone)} · ${typeName(item)}</span>`;
      button.onclick = () => {
        setTool('choose');
        select([item.id]);
        view.x = item.x;
        view.z = item.z;
        view.scale = Math.max(view.scale, Math.min(38, view.base * 1.65));
        search.value = '';
        hidePopovers();
        draw(true);
      };
      results.append(button);
    });
  }

  search.oninput = find;
  search.onfocus = find;
  search.onkeydown = event => {
    if (event.key === 'Escape') {
      search.blur();
      hidePopovers();
    }
    if (event.key === 'Enter') results.querySelector('button')?.click();
  };
  el('list').onclick = () => {
    if (results.hidden) find();
    else hidePopovers();
  };

  function download(data, name, type) {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `世外桃源广场_${name}`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  const exportJSON = () => download(JSON.stringify({ project: '世外桃源广场', version: 5, objects: items }, null, 2), '空间规划方案.json', 'application/json');
  const exportCSV = () => {
    const safe = value => `"${String(value ?? '').replace(/^([\s]*[=+@-])/, "'$1").replaceAll('"', '""')}"`;
    const rows = items.map(item => [
      item.zone,
      zoneById[item.zone]?.name || '',
      zoneById[item.zone]?.theme || '',
      item.label,
      typeName(item),
      item.seats || 0,
      item.w,
      item.d,
      item.h,
      item.x,
      item.z,
      item.r
    ]);
    const header = ['房间编号', '区域名称', '规划主题', '空间名称', '物件类型', '座位数', '宽(m)', '深(m)', '高(m)', '中心X', '中心Z', '角度'];
    download('\ufeff' + [header, ...rows].map(row => row.map(safe).join(',')).join('\r\n'), '空间规划清单.csv', 'text/csv;charset=utf-8');
  };

  function screenshot() {
    render();
    const output = document.createElement('canvas');
    output.width = canvas.width;
    output.height = canvas.height;
    const outputContext = output.getContext('2d');
    outputContext.fillStyle = '#0b1614';
    outputContext.fillRect(0, 0, output.width, output.height);
    outputContext.drawImage(el('gl'), 0, 0);
    outputContext.drawImage(canvas, 0, 0);
    output.toBlob(blob => download(blob, '空间规划视图.png'));
  }

  function resetPlan() {
    mutate(() => {
      items = initialObjects();
      picked.clear();
    }, '已恢复初始六区规划');
    fit('ALL');
  }

  const menuActions = [
    ['导出方案 JSON', 'save', exportJSON],
    ['导入方案 JSON', 'folder', () => el('upload').click()],
    ['导出空间清单 CSV', 'list', exportCSV],
    ['导出当前视图 PNG', 'pic', screenshot],
    ['恢复初始六区规划', 'undo', resetPlan]
  ];
  menuActions.forEach(([text, iconKey, callback]) => {
    const button = document.createElement('button');
    button.innerHTML = `${icon(iconKey)}${text}`;
    button.onclick = () => {
      hidePopovers();
      callback();
    };
    menu.append(button);
  });
  el('file').onclick = () => {
    const opening = menu.hidden;
    hidePopovers();
    menu.hidden = !opening;
  };
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('#menu,#file,#results,.find')) hidePopovers();
  });

  el('upload').onchange = async event => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error();
      const imported = JSON.parse(await file.text());
      if (imported.project !== '世外桃源广场' || imported.version !== 5 || !Array.isArray(imported.objects)) throw new Error();
      if (!imported.objects.every(item => item && typeNames[item.t] && typeof item.x === 'number' && typeof item.z === 'number')) throw new Error();
      const before = state();
      items = imported.objects;
      picked.clear();
      sequence = items.reduce((maximum, item) => Math.max(maximum, Number(String(item.id).slice(1)) || 0), 0);
      commit(before, '方案已导入，可继续编辑');
      fit('ALL');
    } catch (error) {
      tell('无法读取，请使用本系统导出的 v5 JSON 方案');
    }
  };

  el('save').onclick = () => save(true);
  el('three').onclick = () => setFlat(false);
  el('flat').onclick = () => setFlat(true);
  el('undo').onclick = () => history(true);
  el('redo').onclick = () => history(false);
  el('plus').onclick = () => zoom(1.18);
  el('minus').onclick = () => zoom(1 / 1.18);
  el('fit').onclick = () => fit(activeZone);
  el('compass').onclick = () => {
    view.a = cameraFlat ? 0 : -0.34;
    view.e = cameraFlat ? Math.PI / 2 : 0.93;
    fit(activeZone);
  };
  el('tag').onclick = () => {
    labels = !labels;
    el('tag').classList.toggle('active', labels);
    draw();
  };
  el('tag').classList.add('active');
  el('help').onclick = () => {
    const dialog = el('dlg');
    dialog.innerHTML = `
      <div class="row"><h2>六区空间规划操作指南</h2>${btn('', 'close', 'close')}</div>
      <div class="panel-body scroll">
        <p>左侧选择 2401、2402、2409、2415、2417 可聚焦对应区域；六区总览展示完整规划。</p>
        <p>点击会议桌、培训组、沙发、工位或绿植可查看属性并调整名称、尺寸和座位数；拖动对象可移动。</p>
        <p>底部工具可添加新物件；“测距”可核对空间尺寸；顶部可切换三维与平面模式。</p>
        <p>所有方案自动保存在当前浏览器。重要版本请通过“文件”导出 JSON 和 PNG。</p>
      </div>
      <div class="row">${btn('开始规划', null, 'primary close-help')}</div>`;
    dialog.querySelector('.close').onclick = dialog.querySelector('.close-help').onclick = () => dialog.close();
    dialog.showModal();
  };

  canvas.oncontextmenu = event => event.preventDefault();
  canvas.onpointerdown = event => {
    canvas.setPointerCapture(event.pointerId);
    touches.set(event.pointerId, eventPoint(event));
    const point = eventPoint(event);
    const position = ground(point.x, point.y);
    if (touches.size >= 2) {
      const [a, b] = [...touches.values()];
      drag = { kind: 'pinch', distance: Math.hypot(a.x - b.x, a.y - b.y), center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      return;
    }
    if (event.button === 2 || mode === 'hand' || event.code === 'Space') {
      drag = { kind: 'pan', start: position };
      return;
    }
    if (mode === 'ruler') {
      drag = { kind: 'ruler', start: position, current: position };
      measure = { start: position, current: position };
      return;
    }
    if (defaults[mode]) {
      const object = makeObject(mode, position.x, position.z);
      ghost = { object, valid: canPlace(object) };
      drag = { kind: 'place' };
      return;
    }
    const hit = hitTest(point);
    if (hit) {
      if (event.shiftKey) {
        if (picked.has(hit.id)) picked.delete(hit.id);
        else picked.add(hit.id);
        panel();
        draw(true);
      } else if (!picked.has(hit.id)) {
        select([hit.id]);
      }
      drag = { kind: 'object', start: position, before: state(), moved: false };
    } else {
      dismiss();
      drag = { kind: 'orbit', x: point.x, y: point.y, angle: view.a, elevation: view.e, moved: false };
    }
  };

  canvas.onpointermove = event => {
    const point = eventPoint(event);
    if (touches.has(event.pointerId)) touches.set(event.pointerId, point);
    const position = ground(point.x, point.y);
    if (!drag) {
      if (defaults[mode]) {
        const object = makeObject(mode, position.x, position.z);
        ghost = { object, valid: canPlace(object) };
        paint();
      } else if (mode === 'choose') {
        hover = hitTest(point);
        paint();
      }
      return;
    }
    if (drag.kind === 'pinch' && touches.size >= 2) {
      const [a, b] = [...touches.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      const center = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      zoom(distance / Math.max(1, drag.distance), center.x, center.y);
      view.x -= (center.x - drag.center.x) / view.scale;
      view.z -= (center.y - drag.center.y) / view.scale / Math.max(0.3, Math.sin(view.e));
      drag.distance = distance;
      drag.center = center;
      return;
    }
    if (drag.kind === 'pan') {
      view.x += drag.start.x - position.x;
      view.z += drag.start.z - position.z;
      drag.start = position;
      draw(true);
      return;
    }
    if (drag.kind === 'orbit') {
      const dx = point.x - drag.x;
      const dy = point.y - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      view.a = drag.angle + dx * 0.006;
      view.e = clamp(drag.elevation + dy * 0.0045, 0.27, 1.5);
      draw(true);
      return;
    }
    if (drag.kind === 'object') {
      const dx = position.x - drag.start.x;
      const dz = position.z - drag.start.z;
      if (Math.abs(dx) + Math.abs(dz) > 0.02) drag.moved = true;
      selected().forEach(object => {
        object.x = round(object.x + dx);
        object.z = round(object.z + dz);
      });
      drag.start = position;
      draw(true);
      return;
    }
    if (drag.kind === 'place') {
      const object = makeObject(mode, position.x, position.z);
      ghost = { object, valid: canPlace(object) };
      paint();
      return;
    }
    if (drag.kind === 'ruler') {
      drag.current = position;
      measure = { start: drag.start, current: position };
      paint();
    }
  };

  canvas.onpointerup = event => {
    touches.delete(event.pointerId);
    if (!drag) return;
    const finished = drag;
    drag = null;
    if (finished.kind === 'object' && finished.moved) {
      if (!selected().every(validObject)) {
        items = JSON.parse(finished.before);
        tell('移动后会超出所属区域，已恢复原位');
        updateOverview();
      } else {
        commit(finished.before, '位置已更新');
      }
    } else if (finished.kind === 'place') {
      commitPlacement();
    } else if (finished.kind === 'ruler') {
      if (measure && Math.hypot(finished.current.x - finished.start.x, finished.current.z - finished.start.z) > 0.15) {
        marks = [{ start: finished.start, end: finished.current }];
      }
      measure = null;
      draw();
    } else {
      draw(true);
    }
    ghost = null;
    measure = null;
  };
  canvas.onpointercancel = event => {
    touches.delete(event.pointerId);
    cancelInteraction();
  };
  canvas.onpointerleave = () => {
    if (!drag) {
      hover = null;
      ghost = null;
      paint();
    }
  };
  canvas.onwheel = event => {
    event.preventDefault();
    const point = eventPoint(event);
    zoom(Math.exp(-event.deltaY * 0.0012), point.x, point.y);
  };

  window.addEventListener('keydown', event => {
    if (el('dlg').open || event.target.closest('input,select,textarea')) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      cancelInteraction();
      setTool('choose');
      return;
    }
    if (key === 'delete' || key === 'backspace') {
      event.preventDefault();
      deleteSelection();
      return;
    }
    if (key === 'r') {
      rotateSelection();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && key === 'z') {
      event.preventDefault();
      history(!event.shiftKey);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && key === 'y') {
      event.preventDefault();
      history(false);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && key === 's') {
      event.preventDefault();
      save(true);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && key === 'd') {
      event.preventDefault();
      copySelection();
      return;
    }
    if (picked.size && ['arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) {
      event.preventDefault();
      const amount = event.shiftKey ? 0.5 : 0.1;
      const dx = key === 'arrowleft' ? -amount : key === 'arrowright' ? amount : 0;
      const dz = key === 'arrowup' ? -amount : key === 'arrowdown' ? amount : 0;
      mutate(() => selected().forEach(object => {
        object.x = round(object.x + dx);
        object.z = round(object.z + dz);
      }));
    }
  });

  window.addEventListener('resize', resize);
  requestAnimationFrame(resize);

  updateOverview();
  setTool('choose');
  setFlat(true);
  setTimeout(() => {
    resize();
    draw(true);
  }, 320);
  if (restored) el('sync').textContent = '已恢复本机方案';
})();
