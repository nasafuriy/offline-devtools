/* Design linear, radial and conic gradients with three color stops and a live preview. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h;

  DevBox.register({
    id: 'gradient', icon: '◒', category: 'visual',
    keywords: 'css gradient background linear radial conic color stops',
    name: { en: 'CSS Gradient', uz: 'CSS gradiyenti', ru: 'Градиент CSS' },
    desc: {
      en: 'Design linear, radial and conic gradients with three color stops and a live preview.',
      uz: 'Uch rangli chiziqli, radial va konusli gradiyentlar yarating.',
      ru: 'Настройте три цвета линейного, радиального или конического градиента.'
    },

    mount: function (root, ctx) {
      var type = ui.select({ label: 'Shape', options: ['linear', 'radial', 'conic'], value: ctx.store.get('type', 'linear'), onchange: run });
      var angle = ui.input({ label: 'Angle', type: 'range', min: 0, max: 360, value: ctx.store.get('angle', 125), oninput: run });
      var stop = ui.input({ label: 'Middle stop', type: 'range', min: 0, max: 100, value: ctx.store.get('stop', 48), oninput: run });
      var colors = ctx.store.get('colors', ['#082956', '#5062f2', '#62f7cd']).map(function (value, i) {
        return ui.input({ type: 'color', label: ['Start', 'Middle', 'End'][i], value: value, oninput: run });
      });
      var preview = h('div', { style: { height: '220px', borderRadius: '12px' } });
      var out = ui.output({ title: 'CSS' });
      function run() {
        var hex = colors.map(function (c) { return c.value; });
        var start = type.value === 'radial' ? 'circle' : (type.value === 'conic' ? 'from ' : '') + angle.value + 'deg';
        var gradient = type.value + '-gradient(' + start + ', ' + hex[0] + ' 0%, ' + hex[1] + ' ' + stop.value + '%, ' + hex[2] + ' 100%)';
        preview.style.background = gradient;
        angle.control.disabled = type.value === 'radial';
        out.set('background: ' + gradient + ';');
        ctx.store.set('type', type.value);
        ctx.store.set('angle', angle.value);
        ctx.store.set('stop', stop.value);
        ctx.store.set('colors', hex);
      }
      function palette(name, values) {
        return ui.chip(name, function () {
          colors.forEach(function (c, i) { c.value = values[i]; });
          run();
        });
      }
      root.append(ui.card('Preview', preview, h('div.row.mt12',
        palette('Lagoon', ['#082956', '#5062f2', '#62f7cd']),
        palette('Dusk', ['#39146b', '#ec5189', '#ffcc83']),
        palette('Forest', ['#082c37', '#1e8a70', '#ceef88']),
        ui.btn('Reverse', function () {
          var first = colors[0].value;
          colors[0].value = colors[2].value;
          colors[2].value = first;
          stop.value = 100 - stop.value;
          run();
        }, 'sm'))),
        ui.card('Gradient', h('div.grid3', type, angle, stop), h('div.grid3.mt12', colors)), out);
      run();
    }
  });
})();
