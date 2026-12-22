/* Reduce dimensions to a ratio and calculate a matching width or height in pixels. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h, convert = DevBox.convert;

  DevBox.register({
    id: 'aspect', icon: '▭', category: 'visual',
    keywords: 'aspect ratio resize dimensions width height pixels resolution screen',
    name: { en: 'Aspect Ratio', uz: 'Tomonlar nisbati', ru: 'Соотношение сторон' },
    desc: {
      en: 'Reduce dimensions to a ratio and calculate a matching width or height in pixels.',
      uz: 'Tomonlar nisbatini saqlab yangi kenglik yoki balandlikni hisoblang.',
      ru: 'Вычислите пропорции и новую ширину или высоту в пикселях.'
    },

    mount: function (root, ctx) {
      function number(label, value) {
        return ui.input({ label: label, type: 'number', min: 1, max: 1000000, step: 1,
          value: ctx.store.get(label, value), oninput: ui.debounce(run, 120) });
      }
      var w = number('Source width', 1920), ht = number('Source height', 1080), size = number('Target pixels', 1280);
      var side = ui.select({ label: 'Set by', options: ['Width','Height'], value: ctx.store.get('side', 'Width'), onchange: run });
      var stats = h('div.stat-row'), out = ui.output({ title: 'CSS' });
      var shape = h('div', { style: { background: 'var(--accent)', borderRadius: '5px', minWidth: '1px', minHeight: '1px' } });
      function run() {
        ui.clear(stats);
        try {
          var d = convert.dimensions(+w.value, +ht.value, +size.value, side.value === 'Height');
          ctx.store.set('Source width', w.value);
          ctx.store.set('Source height', ht.value);
          ctx.store.set('Target pixels', size.value);
          ctx.store.set('side', side.value);
          stats.append(ui.stat(d.x + ':' + d.y, 'Ratio'), ui.stat(d.width, 'Width (px)'), ui.stat(d.height, 'Height (px)'));
          shape.hidden = false;
          shape.style.width = Math.min(144, 144 * d.x / d.y) + 'px';
          shape.style.height = Math.min(144, 144 * d.y / d.x) + 'px';
          out.set('aspect-ratio: ' + d.x + ' / ' + d.y + ';');
        } catch (err) {
          shape.hidden = true;
          out.set('');
          stats.appendChild(ui.banner('err', err.message));
        }
      }
      function preset(x, y) {
        return ui.chip(x + ':' + y, function () { w.value = x; ht.value = y; run(); });
      }
      root.append(ui.card('Source dimensions', h('div.grid2', w, ht),
        h('div.row.mt12', preset(16,9), preset(9,16), preset(4,3), preset(1,1), preset(3,2),
          ui.btn('Swap', function () { var old = w.value; w.value = ht.value; ht.value = old; run(); }, 'sm'))),
        ui.card('Resize', h('div.grid2', side, size), h('div.mt12', stats),
          h('div.mt12', { style: { display: 'grid', placeItems: 'center' } }, shape)),
        out, h('div.note', 'The calculated dimension is rounded to the nearest whole pixel, with a minimum of one pixel.'));
      run();
    }
  });
})();
