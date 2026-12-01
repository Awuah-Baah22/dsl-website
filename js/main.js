/* =====================================================================
   MAIN.JS  -  runs on every page
   Each block is a small, self-contained feature. If an element is not on
   the page, its block simply does nothing.

      1. Header (height, shadow on scroll)
      2. Mobile menu and dropdowns (sub-links fold open on phones)
      3. Scroll-in animation (.reveal)
      4. Photo slots (img[data-slot])
      5. Logo strips (auto-scroll + drag)
      6. Drag-to-scroll rows (Siemens products)
      7. Back to top button and footer year
      8. Contact form (validation, appointment fields, Netlify)
   ===================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;


  /* -------------------------------------------------------------------
     1. HEADER
     Saves the header height in --header-h (used by the mobile menu and
     by anchor links) and adds a shadow once the page is scrolled.
     ------------------------------------------------------------------- */
  var header = document.querySelector('.site-header');

  function setHeaderHeight() {
    if (header) root.style.setProperty('--header-h', header.offsetHeight + 'px');
  }
  setHeaderHeight();
  window.addEventListener('resize', setHeaderHeight);

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (toTop) toTop.classList.toggle('is-visible', y > 600);
  }


  /* -------------------------------------------------------------------
     2. MOBILE MENU AND DROPDOWNS
     ------------------------------------------------------------------- */
  var toggle = document.querySelector('.nav-toggle');

  function closeMenu() {
    document.body.classList.remove('menu-open', 'no-scroll');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = !document.body.classList.contains('menu-open');
      document.body.classList.toggle('menu-open', open);
      document.body.classList.toggle('no-scroll', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    // Close the menu after a link inside it is tapped, or on Escape
    document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
    // Close it if the screen is widened back to desktop size
    window.addEventListener('resize', function () { if (window.innerWidth > 1180) closeMenu(); });
  }

  // In the mobile menu, Projects and About open and close their sub-links.
  // A small arrow button is added beside each one (the name still opens the page).
  document.querySelectorAll('.nav .has-dropdown').forEach(function (item, n) {
    var link = item.querySelector('.nav__link');
    var list = item.querySelector('.nav__dropdown');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav__expand';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Show ' + link.textContent.trim() + ' links');
    list.id = list.id || 'nav-sub-' + n;
    btn.setAttribute('aria-controls', list.id);
    btn.innerHTML = '<svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
    link.insertAdjacentElement('afterend', btn);
    btn.addEventListener('click', function () {
      var open = !item.classList.contains('is-expanded');
      item.classList.toggle('is-expanded', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', (open ? 'Hide ' : 'Show ') + link.textContent.trim() + ' links');
    });
  });


  /* -------------------------------------------------------------------
     3. SCROLL-IN ANIMATION
     Anything with class="reveal" fades up when it scrolls into view.
     Cards that share a parent appear one after another (staggered).
     ------------------------------------------------------------------- */
  var revealItems = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        // Stagger: position among the .reveal siblings x 110ms (max 5 steps)
        var siblings = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.classList.contains('reveal'); });
        el.style.setProperty('--delay', Math.min(siblings.indexOf(el), 5) * 110 + 'ms');
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }


  /* -------------------------------------------------------------------
     4. PHOTO SLOTS
     <img data-slot src="images/..."> is a place for your own photo.
     - File found   -> parent gets .has-photo (photo fades in)
     - File missing -> parent gets .no-photo (placeholder shows)
     - data-fallback="file.svg" -> shows that picture instead while the
       photo is missing (used on the ENI cards)
     ------------------------------------------------------------------- */
  document.querySelectorAll('img[data-slot]').forEach(function (img) {
    var box = img.parentElement;
    function ok()   { box.classList.add('has-photo'); box.classList.remove('no-photo'); }
    function fail() {
      var backup = img.dataset.fallback;
      if (backup && img.getAttribute('src') !== backup) { img.src = backup; return; }
      box.classList.add('no-photo'); box.classList.remove('has-photo');
    }

    if (img.complete) {
      (img.naturalWidth > 0) ? ok() : fail();
    }
    img.addEventListener('load', ok);
    img.addEventListener('error', fail);
  });


  /* -------------------------------------------------------------------
     5. LOGO STRIPS
     - Moves by itself (slowly).
     - Keeps moving at the same pace when the mouse is over it.
     - Visitors can drag with the mouse or swipe with a finger, back
       and forth. Dragging is smoothed; when they let go it glides on,
       slows down naturally and eases back into its normal pace.
     - data-direction="right" makes a strip move the other way.
     The list of logos is copied once so it can loop without a gap.
     ------------------------------------------------------------------- */
  document.querySelectorAll('.logo-strip').forEach(function (strip) {
    var track = strip.querySelector('.logo-strip__track');
    if (!track) return;

    // Show the logo when its file loads, otherwise keep the company name
    function watchLogo(item) {
      var img = item.querySelector('img');
      if (!img) return;
      function ok() { if (img.naturalWidth > 0) item.classList.add('has-logo'); }
      if (img.complete) ok();
      img.addEventListener('load', ok);
    }
    Array.prototype.forEach.call(track.children, watchLogo);

    // Copy the logos once for a seamless loop (copies are hidden from screen readers)
    Array.prototype.slice.call(track.children).forEach(function (item) {
      var copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
      watchLogo(copy);
    });

    var speed = 0.5 * (strip.dataset.direction === 'right' ? -1 : 1); // normal pace, pixels per frame
    var FOLLOW = 0.35;      // while dragging, how quickly the strip catches up with the mouse (0 to 1)
    var FRICTION = 0.94;    // after letting go, how quickly the throw slows down (closer to 1 = longer glide)
    var EASE_BACK = 0.04;   // how gently it returns to the normal pace

    // pos is the strip's exact position and is never wrapped, so smoothing and
    // gliding work across the loop point; only what is drawn is wrapped.
    var pos = 0, target = 0, velocity = 0, pace = speed;
    var mode = 'auto';      // 'auto' | 'drag' | 'glide' | 'touch'
    var startX = 0, startPos = 0, samples = [], touchTimer = null;

    function half() { return track.scrollWidth / 2; }

    // Draw the position: whole pixels through scrollLeft, and the leftover
    // fraction through a tiny shift of the track, so movement is perfectly even.
    function draw() {
      var h = half();
      if (h <= 0) return;
      var x = ((pos % h) + h) % h;
      var whole = Math.floor(x);
      strip.scrollLeft = whole;
      track.style.transform = 'translateX(' + (whole - x) + 'px)';
    }

    function tick() {
      if (mode === 'drag') {
        pos += (target - pos) * FOLLOW;
      } else if (mode === 'glide') {
        pos += velocity;
        velocity *= FRICTION;
        // Once the throw has slowed to about the normal pace, hand over smoothly
        if (Math.abs(velocity) <= Math.abs(speed) || reduceMotion) { mode = 'auto'; pace = reduceMotion ? 0 : velocity; }
      } else if (mode === 'auto' && !reduceMotion) {
        pace += (speed - pace) * EASE_BACK;
        pos += pace;
      }
      if (mode !== 'touch') draw();
      requestAnimationFrame(tick);
    }
    if (speed < 0) pos = half() / 2;
    requestAnimationFrame(tick);

    // Mouse / pen dragging
    strip.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') return; // touch uses native swipe below
      mode = 'drag';
      startX = e.clientX; startPos = target = pos;
      samples = [{ x: e.clientX, t: e.timeStamp }];
      strip.classList.add('is-dragging');
      strip.setPointerCapture(e.pointerId);
    });
    strip.addEventListener('pointermove', function (e) {
      if (mode !== 'drag') return;
      target = startPos - (e.clientX - startX);       // drawn on the next frame, not here
      samples.push({ x: e.clientX, t: e.timeStamp });
      if (samples.length > 6) samples.shift();         // keep only the last moments of the drag
    });
    function endDrag() {
      if (mode !== 'drag') return;
      strip.classList.remove('is-dragging');
      // Throw speed from the last ~100 ms of movement, in pixels per frame
      var last = samples[samples.length - 1], first = samples[0];
      for (var i = samples.length - 1; i >= 0; i--) { if (last.t - samples[i].t > 100) break; first = samples[i]; }
      var ms = last.t - first.t;
      velocity = ms > 0 ? -(last.x - first.x) / ms * 16.7 : 0;
      velocity = Math.max(-40, Math.min(40, velocity)); // no wild flings
      pos = target;
      mode = 'glide';
    }
    strip.addEventListener('pointerup', endDrag);
    strip.addEventListener('pointercancel', endDrag);

    // Hovering does not pause it: the strip keeps its pace until someone drags.
    // Leaving the strip mid-drag ends the drag.
    strip.addEventListener('mouseleave', endDrag);

    // Touch: the phone scrolls natively (with its own glide); when it settles,
    // the strip picks up from there and eases back to its normal pace.
    function settleSoon() {
      clearTimeout(touchTimer);
      touchTimer = setTimeout(function () { mode = 'auto'; pace = 0; }, 200);
    }
    strip.addEventListener('touchstart', function () {
      mode = 'touch'; clearTimeout(touchTimer);
      track.style.transform = '';                     // native scrolling takes over
    }, { passive: true });
    strip.addEventListener('touchend', settleSoon, { passive: true });
    strip.addEventListener('scroll', function () {
      if (mode !== 'touch') return;                   // our own drawing also fires scroll events
      pos = strip.scrollLeft;
      settleSoon();
    }, { passive: true });

    // Stop images being dragged out as files
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });


  /* -------------------------------------------------------------------
     6. DRAG-TO-SCROLL ROWS (Siemens product rows)
     Lets mouse users click and drag the row sideways. A short drag does
     not count as a click, so links are not opened by mistake.
     ------------------------------------------------------------------- */
  document.querySelectorAll('.product-row__track').forEach(function (row) {
    var down = false, moved = false, startX = 0, startLeft = 0;

    row.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false;
      startX = e.clientX; startLeft = row.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; row.classList.add('is-dragging'); }
      if (moved) row.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false;
      row.classList.remove('is-dragging');
    });
    // Cancel the click that follows a drag
    row.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
    }, true);
  });


  /* -------------------------------------------------------------------
     7. BACK TO TOP BUTTON AND FOOTER YEAR
     ------------------------------------------------------------------- */
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });


  /* -------------------------------------------------------------------
     8. CONTACT FORM
     - Checks the required fields before sending.
     - "Book a meeting" shows the date / time / location fields.
       Links ending in ?book open the form with these fields showing.
     - Sends through Web3Forms (https://web3forms.com):
         * the email subject is the "Service required" option chosen
         * "Office" picks the inbox (one Web3Forms access key per inbox)
         * replies go straight to the visitor's email address
     ------------------------------------------------------------------- */
  // Access keys from web3forms.com. Each key belongs to one inbox.
  // They are meant to be public, so keeping them here is fine.
  var INBOX_KEYS = {
    ghana:      'PASTE-KEY-FOR-sales@pmdgl.com',
    mozambique: 'PASTE-KEY-FOR-g.a.dossantos@pmdgl.com'
  };
  var SEND_URL = 'https://api.web3forms.com/submit';

  var form = document.querySelector('#contact-form');
  if (!form) return;

  var msg       = form.querySelector('.form__message');
  var bookBtn   = form.querySelector('[data-book-toggle]');
  var extra     = form.querySelector('#appointment-fields');
  var typeInput = form.querySelector('input[name="request_type"]');
  var sendBtn   = form.querySelector('button[type="submit"]');

  function showMessage(text, good) {
    msg.textContent = text;
    msg.className = 'form__message ' + (good ? 'is-ok' : 'is-err');
  }

  function setBooking(on) {
    extra.hidden = !on;
    bookBtn.setAttribute('aria-expanded', String(on));
    bookBtn.textContent = on ? 'Just send a message' : 'Book a meeting';
    typeInput.value = on ? 'Appointment' : 'Message';
    sendBtn.textContent = on ? 'Request appointment' : 'Send enquiry';
  }

  if (bookBtn && extra) {
    bookBtn.addEventListener('click', function () { setBooking(extra.hidden); });
    if (/[?&]book\b/.test(location.search)) setBooking(true);
  }

  // Links ending in ?topic=siemens pick the Siemens option in "Service you need"
  var topic = new URLSearchParams(location.search).get('topic');
  var service = form.querySelector('select[name="service"]');
  if (topic && service) {
    Array.prototype.forEach.call(service.options, function (o) {
      if (o.dataset.topic === topic) service.value = o.value || o.text;
    });
  }

  // Remove the red border as soon as the visitor fixes a field
  form.addEventListener('input', function (e) {
    if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) e.target.classList.remove('is-invalid');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    // 1) Validate
    var firstBad = null;
    form.querySelectorAll('[required]').forEach(function (field) {
      var bad = !field.checkValidity();
      field.classList.toggle('is-invalid', bad);
      if (bad && !firstBad) firstBad = field;
    });
    if (firstBad) {
      showMessage('Please fill in the highlighted fields.', false);
      firstBad.focus();
      return;
    }

    // 2) Spam trap filled in (only bots see it): pretend it worked, send nothing
    if (form.querySelector('[name="company_website"]').value) {
      window.location.href = form.getAttribute('action');
      return;
    }

    var f = form.elements;   // the form's fields by name
    var key = INBOX_KEYS[f.contact_office.value];
    if (!key || key.indexOf('PASTE-KEY') === 0) {
      showMessage('The form is not connected to an inbox yet. Please call or email us instead.', false);
      return;
    }

    // 3) Build the email. Field names become the labels in the email.
    var booking = typeInput.value === 'Appointment';
    var data = {
      access_key: key,
      subject: f.service.value,
      from_name: 'Dos Santos website',
      replyto: f.email.value,
      'Name': f.name.value,
      'Email': f.email.value,
      'Phone': f.phone.value || '-',
      'Company': f.company.value || '-',
      'Office': f.contact_office.options[f.contact_office.selectedIndex].text,
      'Service required': f.service.value,
      'Request': booking ? 'Meeting request' : 'Message',
      'Message': f.message.value
    };
    if (booking) {
      data['Preferred date'] = f.preferred_date.value || 'Any date';
      data['Preferred time'] = f.preferred_time.value || 'Any time';
      data['Meeting location'] = f.office.value;
    }

    // 4) Send, then go to the thank-you page
    sendBtn.disabled = true;
    showMessage('Sending…', true);
    fetch(SEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().then(function (json) {
        if (!res.ok || !json.success) throw new Error(json.message || res.status);
        window.location.href = form.getAttribute('action');
      });
    }).catch(function () {
      sendBtn.disabled = false;
      showMessage('Sorry, the message could not be sent. Please call or email us instead.', false);
    });
  });
})();
