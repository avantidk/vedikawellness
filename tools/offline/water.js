/* Offline Water deck: live sea and rain behind the slides, and its interactive slides.
   Loaded after slides-extra.js by tools/build-offline.mjs. */
(function () {
    'use strict';
    const X = window.VW_EXTRA, W = window.VWW, T = (hi, en) => currentLang === 'hi' ? hi : en, L = o => (o && (o[currentLang] || o.en)) || '';
    const S = type => slidesData.find(s => s.type === type), $ = id => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const put = (id, h) => { const e = $(id); if (e) e.innerHTML = h; }, one = n => (Math.round(n * 10) / 10).toFixed(1);
    const head = s => `<div class="mb-4 anim-item wt-head"><h2 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold anim-text-shimmer mb-1">${L(s.title)}</h2>${s.subtitle ? `<p class="text-sm sm:text-lg lg:text-xl font-semibold wt-sub">${L(s.subtitle)}</p>` : ''}</div>`;
    const sim = (name, p) => `<div class="sim3 sim-${name}" data-sim="${name}" data-p='${JSON.stringify(p)}'><p class="wt-no3d">💧</p></div>`;
    const setSim = (sel, p) => { const e = document.querySelector(sel + ' [data-sim]'); if (e) e.dataset.p = JSON.stringify(p); };
    const cv = (name, w, h, alt) => `<div class="wt-stage" style="--ar:${w}/${h}"><canvas data-wt="${name}" data-w="${w}" data-h="${h}" role="img" aria-label="${alt}"></canvas></div>`;
    const src = s => s.source ? `<p class="sg-source muted-text">📚 ${T('स्रोत', 'Source')}: ${L(s.source)}</p>` : '';
    const foot = s => s.foot ? `<p class="sg-source muted-text">ℹ️ ${L(s.foot)}</p>` : '';
    const act = (fn, ...a) => `data-action="VWW.${fn}"${a.length ? ` data-args='${JSON.stringify(a)}'` : ''}`;

    /* ================= live sea (WebGL) ================= */
    const FS = `precision highp float; uniform vec2 uR; uniform float uT,uRain,uGold,uDeep;
    float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float sea(vec2 p,int n){ float a=1.,f=1.,s=0.,w=0.,g=0.,sp=1.15; for(int i=0;i<14;i++){ if(i>=n) break; vec2 d=vec2(sin(g),cos(g)); float x=dot(d,p)*f+uT*sp, e=exp(sin(x)-1.); p-=d*e*cos(x)*a*.34; s+=e*a; w+=a; a*=.79; f*=1.19; sp*=1.065; g+=2.399+.31*float(i); } return s/w; }
    vec3 sky(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.93,.985,1.),vec3(.50,.80,.96),pow(y,.55));
      c=mix(c,mix(vec3(.38,.78,.90),vec3(.01,.16,.36),pow(y,.42)),uDeep); c=mix(c,mix(vec3(1.,.66,.36),vec3(.20,.13,.42),pow(y,.45)),uGold); c=mix(c,mix(vec3(.80,.87,.91),vec3(.55,.68,.77),pow(y,.6)),uRain*.9);
      vec3 sd=normalize(vec3(.28,mix(.42,.13,max(uGold,uDeep)),1.)); float s=max(dot(d,sd),0.); vec3 sc=mix(vec3(1.,.97,.86),vec3(1.,.72,.38),uGold); c+=sc*(pow(s,2600.)*4.+pow(s,24.)*.28)*(1.-uRain*.92); return c; }
    vec2 ring(vec2 p,float k){ vec2 c=floor(p),r=vec2(0.); for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 o=vec2(float(i),float(j)),q=c+o; float a=h1(q+k),t=uT*(1.1+a*.5)+a*9.,n=floor(t),u=fract(t); vec2 v=q+vec2(h1(q+n+k),h1(q.yx+n*1.7+k))-p; float d=length(v)+1e-4; r+=v/d*sin(38.*(d-u*.85))*exp(-pow((d-u*.85)*9.,2.))*(1.-u); } return r; }
    float streak(vec2 uv,float k,float sp){ uv.x+=uv.y*.13; uv*=vec2(34.*k,1.7*k); float c=floor(uv.x),a=h1(vec2(c,k)); uv.y+=uT*sp*(1.+a*.5)+a*17.; float r=floor(uv.y),b=h1(vec2(c,r+k)); vec2 f=fract(uv); return step(.62,b)*smoothstep(.16,.0,abs(f.x-.5))*smoothstep(0.,.25,f.y)*smoothstep(.72,.3,f.y); }
    void main(){ vec2 uv=gl_FragCoord.xy/uR, p=(gl_FragCoord.xy-.5*uR)/uR.y; float hz=mix(.10,.02,uDeep); vec3 rd=normalize(vec3(p.x,p.y-hz+.012*sin(uT*.35),1.25)); vec3 c;
     if(rd.y>=-.002) c=sky(rd); else {
      vec3 ro=vec3(uT*.12,1.75,uT*.32); float t0=(ro.y-1.)/-rd.y, t1=ro.y/-rd.y, t=t0, dt=(t1-t0)/16.; for(int i=0;i<16;i++){ vec3 q=ro+rd*t; if(q.y<sea(q.xz*.9,7)) break; t+=dt; } for(int i=0;i<5;i++){ dt*=.5; vec3 q=ro+rd*t; t+=q.y<sea(q.xz*.9,7)?-dt:dt; }
      vec3 q=ro+rd*t; float e=.012+t*.0016; vec2 x=q.xz*.9; float h=sea(x,13); vec3 n=normalize(vec3(h-sea(x+vec2(e,0.),13),e*1.05,h-sea(x+vec2(0.,e),13)));
      if(uRain>.01) n=normalize(n+vec3(ring(q.xz*1.5,1.),0.).xzy*.42*uRain*smoothstep(16.,2.,t)+vec3(ring(q.xz*2.7,7.),0.).xzy*.25*uRain*smoothstep(10.,1.,t));
      n=normalize(mix(n,vec3(0.,1.,0.),.78*min(1.,sqrt(t*.011)*1.1)));
      float fr=.03+.97*pow(1.-max(dot(n,-rd),0.),5.); vec3 r=reflect(rd,n); r.y=abs(r.y);
      vec3 deep=mix(vec3(.0,.27,.45),vec3(.0,.10,.24),uDeep), lit=mix(vec3(.02,.60,.68),vec3(.02,.42,.58),uDeep); deep=mix(deep,vec3(.10,.10,.27),uGold*.8); lit=mix(lit,vec3(.55,.30,.38),uGold*.6); deep=mix(deep,vec3(.10,.25,.34),uRain*.7); lit=mix(lit,vec3(.25,.48,.56),uRain*.7);
      vec3 w=deep+(lit-deep)*smoothstep(.15,.85,h)*(.55+.45*n.y); c=mix(w,sky(r),clamp(fr,0.,1.)); c+=vec3(.9,1.,1.)*smoothstep(.70,.93,h)*.22*smoothstep(26.,3.,t); c=mix(c,sky(vec3(rd.x,.004,rd.z)),smoothstep(14.,120.,t)*.85); }
     if(uRain>.01){ float s=streak(uv*vec2(uR.x/uR.y,1.),1.,5.)*.34+streak(uv*vec2(uR.x/uR.y,1.)+3.,1.7,7.)*.24+streak(uv*vec2(uR.x/uR.y,1.)+7.,2.8,9.)*.16; c=mix(c,vec3(.94,.98,1.),s*uRain); c*=1.-.10*uRain; }
     c=c/(1.+max(c-1.,0.)); gl_FragColor=vec4(pow(c,vec3(.96)),1.); }`;
    const sea = { want: [0, 0, 0], now: [0, 0, 0] };
    (function () {
        const c = document.createElement('canvas'); c.id = 'wt-sea'; c.className = 'motion-canvas'; $('animated-bg-layer').prepend(c);
        const g = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!g) { c.remove(); document.body.classList.add('no-sea'); return; }
        const mk = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
        const P = g.createProgram(); g.attachShader(P, mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(P, mk(g.FRAGMENT_SHADER, FS)); g.linkProgram(P);
        if (!g.getProgramParameter(P, g.LINK_STATUS)) { c.remove(); document.body.classList.add('no-sea'); return; }
        g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'a'); const al = g.getAttribLocation(P, 'a'); g.enableVertexAttribArray(al); g.vertexAttribPointer(al, 2, g.FLOAT, false, 0, 0);
        const u = {}; ['uR', 'uT', 'uRain', 'uGold', 'uDeep'].forEach(k => u[k] = g.getUniformLocation(P, k));
        let width = 960, last = 0, t = 20, slow = 33;
        /* picture size follows the speed of the computer, so old laptops stay smooth */
        const frame = now => {
            requestAnimationFrame(frame); const on = /bg-anim-(sea|rain)/.test(document.body.className); c.style.display = on ? '' : 'none'; if (!on || document.hidden || now - last < 30) return;
            const gap = Math.min(now - last, 400); last = now; slow = slow * .93 + gap * .07; if (slow > 55 && width > 440) { width = Math.max(440, Math.round(width * .8)); slow = 36; }
            const a = innerWidth / innerHeight, w = Math.min(width, innerWidth), h = Math.round(w / a); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; g.viewport(0, 0, w, h); }
            if (!calm) t += Math.min(gap, 100) / 1000 * bgFxSpeed; const want = [document.body.classList.contains('bg-anim-rain') ? 1 : sea.want[0], sea.want[1], sea.want[2]]; sea.now = sea.now.map((v, i) => v + (want[i] - v) * Math.min(1, gap / 450));
            g.uniform2f(u.uR, w, h); g.uniform1f(u.uT, t); g.uniform1f(u.uRain, sea.now[0]); g.uniform1f(u.uGold, sea.now[1]); g.uniform1f(u.uDeep, sea.now[2]); g.drawArrays(g.TRIANGLES, 0, 3);
        }; requestAnimationFrame(frame);
    })();
    ALL_ANIMS.push('bg-anim-sea', 'bg-anim-rain');

    /* ================= 2D drawing helpers ================= */
    const DRAW = {}; let loopOn = false, t0 = 0;
    function run(now) {
        const list = document.querySelectorAll('#slide-content canvas[data-wt]'); if (!list.length) { loopOn = false; return; }
        const dt = Math.min(.1, (now - t0) / 1000 || .016); t0 = now;
        list.forEach(c => { const w = +c.dataset.w, h = +c.dataset.h, r = c.getBoundingClientRect(), k = Math.min(r.width * Math.min(devicePixelRatio || 1, 2), 1700), cw = Math.round(k), ch = Math.round(k * h / w); if (cw < 8) return; if (c.width !== cw) { c.width = cw; c.height = ch; } const x = c.getContext('2d'); x.setTransform(cw / w, 0, 0, cw / w, 0, 0); x.clearRect(0, 0, w, h); DRAW[c.dataset.wt](x, now / 1000, dt, w, h); });
        requestAnimationFrame(run);
    }
    const start = () => { if (!loopOn && document.querySelector('#slide-content canvas[data-wt]')) { loopOn = true; t0 = performance.now(); requestAnimationFrame(run); } };
    /* water body between x0..x1, surface at y */
    function water(x, t, x0, x1, y, yb, amp = 7) {
        const path = (o, a, f, s) => { x.beginPath(); x.moveTo(x0, yb); for (let i = x0; i <= x1; i += 6) x.lineTo(i, y + o + Math.sin(i * f + t * s) * a + Math.sin(i * f * 2.3 - t * s * 1.4) * a * .4); x.lineTo(x1, yb); x.closePath(); };
        path(-4, amp, .017, 2.1); x.fillStyle = 'rgba(125,211,252,.55)'; x.fill(); path(0, amp, .021, -2.6); const g = x.createLinearGradient(0, y, 0, yb); g.addColorStop(0, '#38bdf8'); g.addColorStop(.35, '#0284c7'); g.addColorStop(1, '#0c4a8a'); x.fillStyle = g; x.fill();
        x.save(); path(0, amp, .021, -2.6); x.clip(); x.globalAlpha = .22; x.strokeStyle = '#e0f7ff'; x.lineWidth = 3; for (let k = 0; k < 7; k++) { x.beginPath(); for (let i = x0; i <= x1; i += 12) { const yy = y + 24 + k * 44 + Math.sin(i * .03 + k * 2 + t * 1.2) * 9 + Math.sin(i * .011 - t + k) * 12; i === x0 ? x.moveTo(i, yy) : x.lineTo(i, yy); } x.stroke(); }
        x.globalAlpha = .6; for (let k = 0; k < 16; k++) { const u = (t * (.1 + rnd(k) * .12) + rnd(k + 9)) % 1, bx = x0 + (x1 - x0) * (.08 + .84 * rnd(k + 3)) + Math.sin(t * 2 + k) * 6, by = yb - (yb - y) * u; x.beginPath(); x.arc(bx, by, 2 + rnd(k + 5) * 5, 0, TAU); x.stroke(); } x.restore();
    }
    const drop = (x, cx, cy, r, a = 1) => { x.save(); x.globalAlpha = a; x.translate(cx, cy); const g = x.createRadialGradient(-r * .3, -r * .1, r * .1, 0, 0, r * 1.3); g.addColorStop(0, '#e0f7ff'); g.addColorStop(.35, '#38bdf8'); g.addColorStop(1, '#0369a1'); x.fillStyle = g; x.beginPath(); x.moveTo(0, -r * 1.6); x.bezierCurveTo(r * .5, -r * .8, r, -r * .3, r, r * .25); x.arc(0, r * .25, r, 0, Math.PI); x.bezierCurveTo(-r, -r * .3, -r * .5, -r * .8, 0, -r * 1.6); x.fill(); x.restore(); };
    const txt = (x, s, cx, cy, size, c = '#fff', al = 'center', wt = 800) => { x.font = `${wt} ${size}px Poppins,"Noto Sans Devanagari",sans-serif`; x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, cx, cy); };
    const pill = (x, s, cx, cy, size, bg, c = '#fff') => { x.font = `800 ${size}px Poppins,"Noto Sans Devanagari",sans-serif`; const w = x.measureText(s).width + size * 1.3, h = size * 1.75; x.fillStyle = bg; x.beginPath(); x.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); x.fill(); txt(x, s, cx, cy + 1, size, c); };
    const glassBox = (x, x0, y0, w, h, r) => { x.lineWidth = 6; x.strokeStyle = 'rgba(224,247,255,.9)'; x.beginPath(); x.roundRect(x0, y0, w, h, r); x.stroke(); x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.roundRect(x0 + 16, y0 + 22, 15, h - 60, 9); x.fill(); };

    /* ================= cover, thanks ================= */
    const falling = `<div class="wt-drops" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--i:${i};left:${(i * 6.3 + 2) % 100}%"></i>`).join('')}</div>`;
    X['topic-cover'] = s => `<div class="tc wt-cover">${falling}<div class="tc-in"><p class="tc-k">${L(s.kicker)}</p><h2 class="tc-t"><span class="tc-a wt-liquid">${L(s.title)}</span><span class="tc-b">${L(s.subtitle)}</span></h2>
        <div class="wt-lines">${s.lines.map((l, i) => `<p style="--i:${i}">${L(l)}</p>`).join('')}</div>
        <div class="wt-topics">${s.topics.map((p, i) => `<span style="--i:${i}">${p.emoji} ${L(p.label)}</span>`).join('')}</div></div></div>`;
    X.thanks = s => `<div class="tc tc-end wt-cover">${falling}<div class="tc-in"><h2 class="tc-t"><span class="tc-a">${L(s.title)}</span></h2><p class="tc-l">${L(s.line)}</p>
        <div class="tc-p">${s.points.map((p, i) => `<p style="--i:${i}"><span>${p.emoji}</span>${L(p.text)}</p>`).join('')}</div><p class="tc-q">${L(s.closing)}</p></div></div>`;

    /* ================= poll ================= */
    const votes = [0, 0];
    X['wt-poll'] = s => `${head(s)}<div class="wt-poll anim-item anim-delay-1">${s.options.map((o, i) => `<button ${act('wtVote', i)} class="wt-vote"><i class="wt-lq" id="wt-v${i}" style="--w:${votes[i] ? 12 + 80 * votes[i] / Math.max(...votes) : 6}"></i><span class="wt-ve">${o.emoji}</span><b>${L(o.label)}</b><em id="wt-n${i}">${votes[i]}</em></button>`).join('')}</div>`;
    W.wtVote = i => { votes[i]++; const m = Math.max(...votes); votes.forEach((v, k) => { $('wt-v' + k).style.setProperty('--w', v ? 12 + 80 * v / m : 6); put('wt-n' + k, v); }); };

    /* ================= liquid gauges: body parts and food ================= */
    const open = {};
    const gauges = (s, k) => `<div class="wt-gs wt-gs-${k}">${s.items.map((o, i) => { const on = open[k + i]; return `<button ${act('wtFill', k, i)} class="wt-g ${on ? 'on' : ''}" id="wt-g-${k}${i}" style="--w:${o.w}"><span class="wt-orb"><i class="wt-lq"></i><em>${o.emoji}</em></span><b>${on ? o.w + '%' : '?'}</b><small>${L(o.title).replace(/:.*$/, '')}</small></button>`; }).join('')}</div>`;
    W.wtFill = (k, i) => { const s = S('wt-' + k), e = $('wt-g-' + k + i), b = e.querySelector('b'); if (open[k + i]) { delete open[k + i]; e.classList.remove('on'); b.textContent = '?'; return; } open[k + i] = 1; e.classList.add('on'); const to = s.items[i].w, a = performance.now(); (function f(n) { if (!open[k + i]) return; const u = calm ? 1 : clamp((n - a) / 1300); b.textContent = Math.round(to * (1 - (1 - u) ** 3)) + '%'; if (u < 1) requestAnimationFrame(f); })(a); };
    let who = 0;
    const bodyBtns = s => s.people.map((p, i) => `<button ${act('wtWho', i)} class="${who === i ? 'on' : ''}">${L(p.label)}</button>`).join('');
    X['wt-body'] = s => `${head(s)}<div class="wt-2"><div class="wt-dark anim-item" id="wt-body">${sim('wbody', { w: s.people[who].w, fem: who })}<p class="wt-big" id="wt-pct">${s.people[who].w}%<small>${T('पानी', 'water')}</small></p><div class="wt-tabs" id="wt-who">${bodyBtns(s)}</div></div><div class="anim-item anim-delay-1">${gauges(s, 'body')}</div></div>${src(s)}`;
    W.wtWho = i => { who = i; const s = S('wt-body'), p = s.people[i]; setSim('#wt-body', { w: p.w, fem: i }); put('wt-pct', `${p.w}%<small>${T('पानी', 'water')}</small>`); put('wt-who', bodyBtns(s)); };
    X['wt-food'] = s => `${head(s)}<div class="anim-item anim-delay-1">${gauges(s, 'food')}</div><p class="wt-take">💡 ${L(s.takeaway)}</p>${src(s)}`;

    /* ================= the daily leak ================= */
    const lk = { h: 0, run: false, hot: false, work: false, inn: 0, out: [0, 0, 0, 0], lv: 0, pour: 0 };
    const rate = () => [1.5, .45 + (lk.hot ? 1 : 0) + (lk.work ? .7 : 0), .35, .2], sum = a => a.reduce((x, y) => x + y, 0);
    const leakInfo = s => { const o = sum(lk.out), net = o - lk.inn, full = lk.h >= 24; return `<div class="wt-outs">${s.outs.map((x, i) => `<p><span>${x.emoji}</span>${L(x.label)}<b>${one(lk.out[i])} L</b></p>`).join('')}</div>
        <div class="wt-sum"><p>${T('निकला', 'Went out')}<b class="bad">${one(o)} L</b></p><p>${T('पिया', 'Drank')}<b class="good">${one(lk.inn)} L</b></p></div>
        <p class="wt-say ${net > .3 ? 'bad' : 'good'}">${o < .05 ? '👇 ' + T('“दिन चलाएँ” दबाएँ', 'Press “Run the day”') : net > .3 ? `⚠️ ${T('कमी', 'Short by')} ${one(net)} L = ${Math.round(net * 4)} ${T('गिलास', 'glasses')}` : '✅ ' + (full ? T('वाह! टंकी फिर भर गई', 'Well done! Tank refilled') : T('बराबर चल रहा है', 'Keeping up'))}</p>`; };
    const leakBtns = () => `<button ${act('wtDay')} class="go">${lk.run ? '⏸ ' + T('रोकें', 'Pause') : lk.h >= 24 ? '↻ ' + T('फिर से', 'Again') : '▶ ' + T('दिन चलाएँ', 'Run the day')}</button><button ${act('wtDrink')} class="blue">🥛 + 1 ${T('गिलास (250 ml)', 'glass (250 ml)')}</button><button ${act('wtHot')} class="${lk.hot ? 'on' : ''}">☀️ ${T('गर्म दिन', 'Hot day')}</button><button ${act('wtWork')} class="${lk.work ? 'on' : ''}">🏋️ ${T('कसरत', 'Workout')}</button>`;
    X['wt-leak'] = s => `${head(s)}<div class="wt-2 wide"><div class="anim-item">${cv('leak', 860, 560, T('पानी की टंकी जिससे दिन भर पानी निकलता है', 'A tank that leaks through the day'))}</div><div class="wt-panel anim-item anim-delay-1"><div id="wt-li">${leakInfo(s)}</div><div class="wt-btns" id="wt-lb">${leakBtns()}</div><p class="wt-note">🔁 ${L(s.note)}</p></div></div>${foot(s)}`;
    const leakUI = () => { const s = S('wt-leak'); put('wt-li', leakInfo(s)); put('wt-lb', leakBtns()); };
    W.wtDay = () => { if (lk.h >= 24) Object.assign(lk, { h: 0, inn: 0, out: [0, 0, 0, 0], run: true }); else lk.run = !lk.run; leakUI(); };
    W.wtDrink = () => { lk.inn += .25; lk.pour = 1; leakUI(); }; W.wtHot = () => { lk.hot = !lk.hot; leakUI(); }; W.wtWork = () => { lk.work = !lk.work; leakUI(); };
    let leakT = 0;
    DRAW.leak = (x, t, dt) => {
        if (lk.run) { const dh = Math.min(dt * 24 / 16, 24 - lk.h); lk.h += dh; rate().forEach((r, i) => lk.out[i] += r * dh / 24); if (lk.h >= 23.999) { lk.h = 24; lk.run = false; leakUI(); } else if (t - leakT > .2) { leakT = t; put('wt-li', leakInfo(S('wt-leak'))); } }
        const want = clamp(.9 - (sum(lk.out) - lk.inn) / 5, .08, .97); lk.lv += (want - lk.lv) * Math.min(1, dt * 3); lk.pour = Math.max(0, lk.pour - dt * 1.1);
        const X0 = 280, X1 = 580, top = 90, bot = 500, y = bot - (bot - top) * lk.lv, sn = lk.h / 24, day = Math.sin(sn * Math.PI);
        /* sun moves over the day */
        const sx = 70 + sn * 720, sy = 62 - day * 18; x.fillStyle = `rgba(253,224,71,${.25 + .5 * day})`; x.beginPath(); x.arc(sx, sy, 34 + Math.sin(t * 3) * 2, 0, TAU); x.fill(); x.fillStyle = '#fde047'; x.beginPath(); x.arc(sx, sy, 23, 0, TAU); x.fill();
        x.save(); x.beginPath(); x.roundRect(X0, top, X1 - X0, bot - top, 46); x.clip(); x.fillStyle = 'rgba(186,230,253,.12)'; x.fillRect(X0, top, 400, 500); water(x, t, X0, X1, y, bot, lk.pour > 0 ? 13 : 7); x.restore();
        if (lk.pour > .15) { x.fillStyle = '#7dd3fc'; x.beginPath(); x.roundRect(420 + Math.sin(t * 20) * 1.5, 20, 20, y - 20, 9); x.fill(); for (let i = 0; i < 9; i++) drop(x, 430 + Math.cos(i) * 50 * (1 - lk.pour), y - 20 * rnd(i) - 40 * Math.sin(lk.pour * 3) * rnd(i + 4), 5, .9); }
        glassBox(x, X0, top, X1 - X0, bot - top, 46);
        const r = rate(), sp = [[1, 400, 0], [-1, 300, 1], [-1, 190, 2], [1, 250, 3]], s = S('wt-leak');
        sp.forEach(([d, sy2, i]) => { const px = d > 0 ? X1 : X0, k = lk.run ? 1 : .18; x.fillStyle = '#94a3b8'; x.beginPath(); x.roundRect(d > 0 ? px - 2 : px - 38, sy2 - 15, 40, 30, 7); x.fill(); x.fillStyle = '#cbd5e1'; x.beginPath(); x.roundRect(d > 0 ? px + 30 : px - 46, sy2 - 20, 16, 40, 5); x.fill();
            const n = Math.round(6 + r[i] * 16); for (let j = 0; j < n; j++) { const u = (t * .95 + j / n + rnd(j + i * 9) * .05) % 1; if (j / n > k) continue; const gx = px + d * (44 + u * 130), gy = i === 2 ? sy2 - 30 * u + Math.sin(u * 9 + j) * 8 : sy2 + u * u * 190; if (i === 2) { x.fillStyle = `rgba(224,242,254,${.55 * (1 - u)})`; x.beginPath(); x.arc(gx, gy, 6 + u * 20, 0, TAU); x.fill(); } else drop(x, gx, gy, 4 + Math.min(r[i], 1.6) * 3.2, 1 - u * .5); }
            pill(x, `${s.outs[i].emoji} ${L(s.outs[i].label)}`, d > 0 ? 725 : 135, sy2 - (i === 2 ? 52 : 42), 19, i === 1 && (lk.hot || lk.work) ? '#dc2626' : 'rgba(3,37,65,.85)'); });
        const hr = Math.floor(lk.h + 6) % 24; pill(x, `🕐 ${String(hr % 12 || 12)} ${hr < 12 ? 'AM' : 'PM'}`, 430, 532, 22, '#0f766e');
    };

    /* ================= what water does ================= */
    let job = 0, wet = true;
    const jobStage = () => job === 0 ? sim('wbody', { w: 60, hot: 1 }) : job === 1 ? sim('vessel', { g: 90 }) + `<p class="wt-cap">${T('खून बहता रहता है: पानी ही सड़क है', 'Blood on the move: water is the road')}</p>` : cv('fibre', 860, 470, T('आँत में फाइबर', 'Fibre in the gut')) + `<div class="wt-tabs"><button ${act('wtWet', 1)} class="${wet ? 'on' : ''}">💧 ${T('पानी के साथ', 'With water')}</button><button ${act('wtWet', 0)} class="${wet ? '' : 'on bad'}">🏜️ ${T('पानी के बिना', 'Without water')}</button></div>`;
    const jobList = s => s.jobs.map((j, i) => `<button ${act('wtJob', i)} class="wt-job ${job === i ? 'on' : ''}"><span>${j.emoji}</span><div><b>${L(j.title)}</b><p>${L(j.text)}</p></div></button>`).join('');
    X['wt-jobs'] = s => `${head(s)}<div class="wt-2 wide"><div class="wt-dark wt-jobst j${job}" id="wt-js">${jobStage()}</div><div class="wt-jl anim-item anim-delay-1" id="wt-jl">${jobList(s)}</div></div>`;
    W.wtJob = i => { job = i; $('wt-js').className = 'wt-dark wt-jobst j' + i; put('wt-js', jobStage()); put('wt-jl', jobList(S('wt-jobs'))); start(); }; W.wtWet = v => { wet = !!v; W.wtJob(2); };
    let fs = 1, fx = 0;
    DRAW.fibre = (x, t, dt, w, h) => {
        fs += ((wet ? 1 : 0) - fs) * Math.min(1, dt * 2); fx += dt * (8 + 110 * fs); const mid = h / 2, wall = (i, s) => mid + s * (118 + (14 + 16 * fs) * Math.sin(i * .016 - t * (.5 + 2 * fs)) + 8 * Math.sin(i * .05));
        const tube = (o, c) => { x.beginPath(); for (let i = -10; i <= w + 10; i += 10) x.lineTo(i, wall(i, -1) - o); for (let i = w + 10; i >= -10; i -= 10) x.lineTo(i, wall(i, 1) + o); x.closePath(); x.fillStyle = c; x.fill(); }; tube(34, '#9f3350'); tube(18, '#e58a9c'); tube(0, '#4a1526');
        x.save(); x.beginPath(); for (let i = -10; i <= w + 10; i += 10) x.lineTo(i, wall(i, -1)); for (let i = w + 10; i >= -10; i -= 10) x.lineTo(i, wall(i, 1)); x.clip(); x.globalAlpha = fs * .85; water(x, t, 0, w, mid - 95, mid + 190, 6); x.globalAlpha = 1;
        for (let k = 0; k < 7; k++) { const gap = 170, X0 = ((k * gap + fx) % (gap * 7)) - 160, r = 40 + 32 * fs + rnd(k) * 8, jit = (1 - fs) * Math.sin(t * 24 + k) * 1.6; x.beginPath(); for (let a = 0; a <= 26; a++) { const q = a / 26 * TAU, rr = r * (1 + (.05 + .1 * (1 - fs)) * Math.sin(q * (fs > .5 ? 3 : 7) + k + t * fs)); x.lineTo(X0 + Math.cos(q) * rr * (1 + .25 * fs) + jit, mid + Math.sin(q) * rr + (1 - fs) * 30 * Math.sin(k * 2)); } x.closePath(); const g = x.createRadialGradient(X0 - 15, mid - 20, 6, X0, mid, r * 1.4); g.addColorStop(0, fs > .5 ? '#fef08a' : '#c08457'); g.addColorStop(1, fs > .5 ? '#65a30d' : '#57290f'); x.fillStyle = g; x.fill(); x.strokeStyle = fs > .5 ? '#ecfccb' : '#3b1a08'; x.lineWidth = 3; x.stroke(); for (let b = 0; b < 7; b++) { x.fillStyle = fs > .5 ? 'rgba(14,165,233,.75)' : 'rgba(30,12,4,.55)'; x.beginPath(); x.arc(X0 + (rnd(k * 9 + b) - .5) * r * 1.3, mid + (rnd(k * 7 + b) - .5) * r * 1.3, 4 + 4 * fs, 0, TAU); x.fill(); } } x.restore();
        pill(x, wet ? '😌 ' + T('नरम, आसानी से चलता है', 'Soft sponge, moves easily') : '😣 ' + T('सूखा, सख्त, अटका हुआ', 'Dry, hard, stuck'), w / 2, 34, 26, wet ? '#15803d' : '#b91c1c');
    };

    /* ================= thirst slider ================= */
    let dry = 0; const PEE = ['#fdf6b2', '#fbe56b', '#f0bf2d', '#d9981b', '#b06a12', '#7c4310'];
    const thirstInfo = s => { const g = s.stages[dry]; return `<div class="wt-stagecard s${dry}"><span>${g.emoji}</span><div><em>${dry ? `−${dry}% ${T('वज़न का पानी', 'body weight as water')}${dry === 5 ? '+' : ''} ≈ ${one(dry * .7)} L (70 kg)` : '0%'}</em><b>${L(g.title)}</b><p>${L(g.text)}</p></div></div><div class="wt-pee"><svg viewBox="0 0 70 84" aria-hidden="true"><path d="M8 6H62L55 78H15Z" fill="#fff" fill-opacity=".5" stroke="#475569" stroke-width="3"/><path d="M11 26q12-7 24 0t24 0L54 76H16Z" fill="${PEE[dry]}"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="M11 26q12-7 24 0t24 0L54 76H16Z;M11 26q12 7 24 0t24 0L54 76H16Z;M11 26q12-7 24 0t24 0L54 76H16Z"/></path></svg><div><b>${T('मूत्र का रंग', 'Urine colour')}</b><p>${dry < 2 ? '✅ ' + T('हल्का पीला: बढ़िया', 'Pale yellow: good') : '⚠️ ' + T('गहरा पीला: पानी पिएँ', 'Dark yellow: drink water')}</p><div class="wt-peebar">${PEE.map((c, i) => `<i style="background:${c}" class="${i === dry ? 'on' : ''}"></i>`).join('')}</div></div></div>`; };
    const thirstP = () => ({ w: 60 - dry * 7, t: dry / 5, hot: 0 });
    X['wt-thirst'] = s => `${head(s)}<div class="wt-2"><div class="wt-dark anim-item" id="wt-th">${sim('wbody', thirstP())}<p class="wt-cap">${T('स्तर समझाने के लिए बढ़ाकर दिखाया है', 'Level exaggerated to make it clear')}</p></div><div class="wt-panel anim-item anim-delay-1"><div id="wt-ti">${thirstInfo(s)}</div><label class="wt-range"><span>👉 ${T('खिसकाएँ: शरीर से कितना पानी घटा?', 'Slide: how much water has the body lost?')}</span><input type="range" min="0" max="5" step="1" value="${dry}" data-input-action="VWW.wtDry" data-args='["$num"]'><span class="wt-ticks">${[0, 1, 2, 3, 4, '5+'].map(n => `<i>${n}%</i>`).join('')}</span></label><p class="wt-note">👴👶 ${L(s.care)}</p></div></div>${foot(s)}`;
    W.wtDry = v => { dry = v; put('wt-ti', thirstInfo(S('wt-thirst'))); setSim('#wt-th', thirstP()); };

    /* ================= ORS gate ================= */
    let om = 0, got = .05, gate = 0; const DR = Array.from({ length: 74 }, (_, i) => ({ x: rnd(i) * 900, y: 70 + rnd(i + 40) * 200, in: 0, v: 60 + rnd(i + 80) * 70, r: 6 + rnd(i + 7) * 5, s: i }));
    const orsTabs = s => s.modes.map((m, i) => `<button ${act('wtOrs', i)} class="${om === i ? 'on ' + (i === 2 ? 'good' : 'bad') : ''}">${m.emoji} ${L(m.label)}</button>`).join(''), orsSay = s => `<b>${L(s.modes[om].title)}</b><p>${L(s.modes[om].text)}</p>`;
    X['wt-ors'] = s => `${head(s)}<div class="wt-tabs big anim-item" id="wt-ot">${orsTabs(s)}</div><div class="wt-2 wide"><div class="anim-item">${cv('ors', 900, 500, T('आँत की दीवार का गेट: नमक और चीनी साथ आने पर खुलता है', 'Gate in the gut wall: opens when salt and sugar come together'))}</div><div class="wt-panel wt-orsp anim-item anim-delay-1"><div class="wt-osay m${om}" id="wt-os">${orsSay(s)}</div>${s.how.map(h => `<div class="wt-how"><span>${h.emoji}</span><p><b>${L(h.title)}</b> ${L(h.text)}</p></div>`).join('')}</div></div><p class="wt-take">🇮🇳 ${L(s.story)}</p>${src(s)}`;
    W.wtOrs = i => { om = i; got = .05; DR.forEach(d => { if (d.in) { d.in = 0; d.x = rnd(d.s) * 900; d.y = 70 + rnd(d.s + 40) * 200; } }); const s = S('wt-ors'); put('wt-ot', orsTabs(s)); $('wt-os').className = 'wt-osay m' + i; put('wt-os', orsSay(s)); };
    const cube = (x, cx, cy, r, a = 1) => { x.save(); x.globalAlpha = a; x.translate(cx, cy); x.fillStyle = '#fff'; x.strokeStyle = '#64748b'; x.lineWidth = 2.5; x.beginPath(); x.roundRect(-r, -r, 2 * r, 2 * r, 4); x.fill(); x.stroke(); x.restore(); if (a > .5) txt(x, T('नमक', 'Salt'), cx, cy + 1, r * .72, '#0f172a'); };
    const hex = (x, cx, cy, r, a = 1) => { x.save(); x.globalAlpha = a; x.fillStyle = '#f472b6'; x.strokeStyle = '#9d174d'; x.lineWidth = 2.5; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(cx + Math.cos(i * TAU / 6) * r * 1.15, cy + Math.sin(i * TAU / 6) * r * 1.15); x.closePath(); x.fill(); x.stroke(); x.restore(); if (a > .5) txt(x, T('चीनी', 'Sugar'), cx, cy + 1, r * .64, '#4a0420'); };
    DRAW.ors = (x, t, dt, w, h) => {
        const WY = 300, WH = 62, GX = 430, c = (t % 2) / 2, go = om === 2 ? ss(.3, .45, c) - ss(.88, 1, c) : om === 1 ? .1 + .08 * Math.sin(t * 9) * (Math.sin(t) > 0 ? 1 : 0) : 0; gate += (go - gate) * Math.min(1, dt * 14);
        let g = x.createLinearGradient(0, 0, 0, WY); g.addColorStop(0, '#7c2d3b'); g.addColorStop(1, '#a8485a'); x.fillStyle = g; x.fillRect(0, 0, w, WY + 30); g = x.createLinearGradient(0, WY, 0, h); g.addColorStop(0, '#b91c1c'); g.addColorStop(1, '#5f0a12'); x.fillStyle = g; x.fillRect(0, WY + 30, w, h);
        for (let i = 0; i < 16; i++) { const rx = ((rnd(i) * 1000 + t * (70 + rnd(i + 2) * 40)) % 1000) - 50, ry = WY + WH + 30 + rnd(i + 5) * 100; x.fillStyle = '#ef4444'; x.beginPath(); x.ellipse(rx, ry, 21, 13, Math.sin(t + i) * .5, 0, TAU); x.fill(); x.fillStyle = 'rgba(127,29,29,.6)'; x.beginPath(); x.ellipse(rx, ry, 9, 5, Math.sin(t + i) * .5, 0, TAU); x.fill(); }
        /* wall of cells */
        for (let i = 0; i < 13; i++) { const cx = i * 72 - 10; if (cx > GX - 105 && cx < GX + 50) continue; x.fillStyle = '#f9a8b4'; x.strokeStyle = '#be4a63'; x.lineWidth = 3; x.beginPath(); x.roundRect(cx, WY - 8 + Math.sin(t * 1.5 + i) * 3, 68, WH + 10, 16); x.fill(); x.stroke(); x.fillStyle = '#be4a63'; x.beginPath(); x.arc(cx + 34, WY + 36, 10, 0, TAU); x.fill(); for (let k = 0; k < 6; k++) { x.strokeStyle = '#f9a8b4'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + 9 + k * 10, WY - 6); x.lineTo(cx + 9 + k * 10 + Math.sin(t * 2.4 + k + i) * 4, WY - 24); x.stroke(); } }
        /* the gate */
        const L0 = GX - 92, R0 = GX + 92; x.fillStyle = om === 2 ? '#15803d' : '#475569'; x.beginPath(); x.roundRect(L0 - 16, WY - 32, 18, WH + 44, 7); x.fill(); x.beginPath(); x.roundRect(R0 - 2, WY - 32, 18, WH + 44, 7); x.fill();
        if (gate > .3) { const q = x.createLinearGradient(0, WY - 30, 0, WY + WH + 60); q.addColorStop(0, 'rgba(125,211,252,.0)'); q.addColorStop(.4, `rgba(56,189,248,${gate * .75})`); q.addColorStop(1, 'rgba(56,189,248,0)'); x.fillStyle = q; x.fillRect(L0 + 4, WY - 30, R0 - L0 - 8, WH + 90); }
        [-1, 1].forEach(d => { const ww = 90 * (1 - gate * .86), dx = d < 0 ? L0 + 2 : R0 - 2 - ww; x.fillStyle = gate > .5 ? '#4ade80' : om === 1 ? '#f59e0b' : '#ef4444'; x.beginPath(); x.roundRect(dx, WY + 2, ww, 40, 7); x.fill(); });
        if (gate < .25) txt(x, T('बंद', 'SHUT'), GX, WY + 23, 24);
        /* water */
        let flow = 0; DR.forEach(d => { const nearG = Math.abs(d.x - GX) < 190 && !d.in; if (nearG && gate > .5 && Math.random() < dt * 5) d.in = 1; if (nearG && om < 2 && Math.random() < dt * (om ? .05 : .022)) d.in = 1;
            if (d.in === 1) { d.x += (GX + (rnd(d.s) - .5) * 90 - d.x) * Math.min(1, dt * 5); d.y += dt * (d.y > WY - 50 && Math.abs(d.x - GX) > 75 ? 0 : 260); if (d.y > WY + WH + 30 + rnd(d.s + 3) * 95) { d.in = 2; flow++; } } else if (d.in === 2) d.x += d.v * 1.2 * dt; else { d.x += d.v * 1.5 * dt; d.y += Math.sin(t * 2 + d.s) * .4; }
            if (d.x > w + 20) { d.x = -20; d.in = 0; d.y = 70 + rnd(d.s + Math.floor(t)) * 200; } drop(x, d.x, d.y, d.r); });
        /* salt and sugar */
        if (om >= 1) for (let i = 0; i < 4; i++) cube(x, ((i * 250 + t * 55) % 1000) - 50, 95 + i % 2 * 75 + Math.sin(t + i) * 8, 21, .95); if (om === 1) for (let i = 0; i < 2; i++) cube(x, GX - 36 + i * 72, WY - 54 + Math.abs(Math.sin(t * 4 + i)) * -9, 25);
        if (om === 2) { for (let i = 0; i < 4; i++) hex(x, ((i * 250 + 120 + t * 55) % 1000) - 50, 130 + i % 2 * 75 + Math.sin(t * 1.2 + i) * 8, 21, .95); const a = ss(0, .32, c), b = ss(.45, .85, c), y = 150 + a * (WY - 52 - 150) + b * 170, sp = 105 - 72 * a, al = 1 - ss(.85, 1, c); cube(x, GX - sp, y, 26, al); hex(x, GX + sp, y, 26, al); if (a > .9 && al > .5) { x.strokeStyle = '#fde047'; x.lineWidth = 5; x.beginPath(); x.roundRect(GX - 72, y - 38, 144, 76, 18); x.stroke(); } }
        got += ((om === 2 ? .94 : om === 1 ? .2 : .1) - got) * Math.min(1, dt * .55);
        /* meter */
        const mx = w - 62, my = 52, mh = h - 100; x.fillStyle = 'rgba(2,20,40,.78)'; x.beginPath(); x.roundRect(mx - 18, my - 8, 66, mh + 16, 18); x.fill(); x.save(); x.beginPath(); x.roundRect(mx - 8, my, 46, mh, 14); x.clip(); water(x, t, mx - 8, mx + 40, my + mh * (1 - got), my + mh, 4); x.restore(); pill(x, om === 2 ? '😃' : '😟', mx + 14, h - 24, 26, 'rgba(0,0,0,0)');
        pill(x, '💧 ' + T('शरीर को मिला पानी', 'Water the body gets'), w - 150, 26, 18, 'rgba(2,20,40,.85)'); pill(x, T('आँत', 'GUT'), 62, 28, 20, 'rgba(60,10,25,.85)'); pill(x, T('खून', 'BLOOD'), 70, h - 26, 20, 'rgba(60,5,10,.9)'); if (om < 2) pill(x, T('बाहर निकल गया →', 'Lost as loose motion →'), w - 245, WY - 40, 18, '#b45309');
    };

    /* ================= how much ================= */
    let gl = 0, lvl = 0, pour = 0; const why = [0, 0, 0];
    const need = () => why.some(Boolean) ? 3 : 2.1, muchSay = () => { const l = gl * .25, n = need(), c = l > 4 ? ['amber', '👍 ' + T('काफ़ी है। इससे ज़्यादा सिर्फ़ ज़रूरत पर, धीरे-धीरे', 'That’s plenty. Go above only if needed, slowly')] : l >= 3 ? ['good', '🎉 ' + T('बढ़िया मात्रा!', 'Good range!')] : l < n ? ['bad', `⚠️ ${T('अभी और चाहिए', 'Still short of your minimum')}: ${Math.ceil((n - l) * 4)} ${T('गिलास', Math.ceil((n - l) * 4) === 1 ? 'glass' : 'glasses')}`] : ['amber', '🙂 ' + T('कम से कम पूरा। 3 लीटर तक जाएँ', 'Bare minimum done. Aim for 3 litres')]; return `<div class="wt-lit ${c[0]}"><b>${l.toFixed(2).replace(/0$/, '')} L</b><span>${gl} ${T('गिलास', gl === 1 ? 'glass' : 'glasses')} × 250 ml</span><p>${c[1]}</p></div>`; };
    const muchWhy = s => s.whys.map((y, i) => `<button ${act('wtWhy', i)} class="${why[i] ? 'on' : ''}" aria-pressed="${!!why[i]}"><span>${y.emoji}</span>${L(y.label)}</button>`).join('');
    X['wt-much'] = s => `${head(s)}<div class="wt-2 slim"><div class="anim-item">${cv('much', 640, 560, T('लीटर के निशान वाली बोतल', 'Bottle with litre marks'))}</div><div class="wt-panel anim-item anim-delay-1"><div id="wt-ms">${muchSay()}</div><div class="wt-btns"><button ${act('wtGlass', 1)} class="blue">🥛 + 1 ${T('गिलास', 'glass')}</button><button ${act('wtGlass', -1)}>− 1</button><button ${act('wtGlass', 0)}>↻</button></div><p class="wt-q">${T('क्या इनमें से कुछ आप पर लागू है?', 'Is any of these you?')}</p><div class="wt-whys" id="wt-mw">${muchWhy(s)}</div><p class="wt-rule ${why.some(Boolean) ? 'on' : ''}" id="wt-mr">👉 ${L(s.rule)}</p><p class="wt-note">🩺 ${L(s.spread)}</p></div></div>${src(s)}`;
    const muchUI = () => { const s = S('wt-much'); put('wt-ms', muchSay()); put('wt-mw', muchWhy(s)); $('wt-mr').classList.toggle('on', why.some(Boolean)); };
    W.wtGlass = d => { const was = gl; gl = d ? clamp(gl + d, 0, 18) : 0; if (d > 0 && gl > was) { pour = 1; if (gl === 12) VWQuiz.celebrate(); } muchUI(); }; W.wtWhy = i => { why[i] = why[i] ? 0 : 1; muchUI(); };
    DRAW.much = (x, t, dt, w, h) => {
        lvl += (gl * .25 - lvl) * Math.min(1, dt * 3.5); pour = Math.max(0, pour - dt * 1.3); const bot = 528, top = 92, Y = l => bot - (bot - top) * l / 4.5, X0 = 70, X1 = 290, n = need();
        [[0, 2.1, '#ef4444', ''], [2.1, 2.5, '#f59e0b', T('कम से कम', 'Bare minimum')], [2.5, 3, '#a3e635', ''], [3, 4, '#22c55e', T('अच्छी मात्रा', 'Good range')]].forEach(([a, b, c, s]) => { const on = lvl >= a - .01 && lvl < b; x.globalAlpha = on ? 1 : .72; x.fillStyle = c; x.beginPath(); x.roundRect(318, Y(b) + 2, 26, Y(a) - Y(b) - 4, 7); x.fill(); x.globalAlpha = 1; if (s) { txt(x, s, 362, (Y(a) + Y(b)) / 2 - 15, 28, '#fff', 'left'); txt(x, `${a}–${b} L`, 362, (Y(a) + Y(b)) / 2 + 17, 25, c, 'left'); } });
        x.save(); x.beginPath(); x.roundRect(X0, 78, X1 - X0, bot - 72, 38); x.clip(); x.fillStyle = 'rgba(186,230,253,.13)'; x.fillRect(0, 0, 400, 600); water(x, t, X0, X1, Y(lvl) + 2, bot + 8, pour ? 11 : 6); x.restore(); glassBox(x, X0, 78, X1 - X0, bot - 72, 38); x.fillStyle = '#0ea5e9'; x.beginPath(); x.roundRect(130, 48, 100, 32, 8); x.fill();
        for (let i = 1; i <= 4; i++) { x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X1 - 44, Y(i)); x.lineTo(X1 - 5, Y(i)); x.stroke(); txt(x, i + ' L', X1 - 72, Y(i), 23); }
        if (pour > .1) { const gy = Y(lvl); x.fillStyle = '#7dd3fc'; x.beginPath(); x.roundRect(172, 52, 16, gy - 52, 8); x.fill(); for (let i = 0; i < 8; i++) drop(x, 180 + (rnd(i) - .5) * 120 * (1.1 - pour), gy - 44 * Math.sin(pour * 3) * rnd(i + 3), 5); }
        const k = .6 + .4 * Math.sin(t * 4); x.setLineDash([12, 8]); x.strokeStyle = `rgba(254,240,138,${k})`; x.lineWidth = 5; x.beginPath(); x.moveTo(48, Y(n)); x.lineTo(350, Y(n)); x.stroke(); x.setLineDash([]); pill(x, `${T('आपका न्यूनतम', 'Your minimum')}: ${n} L`, 180, 24, 23, '#fde047', '#422006');
    };

    /* ================= cola or water ================= */
    let sw = 0; const swTabs = s => s.drinks.map((d, i) => `<button ${act('wtSwap', i)} class="${sw === i ? 'on ' + (i ? 'good' : 'bad') : ''}">${d.emoji} ${L(d.label)}</button>`).join(''), swSay = s => `<b>${L(s.drinks[sw].big)}</b><p>${L(s.drinks[sw].text)}</p>`;
    X['wt-swap'] = s => `${head(s)}<div class="wt-2"><div class="wt-dark wt-gl anim-item"><div id="wt-sg">${sim('wglass', { t: sw ? 0 : 8, id: sw, water: sw })}</div></div><div class="wt-panel anim-item anim-delay-1"><div class="wt-tabs big" id="wt-st">${swTabs(s)}</div><div class="wt-osay m${sw ? 2 : 0}" id="wt-ss">${swSay(s)}</div>${s.points.map(h => `<div class="wt-how"><span>${h.emoji}</span><p><b>${L(h.title)}</b> ${L(h.text)}</p></div>`).join('')}</div></div>${src(s)}`;
    W.wtSwap = i => { sw = i; const s = S('wt-swap'); setSim('#wt-sg', { t: i ? 0 : 8, id: i + '-' + Math.random(), water: i }); put('wt-st', swTabs(s)); $('wt-ss').className = 'wt-osay m' + (i ? 2 : 0); put('wt-ss', swSay(s)); };

    /* ================= research ================= */
    X['wt-study'] = s => `${head(s)}<div class="wt-studies"><section class="wt-panel anim-item"><em>${L(s.studies[0].meta)}</em><h3>${L(s.studies[0].title)}</h3><p class="wt-count" data-to="11255">11,255</p><div class="wt-people" aria-hidden="true">${Array.from({ length: 40 }, (_, i) => `<i style="--i:${i}">🧍</i>`).join('')}</div><p>${L(s.studies[0].text)}</p></section>
        <section class="wt-panel anim-item anim-delay-2"><em>${L(s.studies[1].meta)}</em><h3>${L(s.studies[1].title)}</h3><div class="wt-bars">${s.bars.map((b, i) => `<div><span class="wt-bar b${i}" style="--h:${i ? 100 : 71}%"><b>≈ ${i ? 7 : 5} ${T('किलो घटा', 'kg lost')}</b></span><small>${L(b.label)}</small></div>`).join('')}</div><p>${L(s.studies[1].text)}</p></section></div><p class="wt-take">💡 ${L(s.takeaway)}</p>${src(s)}`;
    const count = () => document.querySelectorAll('.wt-count').forEach(e => { const to = +e.dataset.to, a = performance.now(); (function f(n) { const u = calm ? 1 : clamp((n - a) / 2200); e.textContent = Math.round(to * (1 - (1 - u) ** 3)).toLocaleString('en-IN') + ' '; if (u < 1 && e.isConnected) requestAnimationFrame(f); })(a); });

    /* ================= myths: the fact stays faded until tapped ================= */
    const myth = {};
    X['wt-myths'] = s => `${head(s)}<div class="wt-myths">${s.myths.map((m, i) => `<button ${act('wtMyth', i)} id="wt-m${i}" class="wt-myth ${myth[i] ? 'on' : ''}" aria-expanded="${!!myth[i]}" style="--i:${i}"><span class="wt-mq"><em>❌ ${T('भ्रम', 'Myth')}</em>${L(m.myth)}</span><span class="wt-mf"><em>✅ ${T('सच', 'Fact')}</em><q aria-hidden="${!myth[i]}">${L(m.fact)}</q><i>👆 ${T('सच देखें', 'Tap for the fact')}</i></span></button>`).join('')}</div>`;
    W.wtMyth = i => { myth[i] = !myth[i]; const e = $('wt-m' + i); e.classList.toggle('on', myth[i]); e.setAttribute('aria-expanded', myth[i]); e.querySelector('q').setAttribute('aria-hidden', !myth[i]); if (S('wt-myths').myths.every((_, k) => myth[k])) VWQuiz.celebrate(); };

    X['wt-rules'] = s => `${head(s)}<div class="wt-rules">${s.rules.map((r, i) => `<section style="--i:${i}"><i class="wt-lq" style="--w:${30 + i * 18}"></i><span>${['🌅', '🍶', '🟡', '💧'][i]}</span><em>${r.num}</em><b>${L(r.title)}</b><p>${L(r.desc)}</p></section>`).join('')}</div><p class="wt-take wt-poem">${L(s.closing)}</p>`;

    /* ================= every slide change ================= */
    const after = X._after; let shown = -1;
    X._after = slide => {
        after(slide); const k = slide && slide.scene; sea.want = [k === 'rain' ? 1 : 0, k === 'gold' ? 1 : 0, k === 'deep' ? 1 : 0]; document.body.dataset.scene = k || 'day'; start(); if (slide && slide.type === 'wt-study') count(); else if (lk.run && slide && slide.type !== 'wt-leak') lk.run = false;
        if (shown !== currentSlide && shown >= 0 && !calm) { const o = document.querySelector('.wt-wipe'); if (o) o.remove(); const e = document.createElement('div'); e.className = 'wt-wipe'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 1200 90" preserveAspectRatio="none"><path d="M0 50Q150 0 300 50T600 50T900 50T1200 50V91H0Z"/></svg><div></div>'; $('slide-stage').append(e); setTimeout(() => e.remove(), 1150); } shown = currentSlide;
    };
    document.addEventListener('pointerdown', e => { if (calm || !e.target.closest('#slide-stage')) return; const r = document.createElement('i'); r.className = 'wt-ripple'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.append(r); setTimeout(() => r.remove(), 900); });
})();
