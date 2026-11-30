/* =====================================================================
   PROJECTS.JS  -  Projects page only
      1. Gallery carousel: one frame, the slides move through it every
         5 seconds (orange timer bar), looping round without rewinding.
         Arrows, dots, keyboard arrows and swipe / drag.
         Tapping the video slide plays the video.
      2. Full screen lightbox for photos
   The slides are the <figure class="carousel__slide"> blocks in
   projects.html; nothing needs changing here to add or remove one.
   ===================================================================== */
(function () {
  'use strict';

  var carousel = document.querySelector('.carousel');
  if (!carousel) return;

  var DELAY = 5000;   // time per slide (ms)
  var viewport = carousel.querySelector('.carousel__viewport');
  var track    = carousel.querySelector('.carousel__track');
  var slides   = Array.prototype.slice.call(track.querySelectorAll('.carousel__slide'));
  var dotsBox  = carousel.querySelector('.carousel__dots');
  var count    = carousel.querySelector('.carousel__count');
  var expand   = carousel.querySelector('.carousel__expand');
  var timerBar = carousel.querySelector('.carousel__timer span');
  var reduce   = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var current = 0, autoTimer = null;
  var hovering = false, onScreen = true, lightboxOpen = false;

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function videoOf(slide) { return slide.querySelector('video'); }
  function isPlaying(slide) { return slide.classList.contains('is-playing'); }

  /* ---- each slide's photo also fills its background (blurred, see CSS) ---- */
  slides.forEach(function (slide) {
    var media = slide.querySelector('img') || slide.querySelector('video');
    var src = media.tagName === 'VIDEO' ? media.poster : media.src;   // full addresses, so CSS finds them
    if (src) slide.style.setProperty('--photo', 'url("' + src + '")');
  });

  /* ---- dots (one per slide) ---- */
  var dots = slides.map(function (slide, i) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel__dot';
    dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ': ' + slide.querySelector('h3').textContent);
    dot.addEventListener('click', function () { go(i); });
    dotsBox.appendChild(dot);
    return dot;
  });

  /* ---- seamless loop: a copy of the last slide goes before the first and
          a copy of the first after the last. Moving past either end slides
          onto the copy, then jumps (invisibly) to the real slide. ---- */
  var headCopy = slides[slides.length - 1].cloneNode(true);
  var tailCopy = slides[0].cloneNode(true);
  [headCopy, tailCopy].forEach(function (c) {
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('video').forEach(function (v) { v.removeAttribute('src'); v.preload = 'none'; });
  });
  track.insertBefore(headCopy, slides[0]);
  track.appendChild(tailCopy);

  /* ---- position of slide i (-1 = head copy, slides.length = tail copy) ---- */
  function offsetFor(i) {
    if (i < 0) return headCopy.offsetLeft;
    if (i >= slides.length) return tailCopy.offsetLeft;
    return slides[i].offsetLeft;
  }
  function place(x, animate) {
    if (!animate) carousel.classList.add('is-dragging');      // jump without the slide animation
    track.style.transform = 'translate3d(' + (-x) + 'px, 0, 0)';
    if (!animate) { void track.offsetWidth; carousel.classList.remove('is-dragging'); }
  }

  var jumpTimer = null;
  function go(i, animate) {
    if (jumpTimer) {                                          // still on a copy from the last move:
      clearTimeout(jumpTimer); jumpTimer = null;              // hop to the real slide first
      place(offsetFor(current), false);
    }
    var target = i;                                           // may be -1 or slides.length (a copy)
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, n) {
      var active = n === current;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', String(!active));
      if (!active) stopVideo(s);
    });
    dots.forEach(function (d, n) {
      d.classList.toggle('is-active', n === current);
      d.setAttribute('aria-current', n === current ? 'true' : 'false');
    });
    count.innerHTML = pad(current + 1) + ' <em>/ ' + pad(slides.length) + '</em>';
    headCopy.classList.toggle('is-active', current === slides.length - 1);
    tailCopy.classList.toggle('is-active', current === 0);
    expand.hidden = !!videoOf(slides[current]);                // full screen is for photos

    animate = animate !== false && !reduce;
    place(offsetFor(target), animate);
    if (target !== current) {                                 // landed on a copy: hop to the real slide
      jumpTimer = setTimeout(function () { jumpTimer = null; place(offsetFor(current), false); }, animate ? 820 : 0);
    }
    restartTimer();
  }

  /* ---- moves on its own, but not while hovered, off screen, playing a video or in full screen ---- */
  function restartTimer() {
    clearTimeout(autoTimer);
    timerBar.style.transition = 'none';
    timerBar.style.transform = 'scaleX(0)';
    if (reduce || hovering || !onScreen || lightboxOpen || isPlaying(slides[current])) return;
    void timerBar.offsetWidth;
    timerBar.style.transition = 'transform ' + DELAY + 'ms linear';
    timerBar.style.transform = 'scaleX(1)';
    autoTimer = setTimeout(function () { go(current + 1); }, DELAY);
  }
  viewport.addEventListener('mouseenter', function () { hovering = true; restartTimer(); });
  viewport.addEventListener('mouseleave', function () { hovering = false; restartTimer(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      restartTimer();
    }, { threshold: 0.3 }).observe(viewport);
  }

  /* ---- video: tap to play ---- */
  function playVideo(slide) {
    var v = videoOf(slide);
    slide.classList.add('is-playing');
    v.controls = true;
    v.play().catch(function () { stopVideo(slide); });
    clearTimeout(autoTimer);
  }
  function stopVideo(slide) {
    var v = videoOf(slide);
    if (!v) return;
    v.pause();
    v.controls = false;
    slide.classList.remove('is-playing');
  }
  slides.forEach(function (slide) {
    var v = videoOf(slide);
    if (!v) return;
    v.addEventListener('ended', function () { stopVideo(slide); v.currentTime = 0; restartTimer(); });
  });

  /* ---- tapping the video slide plays it ---- */
  var dragged = false;
  slides.forEach(function (slide) {
    if (!videoOf(slide)) return;
    slide.addEventListener('click', function () {
      if (dragged) return;                                    // it was a swipe, not a tap
      if (isPlaying(slide)) return;                           // the video's own controls handle it
      playVideo(slide);
    });
  });

  /* ---- arrows and keyboard ---- */
  carousel.querySelector('.carousel__arrow--prev').addEventListener('click', function () { go(current - 1); });
  carousel.querySelector('.carousel__arrow--next').addEventListener('click', function () { go(current + 1); });
  viewport.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
  });

  /* ---- swipe (touch) and drag (mouse) ---- */
  var startX = null, startY = 0, base = 0, dx = 0;
  viewport.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 || e.target.closest('button') || isPlaying(slides[current]) && e.target.closest('.is-active')) return;
    startX = e.clientX; startY = e.clientY; dx = 0; dragged = false;
    base = offsetFor(current);
  });
  viewport.addEventListener('pointermove', function (e) {
    if (startX === null) return;
    dx = e.clientX - startX;
    if (!dragged && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - startY)) {
      dragged = true;
      carousel.classList.add('is-dragging');
      clearTimeout(autoTimer);
      viewport.setPointerCapture(e.pointerId);
    }
    if (dragged) place(base - dx, true);
  });
  function endDrag() {
    if (startX === null) return;
    startX = null;
    carousel.classList.remove('is-dragging');
    if (!dragged) return;
    var step = Math.abs(dx) > viewport.clientWidth * 0.15 ? (dx < 0 ? 1 : -1) : 0;
    go(current + step);
    setTimeout(function () { dragged = false; }, 0);          // let the click after a swipe be ignored
  }
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);

  // The browser can scroll the viewport itself (e.g. when a video takes focus);
  // only the track should move, so undo that.
  viewport.addEventListener('scroll', function () { viewport.scrollLeft = 0; });

  // Keep the active slide centred when the window size changes
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { place(offsetFor(current), false); }, 100);
  });


  /* -------------------------------------------------------------------
     2. LIGHTBOX (full screen, photos only)
     ------------------------------------------------------------------- */
  var box = document.querySelector('.lightbox');
  var boxImg = box.querySelector('img');
  var boxTitle = box.querySelector('figcaption strong');
  var boxCap = box.querySelector('figcaption span');
  var lastFocus = null;

  function fillBox() {
    var slide = slides[current];
    var img = slide.querySelector('img');
    boxImg.src = img.src;
    boxImg.alt = img.alt;
    boxTitle.textContent = slide.querySelector('h3').textContent;
    boxCap.textContent = slide.querySelector('p').textContent;
  }
  function openBox() {
    lastFocus = document.activeElement;
    lightboxOpen = true; restartTimer();
    fillBox();
    box.hidden = false;
    document.body.classList.add('no-scroll');
    box.querySelector('.lightbox__close').focus();
  }
  function closeBox() {
    box.hidden = true;
    document.body.classList.remove('no-scroll');
    lightboxOpen = false; restartTimer();
    if (lastFocus) lastFocus.focus();
  }
  function moveBox(d) {
    var i = current;
    do { i = (i + d + slides.length) % slides.length; } while (videoOf(slides[i]));   // skip videos
    go(i); fillBox();
  }

  expand.addEventListener('click', openBox);
  box.querySelector('.lightbox__close').addEventListener('click', closeBox);
  box.querySelector('.lightbox__prev').addEventListener('click', function () { moveBox(-1); });
  box.querySelector('.lightbox__next').addEventListener('click', function () { moveBox(1); });
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') closeBox();
    if (e.key === 'ArrowLeft') moveBox(-1);
    if (e.key === 'ArrowRight') moveBox(1);
  });

  go(0, false);
})();
