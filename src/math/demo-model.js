/* 公式图解视图模型（移植自 Mathematics_Learning/miniprogram/components/demo/demo.js）
   原文件是微信 Component：properties.spec -> data.d。这里只保留 prep() 的纯计算部分，
   输入 spec 输出渲染用的视图模型；逻辑逐行照搬，未做改写。 */
function seq(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
function gradStyle(n, d) { // 分数圆盘：n 份上色
  var seg = 360 / d, stops = [];
  for (var i = 0; i < d; i++) {
    stops.push((i < n ? '#ffd54f' : '#ffffff') + ' ' + (i * seg) + 'deg ' + ((i + 1) * seg) + 'deg');
  }
  return 'background:conic-gradient(' + stops.join(',') + ');';
}

function prep(s) {
  var d = { type: s.type };
  var i, r, c;
  switch (s.type) {
    case 'add':
      d.e = s.emoji; d.label = s.label || '个';
      d.g1 = seq(s.a); d.g2 = seq(s.b); d.a = s.a; d.b = s.b; d.sum = s.a + s.b;
      break;
    case 'sub':
      d.e = s.emoji; d.label = s.label || '个';
      d.items = [];
      for (i = 0; i < s.total; i++) d.items.push({ taken: i >= s.total - s.take });
      d.left = s.total - s.take; d.take = s.take; d.total = s.total;
      break;
    case 'tenframe':
      d.mode = s.mode;
      if (s.mode === 'make') {
        d.a = s.a; d.b = s.b;
        d.fillA = seq(s.a); d.extra = seq(s.b);
        d.moved = 10 - s.a; d.stay = s.b - (10 - s.a);
        d.stayArr = seq(d.stay); d.movedArr = seq(d.moved);
      } else {
        d.m = s.m; d.dd = s.d;
        d.frame = [];
        for (i = 0; i < 10; i++) d.frame.push({ taken: i < s.d });
        d.leftIn = 10 - s.d; d.loose = s.m - 10; d.looseArr = seq(d.loose);
      }
      break;
    case 'bar':
      d.rows = s.rows;
      break;
    case 'coins':
      d.coins = seq(s.jiao || 10);
      break;
    case 'clock': {
      var HH = s.h, MM = s.m || 0, SS = (s.s === undefined ? 30 : s.s);
      // CSS 中指针元素默认指向 3 点方向（水平向右），需减 90° 才能以 12 点为 0°
      d.hDeg = HH * 30 + MM * 0.5 - 90;
      d.mDeg = MM * 6 - 90;
      d.sDeg = SS * 6 - 90;
      d.cap = s.cap || (HH + ' 时 ' + MM + ' 分');
      d.nums = [];
      for (i = 1; i <= 12; i++) {
        var ang = i * 30 * Math.PI / 180;
        d.nums.push({
          n: i,
          x: Math.round(200 + 148 * Math.sin(ang)),
          y: Math.round(200 - 148 * Math.cos(ang))
        });
      }
      d.ticksH = [];
      for (i = 0; i < 12; i++) d.ticksH.push(i * 30);
      d.ticksM = [];
      for (i = 0; i < 60; i++) { if (i % 5 !== 0) d.ticksM.push(i * 6); }
      break;
    }
    case 'array':
      d.e = s.emoji; d.cols = s.cols; d.rows = s.rows; d.total = s.rows * s.cols;
      d.cells = seq(s.rows * s.cols);
      break;
    case 'share':
      d.e = s.emoji; d.groups = s.groups; d.each = Math.floor(s.total / s.groups);
      d.all = seq(s.total); d.buckets = [];
      for (i = 0; i < s.groups; i++) d.buckets.push(seq(d.each));
      break;
    case 'slices': {
      d.op = s.op || '+';
      // 分数条：每条平均分成 d 格，涂 n 格，格间有缝，数得清
      d.bars = [];
      // 分块扇形：半径分隔线 + 每份序号 + 按份涂色
      d.fracs = [];
      var sk, kn, kd, seg, cells, stops;
      for (i = 0; i < s.parts.length; i++) {
        kn = s.parts[i][0]; kd = s.parts[i][1];
        seg = []; stops = [];
        for (sk = 0; sk < kd; sk++) {
          var from = sk * 360 / kd, mid = (sk + 0.5) * 360 / kd, to = (sk + 1) * 360 / kd;
          stops.push((sk < kn ? '#ffd54f' : '#ffffff') + ' ' + Math.round(from) + 'deg ' + Math.round(to) + 'deg');
          seg.push({
            on: sk < kn,
            rot: Math.round(from) - 90, // CSS rotate 以 3 点方向为 0°，conic-gradient 以 12 点为 0°：需 −90（同钟表指针）
            mx: Math.round(120 + 62 * Math.sin(mid * Math.PI / 180)),
            my: Math.round(120 - 62 * Math.cos(mid * Math.PI / 180)),
            idx: sk + 1
          });
        }
        d.fracs.push({ n: kn, dd: kd, seg: seg, gs: 'background:conic-gradient(' + stops.join(',') + ');' });
        cells = [];
        for (sk = 0; sk < kd; sk++) cells.push(sk < kn);
        d.bars.push({ n: kn, dd: kd, cells: cells });
      }
      if (s.result) {
        var rn = Number(s.result.split('/')[0]), rd = Number(s.result.split('/')[1]);
        seg = []; stops = [];
        for (sk = 0; sk < rd; sk++) {
          var rfrom = sk * 360 / rd, rmid = (sk + 0.5) * 360 / rd, rto = (sk + 1) * 360 / rd;
          stops.push((sk < rn ? '#ffd54f' : '#ffffff') + ' ' + Math.round(rfrom) + 'deg ' + Math.round(rto) + 'deg');
          seg.push({
            on: sk < rn,
            rot: Math.round(rfrom) - 90, // −90 对齐 conic-gradient 基准（同钟表指针）
            mx: Math.round(120 + 62 * Math.sin(rmid * Math.PI / 180)),
            my: Math.round(120 - 62 * Math.cos(rmid * Math.PI / 180)),
            idx: sk + 1
          });
        }
        d.result = s.result;
        d.fracs.push({ n: rn, dd: rd, seg: seg, gs: 'background:conic-gradient(' + stops.join(',') + ');' });
        cells = [];
        for (sk = 0; sk < rd; sk++) cells.push(sk < rn);
        d.bars.push({ n: rn, dd: rd, cells: cells });
      }
      break;
    }
    case 'columns':
      d.rows = alignCols(s.a, s.b);
      d.note = s.note || '小数点对齐 = 数位对齐';
      break;
    case 'balance':
      d.left = s.left; d.right = s.right;
      d.note = s.note || '天平两边同时减去同一个数，仍然平衡';
      break;
    case 'area': {
      var w = s.w, h = s.h;
      var sc = Math.min(22, Math.floor(220 / Math.max(w, h)));
      if (sc < 8) sc = 8;
      d.shape = s.shape; d.mode = s.mode || 'area';
      d.W = w * sc; d.H = h * sc; d.w = w; d.h = h;
      d.b = s.b || 0; d.up = s.up || 0;
      d.cells = null;
      if ((s.shape === 'rect' || s.shape === 'square') && w * h <= 96) d.cells = seq(w * h);
      break;
    }
    case 'layers':
      d.l = s.l; d.w = s.w; d.h = s.h;
      d.perLayer = s.l * s.w;
      d.layerCells = seq(s.l * s.w > 40 ? 40 : s.l * s.w);
      d.cols = s.l > 8 ? 8 : s.l;
      d.stack = seq(Math.min(s.h, 4));
      break;
    case 'fracgrid': {
      d.dd = s.d; d.b = s.b;
      d.cells = [];
      for (r = 0; r < s.b; r++) for (c = 0; c < s.d; c++) {
        var cls = r < s.a ? (c < s.c ? 'fg-both' : 'fg-r') : (c < s.c ? 'fg-c' : 'fg-n');
        d.cells.push({ cls: cls });
      }
      d.overlap = s.a * s.c; d.tot = s.b * s.d;
      d.lab1 = s.a + '/' + s.b; d.lab2 = s.c + '/' + s.d;
      break;
    }
    case 'ratio':
      d.pairs = [];
      for (i = 0; i < s.parts.length; i++) {
        d.pairs.push({ e: s.emojis[i], n: s.parts[i] });
      }
      d.groups = s.groups || 2;
      d.garr = seq(d.groups);
      break;
    case 'circle':
      d.size = 160; d.r = s.r;
      d.area = !!s.area;
      if (d.area) d.areaVal = Math.round(3.14 * s.r * s.r * 100) / 100;
      break;
    case 'grid100': {
      d.cells = [];
      for (i = 0; i < 100; i++) d.cells.push({ on: i < s.p });
      d.p = s.p;
      break;
    }
    case 'compare': {
      var ta = Math.floor(s.a / 10), oa = s.a % 10;
      var tb = Math.floor(s.b / 10), ob = s.b % 10;
      d.a = s.a; d.b = s.b;
      d.rodsA = seq(ta); d.dotsA = seq(oa);
      d.rodsB = seq(tb); d.dotsB = seq(ob);
      d.symbol = s.a > s.b ? '>' : (s.a < s.b ? '<' : '=');
      if (ta !== tb) {
        d.win = ta > tb ? 'a' : 'b';
        d.focus = '十位'; d.fa = ta; d.fb = tb;
      } else if (oa !== ob) {
        d.win = oa > ob ? 'a' : 'b';
        d.focus = '个位'; d.fa = oa; d.fb = ob;
      } else {
        d.win = 'eq'; d.focus = '';
      }
      d.note = d.win === 'eq'
        ? s.a + ' 和 ' + s.b + ' 一样大'
        : '先比' + d.focus + '：' + d.fa + ' ' + d.symbol + ' ' + d.fb + '，所以 ' + d.a + ' ' + d.symbol + ' ' + d.b;
      break;
    }
    case 'ruler': {
      d.cms = [];
      for (i = 0; i <= 100; i++) {
        d.cms.push({ i: i, dm: i % 10 === 0, seg: Math.floor(i / 10) % 2 === 1 });
      }
      break;
    }
    case 'mixstep': {
      // 公交车上下客：从左往右依次算
      d.busStart = s.start;
      d.up = s.up; d.down = s.down;
      d.mid = s.start + s.up;
      d.end = s.start + s.up - s.down;
      d.expr = s.start + ' + ' + s.up + ' − ' + s.down;
      break;
    }
    case 'parenstep': {
      // 括号优先：a − (b − c)
      d.outer = s.a;
      d.pb = s.b; d.pc = s.c;
      d.pin = s.b - s.c;
      d.final = s.a - (s.b - s.c);
      break;
    }
    case 'perim': {
      // 周长：沿边一圈的长度
      var pl = s.l || 8, pw = s.w || 5;
      var psc = Math.min(24, Math.floor(200 / Math.max(pl, pw)));
      if (psc < 8) psc = 8;
      d.shape = s.shape || (pl === pw ? 'square' : 'rect');
      d.W = pl * psc;
      d.H = pw * psc;
      d.l = pl;
      d.w = pw;
      d.P = d.shape === 'square' ? pl * 4 : (pl + pw) * 2;
      d.expr = d.shape === 'square'
        ? pl + ' + ' + pl + ' + ' + pl + ' + ' + pl + ' = ' + d.P
        : pl + ' + ' + pw + ' + ' + pl + ' + ' + pw + ' = ' + (2 * (pl + pw)) + '，也就是 (' + pl + ' + ' + pw + ') × 2 = ' + d.P;
      break;
    }
    case 'divstep': {
      // 长除法竖式分步：a ÷ b（b 为一位数）
      var dividend = s.a, divisor = s.b;
      var ddigs = String(dividend).split('').map(Number);
      var N = ddigs.length;
      var dnames = ['个', '十', '百', '千'];
      d.divisor = divisor;
      d.head = [];
      for (i = 0; i < N; i++) d.head.push({ ch: dnames[N - 1 - i] });
      d.digits = [];
      for (i = 0; i < N; i++) d.digits.push({ ch: ddigs[i] });
      var qRow = [], drows = [], dsteps = [];
      for (i = 0; i < N; i++) qRow.push({ ch: '' });
      var cur = 0, started = false, finalRem = 0, rem = 0;
      for (i = 0; i < N; i++) {
        if (!started) {
          cur = cur * 10 + ddigs[i];
          if (cur < divisor) {
            dsteps.push('第 ' + (dsteps.length + 1) + ' 步 · ' + dnames[N - 1 - i] + '位的 ' + ddigs[i] + ' 比除数 ' + divisor + ' 小，不够除，和下一位合起来看');
            continue;
          }
          started = true;
        } else {
          cur = rem * 10 + ddigs[i]; // 落下一位：余数×10 + 新数字
        }
        var q = Math.floor(cur / divisor);
        var prod = q * divisor;
        rem = cur - prod;
        finalRem = rem;
        qRow[i] = { ch: String(q) };
        var stepTxt = '第 ' + (dsteps.length + 1) + ' 步 · ' + cur + ' ÷ ' + divisor + ' = ' + q + ' 余 ' + rem + '，商 ' + q + ' 写在' + dnames[N - 1 - i] + '位上';
        var cells = [];
        for (var j = 0; j < N; j++) cells.push({ ch: '' });
        var prodD = String(prod).split('');
        for (j = 0; j < prodD.length; j++) cells[i - prodD.length + 1 + j] = { ch: prodD[j] };
        drows.push({ cells: cells, type: 'prod' });
        var rcells = [];
        for (j = 0; j < N; j++) rcells.push({ ch: '' });
        if (rem > 0) {
          var remD = String(rem).split('');
          for (j = 0; j < remD.length; j++) rcells[i - remD.length + 1 + j] = { ch: remD[j] };
        }
        if (i < N - 1 && (rem > 0 || rem === 0)) {
          rcells[i + 1] = { ch: ddigs[i + 1], mark: 'down' };
          if (rem > 0) stepTxt += '；落下 ' + ddigs[i + 1] + '，与余数 ' + rem + ' 合成 ' + (rem * 10 + ddigs[i + 1]);
          else stepTxt += '；落下 ' + ddigs[i + 1] + ' 继续除';
          drows.push({ cells: rcells, type: 'rem' });
        } else if (i === N - 1) {
          if (rem > 0) {
            rcells[i] = { ch: String(rem) };
            drows.push({ cells: rcells, type: 'rem' });
            stepTxt += '；余数 ' + rem + ' 比除数 ' + divisor + ' 小 ✓';
          } else {
            stepTxt += '；正好除完，没有余数！';
          }
        }
        dsteps.push(stepTxt);
      }
      d.qRow = qRow;
      d.rows = drows;
      d.steps = dsteps;
      d.ans = dividend + ' ÷ ' + divisor + ' = ' + Math.floor(dividend / divisor) + (finalRem > 0 ? ' 余 ' + finalRem : '');
      break;
    }
    case 'vstep': {
      var vop = s.op || '+', VA = s.a, VB = s.b;
      var va10 = Math.floor(VA / 10), va1 = VA % 10, vb10 = Math.floor(VB / 10), vb1 = VB % 10;
      d.op = vop;
      d.steps = [];
      if (vop === '×') {
        // 多位数 × 一位数：逐位相乘 + 进位
        var digs = String(VA).split('').map(Number);
        var single = VB, len = digs.length;
        var names = ['个', '十', '百', '千'];
        // 从个位起逐位算
        var carry = 0, resD = [], notes = [], carryInto = [];
        for (i = len - 1; i >= 0; i--) {
          var prod = digs[i] * single + carry;
          resD.unshift(prod % 10);
          carryInto.unshift(carry);
          notes.unshift('第 ' + (len - i) + ' 步 · ' + names[len - 1 - i] + '位：' + digs[i] + ' × ' + single + (carry ? ' + ' + carry + '（进上来的）' : '') + ' = ' + prod + (prod >= 10 ? '，写 ' + (prod % 10) + ' 向前一位进 ' + Math.floor(prod / 10) : '，写 ' + prod));
          carry = Math.floor(prod / 10);
        }
        if (carry > 0) resD.unshift(carry); // 最高位再进位
        // 结果可能比原数多一位，所有行统一按结果位数左补空，保证列对齐
        var cols = resD.length;
        function padLeft(arr, n) { while (arr.length < n) arr.unshift({ ch: '' }); return arr; }
        d.head = [];
        for (i = 0; i < cols; i++) d.head.push({ ch: names[cols - 1 - i] });
        d.aRow = [];
        for (i = 0; i < len; i++) d.aRow.push({ ch: digs[i] });
        padLeft(d.aRow, cols);
        d.bRow = [];
        for (i = 0; i < len - 1; i++) d.bRow.push({ ch: '' });
        d.bRow.push({ ch: single });
        padLeft(d.bRow, cols);
        d.bRow = d.bRow.slice(1); // 与运算符共用第一列，避免整行右移一格
        d.carryRow = [];
        for (i = 0; i < len; i++) d.carryRow.push({ ch: carryInto[i] > 0 ? String(carryInto[i]) : '' });
        padLeft(d.carryRow, cols);
        d.resRow = [];
        for (i = 0; i < resD.length; i++) d.resRow.push({ ch: resD[i] });
        d.steps = notes;
        d.ans = VA + ' × ' + single + ' = ' + (VA * single);
        break;
      }
      d.op = vop;
      d.head = [{ ch: '百' }, { ch: '十' }, { ch: '个' }];
      d.steps = [];
      if (vop === '+') {
        var vu = va1 + vb1, vcarry = vu >= 10, vu1 = vu % 10, vt10 = va10 + vb10 + (vcarry ? 1 : 0);
        d.carry = [{ ch: '' }, { ch: vcarry ? '1' : '' }, { ch: '' }];
        d.aRow = [{ ch: '' }, { ch: va10 }, { ch: va1 }];
        d.bRow = [{ ch: '' }, { ch: vb10 }, { ch: vb1 }];
        d.res = [{ ch: vt10 >= 10 ? '1' : '' }, { ch: vt10 % 10 }, { ch: vu1 }];
        d.steps.push('第 1 步 · 个位：' + va1 + ' + ' + vb1 + ' = ' + vu + (vcarry ? '，满十了！写 ' + vu1 + ' 向十位进 1' : ''));
        d.steps.push('第 2 步 · 十位：' + va10 + ' + ' + vb10 + (vcarry ? ' + 1（进上来的）' : '') + ' = ' + vt10);
        d.ans = VA + ' + ' + VB + ' = ' + (VA + VB);
      } else {
        var vborrow = va1 < vb1, vea1 = vborrow ? va1 + 10 : va1, vea10 = vborrow ? va10 - 1 : va10;
        d.carry = [{ ch: '' }, { ch: vborrow ? String(vea10) : '' }, { ch: vborrow ? String(vea1) : '' }];
        d.aRow = [{ ch: '' }, { ch: va10 }, { ch: va1 }];
        d.bRow = [{ ch: '' }, { ch: vb10 }, { ch: vb1 }];
        d.res = [{ ch: '' }, { ch: vea10 - vb10 }, { ch: vea1 - vb1 }];
        if (vborrow) {
          d.steps.push('第 1 步 · 个位：' + va1 + ' − ' + vb1 + ' 不够减！向十位借 1 当 10 → ' + vea1 + ' − ' + vb1 + ' = ' + (vea1 - vb1));
          d.steps.push('第 2 步 · 十位：' + va10 + ' 被借走 1 剩 ' + vea10 + ' → ' + vea10 + ' − ' + vb10 + ' = ' + (vea10 - vb10));
        } else {
          d.steps.push('第 1 步 · 个位：' + va1 + ' − ' + vb1 + ' = ' + (va1 - vb1));
          d.steps.push('第 2 步 · 十位：' + va10 + ' − ' + vb10 + ' = ' + (va10 - vb10));
        }
        d.ans = VA + ' − ' + VB + ' = ' + (VA - VB);
      }
      break;
    }
    case 'triAngle': {
      d.a = s.a; d.b = s.b; d.c = s.c; d.sum = s.a + s.b + s.c;
      d.note = s.note || '把三个内角拼在一起，正好是一条直线，所以内角和是 180°';
      // 按真实角度计算形状：底边两个角为 b、c，顶点角为 a
      var tb = Math.tan(s.b * Math.PI / 180);
      var tc = Math.tan(s.c * Math.PI / 180);
      var tW = 300;
      var tH = tW * tb * tc / (tb + tc);
      d.W = tW;
      d.H = Math.round(tH);
      d.apex = Math.round(tW * tc / (tb + tc) / tW * 1000) / 10;
      d.poly = 'polygon(' + d.apex + '% 0, 100% 100%, 0 100%)';
      d.segs = [
        { v: s.a, cls: 'as-a' },
        { v: s.b, cls: 'as-b' },
        { v: s.c, cls: 'as-c' }
      ];
      break;
    }
    case 'ring':
      d.R = s.R; d.r = s.r;
      d.outer = 180;
      d.inner = Math.round(180 * s.r / s.R);
      d.area = Math.round(3.14 * (s.R * s.R - s.r * s.r) * 100) / 100;
      break;
    case 'convert': {
      d.steps = s.steps || [];
      d.note = s.note || '';
      break;
    }
    case 'months': {
      var bm = [1, 3, 5, 7, 8, 10, 12];
      d.leap = !!s.leap;
      d.months = [];
      for (i = 1; i <= 12; i++) {
        var mdays = i === 2 ? (d.leap ? 29 : 28) : (bm.indexOf(i) >= 0 ? 31 : 30);
        d.months.push({ m: i, days: mdays, big: bm.indexOf(i) >= 0, feb: i === 2 });
      }
      d.total = d.leap ? 366 : 365;
      d.note = s.note || '';
      d.capText = '大月 31 天（红）：1、3、5、7、8、10、12 月；小月 30 天：4、6、9、11 月；2 月 ' + (d.leap ? 29 : 28) + ' 天';
      break;
    }
    case 'timeline': {
      d.start = s.start; d.end = s.end; d.dur = s.dur; d.note = s.note || '';
      break;
    }
    case 'triad': {
      d.left = s.left; d.right = s.right; d.result = s.result;
      d.lv = s.lv; d.rv = s.rv; d.resv = s.resv;
      d.op = s.op || '×'; d.main = s.main; d.inv1 = s.inv1; d.inv2 = s.inv2;
      break;
    }
    case 'law': {
      d.kind = s.kind; d.a = s.a; d.b = s.b; d.c = s.c || 0; d.op = s.op || '+';
      if (s.kind === 'distribute') {
        // 面积模型：整块长方形 (a + b) × c，按 a : b 竖着切成两块
        // 长和宽用同一个比例尺，保证每小格都是 1 个面积单位
        var dsum = s.a + s.b;
        var dscale = dsum > 0 && s.c > 0 ? Math.min(500 / dsum, 280 / s.c) : 40;
        d.unit = Math.round(dscale * 10) / 10;
        d.dW = Math.round(dsum * dscale);
        d.dH = Math.round(s.c * dscale);
        d.wa = Math.round(s.a * dscale);
        d.wb = d.dW - d.wa;
        d.areaA = s.a * s.c; d.areaB = s.b * s.c;
        d.total = dsum * s.c;
        d.formula = '(' + s.a + ' + ' + s.b + ') × ' + s.c + ' = ' + s.a + ' × ' + s.c + ' + ' + s.b + ' × ' + s.c + ' = ' + d.total;
      } else if (s.kind === 'assoc') {
        d.formula = '(' + s.a + ' ' + d.op + ' ' + s.b + ') ' + d.op + ' ' + s.c + ' = ' + s.a + ' ' + d.op + ' (' + s.b + ' ' + d.op + ' ' + s.c + ')';
      } else {
        d.formula = s.a + ' ' + d.op + ' ' + s.b + ' = ' + s.b + ' ' + d.op + ' ' + s.a;
      }
      break;
    }
    case 'polyarea': {
      d.shape = s.shape; d.b = s.b; d.h = s.h; d.b2 = s.b2 || 0;
      var psc = Math.min(26, Math.floor(210 / Math.max(s.b, s.h)));
      if (psc < 8) psc = 8;
      d.W = s.b * psc; d.H = s.h * psc;
      if (s.shape === 'tri') d.area = s.b * s.h / 2;
      else if (s.shape === 'trap') d.area = (s.b + s.b2) * s.h / 2;
      else d.area = s.b * s.h;
      d.formula = s.formula; d.note = s.note || '';
      break;
    }
    case 'box': {
      d.a = s.a; d.b = s.b; d.h = s.h;
      d.S = 2 * (s.a * s.b + s.a * s.h + s.b * s.h);
      d.V = s.a * s.b * s.h;
      d.faces = [
        { n: '上/下', w: s.a, h: s.b, s: s.a * s.b },
        { n: '前/后', w: s.a, h: s.h, s: s.a * s.h },
        { n: '左/右', w: s.b, h: s.h, s: s.b * s.h }
      ];
      d.note = s.note || '';
      break;
    }
    case 'fracclass': {
      d.mode = s.mode; d.note = s.note || '';
      function fcBar(n, dd) {
        var cells = [];
        for (var k = 0; k < dd; k++) cells.push(k < n);
        return { n: n, dd: dd, cells: cells };
      }
      if (s.mode === 'types') {
        d.items = [
          { lab: '真分数 3/4', note: '分子 < 分母，小于 1', segs: [fcBar(3, 4)] },
          { lab: '假分数 5/4', note: '分子 ≥ 分母，大于或等于 1', segs: [fcBar(4, 4), fcBar(1, 4)] },
          { lab: '带分数 1又1/4', note: '1 个整 + 1/4', segs: [fcBar(4, 4), fcBar(1, 4)] }
        ];
      } else if (s.mode === 'equivalent') {
        d.rows = [fcBar(s.a, s.b), fcBar(s.a * s.k, s.b * s.k)];
        d.labs = [s.a + '/' + s.b, (s.a * s.k) + '/' + (s.b * s.k)];
      } else if (s.mode === 'compare') {
        d.rows = [fcBar(s.a, s.b), fcBar(s.c, s.d)];
        d.labs = [s.a + '/' + s.b, s.c + '/' + s.d];
      } else if (s.mode === 'simplify') {
        d.rows = [fcBar(s.n, s.d), fcBar(s.n / s.g, s.d / s.g)];
        d.labs = [s.n + '/' + s.d, (s.n / s.g) + '/' + (s.d / s.g)];
      }
      break;
    }
    case 'recip': {
      d.a = s.a; d.b = s.b; d.c = s.c; d.d = s.d; d.result = s.result || '';
      break;
    }
    case 'trees': {
      d.mode = s.mode; d.len = s.len; d.gap = s.gap;
      var tn = Math.round(s.len / s.gap);
      d.gaps = tn;
      if (s.mode === 'both') d.count = tn + 1;
      else if (s.mode === 'none') d.count = tn - 1;
      else d.count = tn;
      d.closed = s.mode === 'closed';
      var ttotal = d.closed ? tn : tn + 1;
      d.truncated = ttotal > 14;
      d.slots = [];
      for (i = 0; i < Math.min(ttotal, 14); i++) {
        var planted;
        if (s.mode === 'both' || s.mode === 'closed') planted = true;
        else if (s.mode === 'one') planted = i < tn;
        else planted = i > 0 && i < tn;
        d.slots.push({ planted: planted });
      }
      d.formula = s.formula; d.note = s.note || '';
      d.capText = s.len + ' 米，每 ' + s.gap + ' 米一棵，共 ' + d.gaps + ' 个间隔' + (d.closed ? '（首尾相接）' : '') + (d.truncated ? '（只画出一部分）' : '');
      break;
    }
    case 'segment': {
      d.mode = s.mode; d.small = s.small; d.big = s.big; d.k = s.k;
      var smx = Math.max(s.small, s.big);
      d.wSmall = Math.round(1000 * s.small / smx) / 10; // 保留一位小数，和份数对齐
      d.wBig = 100;
      d.bigParts = [];
      d.showDiff = s.mode !== 'sumratio';
      if (s.mode === 'sumdiff') {
        d.sum = s.sum; d.diff = s.diff;
        d.bigParts = [
          { u: s.small, lab: String(s.small), cls: 'sp-same', div: false },
          { u: s.diff, lab: '', cls: 'sp-diff', div: true }
        ];
        d.diffFrom = Math.round(1000 * s.small / s.big) / 10;
        d.diffW = Math.round((100 - d.diffFrom) * 10) / 10;
        d.formula = '大数 = (' + s.sum + ' + ' + s.diff + ') ÷ 2 = ' + s.big + '，小数 = (' + s.sum + ' − ' + s.diff + ') ÷ 2 = ' + s.small;
      } else if (s.mode === 'sumratio') {
        d.sum = s.small + s.big;
        for (i = 0; i < s.k; i++) {
          d.bigParts.push({ u: 1, lab: s.k <= 5 ? String(s.small) : '', cls: i === 0 ? 'sp-same' : 'sp-more', div: i > 0 });
        }
        d.formula = '小数 = ' + d.sum + ' ÷ (' + s.k + ' + 1) = ' + s.small + '，大数 = ' + s.small + ' × ' + s.k + ' = ' + s.big;
      } else {
        d.diff = s.big - s.small;
        for (i = 0; i < s.k; i++) {
          d.bigParts.push({ u: 1, lab: s.k <= 5 ? String(s.small) : '', cls: i === 0 ? 'sp-same' : 'sp-diff', div: i > 0 });
        }
        d.diffFrom = Math.round(1000 / s.k) / 10;
        d.diffW = Math.round((100 - d.diffFrom) * 10) / 10;
        d.formula = '小数 = ' + d.diff + ' ÷ (' + s.k + ' − 1) = ' + s.small + '，大数 = ' + s.small + ' × ' + s.k + ' = ' + s.big;
      }
      if (s.mode === 'sumratio') d.capText = '大数是小数的 ' + s.k + ' 倍';
      else if (s.mode === 'diffratio') d.capText = '大数比小数多 ' + (s.k - 1) + ' 倍，差是 ' + (s.big - s.small);
      else d.capText = '和 ' + s.sum + '，差 ' + s.diff + '，大数比小数多 ' + s.diff;
      break;
    }
    case 'profitloss': {
      d.rows = s.rows; d.people = s.people; d.total = s.total; d.formula = s.formula;
      break;
    }
    case 'travel': {
      d.mode = s.mode;
      if (s.mode === 'chase') { d.v1 = s.v1; d.v2 = s.v2; d.gap = s.gap; d.time = s.time; }
      else { d.still = s.still; d.cur = s.cur; d.down = s.down; d.up = s.up; }
      d.formula = s.formula;
      break;
    }
    case 'order': {
      d.left = s.left; d.op1 = s.op1; d.mid = s.mid; d.op2 = s.op2; d.right = s.right;
      d.first = s.first; d.firstVal = s.firstVal; d.total = s.total; d.note = s.note || '';
      break;
    }
    case 'cylinder': {
      d.mode = s.mode; d.r = s.r; d.h = s.h;
      d.circ = Math.round(2 * 3.14 * s.r * 100) / 100;
      d.base = Math.round(3.14 * s.r * s.r * 100) / 100;
      d.lateral = Math.round(2 * 3.14 * s.r * s.h * 100) / 100;
      d.surface = Math.round((2 * 3.14 * s.r * s.h + 2 * 3.14 * s.r * s.r) * 100) / 100;
      d.volume = Math.round(3.14 * s.r * s.r * s.h * 100) / 100;
      d.formula = s.formula; d.note = s.note || '';
      break;
    }
    case 'rule': {
      d.title = s.title; d.points = s.points || []; d.example = s.example; d.exampleLabel = s.exampleLabel || '例子';
      break;
    }
    case 'mul2': {
      var MA = s.a, MB = s.b;
      var mu = MB % 10, mt = Math.floor(MB / 10);
      var mp1 = MA * mu, mp2 = MA * mt, mtot = MA * MB;
      var mcols = String(mtot).length;
      var mnames = ['个', '十', '百', '千', '万'];
      function mpad(str, shift) {
        var arr = [], ds = String(str).split('');
        for (var x = 0; x < mcols; x++) arr.push({ ch: '' });
        for (x = 0; x < ds.length; x++) {
          var pos = mcols - 1 - shift - (ds.length - 1 - x);
          if (pos >= 0 && pos < mcols) arr[pos] = { ch: ds[x] };
        }
        return arr;
      }
      d.head = [];
      for (i = 0; i < mcols; i++) d.head.push({ ch: mnames[mcols - 1 - i] });
      d.aRow = mpad(MA, 0);
      d.bRow = mpad(MB, 0).slice(1);
      d.p1Row = mpad(mp1, 0);
      d.p2Row = mpad(mp2, 1);
      d.resRow = mpad(mtot, 0);
      d.steps = [
        '第 1 层：' + MA + ' × ' + mu + '（个位）= ' + mp1,
        '第 2 层：' + MA + ' × ' + mt + '（十位）= ' + mp2 + '，末位与十位对齐',
        '两层积相加：' + mp1 + ' + ' + (mp2 * 10) + ' = ' + mtot
      ];
      d.ans = MA + ' × ' + MB + ' = ' + mtot;
      break;
    }
    case 'cylcone':
      break;
    case 'meet':
      d.v1 = s.v1; d.v2 = s.v2;
      break;
  }
  return d;
}

function alignCols(a, b) {

  function split(x) {
    var pp = x.split('.');
    return { ip: pp[0], fp: pp[1] ? pp[1].split('') : [] };
  }
  var A = split(a), B = split(b);
  var maxI = Math.max(A.ip.length, B.ip.length);
  var maxF = Math.max(A.fp.length, B.fp.length);
  function cellsOf(p) {
    var cells = [];
    var pad = maxI - p.ip.length;
    for (var i = 0; i < pad; i++) cells.push({ ch: '', pt: false });
    for (i = 0; i < p.ip.length; i++) cells.push({ ch: p.ip[i], pt: false });
    if (maxF > 0) {
      cells.push({ ch: '.', pt: true });
      for (i = 0; i < maxF; i++) {
        cells.push({ ch: i < p.fp.length ? p.fp[i] : '', pt: false });
      }
    }
    return cells;
  }
  return [cellsOf(A), cellsOf(B)];
}

export function buildDemo(spec) {
  if (!spec || !spec.type) return null;
  return prep(spec);
}
