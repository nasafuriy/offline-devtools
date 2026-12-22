/* Explore a JSON document and extract a value by its JSON Pointer. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h, convert = DevBox.convert;

  DevBox.register({
    id: 'pointer', icon: '/{}', category: 'data',
    keywords: 'json pointer rfc 6901 tree query path navigate extract',
    name: { en: 'JSON Pointer', uz: 'JSON yoʻl tanlagichi', ru: 'Указатель JSON' },
    desc: {
      en: 'Explore a JSON document and extract a value by its JSON Pointer.',
      uz: 'JSON ichidan yoʻl orqali kerakli qiymatni toping.',
      ru: 'Исследуйте JSON и извлекайте значения по пути JSON Pointer.'
    },

    mount: function (root, ctx) {
      var data = ui.textarea({ value: ctx.store.get('data', '{\n  "users": [\n    {"name": "Mira", "active": true},\n    {"name": "Sam", "active": false}\n  ]\n}'), short: true });
      var path = ui.input({ value: ctx.store.get('path', '/users'), placeholder: '/users/0/name' });
      var children = h('div.row.mt12'), status = h('div.note.mt8', { role: 'status' });
      var out = ui.output({ title: 'Selected value', download: 'selection.json' });
      function go(p) { path.value = p; run(); }
      function run() {
        ui.clear(children);
        ctx.store.set('path', path.value.slice(0, 4096));
        if (data.value.length <= 100000) ctx.store.set('data', data.value);
        else ctx.store.del('data');
        try {
          var node = convert.pointer(JSON.parse(data.value), path.value);
          var keys = node && typeof node === 'object' ? Object.keys(node) : [];
          out.set(JSON.stringify(node, null, 2));
          status.className = 'note mt8';
          status.textContent = (node === null ? 'null' : Array.isArray(node) ? 'array' : typeof node) +
            (keys.length ? ' · ' + keys.length + ' entries' : '') + (keys.length > 60 ? ' · first 60 shown' : '');
          keys.slice(0, 60).forEach(function (key) {
            var next = convert.childPath(path.value, key);
            var chip = ui.chip(JSON.stringify(key), function () { go(next); });
            chip.title = next;
            children.appendChild(chip);
          });
        } catch (err) {
          status.className = 'note err mt8';
          status.textContent = err.message;
          out.set('');
        }
      }
      var card = ui.card('JSON Pointer', path, status, children);
      card.actions.append(ui.btn('Root', function () { go(''); }, 'sm'),
        ui.btn('Parent', function () { go(path.value.substring(0, path.value.lastIndexOf('/'))); }, 'sm'));
      root.append(ui.card('JSON document', data), card, out,
        h('div.note', 'Choose a key to go deeper. Escape / as ~1 and ~ as ~0. Numbers use JavaScript precision.'));
      [data, path].forEach(function (el) { el.addEventListener('input', ui.debounce(run, 180)); });
      run();
    }
  });
})();
