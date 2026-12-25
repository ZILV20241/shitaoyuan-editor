(() => {
  'use strict';

  const round = value => Math.round(value * 10000) / 10000;
  const zones = [
    {
      id: '2401',
      name: '字节',
      theme: '项目工位区',
      type: '开放工位',
      accent: '#2b8272',
      floor: 'D9D8D2',
      ox: -26,
      oz: -2,
      area: 322.8,
      label: [8.8, 7.1],
      outline: [[0, 0], [9, 0], [20, 10.4], [20, 19], [0, 19]],
      brief: '不规则大区按 1.0 × 0.5m 标准桌面成组铺排，形成 80 个字节项目工位。',
      program: ['80 个标准工位', '成组背靠背排布', '主次通道', '边缘绿植']
    },
    {
      id: '2402',
      name: '蚂蚁标注',
      theme: '项目工位区',
      type: '开放工位',
      accent: '#4f8cae',
      floor: 'D6DDE0',
      ox: -25,
      oz: -15,
      area: 115.2,
      label: [5.7, 4.4],
      outline: [[0, 0], [12, 0], [12, 9.6], [0, 9.6]],
      brief: '12 × 9.6m 矩形区域排布 24 个蚂蚁项目工位，保留四周与中间通道。',
      program: ['24 个标准工位', '4 列工位组', '三组双面桌', '四周通道']
    },
    {
      id: '2409-A',
      name: '字节部分',
      theme: '前台与共享配套',
      type: '综合服务',
      accent: '#c7844f',
      floor: 'E1D9CF',
      ox: 0,
      oz: -14,
      area: 83.2,
      label: [5.1, 1.3],
      outline: [[0, 0], [16, 0], [16, 5.2], [0, 5.2]],
      brief: '沿 16 × 5.2m 服务带依次布置前台、相邻面试间、人事办公室、法律标注会议室与用餐区。',
      program: ['前台', '面试间', '人事办公室', '法律标注（会议室）', '用餐区']
    },
    {
      id: '2409-B',
      name: '云雀标注',
      theme: '项目工位区',
      type: '开放工位',
      accent: '#4c9f86',
      floor: 'D4DED8',
      ox: 0,
      oz: -8.4,
      area: 134.4,
      label: [5.5, 2.1],
      outline: [[0, 0], [16, 0], [16, 8.4], [0, 8.4]],
      brief: '16 × 8.4m 云雀项目区域按标准桌面双面成组，布置 42 个工位。',
      program: ['42 个标准工位', '7 列工位组', '三组双面桌', '主通道']
    },
    {
      id: '2415',
      name: '新字节职场',
      theme: '项目工位区',
      type: '开放工位',
      accent: '#b57a52',
      floor: 'E0D8CE',
      ox: 18,
      oz: -13.5,
      area: 68.87,
      label: [4.9, 3.1],
      outline: [[0, 0], [9.7, 0], [9.7, 7.1], [0, 7.1]],
      brief: '9.7 × 7.1m 新字节职场采用紧凑四列排布，共 24 个标准工位。',
      program: ['24 个标准工位', '4 列工位组', '三组双面桌', '入口通道']
    },
    {
      id: '2417',
      name: '字节',
      theme: '培训、会议与项目区',
      type: '复合功能',
      accent: '#8c6ba4',
      floor: 'DCD7D2',
      ox: 1,
      oz: 4.8,
      area: 131.2,
      label: [8.3, 3.5],
      outline: [[0, 0], [16, 0], [16, 8.2], [0, 8.2]],
      brief: '16 × 8.2m 区域自左向右分为休息区、培训室、会议室和 2417 字节项目工位。',
      program: ['休息区', '20 人培训室', '8 人会议室', '12 个字节工位']
    }
  ];

  const circulation = [
    { x: -8, z: 1.45, w: 24, d: 2.15 },
    { x: -11, z: -5.4, w: 3, d: 3.85 },
    { x: 16, z: -8.4, w: 2, d: 10.55 }
  ];

  const objects = [];
  let seq = 0;
  const zoneById = Object.fromEntries(zones.map(zone => [zone.id, zone]));

  function put(zoneId, type, lx, lz, r, w, d, h, label, seats = 0, extra = {}) {
    const zone = zoneById[zoneId];
    objects.push({
      id: 'o' + (++seq),
      t: type,
      zone: zoneId,
      x: round(zone.ox + lx),
      z: round(zone.oz + lz),
      r,
      w,
      d,
      h,
      label,
      seats,
      accent: zone.accent,
      ...extra
    });
  }

  function workstation(zoneId, lx, lz, number, rotation = 0) {
    put(zoneId, 'desk', lx, lz, rotation, 1.0, 0.5, 0.75, `${zoneById[zoneId].name}工位 ${String(number).padStart(3, '0')}`, 1);
  }

  function pairedRows(zoneId, columns, rows, startNumber) {
    let current = startNumber;
    columns.forEach(x => {
      rows.forEach(z => {
        workstation(zoneId, x, z - 0.26, current++, 180);
        workstation(zoneId, x, z + 0.26, current++, 0);
      });
    });
    return current;
  }

  // 2401 · 字节：80 个标准工位，右上方随不规则边界退让
  let number = pairedRows('2401', [2.0, 4.2, 6.4, 8.6], [2.4, 4.8, 7.2, 9.6, 12.0, 14.4, 16.5], 1);
  number = pairedRows('2401', [10.8, 13.0, 15.2, 17.4], [11.7, 14.1, 16.5], number);
  put('2401', 'plant', 1.0, 17.8, 0, 0.8, 0.8, 1.05, '边界绿植');
  put('2401', 'plant', 18.8, 18.0, 0, 0.82, 0.82, 1.06, '边界绿植');

  // 2402 · 蚂蚁标注：24 个标准工位
  pairedRows('2402', [2.0, 4.4, 6.8, 9.2], [2.35, 4.75, 7.15], 1);
  put('2402', 'plant', 0.7, 8.8, 0, 0.78, 0.78, 1.02, '入口绿植');
  put('2402', 'plant', 11.2, 0.75, 0, 0.76, 0.76, 1.0, '窗边绿植');

  // 2409-A · 字节部分：前台紧邻面试间，后接人事、法律会议室与用餐区
  put('2409-A', 'receptionSet', 1.65, 1.2, 0, 2.55, 1.15, 1.04, '前台', 0, { pin: '前台', pinDy: -30 });
  put('2409-A', 'meetingSet', 4.75, 1.55, 0, 2.65, 1.55, 0.74, '面试间', 4, { pin: '面试间', pinDy: 31 });
  put('2409-A', 'desk', 7.45, 1.45, 0, 1.0, 0.5, 0.75, '人事办公室 A', 1, { w: 1.0, pin: '人事办公室', pinDy: -27 });
  put('2409-A', 'desk', 7.45, 3.45, 0, 1.0, 0.5, 0.75, '人事办公室 B', 1, { w: 1.0 });
  put('2409-A', 'cabinet', 7.45, 4.82, 0, 2.25, 0.4, 1.08, '人事档案柜', 0, { w: 2.25 });
  put('2409-A', 'meetingSet', 11.05, 2.55, 0, 3.0, 1.8, 0.75, '法律标注（会议室）', 6, { pin: '法律标注（会议室）', pinDy: 32 });
  put('2409-A', 'roundMeetingSet', 14.55, 2.55, 0, 2.35, 2.35, 0.74, '用餐区', 6, { accent: '#c7844f', pin: '用餐区', pinDy: -30 });

  // 2409-B · 云雀标注：42 个标准工位
  pairedRows('2409-B', [2.0, 4.2, 6.4, 8.6, 10.8, 13.0, 15.0], [2.3, 4.7, 7.0], 1);
  put('2409-B', 'plant', 15.25, 0.65, 0, 0.74, 0.74, 1.0, '窗边绿植');
  put('2409-B', 'plant', 0.65, 7.75, 0, 0.76, 0.76, 1.02, '通道绿植');

  // 2415 · 新字节职场：24 个标准工位
  pairedRows('2415', [2.0, 4.2, 6.4, 8.55], [2.2, 4.35, 6.25], 1);
  put('2415', 'plant', 0.65, 6.4, 0, 0.74, 0.74, 1.0, '入口绿植');

  // 2417 · 休息区 / 培训室 / 会议室 / 字节项目工位
  put('2417', 'sofaSet', 1.55, 3.05, 0, 2.65, 1.8, 0.82, '休息区', 4, { pin: '休息区', pinDy: -30 });
  put('2417', 'barSet', 1.55, 6.3, 0, 2.45, 1.0, 1.0, '茶水台', 2);
  put('2417', 'trainingSet', 5.75, 4.15, 0, 4.45, 6.2, 0.75, '培训室', 20, { pin: '培训室', pinDy: -30 });
  put('2417', 'screen', 5.75, 0.38, 0, 3.45, 0.12, 1.75, '培训室屏幕', 0);
  put('2417', 'meetingSet', 10.15, 4.15, 90, 3.9, 1.72, 0.75, '会议室', 8, { pin: '会议室', pinDy: 31 });
  pairedRows('2417', [13.35, 15.1], [2.28, 4.48, 6.68], 1);
  put('2417', 'plant', 15.3, 0.7, 0, 0.76, 0.76, 1.02, '项目区绿植');
  put('2417', 'plant', 0.65, 7.6, 0, 0.76, 0.76, 1.02, '休息区绿植');

  window.FLOOR = {
    meta: {
      project: '世外桃源广场',
      floor: '标准层 20–26F 偶数层',
      version: 5,
      unit: 'm',
      totalArea: round(zones.reduce((sum, zone) => sum + zone.area, 0)),
      deskSize: [1.0, 0.5]
    },
    zones,
    circulation,
    objects
  };
})();
