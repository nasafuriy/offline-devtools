/* Adjust offsets, blur, spread and opacity, then copy the box-shadow declaration. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h;

  DevBox.register({
    id: 'shadow', icon: '◩', category: 'visual',
    keywords: 'css box shadow generator inset spread blur opacity',
    name: { en: 'CSS Box Shadow', uz: 'CSS soya generatori', ru: 'Тень CSS' },
    desc: {
      en: 'Adjust offsets, blur, spread and opacity, then copy the box-shadow declaration.',
      uz: 'Soyaning siljishi, yoyilishi va shaffofligini sozlab, CSS kodini oling.',
      ru: 'Настройте смещение, размытие, размер и прозрачность тени и скопируйте CSS.'
    },

    mount: function (root, ctx) {
      var tile = h('div', { style: { background: '#fff', width: '42%', height: '104px', borderRadius: '18px' } });
      var preview = h('div', { style: { background: '#e8edf6', display: 'grid', placeItems: 'center', height: '238px', overflow: 'hidden', borderRadius: '12px' } }, tile);
      var color = ui.input({ type: 'color', label: 'Shadow color', value: ctx.store.get('color', '#18254c'), oninput: run });
      var inset = ui.checkbox('Inset', ctx.store.get('inset', false), run);
      var out = ui.output({ title: 'CSS' });
      var settings = [['Horizontal', -60, 60, 0], ['Vertical', -60, 60, 16], ['Blur', 0, 100, 36], ['Spread', -40, 40, -8], ['Opacity', 0, 100, 32]];
      var sliders = settings.map(function (s) {
        return ui.input({ label: s[0], type: 'range', min: s[1], max: s[2], value: ctx.store.get(s[0], s[3]), oninput: run });
      });
      function run() {
        var values = sliders.map(function (slider, i) {
          var label = settings[i][0];
          var value = slider.value + (i === 4 ? '%' : 'px');
          slider.querySelector('label').textContent = label + ' · ' + value;
          ctx.store.set(label, slider.value);
          return value;
        });
        var rgb = color.value.slice(1).match(/../g).map(function (pair) { return parseInt(pair, 16); });
        var css = (inset.checked ? 'inset ' : '') + values.slice(0, 4).join(' ') + ' rgba(' + rgb.join(', ') + ', ' + sliders[4].value / 100 + ')';
        tile.style.boxShadow = css;
        out.set('box-shadow: ' + css + ';');
        ctx.store.set('color', color.value);
        ctx.store.set('inset', inset.checked);
      }
      var reset = ui.btn('Reset', function () {
        sliders.forEach(function (s, i) { s.value = settings[i][3]; });
        inset.checked = false;
        color.value = '#18254c';
        run();
      }, 'sm');
      root.append(ui.card('Preview', preview),
        ui.card('Shadow', h('div.grid3', sliders, color), h('div.row.mt12', inset, reset)), out);
      run();
    }
  });
})();
