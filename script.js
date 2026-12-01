(() => {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  /* меню */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  }

  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('click', function (e) {
    if (burger.getAttribute('aria-expanded') === 'true' && !e.target.closest('.header')) {
      setMenu(false);
    }
  });

  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
    if (mq.matches) setMenu(false);
  });

  /* появление секций */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* лайтбокс */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbClose = document.getElementById('lb-close');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  var current = 0;
  var lastFocus = null;
  var hideTimer = null;

  function show(index) {
    current = (index + triggers.length) % triggers.length;
    var btn = triggers[current];
    var img = btn.querySelector('img');
    var cap = btn.parentElement.querySelector('figcaption');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function openBox(index) {
    clearTimeout(hideTimer);
    lastFocus = document.activeElement;
    show(index);
    lightbox.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
      lbClose.focus();
    });
  }

  function closeBox() {
    if (lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    hideTimer = setTimeout(function () {
      lightbox.hidden = true;
      lbImg.removeAttribute('src');
    }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  triggers.forEach(function (btn, i) {
    btn.addEventListener('click', function () { openBox(i); });
  });
  lbClose.addEventListener('click', closeBox);
  lbPrev.addEventListener('click', function () { show(current - 1); });
  lbNext.addEventListener('click', function () { show(current + 1); });
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeBox();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!lightbox.hidden) closeBox();
      else if (burger.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        burger.focus();
      }
      return;
    }
    if (lightbox.hidden) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'Tab') {
      var items = [lbClose, lbPrev, lbNext];
      var idx = items.indexOf(document.activeElement);
      e.preventDefault();
      if (e.shiftKey) idx = idx <= 0 ? items.length - 1 : idx - 1;
      else idx = idx === items.length - 1 ? 0 : idx + 1;
      items[idx].focus();
    }
  });

  /* форма заявки */
  var form = document.getElementById('request-form');
  var nameInput = document.getElementById('f-name');
  var phoneInput = document.getElementById('f-phone');
  var itemInput = document.getElementById('f-item');
  var msgInput = document.getElementById('f-msg');
  var nameErr = document.getElementById('e-name');
  var phoneErr = document.getElementById('e-phone');
  var status = document.getElementById('form-status');

  function setError(input, box, text) {
    box.textContent = text;
    if (text) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  nameInput.addEventListener('input', function () { setError(nameInput, nameErr, ''); });
  phoneInput.addEventListener('input', function () { setError(phoneInput, phoneErr, ''); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = nameInput.value.trim();
    var phone = phoneInput.value.trim();
    var digits = phone.replace(/\D/g, '');
    var ok = true;

    if (!name) {
      setError(nameInput, nameErr, 'Укажите, как к вам обращаться');
      ok = false;
    } else {
      setError(nameInput, nameErr, '');
    }

    if (digits.length < 10) {
      setError(phoneInput, phoneErr, 'Введите телефон, не меньше 10 цифр');
      ok = false;
    } else {
      setError(phoneInput, phoneErr, '');
    }

    if (!ok) {
      status.textContent = '';
      (name ? phoneInput : nameInput).focus();
      return;
    }

    var subject = 'Оценить по фото: ' + itemInput.value;
    var lines = [
      'Имя: ' + name,
      'Телефон: ' + phone,
      'Вещь: ' + itemInput.value,
      'Описание: ' + (msgInput.value.trim() || 'не указано'),
      '',
      'Фото вещи прикладываю к письму.'
    ];
    var href = 'mailto:rolman76@mail.ru?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\n'));

    status.textContent = 'Открываем письмо. Приложите к нему фото вещи или отправьте их во ВКонтакте: vk.ru/vladimir.rolman';
    window.location.href = href;
  });
})();
