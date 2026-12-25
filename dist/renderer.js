// Ground coordinates are metres. +x east, +z south, y up.
function makeRenderer(canvas) {
  const T = window.T;
  const PI = Math.PI;
  const zones = FLOOR.zones;
  const circulation = FLOOR.circulation;

  const shapes = [];
  for (const path of circulation) {
    shapes.push([
      '29433E', -0.12, 0.12,
      path.x, path.z,
      path.x + path.w, path.z,
      path.x + path.w, path.z + path.d,
      path.x, path.z + path.d
    ]);
  }
  for (const zone of zones) {
    const points = zone.outline.flatMap(([x, z]) => [zone.ox + x, zone.oz + z]);
    shapes.push([zone.floor, -0.27, 0.27, ...points]);
  }

  let gl;
  let scene;
  let cam;
  let fallback;
  let texture;
  const solids = [];

  try {
    gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    if ('outputColorSpace' in gl && T.SRGBColorSpace) gl.outputColorSpace = T.SRGBColorSpace;
    if ('toneMapping' in gl && T.ACESFilmicToneMapping) {
      gl.toneMapping = T.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.04;
    }
  } catch (error) {
    console.info('使用兼容绘制');
  }

  const local = document.createElement('canvas');
  local.width = 4096;
  local.height = 2048;
  const ctx = local.getContext('2d');

  function footprint(context, shape) {
    context.beginPath();
    for (let index = 3; index < shape.length; index += 2) context.lineTo(shape[index], shape[index + 1]);
    context.closePath();
  }

  function shade(x, z, width, depth, angle, alpha, blur) {
    ctx.save();
    ctx.translate(x, z);
    ctx.rotate(angle);
    ctx.shadowColor = `rgba(0,10,8,${alpha})`;
    ctx.shadowBlur = blur * 40;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(-width / 2, -depth / 2, width, depth);
    ctx.restore();
  }

  function shadows(items) {
    ctx.setTransform(40, 0, 0, 40, 2048, 1024);
    ctx.clearRect(-51.2, -25.6, 102.4, 51.2);
    for (const shape of shapes) {
      if (shape[1] === 0 && shape[2] > 0.28) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,.34)';
        ctx.shadowColor = 'rgba(0,0,0,.55)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 6;
        footprint(ctx, shape);
        ctx.fill();
        ctx.restore();
      }
    }
    for (const object of items) {
      const angle = object.r * PI / 180;
      const factor = object.t === 'screen' || object.t === 'boothSet' ? 0.88 : 0.68;
      shade(object.x, object.z, object.w * factor, object.d * factor, angle, 0.62, 0.25);
    }
    if (texture) texture.needsUpdate = true;
  }

  if (gl) {
    scene = new T.Scene();
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 700);
    scene.add(new T.HemisphereLight(0xffffff, 0x284840, 2.15));
    const sun = new T.DirectionalLight(0xfff0d5, 2.15);
    sun.position.set(-28, 52, 20);
    scene.add(sun);
    const fill = new T.DirectionalLight(0x86d5c0, 0.72);
    fill.position.set(32, 22, -30);
    scene.add(fill);

    const floorMaterial = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
    const vertices = [];
    const colors = [];
    for (const shape of shapes) {
      const [hex, y, depth] = shape;
      const color = new T.Color('#' + hex);
      const bottom = [];
      for (let index = 3; index < shape.length; index += 2) bottom.push([shape[index], y, shape[index + 1]]);
      const top = bottom.map(([x, height, z]) => [x, height + depth, z]);
      const triangle = (a, b, c) => {
        vertices.push(...a, ...b, ...c);
        for (let index = 0; index < 3; index++) colors.push(color.r, color.g, color.b);
      };
      for (let index = 1; index < top.length - 1; index++) triangle(top[0], top[index + 1], top[index]);
      for (let index = 0; index < bottom.length; index++) {
        const next = (index + 1) % bottom.length;
        triangle(bottom[index], top[index], top[next]);
        triangle(bottom[index], top[next], bottom[next]);
      }
    }
    const floorGeometry = new T.BufferGeometry();
    floorGeometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    floorGeometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    floorGeometry.computeVertexNormals();
    scene.add(new T.Mesh(floorGeometry, floorMaterial));

    texture = new T.CanvasTexture(local);
    const shadowPlane = new T.Mesh(
      new T.PlaneGeometry(102.4, 51.2),
      new T.MeshBasicMaterial({ transparent: true, map: texture, depthWrite: false })
    );
    shadowPlane.rotation.x = -PI / 2;
    shadowPlane.position.y = 0.025;
    scene.add(shadowPlane);

    const furnitureMaterial = new T.MeshLambertMaterial();
    for (const geometry of [
      new T.BoxGeometry(1, 1, 1),
      new T.CylinderGeometry(0.5, 0.46, 1, 16),
      new T.SphereGeometry(0.5, 10, 7)
    ]) {
      const mesh = new T.InstancedMesh(geometry, furnitureMaterial, 60000);
      mesh.frustumCulled = false;
      mesh.count = 0;
      solids.push(mesh);
      scene.add(mesh);
    }
  } else {
    fallback = canvas.getContext('2d');
  }

  const dummy = new T.Object3D();
  const instanceColor = new T.Color();
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  const palette = {
    wood: '#d6a15f',
    woodLight: '#e8c48c',
    woodDark: '#a66e45',
    metal: '#3b504a',
    dark: '#172c28',
    charcoal: '#223a35',
    stone: '#8ca39a',
    fabric: '#397d70',
    fabricLight: '#62a593',
    sand: '#d9c3a0',
    screen: '#16303a',
    screenGlow: '#52c5aa',
    white: '#eef3ec'
  };

  function update(items, selection, moving) {
    if (!moving) shadows(items);
    if (!gl) return;
    for (const mesh of solids) mesh.count = 0;

    for (const object of items) {
      const angle = object.r * PI / 180;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const width = object.w;
      const depth = object.d;
      const height = object.h;
      const accent = object.accent || zones.find(zone => zone.id === object.zone)?.accent || '#79cdb4';
      const selected = selection.has(object.id);

      function part(x, y, z, w, h, d, color, kind = 0, turn = 0, tilt = 0) {
        const mesh = solids[kind];
        dummy.position.set(
          object.x + x * cosine - z * sine,
          y,
          object.z + x * sine + z * cosine
        );
        dummy.scale.set(w, h, d);
        dummy.rotation.set(0, -angle - turn, tilt, 'YXZ');
        dummy.updateMatrix();
        mesh.setMatrixAt(mesh.count, dummy.matrix);
        mesh.setColorAt(mesh.count++, instanceColor.set(selected ? palette.screenGlow : color));
      }

      function chair(x, z, turn = 0, color = palette.dark, scale = 1) {
        part(x, 0.46, z, 0.46 * scale, 0.1, 0.44 * scale, color, 0, turn);
        const backX = x - Math.sin(turn) * 0.19;
        const backZ = z + Math.cos(turn) * 0.19;
        part(backX, 0.72, backZ, 0.46 * scale, 0.48, 0.085, color, 0, turn);
        part(x, 0.23, z, 0.06, 0.4, 0.06, palette.metal);
        part(x, 0.045, z, 0.42, 0.045, 0.42, palette.metal, 1);
      }

      function monitor(x, z, scale = 1, turn = 0) {
        part(x, height + 0.02, z, 0.2 * scale, 0.04, 0.13 * scale, palette.metal, 0, turn);
        part(x, height + 0.16 * scale, z, 0.045, 0.3 * scale, 0.045, palette.dark, 0, turn);
        part(x, height + 0.31 * scale, z, 0.5 * scale, 0.31 * scale, 0.055, palette.dark, 0, turn);
        part(x, height + 0.31 * scale, z - 0.032, 0.44 * scale, 0.25 * scale, 0.01, '#3b6470', 0, turn);
      }

      if (object.t === 'desk') {
        const legX = width * 0.42;
        for (const x of [-legX, legX]) part(x, height / 2, 0, 0.055, height - 0.04, depth * 0.78, palette.metal);
        part(0, height - 0.045, 0, width, 0.09, depth, selected ? palette.screenGlow : palette.woodLight);
        part(0, height - 0.145, depth * 0.4, width - 0.06, 0.17, 0.045, palette.woodDark);
        part(0, height + 0.02, -depth * 0.23, 0.38, 0.035, 0.11, palette.dark);
        monitor(0, -depth * 0.2, 0.84);
        chair(0, depth / 2 + 0.36, 0, accent);
        part(0, height - 0.02, -depth / 2 + 0.025, width - 0.035, 0.045, 0.035, accent);
      } else if (object.t === 'meetingSet') {
        part(0, height - 0.055, 0, width, 0.1, depth, palette.woodLight);
        for (const x of [-width * 0.34, width * 0.34]) {
          part(x, (height - 0.1) / 2, 0, 0.18, height - 0.1, depth * 0.56, palette.metal);
          part(x, 0.06, 0, 0.55, 0.12, depth * 0.8, palette.dark);
        }
        part(0, height + 0.01, 0, width * 0.34, 0.025, 0.1, accent);
        part(0, height + 0.025, 0, 0.38, 0.025, 0.16, palette.dark);
        const seats = Math.max(4, object.seats || 6);
        const perSide = Math.ceil(seats / 2);
        const usable = Math.max(0.8, width - 0.85);
        for (let index = 0; index < perSide; index++) {
          const x = perSide === 1 ? 0 : -usable / 2 + usable * index / (perSide - 1);
          chair(x, -depth / 2 - 0.35, PI, palette.dark, 0.94);
          chair(x, depth / 2 + 0.35, 0, palette.dark, 0.94);
        }
        if (depth >= 1.75 && seats >= 8) {
          chair(-width / 2 - 0.36, 0, PI / 2, palette.dark, 0.94);
          chair(width / 2 + 0.36, 0, -PI / 2, palette.dark, 0.94);
        }
      } else if (object.t === 'roundMeetingSet') {
        const diameter = Math.min(width, depth) * 0.78;
        part(0, height - 0.06, 0, diameter, 0.1, diameter, palette.woodLight, 1);
        part(0, (height - 0.08) / 2, 0, 0.3, height - 0.08, 0.3, palette.metal, 1);
        part(0, 0.055, 0, 0.68, 0.11, 0.68, palette.dark, 1);
        part(0, height + 0.01, 0, diameter * 0.42, 0.025, 0.1, accent);
        const seats = Math.max(4, object.seats || 6);
        const radius = diameter / 2 + 0.36;
        for (let index = 0; index < seats; index++) {
          const theta = index * PI * 2 / seats;
          chair(Math.cos(theta) * radius, Math.sin(theta) * radius, theta - PI / 2, palette.dark, 0.9);
        }
      } else if (object.t === 'trainingSet') {
        const seats = Math.max(6, object.seats || 12);
        const rows = clamp(Math.round(depth / 1.16), 2, 6);
        const columns = Math.ceil(seats / rows);
        const deskSpan = Math.min(width - 0.35, Math.max(1.3, columns * 0.78 + 0.28));
        const rowGap = rows === 1 ? 0 : (depth - 1.35) / (rows - 1);
        let shown = 0;
        for (let row = 0; row < rows; row++) {
          const z = -depth / 2 + 0.62 + row * rowGap;
          part(0, height - 0.04, z, deskSpan, 0.075, 0.46, palette.woodLight);
          for (const x of [-deskSpan * 0.36, deskSpan * 0.36]) {
            part(x, height / 2, z, 0.075, height - 0.06, 0.35, palette.metal);
          }
          const startX = -deskSpan / 2 + (deskSpan - Math.min(columns - 1, seats - shown - 1) * 0.78) / 2;
          for (let column = 0; column < columns && shown < seats; column++, shown++) {
            const x = startX + column * 0.78;
            part(x, height + 0.015, z - 0.08, 0.32, 0.035, 0.12, palette.dark);
            chair(x, z + 0.39, 0, accent, 0.82);
          }
        }
      } else if (object.t === 'sofaSet') {
        const sofaWidth = width * 0.82;
        const sofaDepth = Math.min(depth * 0.58, 1.02);
        const sofaZ = -depth * 0.19;
        const fabric = accent;
        part(0, 0.25, sofaZ, sofaWidth, 0.38, sofaDepth, fabric);
        part(0, 0.53, sofaZ + sofaDepth * 0.35, sofaWidth, 0.58, 0.18, palette.dark);
        for (const x of [-sofaWidth / 2, sofaWidth / 2]) part(x, 0.46, sofaZ, 0.16, 0.68, sofaDepth, palette.dark);
        const cushionCount = 4;
        for (let index = 0; index < cushionCount; index++) {
          const x = -sofaWidth * 0.34 + index * sofaWidth * 0.68 / (cushionCount - 1);
          part(x, 0.47, sofaZ + sofaDepth * 0.31, sofaWidth * 0.17, 0.09, sofaDepth * 0.56, palette.fabricLight);
        }
        part(0, 0.42, depth * 0.27, width * 0.46, 0.06, depth * 0.24, palette.woodLight);
        part(0, 0.22, depth * 0.27, 0.11, 0.38, 0.11, palette.metal, 1);
        part(0, 0.08, depth * 0.27, width * 0.25, 0.08, depth * 0.16, palette.dark);
      } else if (object.t === 'receptionSet') {
        const counterWidth = width * 0.76;
        part(0, height * 0.46, 0, counterWidth, height * 0.78, 0.72, palette.stone);
        part(0, height - 0.04, 0, counterWidth + 0.18, 0.1, 0.88, palette.woodLight);
        part(0, height * 0.56, 0.38, counterWidth * 0.72, height * 0.5, 0.055, accent);
        part(-counterWidth * 0.25, height + 0.03, -0.05, 0.38, 0.04, 0.15, palette.dark);
        part(-counterWidth * 0.25, height + 0.2, -0.05, 0.48, 0.31, 0.055, palette.dark);
        part(-counterWidth * 0.25, height + 0.2, -0.082, 0.42, 0.25, 0.012, '#3b6470');
        part(counterWidth * 0.33, 0.42, -0.25, 0.52, 0.72, 0.5, palette.dark, 1);
        part(0, 0.08, 0, counterWidth * 0.9, 0.1, 0.82, palette.dark);
      } else if (object.t === 'barSet') {
        part(0, height * 0.5, 0, width, height, depth * 0.7, palette.woodDark);
        part(0, height - 0.025, 0, width + 0.12, 0.08, depth, palette.woodLight);
        part(0, height * 0.5, depth * 0.23, width * 0.84, height * 0.72, 0.045, accent);
        const stoolCount = clamp(object.seats || 4, 2, 6);
        for (let index = 0; index < stoolCount; index++) {
          const x = stoolCount === 1 ? 0 : -width * 0.36 + width * 0.72 * index / (stoolCount - 1);
          part(x, 0.63, depth / 2 + 0.17, 0.38, 0.1, 0.38, palette.dark, 1);
          part(x, 0.32, depth / 2 + 0.17, 0.065, 0.58, 0.065, palette.metal, 1);
        }
      } else if (object.t === 'boothSet') {
        const podWidth = width / 2 - 0.08;
        for (const [index, x] of [[0, -width / 4], [1, width / 4]]) {
          part(x, height / 2, 0, podWidth, height, depth, index ? '#21433d' : '#1c3833');
          part(x, height - 0.05, 0, podWidth + 0.08, 0.1, depth + 0.08, palette.dark);
          part(x, height * 0.54, -depth / 2 - 0.012, podWidth * 0.62, height * 0.42, 0.025, '#427c86');
          part(x, 0.32, 0.08, podWidth * 0.58, 0.18, depth * 0.46, palette.woodLight);
          part(x, 0.66, 0.26, podWidth * 0.46, 0.54, 0.09, accent);
          part(x, height + 0.14, 0, podWidth * 0.68, 0.055, 0.1, accent);
        }
      } else if (object.t === 'screen' || object.t === 'board') {
        const isBoard = object.t === 'board';
        const stand = 0.18;
        part(0, height * 0.58 + stand, 0, width, height * 0.78, Math.max(0.09, depth), isBoard ? '#e7e7df' : palette.dark);
        part(0, height * 0.58 + stand, -depth * 0.52, width - 0.14, height * 0.65, 0.018, isBoard ? '#f5f4ed' : palette.screen);
        part(0, height * 0.58 + stand, -depth * 0.56, width - 0.3, 0.06, 0.012, accent);
        for (const x of [-width * 0.35, width * 0.35]) {
          part(x, stand + height * 0.28, 0, 0.08, stand + height * 0.56, 0.1, palette.metal);
          part(x, 0.055, 0, 0.64, 0.11, 0.42, palette.dark);
        }
      } else if (object.t === 'cabinet') {
        part(0, height / 2, 0, width, height, depth, '#405c55');
        part(0, height - 0.035, 0, width + 0.04, 0.07, depth + 0.05, palette.woodLight);
        const doors = Math.max(2, Math.round(width / 0.75));
        for (let index = 0; index < doors; index++) {
          const x = -width / 2 + width * (index + 0.5) / doors;
          part(x, height * 0.52, -depth / 2 - 0.026, width / doors - 0.045, height * 0.78, 0.035, '#56746b');
          part(x + width / doors * 0.32, height * 0.57, -depth / 2 - 0.052, 0.025, 0.16, 0.025, accent);
        }
      } else if (object.t === 'plant') {
        part(0, height * 0.18, 0, width * 0.56, height * 0.36, depth * 0.56, '#e8e3d5', 1);
        part(0, height * 0.37, 0, width * 0.48, 0.035, depth * 0.48, '#4e4033', 1);
        const colors = ['#426f50', '#65884f', '#7b9c61', '#3b6847'];
        for (let index = 0; index < 14; index++) {
          const theta = index * 2.4;
          const radius = 0.27 * (1 - index / 18);
          part(
            width * radius * Math.cos(theta),
            height * (0.53 + index * 0.023),
            depth * radius * Math.sin(theta),
            width * 0.25,
            height * 0.42,
            depth * 0.21,
            colors[index % colors.length],
            2,
            theta,
            -0.95 + index * 0.06
          );
        }
      } else {
        part(0, height / 2, 0, width, height, depth, '#6c827a');
        part(0, height + 0.02, 0, width + 0.03, 0.06, depth + 0.03, accent);
      }

      if (selected) {
        part(0, 0.06, 0, width + 0.18, 0.035, depth + 0.18, palette.screenGlow);
      }
    }

    for (const mesh of solids) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }

  let lastWidth = 0;
  let lastHeight = 0;

  function draw(view, items, selection, project) {
    const { W, H, scale, a, e, x, z, ratio } = view;
    if (gl) {
      if (W * ratio !== lastWidth || H * ratio !== lastHeight) {
        gl.setPixelRatio(ratio);
        gl.setSize(W, H, false);
        lastWidth = W * ratio;
        lastHeight = H * ratio;
      }
      const halfWidth = W / scale / 2;
      const halfHeight = H / scale / 2;
      Object.assign(cam, { left: -halfWidth, right: halfWidth, top: halfHeight, bottom: -halfHeight });
      cam.position.set(
        x + 200 * Math.sin(a) * Math.cos(e),
        200 * Math.sin(e),
        z + 200 * Math.cos(a) * Math.cos(e)
      );
      cam.up.set(-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e));
      cam.lookAt(x, 0, z);
      cam.updateProjectionMatrix();
      gl.render(scene, cam);
      return;
    }

    if (!fallback) return;
    const context = fallback;
    if (canvas.width !== Math.round(W * ratio) || canvas.height !== Math.round(H * ratio)) {
      canvas.width = W * ratio;
      canvas.height = H * ratio;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, W, H);
    const polygon = (points, color) => {
      context.fillStyle = color;
      context.beginPath();
      for (const point of points) context.lineTo(point.x, point.y);
      context.closePath();
      context.fill();
    };
    for (const shape of shapes) {
      const points = [];
      for (let index = 3; index < shape.length; index += 2) points.push(project(shape[index], shape[index + 1], shape[1] + shape[2]));
      polygon(points, '#' + shape[0]);
    }
    for (const object of items) {
      const angle = object.r * PI / 180;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      const points = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => {
        const lx = i * object.w / 2;
        const lz = j * object.d / 2;
        return project(
          object.x + lx * cosine - lz * sine,
          object.z + lx * sine + lz * cosine,
          object.t === 'plant' ? object.h * 0.45 : object.h
        );
      });
      polygon(points, selection.has(object.id) ? '#65d8b8' : object.accent || '#b99768');
    }
  }

  return { update, draw, webgl: !!gl };
}
