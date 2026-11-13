/** Native intro scrolling, followed by visible-only GIF demonstrations. */
(function () {
  'use strict';
  var root = document.getElementById('overview');
  if (!root) return;
  var stage = root.querySelector('.ax-overview-stage');
  var lines = Array.from(root.querySelectorAll('.mf-line'));
  var cases = document.getElementById('overview-cases');
  var motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var activeLine = -1, frame = 0;
  var demos = Array.from(document.querySelectorAll('.overview-case-gif')).map(function (image) {
    return {image: image, visible: false, failed: false};
  });

  function paint() {
    frame = 0;
    if (motion.matches || !lines.length) return;
    var range = Math.max(1, root.offsetHeight - stage.offsetHeight);
    var progress = Math.max(0, Math.min(1, -root.getBoundingClientRect().top / range));
    var next = Math.min(lines.length - 1, Math.floor(progress * lines.length));
    if (next === activeLine) return;
    activeLine = next;
    lines.forEach(function (line, index) {
      line.classList.toggle('is-on', index === next);
      line.setAttribute('aria-hidden', String(index !== next));
    });
    root.classList.toggle('is-mf-bright', next === lines.length - 1);
  }
  function requestPaint() { if (!frame) frame = requestAnimationFrame(paint); }
  function updateDemo(demo) {
    var playing = demo.visible && !document.hidden && !demo.failed && !motion.matches;
    var source = playing ? demo.image.dataset.gif : demo.image.dataset.poster;
    if (demo.image.getAttribute('src') !== source) demo.image.src = source;
  }
  demos.forEach(function (demo) {
    demo.image.addEventListener('error', function () {
      if (demo.image.getAttribute('src') === demo.image.dataset.gif) {
        demo.failed = true;
        updateDemo(demo);
      }
    });
  });
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var demo = demos.find(function (item) { return item.image === entry.target; });
        demo.visible = entry.isIntersecting && entry.intersectionRatio >= .15;
        updateDemo(demo);
      });
    }, {threshold: [0, .15]});
    demos.forEach(function (demo) { observer.observe(demo.image); });
  } else {
    demos.forEach(function (demo) { demo.visible = true; updateDemo(demo); });
  }
  function applyMotionPreference() {
    root.classList.toggle('is-scroll-ready', !motion.matches);
    activeLine = -1;
    if (motion.matches) {
      root.classList.remove('is-mf-bright');
      lines.forEach(function (line) { line.classList.add('is-on'); line.removeAttribute('aria-hidden'); });
    } else paint();
    demos.forEach(updateDemo);
  }
  root.addEventListener('click', function (event) {
    if (motion.matches || event.target.closest('a,button,input,textarea,select')) return;
    var top = root.getBoundingClientRect().top + scrollY;
    var range = Math.max(1, root.offsetHeight - stage.offsetHeight);
    var nextY = activeLine < lines.length - 1
      ? top + range * ((activeLine + 1) / lines.length) + 2
      : (cases ? cases.getBoundingClientRect().top + scrollY - 80 : top + root.offsetHeight);
    scrollTo({top: nextY, behavior: 'smooth'});
  });
  window.__axOverviewEnter = function () { scrollTo({top: root.getBoundingClientRect().top + scrollY, behavior: 'auto'}); requestPaint(); };
  window.__axOverviewForceRelease = requestPaint;
  addEventListener('scroll', requestPaint, {passive: true});
  addEventListener('resize', requestPaint);
  addEventListener('pageshow', requestPaint);
  document.addEventListener('visibilitychange', function () { demos.forEach(updateDemo); });
  if (motion.addEventListener) motion.addEventListener('change', applyMotionPreference);
  else motion.addListener(applyMotionPreference);
  applyMotionPreference();
})();
