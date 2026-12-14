/* ============================================================
   صفحة هبوط: دراسة جدوى الكافيهات والكافتيريات
   ============================================================ */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- بيانات نماذج المشاريع (عدّل الأرقام من هنا) ---------- */
  var COST_LABELS = ['الخامات', 'العمالة', 'الإيجار', 'التجهيزات', 'التسويق وأخرى'];
  var COST_COLORS = ['#69cbf2', '#8fdcf8', '#cff0fc', '#0d7aa8', '#ffffff'];

  var MODELS = {
    specialty: {
      name: 'كافيه قهوة مختصة',
      setup: 520000,
      revenue: 1150000,
      payback: 17,
      margin: 26,
      breakMonth: 11,
      costs: [28, 22, 18, 22, 10],
      setupMonths: 'خلال 4 أشهر',
      launchMonth: 'الشهر 5',
      expandYear: 'السنة الثانية'
    },
    cafeteria: {
      name: 'كافتيريا شعبية',
      setup: 210000,
      revenue: 640000,
      payback: 11,
      margin: 19,
      breakMonth: 7,
      costs: [34, 18, 22, 16, 10],
      setupMonths: 'خلال 2-3 أشهر',
      launchMonth: 'الشهر 3',
      expandYear: 'السنة الأولى'
    },
    bakery: {
      name: 'كافيه + مخبز',
      setup: 680000,
      revenue: 1480000,
      payback: 19,
      margin: 28,
      breakMonth: 14,
      costs: [32, 26, 16, 17, 9],
      setupMonths: 'خلال 5 أشهر',
      launchMonth: 'الشهر 6',
      expandYear: 'السنة الثالثة'
    }
  };

  /* ---------- أدوات ---------- */
  function formatMoney(n) {
    return Math.round(n).toLocaleString('en-US');
  }

  function animateValue(el, from, to, duration, formatter) {
    if (!el) return;
    if (prefersReducedMotion || duration <= 0) {
      el.textContent = formatter(to);
      return;
    }
    var startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); /* easeOutCubic */
      el.textContent = formatter(from + (to - from) * eased);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatter(to);
      }
    }
    window.requestAnimationFrame(step);
  }

  /* ---------- الهيدر: ظل عند السكرول + قائمة الجوال + Parallax خفيف ---------- */
  var header = document.getElementById('siteHeader');
  var heroGlow = document.getElementById('heroGlow1');
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', y > 8);
    if (heroGlow && !prefersReducedMotion && y < 900) {
      heroGlow.style.transform = 'translateY(' + (y * 0.12) + 'px)';
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
  onScroll();

  var menuBtn = document.getElementById('menuBtn');
  var mainNav = document.getElementById('mainNav');
  if (menuBtn && mainNav) {
    menuBtn.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Scroll Reveal ---------- */
  var revealObserver = null;
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- عدّادات شريط الثقة ---------- */
  var counters = document.querySelectorAll('.counter');
  var counterObserver = null;

  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10) || 0;
    animateValue(el, 0, target, 1200, function (v) {
      var formatted =
        decimals > 0
          ? v.toLocaleString('en-US', {
              minimumFractionDigits: decimals,
              maximumFractionDigits: decimals
            })
          : Math.round(v).toLocaleString('en-US');
      return prefix + formatted + suffix;
    });
  }

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- الإنفوجرافيك التفاعلي ---------- */
  var donutSvg = document.getElementById('donutChart');
  var donutWrap = document.getElementById('donutWrap');
  var legendEl = document.getElementById('costLegend');
  var donutTotalEl = document.getElementById('donutTotal');
  var setupEl = document.getElementById('statSetup');
  var revenueEl = document.getElementById('statRevenue');
  var paybackEl = document.getElementById('statPayback');
  var marginBar = document.getElementById('marginBar');
  var marginVal = document.getElementById('marginVal');
  var breakBar = document.getElementById('breakBar');
  var breakVal = document.getElementById('breakVal');
  var modelNameEl = document.getElementById('modelName');
  var tlSetupEl = document.getElementById('tlSetup');
  var tlLaunchEl = document.getElementById('tlLaunch');
  var tlBreakEl = document.getElementById('tlBreak');
  var tlExpandEl = document.getElementById('tlExpand');
  var tabs = document.querySelectorAll('.tab');
  var panel = document.getElementById('infoPanel');

  var RADIUS = 80;
  var CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  var currentModel = 'specialty';
  var currentValues = { setup: 0, revenue: 0, payback: 0 };

  function buildDonut(costs, animate) {
    if (!donutSvg) return;
    while (donutSvg.firstChild) donutSvg.removeChild(donutSvg.firstChild);

    var ns = 'http://www.w3.org/2000/svg';
    var track = document.createElementNS(ns, 'circle');
    track.setAttribute('cx', '100');
    track.setAttribute('cy', '100');
    track.setAttribute('r', String(RADIUS));
    track.setAttribute('fill', 'none');
    track.setAttribute('stroke', 'rgba(255,255,255,0.1)');
    track.setAttribute('stroke-width', '26');
    donutSvg.appendChild(track);

    var accumulated = 0;
    var segments = costs.map(function (pct, i) {
      var seg = document.createElementNS(ns, 'circle');
      seg.setAttribute('cx', '100');
      seg.setAttribute('cy', '100');
      seg.setAttribute('r', String(RADIUS));
      seg.setAttribute('fill', 'none');
      seg.setAttribute('stroke', COST_COLORS[i % COST_COLORS.length]);
      seg.setAttribute('stroke-width', '26');
      var len = (pct / 100) * CIRCUMFERENCE;
      if (animate && !prefersReducedMotion) {
        seg.setAttribute('stroke-dasharray', '0 ' + CIRCUMFERENCE.toFixed(1));
      } else {
        seg.setAttribute('stroke-dasharray', len.toFixed(1) + ' ' + (CIRCUMFERENCE - len).toFixed(1));
      }
      seg.setAttribute('stroke-dashoffset', (-accumulated).toFixed(1));
      seg.setAttribute('data-len', len.toFixed(1));
      seg.setAttribute('data-rest', (CIRCUMFERENCE - len).toFixed(1));
      donutSvg.appendChild(seg);
      accumulated += len;
      return seg;
    });

    if (animate && !prefersReducedMotion) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          segments.forEach(function (seg) {
            seg.setAttribute('stroke-dasharray', seg.getAttribute('data-len') + ' ' + seg.getAttribute('data-rest'));
          });
        });
      });
    }
  }

  function buildLegend(costs) {
    if (!legendEl) return;
    legendEl.innerHTML = '';
    costs.forEach(function (pct, i) {
      var li = document.createElement('li');
      var swatch = document.createElement('span');
      swatch.className = 'swatch';
      swatch.style.background = COST_COLORS[i % COST_COLORS.length];
      swatch.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.textContent = COST_LABELS[i];
      var val = document.createElement('b');
      val.textContent = pct + '%';
      li.appendChild(swatch);
      li.appendChild(label);
      li.appendChild(val);
      legendEl.appendChild(li);
    });
  }

  function renderModel(key, animate) {
    var d = MODELS[key];
    if (!d) return;
    currentModel = key;

    buildDonut(d.costs, animate);
    buildLegend(d.costs);

    var dur = animate ? 1100 : 0;
    animateValue(donutTotalEl, currentValues.setup, d.setup, dur, formatMoney);
    animateValue(setupEl, currentValues.setup, d.setup, dur, formatMoney);
    animateValue(revenueEl, currentValues.revenue, d.revenue, dur, formatMoney);
    animateValue(paybackEl, currentValues.payback, d.payback, dur, function (v) {
      return String(Math.round(v));
    });
    currentValues = { setup: d.setup, revenue: d.revenue, payback: d.payback };

    if (marginBar) marginBar.style.width = Math.min(d.margin * 2.4, 100) + '%';
    if (marginVal) marginVal.textContent = d.margin + '%';
    if (breakBar) breakBar.style.width = Math.min((d.breakMonth / 24) * 100, 100) + '%';
    if (breakVal) breakVal.textContent = 'الشهر ' + d.breakMonth;

    if (modelNameEl) modelNameEl.textContent = d.name;
    if (tlSetupEl) tlSetupEl.textContent = d.setupMonths;
    if (tlLaunchEl) tlLaunchEl.textContent = d.launchMonth;
    if (tlBreakEl) tlBreakEl.textContent = 'الشهر ' + d.breakMonth;
    if (tlExpandEl) tlExpandEl.textContent = d.expandYear;

    if (donutSvg) {
      donutSvg.setAttribute('aria-label',
        'رسم حلقي لتوزيع التكاليف في ' + d.name + ': ' +
        d.costs.map(function (p, i) { return COST_LABELS[i] + ' ' + p + '%'; }).join('، '));
    }
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-model');
      if (!key || key === currentModel) return;
      tabs.forEach(function (t) {
        var isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });
      if (panel) panel.setAttribute('aria-labelledby', tab.id);
      if (donutWrap && !prefersReducedMotion) {
        donutWrap.classList.remove('switching');
        void donutWrap.offsetWidth; /* restart animation */
        donutWrap.classList.add('switching');
      }
      renderModel(key, true);
    });
  });

  /* تشغيل الإنفوجرافيك عند أول ظهور له على الشاشة */
  var infoSection = document.getElementById('infographic');
  var infoPlayed = false;
  if (infoSection && 'IntersectionObserver' in window && !prefersReducedMotion) {
    var infoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !infoPlayed) {
          infoPlayed = true;
          renderModel(currentModel, true);
          infoObserver.disconnect();
        }
      });
    }, { threshold: 0.25 });
    infoObserver.observe(infoSection);
  } else {
    infoPlayed = true;
    renderModel(currentModel, false);
  }

  /* ---------- إنفوجرافيك الدراسة الدائري: إبراز جزء الحلقة عند تمرير/تركيز البطاقة ---------- */
  var ringSvg = document.querySelector('.ring-svg');
  if (ringSvg) {
    var ringNums = document.querySelectorAll('.ring-num');
    var ringSegs = ringSvg.querySelectorAll('.ring-seg');

    function setActiveSeg(seg, on) {
      ringSvg.classList.toggle('dim', on);
      ringSegs.forEach(function (s) {
        s.classList.toggle('active', on && s.getAttribute('data-seg') === seg);
      });
      ringNums.forEach(function (n) {
        n.classList.toggle('active', on && n.getAttribute('data-seg') === seg);
      });
    }

    document.querySelectorAll('.callout[data-seg]').forEach(function (card) {
      var seg = card.getAttribute('data-seg');
      card.addEventListener('mouseenter', function () { setActiveSeg(seg, true); });
      card.addEventListener('mouseleave', function () { setActiveSeg(seg, false); });
      card.addEventListener('focus', function () { setActiveSeg(seg, true); });
      card.addEventListener('blur', function () { setActiveSeg(seg, false); });
    });
  }

})();
