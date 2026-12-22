/* Convert JSON arrays to JSON Lines and back, preserving large numeric IDs. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h, convert = DevBox.convert;

  DevBox.register({
    id: 'jsonl', icon: 'JL', category: 'data',
    keywords: 'jsonl ndjson newline delimited array logs records convert',
    name: { en: 'JSON Lines', uz: 'JSON satrlari', ru: 'JSON по строкам' },
    desc: {
      en: 'Convert JSON arrays to JSON Lines and back, preserving large numeric IDs.',
      uz: 'JSON massivlari va JSON Lines oʻrtasida katta sonlarni saqlagan holda oʻgiring.',
      ru: 'Преобразуйте массивы JSON в JSON Lines и обратно без потери точности больших чисел.'
    },

    mount: function (root, ctx) {
      var dir = ui.select({ options: [['lines', 'JSON array → JSON Lines'], ['array', 'JSON Lines → JSON array']],
        value: ctx.store.get('dir', 'lines'), onchange: run });
      var data = ui.textarea({ value: ctx.store.get('data', '[\n  {"id": 1, "city": "Tashkent"},\n  {"id": 2, "city": "Lisbon"}\n]'), oninput: ui.debounce(run, 200) });
      var status = h('div.note.mt8', { role: 'status' });
      var out = ui.output({ title: 'Result', download: function () { return dir.value === 'lines' ? 'records.jsonl' : 'records.json'; } });
      var swap = ui.btn('Reverse', function () {
        if (!run()) return;
        data.value = out.pre.__raw;
        dir.value = dir.value === 'lines' ? 'array' : 'lines';
        run();
      });
      function run() {
        ctx.store.set('dir', dir.value);
        if (data.value.length <= 100000) ctx.store.set('data', data.value);
        else ctx.store.del('data');
        try {
          var result = convert.jsonLines(data.value, dir.value === 'lines');
          out.set(result.text);
          status.className = 'note mt8';
          status.textContent = ui.num(result.count) + ' records · ' + ui.bytes(ui.utf8Bytes(result.text).length);
          swap.disabled = false;
          return true;
        } catch (err) {
          swap.disabled = true;
          out.set('');
          status.className = 'note err mt8';
          status.textContent = err.message;
        }
      }
      out.actions.prepend(swap);
      root.append(ui.card('Conversion', dir, h('div.mt12', data), status), out,
        h('div.note', 'Blank lines are skipped. Each other line must contain one complete JSON value.'));
      run();
    }
  });
})();
