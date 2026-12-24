window.createPaintedStage = function(root, paint, stillTime = 3) {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  root.append(canvas);
  const ctx = canvas.getContext('2d');
  let lastTime = 0, drawn;
  let width, height, ratio;
  function render(time, reduced) {
    lastTime = reduced ? stillTime : time;
    if (!width || !height || !ctx || drawn === lastTime) return;
    drawn = lastTime;
    ctx.save();
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    try { paint(ctx, width, height, lastTime); }
    catch (error) { console.warn(error); }
    finally { ctx.restore(); }
  }
  function resize() {
    width = root.clientWidth;
    height = root.clientHeight;
    drawn = undefined;
    ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(850000/(width*height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    render(lastTime, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  return {render, destroy() { observer.disconnect(); canvas.remove(); }};
};
