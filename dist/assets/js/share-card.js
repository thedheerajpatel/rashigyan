// Shareable Royal Gold PNG Story Card Generator (1080x1350 IG / WhatsApp Status)
// Zero external dependencies; uses navigator.share({ files }) with PNG download fallback
(function (root) {
  'use strict';

  function wrapLines(ctx, text, maxW) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCard(opts) {
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // Royal Ivory outer backdrop with subtle warm gradient
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#fcfbf7');
    bg.addColorStop(1, '#f4ede0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Outer Royal Navy border + Inner Gold hairline
    ctx.strokeStyle = '#12203a';
    ctx.lineWidth = 10;
    roundRect(ctx, 42, 42, W - 84, H - 84, 34);
    ctx.stroke();
    ctx.strokeStyle = '#b58b3e';
    ctx.lineWidth = 3;
    roundRect(ctx, 64, 64, W - 128, H - 128, 24);
    ctx.stroke();

    // Subtle sacred radial motif in upper center
    ctx.save();
    ctx.translate(W / 2, 235);
    ctx.strokeStyle = 'rgba(181, 139, 62, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
    for (var s = 0; s < 12; s++) {
      var a = (s * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 118, Math.sin(a) * 118);
      ctx.lineTo(Math.cos(a) * 150, Math.sin(a) * 150);
      ctx.stroke();
    }
    ctx.restore();

    // Brand Header
    ctx.fillStyle = '#8b6826';
    ctx.font = '700 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦  DHEERAJ ASTRO GURU  ✦', W / 2, 145);

    ctx.fillStyle = '#4e5563';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(String(opts.eyebrow || 'PERSONAL REPORT').toUpperCase(), W / 2, 198);

    // Title
    ctx.fillStyle = '#12203a';
    ctx.font = '700 56px Georgia, serif';
    var titleLines = wrapLines(ctx, opts.title || 'Your Report', 860).slice(0, 2);
    var ty = 290;
    titleLines.forEach(function (ln) {
      ctx.fillText(ln, W / 2, ty);
      ty += 66;
    });

    // Hero Navy Score Card
    var cardY = Math.max(410, ty + 24);
    var cardH = 310;
    ctx.fillStyle = '#12203a';
    roundRect(ctx, 110, cardY, W - 220, cardH, 28);
    ctx.fill();
    ctx.strokeStyle = '#b58b3e';
    ctx.lineWidth = 3;
    roundRect(ctx, 124, cardY + 14, W - 248, cardH - 28, 20);
    ctx.stroke();

    ctx.fillStyle = '#f0cf88';
    ctx.font = '700 124px Georgia, serif';
    ctx.fillText(String(opts.hero || '—'), W / 2, cardY + 160);

    if (opts.verdict) {
      ctx.fillStyle = '#fcfbf7';
      ctx.font = '600 34px system-ui, -apple-system, sans-serif';
      wrapLines(ctx, opts.verdict, 760).slice(0, 2).forEach(function (ln, idx) {
        ctx.fillText(ln, W / 2, cardY + 228 + idx * 42);
      });
    }

    // Bullet Points
    var by = cardY + cardH + 74;
    ctx.textAlign = 'left';
    var bullets = Array.isArray(opts.bullets) ? opts.bullets.slice(0, 4) : [];
    bullets.forEach(function (b) {
      ctx.fillStyle = '#b58b3e';
      ctx.beginPath();
      ctx.arc(146, by - 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1d2433';
      ctx.font = '600 31px system-ui, -apple-system, sans-serif';
      var bLines = wrapLines(ctx, b, 770).slice(0, 2);
      bLines.forEach(function (ln, li) {
        ctx.fillText(ln, 174, by + li * 40);
      });
      by += Math.max(66, bLines.length * 42 + 24);
    });

    // Footer divider & CTA
    ctx.strokeStyle = 'rgba(181, 139, 62, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(140, H - 188);
    ctx.lineTo(W - 140, H - 188);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#12203a';
    ctx.font = '600 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(opts.footer || 'Apna free report dekhein aur WhatsApp par share karein:', W / 2, H - 138);

    ctx.fillStyle = '#8b6826';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText('dheerajastroguru.pages.dev', W / 2, H - 92);

    return canvas;
  }

  function share(opts) {
    if (typeof document === 'undefined') return Promise.resolve(false);
    var fileName = (opts.fileName || 'dheeraj-astro-guru-card') + '.png';
    var canvas = drawCard(opts);
    return new Promise(function (resolve) {
      if (!canvas.toBlob) {
        try {
          var a0 = document.createElement('a');
          a0.href = canvas.toDataURL('image/png');
          a0.download = fileName;
          a0.click();
        } catch (e) {}
        resolve(true);
        return;
      }
      canvas.toBlob(function (blob) {
        if (!blob) { resolve(false); return; }
        var file;
        try { file = new File([blob], fileName, { type: 'image/png' }); } catch (e) {}
        if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
          navigator.share({
            files: [file],
            title: opts.title || 'Dheeraj Astro Guru',
            text: (opts.verdict ? opts.verdict + ' — ' : '') + 'Check yours free at https://dheerajastroguru.pages.dev'
          }).then(function () { resolve(true); }).catch(function () {
            downloadBlob(blob, fileName);
            resolve(true);
          });
          return;
        }
        downloadBlob(blob, fileName);
        resolve(true);
      }, 'image/png');
    });
  }

  function downloadBlob(blob, fileName) {
    try {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(url);
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 1000);
    } catch (e) {}
  }

  var api = { drawCard: drawCard, share: share };
  root.ShareCard = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
