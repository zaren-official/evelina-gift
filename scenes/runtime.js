// This classic-script entry point also works when the gift is opened from disk.
(() => {
  const base = new URL('.', document.currentScript.src);
  const scripts = new Map();
  function load(path) {
    if (!scripts.has(path)) {
      scripts.set(path, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL(path, base).href;
        script.onload = resolve;
        script.onerror = () => { scripts.delete(path); script.remove(); reject(new Error(path)); };
        document.head.append(script);
      }));
    }
    return scripts.get(path);
  }

  const entries = new Map();
  function register(id, entry) {
    if (!/^t\d{2}$/.test(id) || entries.has(id) || typeof entry?.create !== 'function') {
      throw new Error('Invalid or duplicate scene ' + id);
    }
    entries.set(id, entry);
  }

  function mount(root, id) {
    if (!/^t\d{2}$/.test(id)) throw new Error('Unknown scene ' + id);
    const layer = document.createElement('div');
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
    layer.setAttribute('aria-hidden','true');
    root.append(layer);
    const controller = new AbortController();
    const {signal} = controller;
    const resources = new Set();
    const folder = new URL(id + '/', base);
    const url = path => new URL(path, folder).href;
    const context = {id, layer, signal, url, load:path => load(url(path)), own};
    let entry, poster, renderer, scene, camera, update, lastKey;
    let seconds = 0, reduced = false, closed = false;

    function dispose(item) {
      try {
        if (typeof item === 'function') item();
        else item.dispose();
      } catch (error) { console.warn(id, error); }
    }
    function own(item) {
      if (signal.aborted) dispose(item);
      else resources.add(item);
      return item;
    }
    function release() {
      if (signal.aborted) return;
      controller.abort();
      update = null;
      scene?.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        if (object.isInstancedMesh) resources.add(object);
        for (const material of [].concat(object.material || [])) {
          resources.add(material);
          for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
        }
      });
      for (const item of [...resources].reverse()) dispose(item);
      resources.clear();
      scene = camera = null;
      if (renderer) {
        renderer.domElement.removeEventListener('webglcontextlost', fallback);
        renderer.domElement.remove();
        renderer.dispose();
        renderer.forceContextLoss();
        renderer = null;
      }
    }
    function showPoster() {
      if (!poster && entry?.paint) poster = window.createPaintedStage(layer, entry.paint, entry.stillTime);
      poster?.render(seconds, reduced);
    }
    function fallback() {
      release();
      if (!closed) showPoster();
    }
    function render(time, still = false) {
      if (closed) return;
      seconds = Number.isFinite(time) ? Math.max(0, time) : 0;
      reduced = !!still;
      if (!update) return poster?.render(seconds, reduced);
      const w = layer.clientWidth, h = layer.clientHeight;
      if (!w || !h) return;
      const ratio = Math.min(devicePixelRatio || 1, w < 700 ? 1.3 : 1.5, Math.sqrt(850000/(w*h)));
      const width = Math.max(1,Math.round(w*ratio)), height = Math.max(1,Math.round(h*ratio));
      const frame = reduced ? (entry.stillTime ?? 3) : seconds;
      const key = [frame,reduced,w,h,width,height].join('/');
      if (lastKey === key) return;
      try {
        if (renderer.domElement.width !== width || renderer.domElement.height !== height) {
          renderer.setSize(width,height,false);
        }
        const aspect = w/h;
        if (camera.isPerspectiveCamera) camera.aspect = aspect;
        update({time:frame, reduced, aspect, width, height, cssWidth:w, cssHeight:h});
        if (camera.isPerspectiveCamera && entry.lyricOffset !== false) {
          camera.setViewOffset(w,h,aspect < 1 ? -w*.035 : -w*.217,aspect < 1 ? h*.135 : h*.019,w,h);
        }
        camera.updateProjectionMatrix?.();
        renderer.render(scene,camera);
        lastKey = key;
      } catch (error) { console.warn(id,error); fallback(); }
    }
    const observer = new ResizeObserver(() => render(seconds,reduced));
    observer.observe(layer);
    async function start() {
      try {
        await context.load('scene.js');
        if (closed) return;
        entry = entries.get(id);
        if (!entry) throw new Error('Scene did not register: ' + id);
        if (entry.shade !== false) {
          const shade = document.createElement('div');
          shade.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 66% 46% at 20% 49%,#100d25ab,transparent),radial-gradient(ellipse at center,transparent 52%,#0a081d75);z-index:0';
          layer.append(shade);
        }
        showPoster();
        const [assets] = await Promise.all([entry.prepare?.(context),load('vendor/three-r187.min.js')]);
        if (signal.aborted) return;
        const T = window.THREE;
        renderer = new T.WebGLRenderer({antialias:entry.antialias !== false});
        scene = new T.Scene();
        camera = entry.camera?.(T) ?? new T.PerspectiveCamera(42,1,.1,500);
        update = entry.create({...context, THREE:T, renderer, scene, camera, assets});
        if (typeof update !== 'function') throw new TypeError('Expected frame function');
        const canvas = renderer.domElement;
        canvas.style.cssText = 'display:block;width:100%;height:100%';
        canvas.dataset.world = '3d';
        canvas.addEventListener('webglcontextlost', fallback);
        poster?.destroy();
        poster = null;
        layer.append(canvas);
        render(seconds,reduced);
      } catch (error) {
        if (!closed) { console.warn(id,error); fallback(); }
      }
    }
    return {
      ready:start(), render,
      destroy() {
        if (closed) return;
        closed = true;
        observer.disconnect();
        release();
        poster?.destroy();
        poster = null;
        layer.remove();
      }
    };
  }
  window.GiftScenes = Object.freeze({register, mount});
})();
