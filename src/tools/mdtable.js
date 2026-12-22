/* Turn spreadsheet cells or CSV rows into a Markdown table with column alignment. */
(function () {
  'use strict';
  var ui = DevBox.ui, h = ui.h, convert = DevBox.convert;

  DevBox.register({
    id: 'mdtable', icon: '▦', category: 'text',
    keywords: 'markdown table github csv tsv excel spreadsheet alignment gfm',
    name: { en: 'Markdown Table', uz: 'Markdown jadvali', ru: 'Таблица Markdown' },
    desc: {
      en: 'Turn spreadsheet cells or CSV rows into a Markdown table with column alignment.',
      uz: 'CSV yoki elektron jadvaldan ustunlari tekislangan Markdown jadvali yarating.',
      ru: 'Создайте таблицу Markdown с выравниванием из CSV или данных электронной таблицы.'
    },

    mount: function (root, ctx) {
      var data = ui.textarea({ value: ctx.store.get('data', 'Project\tLanguage\tStars\nShashka\tJavaScript\t42\nExample\tPython\t17'), oninput: ui.debounce(run, 180) });
      var separator = ui.select({ label: 'Separator', value: ctx.store.get('sep', 'auto'), options: [['auto','Auto'], ['\t','Tab'], [',','Comma'], [';','Semicolon'], ['|','Pipe']], onchange: run });
      var align = ui.select({ label: 'Alignment', value: ctx.store.get('align', 'left'), options: ['left','center','right'], onchange: run });
      var header = ui.checkbox('First row is a header', ctx.store.get('header', true), run);
      var out = ui.output({ title: 'Markdown', download: 'table.md' });
      var preview = h('div.tbl-scroll');
      function run() {
        ctx.store.set('sep', separator.value);
        ctx.store.set('align', align.value);
        ctx.store.set('header', header.checked);
        if (data.value.length <= 100000) ctx.store.set('data', data.value);
        else ctx.store.del('data');
        ui.clear(preview);
        var rows = convert.parseCsv(data.value, separator.value === 'auto' ? convert.detectDelimiter(data.value) : separator.value);
        try { out.set(convert.markdownTable(rows, align.value, header.checked)); }
        catch (err) { out.set(''); preview.appendChild(ui.banner('err', err.message)); return; }
        if (!rows.length) return;
        var width = rows.reduce(function (n, row) { return Math.max(row.length, n); }, 0);
        if (!header.checked) rows.unshift(Array.from({ length: width }, function (_, i) { return 'Column ' + (i + 1); }));
        var table = h('table.tbl');
        rows.slice(0, 51).forEach(function (row, i) {
          var tr = h('tr');
          for (var col = 0; col < Math.min(width, 40); col++) {
            tr.appendChild(h(i ? 'td' : 'th', { text: row[col] || '', style: { textAlign: align.value, whiteSpace: 'pre-line' } }));
          }
          table.appendChild(tr);
        });
        preview.appendChild(table);
        if (width > 40 || rows.length > 51) preview.appendChild(h('div.note','Preview limited to 50 rows and 40 columns.'));
      }
      root.append(ui.card('Paste spreadsheet cells or CSV', data, h('div.grid3.mt12', separator, align, header)),
        ui.card('Table preview', preview), out);
      run();
    }
  });
})();
