/* ============================================================
 *  faire-xlsx.js — fabrique un classeur Excel (.xlsx) SUR L'APPAREIL
 *
 *  Le pendant de lire-xlsx.js : aucune bibliothèque, aucun CDN, rien
 *  ne part sur le réseau. Un .xlsx est un zip de fichiers XML ; ici
 *  les fichiers y sont rangés sans compression, ce qu'Excel accepte.
 *
 *  Premier usage (31/12/2026) : la liste des noms du projet de 1re,
 *  que l'enseignant fabrique dans son navigateur et transmet lui-même
 *  à sa collègue. Les noms ne passent ni par la base ni par le dépôt.
 *
 *  FaireXlsx.classeur({ feuille, lignes, largeurs, entete }) → Blob
 *    lignes    tableau de tableaux de textes ;
 *    largeurs  largeur de chaque colonne, en caractères ;
 *    entete    numéro (à partir de 1) de la ligne d'en-tête : en gras,
 *              figée en haut ; la première ligne sert de titre.
 *  FaireXlsx.telecharger(blob, nom)
 * ============================================================ */
(function (global) {
  'use strict';

  var TABLE = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(o) { var c = 0xFFFFFFFF; for (var i = 0; i < o.length; i++) c = TABLE[(c ^ o[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  /* un zip sans compression : en-têtes locaux, puis répertoire central */
  function zip(fichiers) {
    var enc = new TextEncoder(), morceaux = [], central = [], position = 0, d = new Date();
    var heure = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var jour = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    function bloc(taille, champs) {
      var v = new DataView(new ArrayBuffer(taille)), p = 0;
      champs.forEach(function (c) { if (c[0] === 2) v.setUint16(p, c[1], true); else v.setUint32(p, c[1], true); p += c[0]; });
      return new Uint8Array(v.buffer);
    }
    fichiers.forEach(function (f) {
      var nom = enc.encode(f[0]), corps = enc.encode(f[1]), crc = crc32(corps);
      var commun = [[2, 20], [2, 0x0800], [2, 0], [2, heure], [2, jour], [4, crc], [4, corps.length], [4, corps.length], [2, nom.length], [2, 0]];
      morceaux.push(bloc(30, [[4, 0x04034b50]].concat(commun)), nom, corps);
      central.push(bloc(46, [[4, 0x02014b50], [2, 20]].concat(commun, [[2, 0], [2, 0], [2, 0], [4, 0], [4, position]])), nom);
      position += 30 + nom.length + corps.length;
    });
    var taille = central.reduce(function (n, x) { return n + x.length; }, 0);
    return new Blob(morceaux.concat(central, [bloc(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, fichiers.length], [2, fichiers.length], [4, taille], [4, position], [2, 0]])]),
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function lettre(i) { var s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; }

  function classeur(o) {
    var tete = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    var NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    var PAQ = 'http://schemas.openxmlformats.org/package/2006/', ent = o.entete || 0;
    var feuille = tete + '<worksheet xmlns="' + NS + '">'
      + '<sheetViews><sheetView workbookViewId="0">' + (ent ? '<pane ySplit="' + ent + '" topLeftCell="A' + (ent + 1) + '" activePane="bottomLeft" state="frozen"/>' : '') + '</sheetView></sheetViews>'
      + (o.largeurs ? '<cols>' + o.largeurs.map(function (l, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + l + '" customWidth="1"/>'; }).join('') + '</cols>' : '')
      + '<sheetData>' + o.lignes.map(function (l, i) {
        var s = i + 1 === ent ? 2 : i === 0 && ent > 1 ? 1 : 0;
        return '<row r="' + (i + 1) + '">' + l.map(function (v, j) {
          return v == null || v === '' ? '' : '<c r="' + lettre(j) + (i + 1) + '" t="inlineStr"' + (s ? ' s="' + s + '"' : '') + '><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>';
    var styles = tete + '<styleSheet xmlns="' + NS + '"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>'
      + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE8F0E1"/></patternFill></fill></fills>'
      + '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>'
      + '<cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" fontId="2" fillId="2" applyFont="1" applyFill="1"/></cellXfs></styleSheet>';
    return zip([
      ['[Content_Types].xml', tete + '<Types xmlns="' + PAQ + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
        + '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        + '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
      ['_rels/.rels', tete + '<Relationships xmlns="' + PAQ + 'relationships"><Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', tete + '<workbook xmlns="' + NS + '" xmlns:r="' + REL + '"><sheets><sheet name="' + esc((o.feuille || 'Feuille 1').slice(0, 31)) + '" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', tete + '<Relationships xmlns="' + PAQ + 'relationships"><Relationship Id="rId1" Type="' + REL + '/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + REL + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', styles],
      ['xl/worksheets/sheet1.xml', feuille]
    ]);
  }

  function telecharger(blob, nom) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }

  global.FaireXlsx = { classeur: classeur, telecharger: telecharger };
})(window);
