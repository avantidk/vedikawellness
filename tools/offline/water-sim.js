/* 3D scenes that only the offline Water deck uses. They join the shared ones. */
import '../sim3d/index.js';
import { T, V, SCENES, Human, ease, clamp, mix, rnd, scan, dot } from '../sim3d/core.js';
const WATER = `float wl=uWat+sin(vB.x*.33+uT*2.1)*.9+sin(vB.x*.16-uT*1.5+vB.z*.2)*1.2, inW=1.-smoothstep(wl-.35,wl+.35,vB.y);
 vec2 cp=vec2(vB.x*.2+uT*.25,vB.y*.14-uT*.3); float ca=pow(.5+.5*sin(cp.x*3.+sin(cp.y*2.6+uT*.8)*1.7)*sin(cp.y*3.1+sin(cp.x*2.3-uT*.6)*1.6),5.);
 vec3 wc=mix(vec3(.0,.13,.42),vec3(.03,.5,.86),clamp(vB.y/wl,0.,1.))*(.6+.75*df)+vec3(.35,.8,1.)*ca*.5+uRim*rim*.55+sp*.6;
 float ed=exp(-pow((vB.y-wl)/.8,2.)), heat=uWarm*(.5+.5*df)*smoothstep(80.,140.,vB.y);
 vec3 dry=uRim*(.16+.9*rim)+vec3(1.,.28,.05)*heat; col=mix(dry,mix(wc,vec3(1.,.3,.08)*(.5+.7*df),heat*.45),inW)+ed*vec3(.75,.95,1.); al=max(mix(clamp(.14+rim+heat*.5,0.,1.),.96,inW),ed);
 gl_FragColor=vec4(col,al);`;
/* a glass person filled with water. w = % water, t = tired 0..1, hot = show heat and sweat */
SCENES.wbody = sc => {
    const H = new Human({ rim: '#8be4ff', shape: { strong: .5 }, u: { uGhost: 1, uMus: 0 } }); sc.add(H.root); H.u.uWat = { value: 0 }; H.u.uWarm = { value: 0 };
    H.root.traverse(o => { if (o.isMesh) { o.material.fragmentShader = o.material.fragmentShader.replace('void main(){', 'uniform float uWat,uWarm;\nvoid main(){').replace('gl_FragColor=vec4(col,al);', WATER); o.material.needsUpdate = true; } });
    const n = 90, g = new T.SphereGeometry(1, 10, 8), sw = new T.InstancedMesh(g, new T.MeshPhysicalMaterial({ color: '#bdefff', roughness: .05, clearcoat: 1, transparent: true, opacity: .9, emissive: '#3bb7ff', emissiveIntensity: .35 }), n), M = new T.Object3D(); sw.renderOrder = 8; sw.frustumCulled = false; sc.add(sw);
    const ring = new T.Mesh(new T.CircleGeometry(.62, 60), new T.MeshBasicMaterial({ map: dot(), color: '#38bdf8', transparent: true, opacity: .55, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .005; sc.add(ring);
    let w = 0, ti = 0, hot = 0;
    return { fov: 24, view: (p, a) => [1.3, 1.98, 0, .9, 0, .05], tick(p, dt, t) {
        w = ease(w, p.w ?? 60, dt, 1.6); ti = ease(ti, p.t || 0, dt, 3); hot = ease(hot, p.hot ? 1 : 0, dt, 2); H.shape(p.fem ? { fem: 1 } : { strong: .5 });
        H.u.uT.value = t; H.u.uWat.value = w / 100 * 172; H.u.uWarm.value = hot * (.65 + .25 * Math.sin(t * 2)); H.root.rotation.y = .5 * Math.sin(t * .5);
        H.rot('Spine', ti * .22 + .012 * Math.sin(t * 1.6), 0, 0); H.rot('Head', ti * .5, 0, 0); for (const s of [1, -1]) H.arm(s, V(s * 27, mix(78, 72, ti), mix(4, 16, ti)), V(s, -.2, -.8));
        for (let i = 0; i < n; i++) { const u = (t * (.22 + rnd(i) * .2) + rnd(i + 50)) % 1, a = rnd(i + 9) * 6.283, y = mix(1.55 - rnd(i + 3) * .8, .02, u * u), r = y > 1.38 ? .1 : y > .95 ? .24 : .2; M.position.set(Math.cos(a) * r, y, Math.sin(a) * r * .7); M.scale.setScalar(hot * (.006 + .007 * rnd(i + 1)) * clamp((1 - u) * 6)); M.scale.y *= 1.5; M.updateMatrix(); sw.setMatrixAt(i, M.matrix); } sw.instanceMatrix.needsUpdate = true; sw.visible = hot > .02;
    } };
};
/* the shared sugar glass, now with cola or water in it */
SCENES.wglass = sc => {
    const s = SCENES.glass(sc), tick = s.tick, mat = new T.MeshPhysicalMaterial({ color: '#2e1005', transparent: true, opacity: .5, roughness: .08, clearcoat: 1, depthWrite: false }), top = mat.clone(), liq = new T.Mesh(new T.CylinderGeometry(1.03, .87, 2, 64, 1, true), mat), cap = new T.Mesh(new T.RingGeometry(.001, 1.03, 64, 14), top), a = cap.geometry.attributes.position, base = a.array.slice();
    liq.position.y = 1.12; cap.rotation.x = -Math.PI / 2; cap.position.y = 2.12; liq.renderOrder = 2; cap.renderOrder = 3; top.side = T.DoubleSide; sc.add(liq, cap); const cola = new T.Color('#2e1005'), blue = new T.Color('#1aa7f0'); let k = 0;
    s.tick = (p, dt, t, ...r) => { tick(p, dt, t, ...r); k = ease(k, p.water ? 1 : 0, dt, 2.5); mat.color.copy(cola).lerp(blue, k); top.color.copy(mat.color).offsetHSL(0, 0, .12); mat.opacity = mix(.66, .62, k); for (let i = 0; i < a.count; i++) a.setZ(i, .035 * Math.sin(base[i * 3] * 4 + t * 2.6) + .025 * Math.sin(base[i * 3 + 1] * 5 - t * 3.1)); a.needsUpdate = true; cap.geometry.computeVertexNormals(); };
    return s;
};
scan(document);
