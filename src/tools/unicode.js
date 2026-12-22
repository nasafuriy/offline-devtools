/* Inspect code points, invisible characters and UTF-8 bytes. Normalize text in four forms. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h;

  DevBox.register({
    id: 'unicode', icon: 'U+', category: 'text',
    keywords: 'unicode emoji normalize utf8 utf16 bytes codepoint NFC NFD invisible whitespace',
    name: { en: 'Unicode Inspector', uz: 'Unicode tahlili', ru: 'Инспектор Unicode' },
    desc: {
      en: 'Inspect code points, invisible characters and UTF-8 bytes. Normalize text in four forms.',
      uz: 'Unicode kodlari, koʻrinmas belgilar va UTF-8 baytlarini tekshiring.',
      ru: 'Изучайте кодовые точки, невидимые символы, байты UTF-8 и формы нормализации.'
    },

    mount: function (root, ctx) {
      var input = ui.textarea({ short: true, value: ctx.store.get('text', 'Cafe\u0301 🌷\u200B'), oninput: ui.debounce(run, 180) });
      var form = ui.select({ options: ['Original', 'NFC', 'NFD', 'NFKC', 'NFKD'], value: ctx.store.get('form', 'Original'), onchange: run });
      var stats = h('div.stat-row'), box = h('div.tbl-scroll');
      var out = ui.output({ title: 'Text', download: 'unicode.txt' });
      function run() {
        var text = form.value === 'Original' ? input.value : input.value.normalize(form.value);
        ctx.store.set('form', form.value);
        if (input.value.length <= 20000) ctx.store.set('text', input.value);
        else ctx.store.del('text');
        var count = 0;
        var table = h('table.tbl', h('tr', ['Character', 'Code point', 'UTF-8 (hex)', 'JS escape'].map(function (s) { return h('th', s); })));
        for (var ch of text) {
          if (++count > 300) continue;
          var hex = ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
          var label = { ' ': 'SPACE', '\t': 'TAB', '\n': 'LF', '\u00a0': 'NBSP', '\u200b': 'ZWSP', '\u200d': 'ZWJ', '\ufeff': 'BOM' }[ch];
          var bytes = ui.toHex(ui.utf8Bytes(ch)).match(/../g).join(' ').toUpperCase();
          var escape = hex.length > 4 ? '\\u{' + hex + '}' : '\\u' + hex;
          var visible = label || (/[\p{C}\p{Z}]/u.test(ch) ? 'Invisible' : /\p{M}/u.test(ch) ? '◌' + ch : ch);
          table.appendChild(h('tr', [visible, 'U+' + hex, bytes, escape].map(function (value) { return h('td.mono', { text: value }); })));
        }
        ui.clear(stats).append(ui.stat(count, 'Code points'), ui.stat(text.length, 'UTF-16 units'), ui.stat(ui.utf8Bytes(text).length, 'UTF-8 bytes'));
        ui.clear(box).appendChild(table);
        if (count > 300) box.prepend(h('div.note', 'Showing the first 300 code points.'));
        out.set(text);
      }
      root.append(ui.card('Input', input, h('div.mt12', form)), stats, ui.card('Character details', box), out);
      run();
    }
  });
})();
