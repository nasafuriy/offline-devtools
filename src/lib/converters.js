/* Pure converters shared by the tools and the Node test suite. */
(function () {
  'use strict';
  var DevBox = window.DevBox = window.DevBox || {};

  // Validate with JSON.parse, but keep the original number tokens, including large IDs.
  function jsonLines(text, toLines) {
    if (!toLines) {
      var values = [];
      text.split(/\r?\n/).forEach(function (line, i) {
        if (!line.trim()) return;
        try { JSON.parse(line); }
        catch (err) { throw new Error('Line ' + (i + 1) + ' — ' + err.message); }
        values.push(line.trim());
      });
      return { count: values.length, text: values.length ? '[\n  ' + values.join(',\n  ') + '\n]' : '[]' };
    }
    if (!Array.isArray(JSON.parse(text))) throw new Error('Expected a JSON array at the top level.');
    var depth = 0, quoted = false, result = '', count = 0;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        result += c;
        if (c === '\\') result += text[++i];
        else if (c === '"') quoted = false;
        continue;
      }
      if (/\s/.test(c)) continue;
      if (c === '[' || c === '{') { if (++depth === 1) continue; }
      if (c === ']' || c === '}') { if (--depth === 0) break; }
      if (depth === 1 && c === ',') { result += '\n'; count++; continue; }
      if (c === '"') quoted = true;
      result += c;
    }
    return { count: result ? count + 1 : 0, text: result };
  }

  function childPath(path, key) {
    return path + '/' + key.replace(/~/g, '~0').replace(/\//g, '~1');
  }

  function pointer(value, path) {
    if (path === '') return value;
    if (path[0] !== '/') throw new Error('Start with / or leave the path empty to select the root.');
    return path.slice(1).split('/').reduce(function (node, token) {
      if (/~(?![01])/.test(token)) throw new Error('Use ~0 for a tilde and ~1 for a slash.');
      var key = token.replace(/~1/g, '/').replace(/~0/g, '~');
      if (Array.isArray(node) && !/^(0|[1-9]\d*)$/.test(key)) throw new Error('Expected a zero-based array index.');
      if (node === null || typeof node !== 'object' || !Object.prototype.hasOwnProperty.call(node, key)) {
        throw new Error('No entry for ' + JSON.stringify(key) + '.');
      }
      return node[key];
    }, value);
  }

  function markdownTable(rows, align, header) {
    if (!rows.length) return '';
    var width = rows.reduce(function (max, row) { return Math.max(max, row.length); }, 0);
    if (width * rows.length > 100000) throw new Error('Reduce the table to 100,000 cells or fewer.');
    function line(row) {
      var cells = [];
      for (var i = 0; i < width; i++) {
        cells.push((row[i] || '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|')
          .replace(/</g, '&lt;').replace(/\r\n?|\n/g, '<br>'));
      }
      return '| ' + cells.join(' | ') + ' |';
    }
    var data = rows.map(line);
    if (!header) data.unshift(line(Array.from({ length: width }, function (_, i) { return 'Column ' + (i + 1); })));
    var rule = { left: ':---', right: '---:', center: ':---:' }[align] || '---';
    data.splice(1, 0, line(Array(width).fill(rule)));
    return data.join('\n');
  }

  function dimensions(w, h, size, byHeight) {
    if (![w, h, size].every(function (n) { return Number.isInteger(n) && n >= 1 && n <= 1000000; })) {
      throw new Error('Enter whole pixel values from 1 to 1,000,000.');
    }
    var a = w, b = h;
    while (b) { var rem = a % b; a = b; b = rem; }
    return { x: w / a, y: h / a,
      width: byHeight ? Math.max(1, Math.round(size * w / h)) : size,
      height: byHeight ? size : Math.max(1, Math.round(size * h / w)) };
  }

  /** RFC 4180 parser: honours quoted fields, doubled quotes and embedded newlines. */
  function parseCsv(text, delim) {
    var rows = [], row = [], field = '', quoted = false, started = false, i = 0;

    while (i < text.length) {
      var c = text[i];

      if (quoted) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          quoted = false; i++; continue;
        }
        field += c; i++;
        continue;
      }

      if (c === '"' && !started) { quoted = true; started = true; i++; continue; }
      if (c === delim) { row.push(field); field = ''; started = false; i++; continue; }
      if (c === '\r') { i++; continue; }
      if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; started = false; i++; continue; }
      field += c; started = true; i++;
    }

    if (field !== '' || row.length || started) { row.push(field); rows.push(row); }
    return rows.filter(function (r) { return r.length > 1 || (r[0] || '').trim() !== ''; });
  }

  function detectDelimiter(text) {
    var firstLine = text.split(/\r?\n/)[0] || '';
    var best = ',', bestCount = 0;
    [',', ';', '\t', '|'].forEach(function (d) {
      var count = 0, quoted = false;
      for (var i = 0; i < firstLine.length; i++) {
        if (firstLine[i] === '"') quoted = !quoted;
        else if (firstLine[i] === d && !quoted) count++;
      }
      if (count > bestCount) { bestCount = count; best = d; }
    });
    return best;
  }

  DevBox.convert = {
    parseCsv: parseCsv, detectDelimiter: detectDelimiter,
    jsonLines: jsonLines, childPath: childPath, pointer: pointer,
    markdownTable: markdownTable, dimensions: dimensions
  };
})();
