/* ═══════════════════════════════════════════════════════════════
   nextor-logo-3d.js — محرك شعار نكستور ثلاثي الأبعاد (قابل لإعادة الاستخدام)
   ------------------------------------------------------------------
   مُشتق من ملف العرض السينمائي v13 المرفوع، معاد هيكلته ليعمل داخل أي
   عنصر حاوٍ (مو شاشة كاملة فقط) وبوضعين:
     • mode:'compact' — للنافبار (خفيف جداً، بدون معالجة لاحقة/جسيمات،
       فقط التجميع + الظل الواقعي + لمعة المعدن)، يشتغل مرة وحدة ثم يستقر.
     • mode:'hero'    — لصفحة الشكر (تجربة سينمائية أكمل: بلوم، عمق ميدان،
       جسيمات، انفجار غبار معدني)، تشتغل مرة وحدة ثم تستقر بدون اختفاء.

   الاستخدام:
     NextorLogo3D.mount(containerEl, { mode:'compact', onDone:fn })
       .then(function(handle){ ... handle.destroy() ... });
   ═══════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  function buildPillShape(x0, y0, x1, y1) {
    var r = (x1 - x0) / 2;
    var cx = (x0 + x1) / 2;
    var shape = new THREE.Shape();
    shape.moveTo(x0, y0 + r);
    shape.lineTo(x0, y1 - r);
    shape.absarc(cx, y1 - r, r, Math.PI, 0, true);
    shape.lineTo(x1, y0 + r);
    shape.absarc(cx, y0 + r, r, 0, Math.PI, true);
    shape.closePath();
    return shape;
  }
  function buildBandShape() {
    var shape = new THREE.Shape();
    shape.moveTo(392, 296);
    shape.lineTo(928, 728);
    shape.lineTo(632, 728);
    shape.lineTo(96, 296);
    shape.closePath();
    return shape;
  }

  var SCALE = 256;
  var DEPTH = 90;

  function extrude(shape) {
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH, bevelEnabled: true, bevelThickness: 9, bevelSize: 7, bevelSegments: 3, curveSegments: 26
    });
    geo.translate(-512, -512, -DEPTH / 2);
    geo.scale(1 / SCALE, -1 / SCALE, 1 / SCALE);
    geo.computeVertexNormals();
    return geo;
  }
  function conv(x, y, z) { return new THREE.Vector3((x - 512) / SCALE, -(y - 512) / SCALE, z); }
  var FRONT_Z = (DEPTH / 2) / SCALE + 0.02;

  function mount(container, options) {
    options = options || {};
    var mode = options.mode === 'compact' ? 'compact' : 'hero';
    var onDone = options.onDone || function () {};

    return new Promise(function (resolve) {
      if (typeof THREE === 'undefined' || typeof gsap === 'undefined') {
        console.warn('[NextorLogo3D] Three.js/GSAP not loaded');
        resolve(null);
        return;
      }

      // ── DOM scaffold (scoped to this container only) ──
      container.innerHTML = '';
      container.style.position = container.style.position || 'relative';
      var glWrap = document.createElement('div');
      glWrap.style.cssText = 'position:relative;width:100%;height:100%;opacity:0;';
      var glCanvas = document.createElement('canvas');
      glCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
      var glow = document.createElement('div');
      glow.style.cssText = 'position:absolute;inset:-10%;border-radius:50%;background:radial-gradient(circle,rgba(248,193,90,.55) 0%,rgba(246,185,59,.15) 40%,rgba(246,185,59,0) 72%);filter:blur(10px);opacity:0;transform:scale(.6);z-index:0;pointer-events:none;';
      glWrap.appendChild(glow);
      glWrap.appendChild(glCanvas);
      container.appendChild(glWrap);

      var W = container.clientWidth || 200, H = container.clientHeight || 200;

      // ── scene / camera / renderer ──
      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(32, W / H, 0.1, 100);
      var CAM_REST = { x: 0, y: 0, z: 6.8 };
      camera.position.set(-0.8, 0.4, 10);

      var renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.92;
      renderer.setClearColor(0x000000, 0);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(W, H, false);

      // ── lighting: premium 3-point setup ──
      scene.add(new THREE.HemisphereLight(0xfff2d9, 0x0a0a12, 0.4));
      var key = new THREE.DirectionalLight(0xfff1d6, 1.3);
      key.position.set(2.4, 3.2, 3.6);
      key.castShadow = true;
      key.shadow.mapSize.set(mode === 'compact' ? 512 : 1024, mode === 'compact' ? 512 : 1024);
      key.shadow.camera.near = 1; key.shadow.camera.far = 12;
      key.shadow.camera.left = -3; key.shadow.camera.right = 3;
      key.shadow.camera.top = 3; key.shadow.camera.bottom = -3;
      key.shadow.bias = -0.0018; key.shadow.radius = 3;
      scene.add(key);
      var fill = new THREE.DirectionalLight(0x9fc2ff, 0.25);
      fill.position.set(-3, -1, 2);
      scene.add(fill);
      var rim = new THREE.DirectionalLight(0xffd9a0, 0.9);
      rim.position.set(-2, 2.6, -3);
      scene.add(rim);
      var pointGlow = new THREE.PointLight(0xff9d2e, 0.35, 6, 2);
      pointGlow.position.set(0, 0, 3.2);
      scene.add(pointGlow);

      // ── materials ──
      var bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0xE8901A, metalness: 0.5, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25,
        reflectivity: 0.5, side: THREE.DoubleSide, transparent: true,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
      });
      var sweepState = { pos: -3.0, width: 0.3, strength: 1.0 };
      bodyMat.onBeforeCompile = function (shader) {
        shader.uniforms.sweepPos = { value: sweepState.pos };
        shader.uniforms.sweepWidth = { value: sweepState.width };
        shader.uniforms.sweepStrength = { value: sweepState.strength };
        shader.vertexShader = 'varying float vSweepCoord;\n' + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nvSweepCoord = position.x * 0.5 + position.y * 0.85;');
        shader.fragmentShader = 'varying float vSweepCoord;\nuniform float sweepPos;\nuniform float sweepWidth;\nuniform float sweepStrength;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', [
          'float sweepDist = abs(vSweepCoord - sweepPos);',
          'float sweepBand = smoothstep(sweepWidth, 0.0, sweepDist);',
          'gl_FragColor.rgb += vec3(1.0, 0.97, 0.9) * sweepBand * sweepStrength;',
          '#include <dithering_fragment>'
        ].join('\n'));
        bodyMat.userData.shader = shader;
      };
      var glyphMat = new THREE.MeshPhysicalMaterial({
        color: 0xfff8ec, metalness: 0.08, roughness: 0.22, clearcoat: 0.7, clearcoatRoughness: 0.15,
        side: THREE.DoubleSide, transparent: true
      });

      // ── body meshes ──
      var leftPill = new THREE.Mesh(extrude(buildPillShape(96, 148, 392, 876)), bodyMat);
      var rightPill = new THREE.Mesh(extrude(buildPillShape(632, 148, 928, 876)), bodyMat);
      var band = new THREE.Mesh(extrude(buildBandShape()), bodyMat);
      [leftPill, rightPill, band].forEach(function (m) { m.castShadow = true; m.receiveShadow = false; });

      // ── glyph tubes ──
      var line1Pts = [
        [196, 452], [255, 458], [312, 476], [356, 508], [392, 552], [417, 600],
        [540 + 92 * Math.cos(165 * Math.PI / 180), 545 + 92 * Math.sin(165 * Math.PI / 180)]
      ].map(function (p) { return conv(p[0], p[1], FRONT_Z); });
      var line1Tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line1Pts), 40, 0.028, 10, false), glyphMat);

      var ring = new THREE.Mesh(new THREE.TorusGeometry(92 / SCALE, 0.028, 14, 64), glyphMat.clone());
      ring.position.copy(conv(540, 545, FRONT_Z));

      var line2Pts = [];
      (function () {
        var ang = -15 * Math.PI / 180;
        line2Pts.push([540 + 92 * Math.cos(ang), 545 + 92 * Math.sin(ang)]);
        line2Pts.push([690, 500], [760, 488], [822, 470]);
        var hx = 862, hy = 440, hr = 32;
        [205, 150, 95, 40, -10].forEach(function (a) {
          var rad = a * Math.PI / 180;
          line2Pts.push([hx + hr * Math.cos(rad), hy - hr * Math.sin(rad)]);
        });
      })();
      var line2Tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line2Pts.map(function (p) { return conv(p[0], p[1], FRONT_Z); })), 40, 0.028, 10, false), glyphMat.clone());

      var markGroup = new THREE.Group();
      markGroup.add(leftPill, rightPill, band, line1Tube, ring, line2Tube);
      scene.add(markGroup);

      var parts = { leftPill: leftPill, rightPill: rightPill, band: band };
      var basePos = {};
      Object.keys(parts).forEach(function (k) { basePos[k] = parts[k].position.clone(); });

      // ── الأرضية: ظل واقعي حقيقي (shadow map) + ظل تلامس ناعم ──
      var GROUND_Y = -1.62;
      function makeRadialTexture(inner, outer, size) {
        var c = document.createElement('canvas'); c.width = c.height = size;
        var ctx2 = c.getContext('2d');
        var g = ctx2.createRadialGradient(size / 2, size / 2, size * inner, size / 2, size / 2, size * outer);
        g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx2.fillStyle = g; ctx2.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(c);
      }
      var shadowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 1.8),
        new THREE.MeshBasicMaterial({ map: makeRadialTexture(0.05, 0.5, 128), transparent: true, depthWrite: false })
      );
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.set(0, GROUND_Y + 0.002, 0.1);
      shadowMesh.material.opacity = 0;
      scene.add(shadowMesh);

      // ⚡ الظل الحقيقي المطلوب: أرضية غير مرئية تستقبل ظل الإضاءة فعلياً
      var realShadowGround = new THREE.Mesh(
        new THREE.PlaneGeometry(8, 8),
        new THREE.ShadowMaterial({ opacity: 0.38, transparent: true })
      );
      realShadowGround.rotation.x = -Math.PI / 2;
      realShadowGround.position.set(0, GROUND_Y, 0);
      realShadowGround.receiveShadow = true;
      scene.add(realShadowGround);

      // ── wireframe build-up (Marvel-style: forms from lines, then solidifies) ──
      var wireMat = new THREE.LineBasicMaterial({ color: 0xffe2ab, transparent: true, opacity: 0 });
      function addWireframe(mesh) {
        var wf = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 25), wireMat.clone());
        mesh.add(wf);
        return wf;
      }
      var leftWire = addWireframe(leftPill), rightWire = addWireframe(rightPill), bandWire = addWireframe(band);

      // ── عناصر إضافية (بوضع hero فقط: جسيمات غبار + توهج عدسة) ──
      var dustPool = [], flareStreak = null, flareDots = [], flareGroup = null;
      if (mode === 'hero') {
        var dustGeo = new THREE.SphereGeometry(0.016, 6, 6);
        var dustMat0 = new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0 });
        for (var di = 0; di < 22; di++) {
          var dm = new THREE.Mesh(dustGeo, dustMat0.clone());
          scene.add(dm); dustPool.push(dm);
        }
        function makeFlareTexture(size, streak) {
          var c = document.createElement('canvas'); c.width = size; c.height = size;
          var ctx2 = c.getContext('2d');
          if (streak) {
            var g = ctx2.createLinearGradient(0, size / 2, size, size / 2);
            g.addColorStop(0, 'rgba(255,220,160,0)'); g.addColorStop(0.5, 'rgba(255,235,200,0.9)'); g.addColorStop(1, 'rgba(255,220,160,0)');
            ctx2.fillStyle = g; ctx2.fillRect(0, size * 0.46, size, size * 0.08);
          } else {
            var g2 = ctx2.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
            g2.addColorStop(0, 'rgba(255,240,210,0.95)'); g2.addColorStop(1, 'rgba(255,240,210,0)');
            ctx2.fillStyle = g2; ctx2.fillRect(0, 0, size, size);
          }
          return new THREE.CanvasTexture(c);
        }
        flareGroup = new THREE.Group();
        flareStreak = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeFlareTexture(256, true), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
        flareStreak.scale.set(4.2, 0.5, 1);
        flareGroup.add(flareStreak);
        var flareDotTex = makeFlareTexture(256, false);
        [0.5, -0.9, 1.3, -1.6].forEach(function (t) {
          var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareDotTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
          var sc = 0.16 + Math.random() * 0.16;
          s.scale.set(sc, sc, 1); s.position.set(t * 0.75, t * 0.28, -0.3);
          flareGroup.add(s); flareDots.push(s);
        });
        scene.add(flareGroup);
      }

      // ── render loop (بدون معالجة لاحقة — بساطة وأداء عالٍ لكل الأوضاع) ──
      var raf = null, destroyed = false;
      function renderLoop() {
        if (destroyed) return;
        var t = performance.now() / 1000;
        rim.position.x = -2 + Math.cos(t * 0.25) * 1.2;
        rim.position.z = -3 + Math.sin(t * 0.25) * 1.2;
        key.position.x = 2.4 + Math.sin(t * 0.18) * 0.35;
        key.position.y = 3.2 + Math.cos(t * 0.14) * 0.25;
        if (bodyMat.userData.shader) bodyMat.userData.shader.uniforms.sweepPos.value = sweepState.pos;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(renderLoop);
      }

      gsap.to(sweepState, { pos: 3.2, duration: 1.9, ease: 'power1.inOut', repeat: -1, repeatDelay: mode === 'compact' ? 3.6 : 2.6 });

      var idleTweens = [];
      function stopIdleLife() { idleTweens.forEach(function (tw) { tw.kill(); }); idleTweens = []; }
      function startIdleLife() {
        stopIdleLife();
        var rotDur = mode === 'compact' ? 14 : 7.5;
        idleTweens.push(gsap.to(markGroup.rotation, { y: '+=' + (Math.PI * 2), duration: rotDur, ease: 'sine.inOut', repeat: -1 }));
        idleTweens.push(gsap.to(markGroup.position, { y: 0.05, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
        idleTweens.push(gsap.to(glow, { opacity: 0.6, scale: 1.05, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
      }

      function buildTimeline() {
        var tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
        stopIdleLife();

        [line1Tube, line2Tube].forEach(function (m) { tl.set(m.scale, { x: 0.001, y: 0.001, z: 0.001 }); tl.set(m.material, { opacity: 1 }); tl.set(m.position, { z: 0 }); });
        tl.set(ring.scale, { x: 0.001, y: 0.001, z: 0.001 }); tl.set(ring.material, { opacity: 1 }); tl.set(ring.position, { z: FRONT_Z }); tl.set(ring.rotation, { x: 0, y: 0, z: 0 });
        tl.set(markGroup.position, { x: 0, y: 0, z: 0 });
        tl.set(markGroup.scale, { x: 0.001, y: 0.001, z: 0.001 });
        tl.set(markGroup.rotation, { y: -Math.PI * 0.7 });
        tl.set(leftPill.position, { x: basePos.leftPill.x - 1.6, y: basePos.leftPill.y + 0.9, z: basePos.leftPill.z - 1.4 });
        tl.set(rightPill.position, { x: basePos.rightPill.x + 1.6, y: basePos.rightPill.y - 0.9, z: basePos.rightPill.z - 1.4 });
        tl.set(band.position, { x: basePos.band.x, y: basePos.band.y - 1.3, z: basePos.band.z + 1.6 });
        tl.set(camera.position, { x: -0.8, y: 0.4, z: 10 });
        tl.set(bodyMat, { opacity: 0 });
        tl.set([leftWire.material, rightWire.material, bandWire.material], { opacity: 0 });
        tl.set(shadowMesh.material, { opacity: 0 });
        if (mode === 'hero') {
          tl.set(dustPool.map(function (d) { return d.material; }), { opacity: 0 });
          tl.set(flareStreak.material, { opacity: 0 });
          tl.set(flareDots.map(function (s) { return s.material; }), { opacity: 0 });
        }

        // المشهد 1 — الظهور
        tl.to(glWrap, { opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.05);
        tl.to(glow, { opacity: 1, scale: 1, duration: 1.0, ease: 'power2.out' }, 0.25);
        tl.to(camera.position, { x: CAM_REST.x, y: CAM_REST.y, z: CAM_REST.z, duration: 2.0, ease: 'power3.out' }, 0.1);

        // المشهد 2 — التجميع (سلكي ثم يتصلّب معدنياً)
        tl.to([leftWire.material, rightWire.material, bandWire.material], { opacity: 0.85, duration: 0.25, ease: 'power1.out' }, 0.35);
        tl.to(bodyMat, { opacity: 1, duration: 0.5, ease: 'power2.out' }, 0.55);
        tl.to([leftWire.material, rightWire.material, bandWire.material], { opacity: 0, duration: 0.5, ease: 'power1.in' }, 0.62);
        tl.to(markGroup.scale, { x: 1, y: 1, z: 1, duration: 1.0, ease: 'expo.out' }, 0.35);
        tl.to(markGroup.rotation, { y: 0, duration: 1.1, ease: 'expo.out' }, 0.35);
        tl.to(leftPill.position, { x: basePos.leftPill.x, y: basePos.leftPill.y, z: basePos.leftPill.z, duration: 0.9, ease: 'expo.out' }, 0.4);
        tl.to(rightPill.position, { x: basePos.rightPill.x, y: basePos.rightPill.y, z: basePos.rightPill.z, duration: 0.9, ease: 'expo.out' }, 0.46);
        tl.to(band.position, { x: basePos.band.x, y: basePos.band.y, z: basePos.band.z, duration: 0.85, ease: 'expo.out' }, 0.62);
        tl.to(shadowMesh.material, { opacity: mode === 'compact' ? 0.7 : 1, duration: 0.9, ease: 'power2.out' }, 0.5);

        // المشهد 3 — أجزاء الرمز الداخلي
        var glyphT = 1.4;
        tl.to(line1Tube.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'back.out(1.8)' }, glyphT);
        tl.to(ring.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(1.9)' }, glyphT + 0.28);
        tl.to(ring.rotation, { z: '+=' + (Math.PI * 0.6), duration: 0.4, ease: 'expo.out' }, glyphT + 0.28);
        tl.to(line2Tube.scale, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'back.out(1.8)' }, glyphT + 0.54);

        // المشهد 4 — الأثر (فقط بوضع hero: غبار + توهج عدسة)
        var impactT = glyphT + 0.9;
        tl.to(markGroup.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 0.15, ease: 'power2.out' }, impactT);
        tl.to(markGroup.scale, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'expo.out' }, impactT + 0.15);
        tl.to(glow, { opacity: 0.9, scale: 1.2, duration: 0.4, ease: 'power2.out' }, impactT);
        tl.to(glow, { opacity: 0.6, scale: 1, duration: 0.7, ease: 'power2.inOut' }, impactT + 0.4);
        tl.to(pointGlow, { intensity: 0.85, duration: 0.25, ease: 'power2.out' }, impactT);
        tl.to(pointGlow, { intensity: 0.35, duration: 0.6, ease: 'power2.inOut' }, impactT + 0.25);

        if (mode === 'hero') {
          tl.to(flareStreak.material, { opacity: 0.8, duration: 0.12, ease: 'power1.out' }, impactT);
          tl.to(flareStreak.material, { opacity: 0, duration: 0.55, ease: 'power2.in' }, impactT + 0.12);
          flareDots.forEach(function (s, idx) {
            tl.to(s.material, { opacity: 0.7, duration: 0.1, ease: 'power1.out' }, impactT + idx * 0.03);
            tl.to(s.material, { opacity: 0, duration: 0.5, ease: 'power2.in' }, impactT + 0.15 + idx * 0.03);
          });
          dustPool.forEach(function (d) {
            var theta = Math.random() * Math.PI * 2, phi = Math.acos(2 * Math.random() - 1);
            var dist = 0.5 + Math.random() * 0.9;
            var dx = Math.sin(phi) * Math.cos(theta) * dist, dy = Math.sin(phi) * Math.sin(theta) * dist, dz = Math.cos(phi) * dist;
            tl.set(d.position, { x: 0, y: 0, z: FRONT_Z }, impactT - 0.01);
            tl.set(d.material, { opacity: 0.9 }, impactT + Math.random() * 0.06);
            tl.to(d.position, { x: dx, y: dy, z: FRONT_Z + dz, duration: 0.7 + Math.random() * 0.3, ease: 'power2.out' }, impactT + 0.02);
            tl.to(d.material, { opacity: 0, duration: 0.6 + Math.random() * 0.3, ease: 'power1.in' }, impactT + 0.25);
          });
        }

        // المشهد 5 — استقرار دائم (بدون اختفاء — يبقى العلامة حاضرة بهدوء)
        var idleStart = impactT + (mode === 'hero' ? 0.6 : 0.4);
        tl.call(startIdleLife, [], idleStart);
        tl.call(function () { onDone(); }, [], idleStart + 0.1);

        return tl;
      }

      function resize() {
        var w = container.clientWidth, h = container.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      window.addEventListener('resize', resize);

      renderLoop();
      var master = buildTimeline();

      resolve({
        replay: function () { master.restart(); },
        destroy: function () {
          destroyed = true;
          if (raf) cancelAnimationFrame(raf);
          stopIdleLife();
          master.kill();
          window.removeEventListener('resize', resize);
          renderer.dispose();
          container.innerHTML = '';
        }
      });
    });
  }

  global.NextorLogo3D = { mount: mount };
})(window);
