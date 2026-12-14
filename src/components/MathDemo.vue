<script setup lang="ts">
import { computed } from 'vue'
import { buildDemo } from '../math/demo-model.js'
import type { DemoSpec } from '../math/demo-model.js'
import '../math/demo.css'

/* 公式图解（移植自 Mathematics_Learning 小程序的 components/demo）
   - 模板由 demo.wxml 机械转换：view->div、text->span、wx:if->v-if、wx:for->v-for
   - rpx 统一走 ru()：750rpx = 100cqw，图解随容器宽度等比缩放 */
const props = defineProps<{ spec: DemoSpec | null }>()

const d = computed(() => buildDemo(props.spec))
const ru = (n: number) => `calc(${n} * 0.13333cqw)`

/* 纯计数循环用：数组取长度、数字当次数，rep 生成 0..n-1 的索引数组 */
const len = (v: unknown) => (Array.isArray(v) ? v.length : Number(v) || 0)
const rep = (n: number) => Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => i)
</script>

<template>
  <div class="math-demo">
<div v-if="d" class="demo">
  <!-- 加法：两组实物合起来 -->
  <div v-if="d.type === 'add'" class="blk">
    <div class="group-box">
      <div class="items">
        <span v-for="index in rep(len(d.g1))" :class="`em ${index >= d.a ? 'em2' : ''}`" :key="index">{{d.e}}</span>
        <span class="plus">＋</span>
        <span v-for="index in rep(len(d.g2))" class="em em2" :key="index">{{d.e}}</span>
      </div>
      <div class="cap">{{d.a}} 个{{d.label}} 加上 {{d.b}} 个{{d.label}}</div>
    </div>
    <div class="arrow">⬇ 合起来</div>
    <div class="sum-box"><span class="sum-t">{{d.a}} + {{d.b}} = {{d.sum}}（{{d.label}}）</span></div>
  </div>

  <!-- 减法：划掉拿走的部分 -->
  <div v-if="d.type === 'sub'" class="blk">
    <div class="items big-items">
      <span v-for="(item, index) in d.items" :class="`em ${item.taken ? 'em-taken' : ''}`" :key="index">{{d.e}}</span>
    </div>
    <div class="cap">{{d.total}} 个{{d.label}}，划掉（拿走）{{d.take}} 个 → 剩 {{d.left}} 个</div>
    <div class="sum-t">{{d.total}} − {{d.take}} = {{d.left}}</div>
  </div>

  <!-- 凑十法 -->
  <div v-if="d.type === 'tenframe' && d.mode === 'make'" class="blk">
    <div class="cap">把 {{d.b}} 拆成 {{d.moved}} 和 {{d.stay}}：先拿 {{d.moved}} 个把左边框填满 10</div>
    <div class="tf-row">
      <div class="tframe">
        <div v-for="index in rep(len(d.fillA))" class="tf-cell" :key="index"><span class="em">{{'🍎'}}</span></div>
        <div v-for="index in rep(len(d.movedArr))" class="tf-cell" :key="index"><span class="em em2">{{'🍎'}}</span></div>
        <div v-for="index in rep(len(10 - d.a - d.moved))" class="tf-cell" :key="index"></div>
      </div>
      <span class="plus">＋</span>
      <div class="loose">
        <span v-for="index in rep(len(d.stayArr))" class="em em2" :key="index">{{'🍎'}}</span>
        <div class="loose-t">剩 {{d.stay}} 个</div>
      </div>
    </div>
    <div class="sum-t">{{d.a}} + {{d.moved}} = 10，10 + {{d.stay}} = {{d.a + d.b}}</div>
  </div>

  <!-- 破十法 -->
  <div v-if="d.type === 'tenframe' && d.mode === 'break'" class="blk">
    <div class="cap">把 {{d.m}} 拆成 10 和 {{d.loose}}：先用整十的 10 去减</div>
    <div class="tf-row">
      <div class="tframe">
        <div v-for="(item, index) in d.frame" :class="`tf-cell ${item.taken ? 'cell-taken' : ''}`" :key="index"><span v-if="!item.taken" class="em">{{'🍎'}}</span><span v-else class="em em-del">❌</span></div>
      </div>
      <div class="loose">
        <span v-for="index in rep(len(d.looseArr))" class="em" :key="index">{{'🍎'}}</span>
        <div class="loose-t">零散 {{d.loose}} 个</div>
      </div>
    </div>
    <div class="sum-t">10 − {{d.dd}} = {{10 - d.dd}}，{{10 - d.dd}} + {{d.loose}} = {{d.m - d.dd}}</div>
  </div>

  <!-- 长度条 -->
  <div v-if="d.type === 'bar'" class="blk">
    <div v-for="(item, index) in d.rows" class="bar-row" :key="index">
      <div class="bar-label">{{item.label}}</div>
      <div class="bar-wrap">
        <div :class="`bar ${item.cls}`" :style="`width:${item.len * 100 / item.max}%`">{{item.len}} {{item.unit}}</div>
      </div>
    </div>
    <div class="cap">{{d.rows[0].note}}</div>
  </div>

  <!-- 直尺：1米 = 100厘米 -->
  <div v-if="d.type === 'ruler'" class="blk">
    <div class="ruler">
      <div v-for="(item, index) in d.cms" :class="`ru-cm ${item.dm ? 'ru-dm' : ''} ${item.seg ? 'ru-seg' : ''}`" :key="index">
        <span v-if="item.dm && item.i > 0" class="ru-num">{{item.i / 10}}</span>
      </div>
    </div>
    <div class="ruler-axis">
      <span class="ax-l">0分米</span>
      <span class="ax-r">10分米（= 1米）</span>
    </div>
    <div class="cap">1 大格（红标） = 1 分米 = 10 小格（1 厘米）；数一数：1 米 = 10 分米 = 100 厘米</div>
  </div>

  <!-- 人民币：1元 = 10角 -->
  <div v-if="d.type === 'coins'" class="blk">
    <div class="coins-row">
      <span v-for="index in rep(len(d.coins))" class="coin" :key="index"></span>
    </div>
    <div class="cap">1 个 1 元硬币 换 10 个 1 角硬币</div>
    <div class="sum-t">1元 = 10角</div>
  </div>

  <!-- 钟表 -->
  <div v-if="d.type === 'clock'" class="blk">
    <div class="clockface">
      <!-- 60 个小刻度 -->
      <div v-for="(item, index) in d.ticksM" class="tick m" :style="`transform:rotate(${item}deg)`" :key="index"></div>
      <!-- 12 个粗刻度 -->
      <div v-for="(item, index) in d.ticksH" class="tick h" :style="`transform:rotate(${item}deg)`" :key="index"></div>
      <!-- 数字 1-12 -->
      <div v-for="(item, index) in d.nums" class="cnum" :style="`left:${ru(item.x)};top:${ru(item.y)}`" :key="index">{{item.n}}</div>
      <!-- 时针 分针 秒针 -->
      <div class="hand hh" :style="`transform:rotate(${d.hDeg}deg)`"></div>
      <div class="hand mm" :style="`transform:rotate(${d.mDeg}deg)`"></div>
      <div class="hand ss" :style="`transform:rotate(${d.sDeg}deg)`"></div>
      <div class="center-dot"></div>
    </div>
    <div class="clock-legend">
      <span class="lg lg-h">— 时针（短粗）</span>
      <span class="lg lg-m">— 分针（长细）</span>
      <span class="lg lg-s">— 秒针（红细）</span>
    </div>
    <div class="cap">{{d.cap}}：分针走一圈 60 小格 = 60 分钟；秒针走一圈 = 60 秒 = 1 分</div>
  </div>

  <!-- 乘法阵列 -->
  <div v-if="d.type === 'array'" class="blk">
    <div class="arr-grid" :style="`width:${ru(d.cols * 64)}`">
      <div v-for="index in rep(len(d.cells))" class="arr-cell" :key="index"><span class="em">{{d.e}}</span></div>
    </div>
    <div class="cap">每行 {{d.cols}} 个，共 {{d.rows}} 行</div>
    <div class="sum-t">{{d.cols}} × {{d.rows}} = {{d.total}}</div>
  </div>

  <!-- 除法平均分 -->
  <div v-if="d.type === 'share'" class="blk">
    <div class="share-row">
      <div v-for="(bk, index) in d.buckets" class="bucket" :key="index">
        <div class="bk-head">👥{{ Number(index) + 1 }}</div>
        <div class="bk-items"><span v-for="index in rep(len(bk))" class="em" :key="index">{{d.e}}</span></div>
      </div>
    </div>
    <div class="cap">{{d.groups * d.each}} 个{{d.e === '🍬' ? '糖' : '物品'}}平均分给 {{d.groups}} 个人，每人 {{d.each}} 个</div>
    <div class="sum-t">{{d.groups * d.each}} ÷ {{d.groups}} = {{d.each}}</div>
  </div>

  <!-- 分数圆盘+分数条 -->
  <div v-if="d.type === 'slices'" class="blk">
    <!-- 分数条：每条平均分成若干格 -->
    <div class="fbar-group">
      <div v-for="(item, index) in d.bars" class="fbar-item" :key="index">
        <div class="fbar">
          <div v-for="(c, index) in item.cells" :class="`fbar-cell ${c ? 'fbar-on' : ''}`" :key="index"></div>
        </div>
        <div class="fbar-lab">{{item.n}}/{{item.dd}}：分成 {{item.dd}} 份，取 {{item.n}} 份</div>
      </div>
    </div>
    <div class="arrow" v-if="d.result">⬇</div>
    <div class="sum-t" v-if="d.result">{{d.result}}</div>
    <!-- 分块扇形：半径分隔线 + 每份序号，数得清 -->
    <div class="frac-row">
      <div v-for="(item, index) in d.fracs" class="frac-item" :key="index">
        <div class="pie-block" :style="`${item.gs}`">
          <!-- 半径分隔线：每两条线夹出一份 -->
          <div v-for="(sg, index) in item.seg" class="pie-line" :style="`transform:rotate(${sg.rot}deg)`" :key="index"></div>
          <!-- 每份中央的份数序号 -->
          <div v-for="(sg, index) in item.seg" :class="`pie-idx ${sg.on ? 'pi-on' : ''}`" :style="`left:${ru(sg.mx)};top:${ru(sg.my)}`" :key="index">{{sg.idx}}</div>
        </div>
        <div class="frac-lab">{{item.n}}/{{item.dd}}</div>
      </div>
      <span class="plus" v-if="d.op === '+'">＋</span>
      <span class="plus" v-if="d.op === '-'">−</span>
      <span class="plus" v-if="d.op === '='">=</span>
    </div>
    <div class="cap">圆里的线把饼平均分——每一份都一样大，数一数：分成几份（分母），涂色几份（分子）</div>
  </div>

  <!-- 竖式对齐（小数点对齐） -->
  <div v-if="d.type === 'columns'" class="blk">
    <div class="vcol">
      <div v-for="(item, index) in d.rows" class="vrow" :key="index">
        <div v-for="(c, index) in item" :class="`vcell ${c.pt ? 'v-pt' : ''}`" :key="index">{{c.ch}}</div>
      </div>
      <div class="vline"></div>
      <div class="v-note">{{d.note}}</div>
    </div>
  </div>

  <!-- 周长：沿边一圈 -->
  <div v-if="d.type === 'perim'" class="blk">
    <div class="peri-wrap" :style="`width:calc(${d.W + 90} * 0.26667cqw);height:calc(${d.H + 70} * 0.26667cqw)`">
      <div class="peri-box" :style="`width:calc(${d.W} * 0.26667cqw);height:calc(${d.H} * 0.26667cqw)`">
        <div class="peri-ant a1">🐜</div>
        <div class="peri-ant a2">🐜</div>
        <div class="peri-ant a3">🐜</div>
        <div class="peri-ant a4">🐜</div>
        <div v-if="d.shape !== 'square'" class="peri-lab peri-lab-top">长 {{d.l}} 厘米</div>
        <div v-if="d.shape !== 'square'" class="peri-lab peri-lab-left">宽 {{d.w}} 厘米</div>
        <div v-if="d.shape === 'square'" class="peri-lab peri-lab-top">边长 {{d.l}} 厘米</div>
      </div>
    </div>
    <div class="sum-t">{{d.expr}}</div>
    <div class="cap">🐜 沿着边爬一整圈回到起点：这一圈的长就是周长</div>
  </div>

  <!-- 长除法竖式分步 -->
  <div v-if="d.type === 'divstep'" class="blk">
    <div class="vcol">
      <div class="vrow vs-head">
        <div v-for="(item, index) in d.head" class="vcell v-hcell" :key="index">{{item.ch}}</div>
      </div>
      <div class="qrow">
        <div v-for="(item, index) in d.qRow" :class="`dcell q-c ${item.ch ? 'q-on' : ''}`" :key="index">{{item.ch}}</div>
      </div>
      <div class="divline-row">
        <div class="div-bracket">{{d.divisor}} )</div>
        <div v-for="(item, index) in d.digits" class="dcell d-digit" :key="index">{{item.ch}}</div>
      </div>
      <div v-for="(rw, index) in d.rows" class="divwork" :key="index">
        <div :class="`drow ${rw.type === 'rem' ? 'drow-rem' : ''}`">
          <div v-for="(item, index) in rw.cells" :class="`dcell ${item.mark === 'down' ? 'd-down' : ''}`" :key="index">{{item.ch}}</div>
        </div>
      </div>
      <div class="divline-bottom"></div>
    </div>
    <div class="vs-steps">
      <div v-for="(item, index) in d.steps" class="vs-step" :key="index">{{item}}</div>
    </div>
    <div class="sum-t">{{d.ans}}</div>
  </div>

  <!-- 竖式分步（100以内加减法 / 多位数乘一位数） -->
  <div v-if="d.type === 'vstep'" class="blk">
    <div class="vcol">
      <div class="vrow vs-head">
        <div v-for="(item, index) in d.head" class="vcell v-hcell" :key="index">{{item.ch}}</div>
      </div>
      <div class="vrow vs-carry">
        <div v-for="(item, index) in d.op === '×' ? d.carryRow : d.carry" :class="`vcell vs-c ${item.ch ? 'vs-c-on' : ''}`" :key="index">{{item.ch}}</div>
      </div>
      <div class="vrow">
        <div v-for="(item, index) in d.aRow" class="vcell" :key="index">{{item.ch}}</div>
      </div>
      <div class="vrow">
        <div class="vcell vs-op">{{d.op}}</div>
        <div v-for="(item, index) in d.op === '×' ? d.bRow : [d.bRow[1], d.bRow[2]]" class="vcell" :key="index">{{item.ch}}</div>
      </div>
      <div class="vline"></div>
      <div class="vrow vs-res">
        <div v-for="(item, index) in d.op === '×' ? d.resRow : d.res" class="vcell" :key="index">{{item.ch}}</div>
      </div>
    </div>
    <div class="vs-steps">
      <div v-for="(item, index) in d.steps" class="vs-step" :key="index">{{item}}</div>
    </div>
    <div class="sum-t">{{d.ans}}</div>
  </div>

  <!-- 天平（方程） -->
  <div v-if="d.type === 'balance'" class="blk">
    <div class="balance-row">
      <div class="pan">{{d.left}}</div>
      <div class="beam"></div>
      <div class="pan">{{d.right}}</div>
    </div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 面积格子图 -->
  <div v-if="d.type === 'area'" class="blk">
    <div v-if="d.shape === 'rect' || d.shape === 'square'" class="areabox" :style="`width:calc(${d.W} * 0.26667cqw);height:calc(${d.H} * 0.26667cqw);grid-template-columns:repeat(${d.w},1fr)`">
      <div v-for="index in rep(len(d.cells))" class="acell" :key="index"></div>
    </div>
    <div class="cap" v-if="d.shape !== 'tri' && d.shape !== 'trap'">每行 {{d.w}} 格，共 {{d.h}} 行 → {{d.w}} × {{d.h}} = {{d.w * d.h}}（平方厘米）</div>
  </div>

  <!-- 体积分层图 -->
  <div v-if="d.type === 'layers'" class="blk">
    <div class="layer-stack">
      <div v-for="index in rep(len(d.stack))" class="layer" :style="`width:${ru(d.l * 30)}`" :key="index">
        <div v-for="index in rep(len(d.layerCells))" class="lcell" :key="index"></div>
      </div>
    </div>
    <div class="cap">每层 {{d.l}} × {{d.w}} = {{d.perLayer}} 块，共 {{d.h}} 层</div>
    <div class="sum-t">V = {{d.l}} × {{d.w}} × {{d.h}} = {{d.l * d.w * d.h}}（立方厘米）</div>
  </div>

  <!-- 分数乘分数网格 -->
  <div v-if="d.type === 'fracgrid'" class="blk">
    <div :class="`fg-grid cols-${d.dd}`">
      <div v-for="(item, index) in d.cells" :class="`fg-cell ${item.cls}`" :key="index"></div>
    </div>
    <div class="cap">取了 {{d.overlap}} / {{d.tot}} 份 → 重叠部分就是积</div>
    <div class="sum-t">{{d.lab1}} × {{d.lab2}} = {{d.overlap}}/{{d.tot}}</div>
  </div>

  <!-- 比：实物对比 -->
  <div v-if="d.type === 'ratio'" class="blk">
    <div v-for="gi in rep(len(d.garr))" class="ratio-row" :key="gi">
      <span v-for="(pr, index) in d.pairs" class="em" :key="index">{{pr.e}}</span>
      <span class="plus">→ 第 {{ Number(gi) + 1 }} 组</span>
    </div>
    <div class="cap">每份个数相同，才是按比分配</div>
  </div>

  <!-- 圆 -->
  <div v-if="d.type === 'circle'" class="blk">
    <div class="circ-demo">
      <div class="cc" :style="`width:calc(${d.size} * 0.26667cqw);height:calc(${d.size} * 0.26667cqw)`">
        <div class="cr" :style="`width:calc(${d.size / 2} * 0.26667cqw)`"></div>
        <div class="cd" :style="`width:calc(${d.size} * 0.26667cqw)`"></div>
        <div class="cc-dot"></div>
      </div>
      <div class="cr-lab">r = {{d.r}}</div>
      <div class="cr-lab">d = 2r = {{2 * d.r}}</div>
      <div class="cr-lab" v-if="!d.area">C = 2πr ≈ 2 × 3.14 × {{d.r}} = {{Math.round(2 * 3.14 * d.r * 100) / 100}}</div>
      <div class="cr-lab" v-if="d.area">S = πr² ≈ 3.14 × {{d.r}} × {{d.r}} = {{d.areaVal}}</div>
    </div>
    <div class="cap" v-if="d.area">半径 r 的圆，面积就是 πr²</div>
  </div>

  <!-- 百分格 -->
  <div v-if="d.type === 'grid100'" class="blk">
    <div class="g100">
      <div v-for="(item, index) in d.cells" :class="`g-cell ${item.on ? 'g-on' : ''}`" :key="index"></div>
    </div>
    <div class="sum-t">涂色 {{d.p}} 格 = {{d.p}}/100 = {{d.p}}%</div>
  </div>

  <!-- 比大小：小棒对比 -->
  <div v-if="d.type === 'compare'" class="blk">
    <div class="cmp-row">
      <div :class="`cmp-side ${d.win === 'b' ? 'cmp-lose' : ''}`">
        <div :class="`cmp-num ${d.win === 'a' ? 'cmp-win' : ''}`">{{d.a}}</div>
        <div class="cmp-rods">
          <div v-for="index in rep(len(d.rodsA))" class="rod" :key="index"><div v-for="index in rep(len(10))" class="rod-knot" :key="index"></div></div>
        </div>
        <div class="cmp-loose">
          <span v-for="index in rep(len(d.dotsA))" class="em dot" :key="index">🔵</span>
        </div>
        <div class="cmp-cap">{{d.rodsA.length}} 捆 + {{d.dotsA.length}} 根</div>
      </div>
      <div class="cmp-symbol">{{d.symbol}}</div>
      <div :class="`cmp-side ${d.win === 'a' ? 'cmp-lose' : ''}`">
        <div :class="`cmp-num ${d.win === 'b' ? 'cmp-win' : ''}`">{{d.b}}</div>
        <div class="cmp-rods">
          <div v-for="index in rep(len(d.rodsB))" class="rod" :key="index"><div v-for="index in rep(len(10))" class="rod-knot" :key="index"></div></div>
        </div>
        <div class="cmp-loose">
          <span v-for="index in rep(len(d.dotsB))" class="em dot" :key="index">🔵</span>
        </div>
        <div class="cmp-cap">{{d.rodsB.length}} 捆 + {{d.dotsB.length}} 根</div>
      </div>
    </div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 圆柱圆锥 -->
  <div v-if="d.type === 'cylcone'" class="blk">
    <div class="cy-row">
      <div class="cyl"></div>
      <span class="plus">＝3 ×</span>
      <div class="cone-wrap"><div class="cone"></div><div class="cone-base"></div></div>
    </div>
    <div class="cap">等底等高：圆锥体积是圆柱的三分之一</div>
    <div class="sum-t">V锥 = 1/3 × V柱</div>
  </div>

  <!-- 相遇问题 -->
  <div v-if="d.type === 'meet'" class="blk">
    <div class="meet-row">
      <span class="em">🚗</span>
      <div class="meet-line">
        <div class="meet-car m1" :style="`width:${d.v1 * 4}%`"></div>
        <div class="meet-star">💥</div>
        <div class="meet-car m2" :style="`width:${d.v2 * 4}%`"></div>
      </div>
      <span class="em">🚌</span>
    </div>
    <div class="cap">相向而行：总路程 = 速度和 × 时间</div>
  </div>

  <!-- 三角形内角和 -->
  <div v-if="d.type === 'triAngle'" class="blk">
    <div class="tri-wrap" :style="`width:${ru(d.W)};height:${ru(d.H)}`">
      <div class="tri-shape" :style="`clip-path:${d.poly};-webkit-clip-path:${d.poly}`"></div>
      <span class="tri-angle ta-top" :style="`left:${d.apex}%`">{{d.a}}°</span>
      <span class="tri-angle ta-left">{{d.b}}°</span>
      <span class="tri-angle ta-right">{{d.c}}°</span>
    </div>
    <div class="sum-t">{{d.a}}° + {{d.b}}° + {{d.c}}° = {{d.sum}}°</div>
    <div class="angle-strip">
      <div v-for="(item, index) in d.segs" :class="`as-seg ${item.cls}`" :style="`width:${item.v / 180 * 100}%`" :key="index">{{item.v}}°</div>
    </div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 环形面积 -->
  <div v-if="d.type === 'ring'" class="blk">
    <div class="ring-wrap">
      <div class="ring-outer" :style="`width:${ru(d.outer)};height:${ru(d.outer)}`">
        <div class="ring-inner" :style="`width:${ru(d.inner)};height:${ru(d.inner)}`"></div>
      </div>
      <span class="ring-tag tag-R">R = {{d.R}}</span>
      <span class="ring-tag tag-r">r = {{d.r}}</span>
    </div>
    <div class="sum-t">S环 = π(R²−r²) = 3.14 × ({{d.R}}² − {{d.r}}²) = {{d.area}} 平方厘米</div>
    <div class="cap">外圆面积减去内圆面积，剩下的黄色部分就是环形</div>
  </div>

  <!-- 加减混合：公交车上客 -->
  <div v-if="d.type === 'mixstep'" class="blk">
    <div class="bus-lane">
      <div class="bus-stop">
        <div class="bs-num">{{d.busStart}}</div>
        <div class="bs-cap">🚏 出发</div>
      </div>
      <div class="bus-arrow">→</div>
      <div class="bus-stop">
        <div class="bs-up">↑ 上 {{d.up}} 人</div>
        <div class="bs-num bs-mid">{{d.mid}}</div>
        <div class="bs-cap">车上现在 {{d.busStart}} + {{d.up}} = {{d.mid}} 人</div>
      </div>
      <div class="bus-arrow">→</div>
      <div class="bus-stop">
        <div class="bs-down">↓ 下 {{d.down}} 人</div>
        <div class="bs-num bs-end">{{d.end}}</div>
        <div class="bs-cap">最后 {{d.mid}} − {{d.down}} = {{d.end}} 人</div>
      </div>
    </div>
    <div class="sum-t">{{d.expr}} = {{d.mid}} − {{d.down}} = {{d.end}}</div>
    <div class="cap">像坐公交车一样，从左往右一站一站算</div>
  </div>

  <!-- 括号优先 -->
  <div v-if="d.type === 'parenstep'" class="blk">
    <div class="paren-expr">
      <span class="pe-num">{{d.outer}}</span>
      <span class="pe-op">−</span>
      <span class="pe-lp">(</span>
      <span class="pe-pin">{{d.pb}} − {{d.pc}}</span>
      <span class="pe-rp">)</span>
    </div>
    <div class="arrow">⬇ 先算括号里的</div>
    <div class="paren-mid">
      <span class="pe-num">{{d.outer}}</span>
      <span class="pe-op">−</span>
      <span class="pe-box">{{d.pin}}</span>
    </div>
    <div class="paren-note">括号里：{{d.pb}} − {{d.pc}} = {{d.pin}}</div>
    <div class="arrow">⬇ 再算剩下的</div>
    <div class="sum-t">{{d.outer}} − {{d.pin}} = {{d.final}}</div>
    <div class="cap">有括号，括号里最优先；先把括号算成一个数</div>
  </div>

  <!-- 单位换算阶梯 -->
  <div v-if="d.type === 'convert'" class="blk">
    <div class="cv-list">
      <div v-for="(item, index) in d.steps" class="cv-step" :key="index">
        <span class="cv-box">{{item.a}}</span>
        <span class="cv-op">{{item.k}}</span>
        <span class="cv-box cv-to">{{item.b}}</span>
      </div>
    </div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 年月日 -->
  <div v-if="d.type === 'months'" class="blk">
    <div class="mo-grid">
      <div v-for="(item, index) in d.months" :class="`mo-cell ${item.big ? 'mo-big' : ''} ${item.feb ? 'mo-feb' : ''}`" :key="index">
        <div class="mo-name">{{item.m}}月</div>
        <div class="mo-days">{{item.days}}天</div>
      </div>
    </div>
    <div class="cap">{{d.capText}}</div>
    <div class="sum-t">{{d.leap ? '闰年' : '平年'}}全年 {{d.total}} 天</div>
  </div>

  <!-- 经过时间 -->
  <div v-if="d.type === 'timeline'" class="blk">
    <div class="tl-row">
      <div class="tl-point">
        <div class="tl-dot"></div>
        <div class="tl-lab">{{d.start}}</div>
      </div>
      <div class="tl-bar"><span class="tl-dur">{{d.dur}}</span></div>
      <div class="tl-point">
        <div class="tl-dot tl-end"></div>
        <div class="tl-lab">{{d.end}}</div>
      </div>
    </div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 三个量的关系 -->
  <div v-if="d.type === 'triad'" class="blk">
    <div class="triad">
      <div class="triad-top">
        <div class="triad-name">{{d.result}}</div>
        <div class="triad-val">{{d.resv}}</div>
      </div>
      <div class="triad-mid">
        <div class="triad-side"><div class="triad-name">{{d.left}}</div><div class="triad-val">{{d.lv}}</div></div>
        <span class="triad-op">{{d.op}}</span>
        <div class="triad-side"><div class="triad-name">{{d.right}}</div><div class="triad-val">{{d.rv}}</div></div>
      </div>
    </div>
    <div class="sum-t">{{d.main}}</div>
    <div class="cap">反过来算：{{d.inv1}}；{{d.inv2}}</div>
  </div>

  <!-- 运算定律 -->
  <div v-if="d.type === 'law'" class="blk">
    <template v-if="d.kind === 'commute'">
      <div class="law-line"><span class="law-chip">{{d.a}}</span><span class="law-op">{{d.op}}</span><span class="law-chip">{{d.b}}</span></div>
      <div class="law-arrow">↙ 交换位置 ↙</div>
      <div class="law-line"><span class="law-chip">{{d.b}}</span><span class="law-op">{{d.op}}</span><span class="law-chip">{{d.a}}</span></div>
      <div class="cap">交换两个数的位置，结果不变</div>
    </template>
    <template v-else-if="d.kind === 'assoc'">
      <div class="law-line"><span class="law-par">(</span><span class="law-chip">{{d.a}}</span><span class="law-op">{{d.op}}</span><span class="law-chip">{{d.b}}</span><span class="law-par">)</span><span class="law-op">{{d.op}}</span><span class="law-chip">{{d.c}}</span></div>
      <div class="law-arrow">↙ 换一种分组 ↙</div>
      <div class="law-line"><span class="law-chip">{{d.a}}</span><span class="law-op">{{d.op}}</span><span class="law-par">(</span><span class="law-chip">{{d.b}}</span><span class="law-op">{{d.op}}</span><span class="law-chip">{{d.c}}</span><span class="law-par">)</span></div>
      <div class="cap">先算前两个或先算后两个，结果不变</div>
    </template>
    <template v-else>
      <div class="law-model">
        <div class="law-rect" :style="`width:${ru(d.dW)};height:${ru(d.dH)}`">
          <div class="law-part" :style="`width:${ru(d.wa)};background-size:${ru(d.unit)} ${ru(d.unit)}`">
            <span class="law-part-t">{{d.a}} × {{d.c}} = {{d.areaA}}</span>
          </div>
          <div class="law-part law-part2" :style="`width:${ru(d.wb)};background-size:${ru(d.unit)} ${ru(d.unit)}`">
            <span class="law-part-t">{{d.b}} × {{d.c}} = {{d.areaB}}</span>
          </div>
        </div>
        <div class="law-dim-y">
          <span>宽</span>
          <span class="law-dim-n">{{d.c}}</span>
        </div>
      </div>
      <div class="law-dim-x" :style="`width:${ru(d.dW)}`">长 {{d.a}} + {{d.b}} = {{d.a + d.b}}</div>
      <div class="cap">整块面积 = ({{d.a}} + {{d.b}}) × {{d.c}} = {{d.total}}；切开后 = {{d.areaA}} + {{d.areaB}} = {{d.total}}，所以可以分开乘再相加</div>
    </template>
    <div class="sum-t">{{d.formula}}</div>
  </div>

  <!-- 多边形面积 -->
  <div v-if="d.type === 'polyarea'" class="blk">
    <div class="pa-wrap" :style="`width:calc(${d.W + 80} * 0.26667cqw);height:calc(${d.H + 60} * 0.26667cqw)`">
      <div :class="`pa-shape pa-${d.shape}`" :style="`width:calc(${d.W} * 0.26667cqw);height:calc(${d.H} * 0.26667cqw)`"></div>
      <div class="pa-base" :style="`width:calc(${d.W} * 0.26667cqw);left:calc(40 * 0.26667cqw);top:calc(${d.H + 22} * 0.26667cqw)`">{{d.shape === 'trap' ? '下底 ' + d.b : '底 ' + d.b}}</div>
      <div class="pa-h">高 {{d.h}}</div>
      <div v-if="d.shape === 'trap'" class="pa-top">上底 {{d.b2}}</div>
    </div>
    <div class="sum-t">{{d.formula}}</div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 长方体展开图 -->
  <div v-if="d.type === 'box'" class="blk">
    <div class="box-faces">
      <div v-for="(item, index) in d.faces" class="box-face" :key="index">
        <div class="bf-rect" :style="`width:${ru(item.w * 22)};height:${ru(item.h * 22)}`"></div>
        <div class="bf-name">{{item.n}}：{{item.w}} × {{item.h}} = {{item.s}}</div>
      </div>
    </div>
    <div class="cap">长方体有 6 个面，相对的面完全相同，所以要 × 2</div>
    <div class="sum-t">S = 2 × ({{d.a}}×{{d.b}} + {{d.a}}×{{d.h}} + {{d.b}}×{{d.h}}) = {{d.S}}</div>
    <div class="cap">体积 V = {{d.a}} × {{d.b}} × {{d.h}} = {{d.V}}</div>
  </div>

  <!-- 分数分类与性质 -->
  <div v-if="d.type === 'fracclass'" class="blk">
    <template v-if="d.mode === 'types'">
      <div class="fc-types">
        <div v-for="(item, index) in d.items" class="fc-item" :key="index">
          <div class="fc-lab">{{item.lab}}</div>
          <div class="fc-segs">
            <div v-for="(sg, index) in item.segs" class="fc-seg" :key="index">
              <div v-for="(c, index) in sg.cells" :class="`fc-cell ${c ? 'fc-on' : ''}`" :key="index"></div>
            </div>
          </div>
          <div class="fc-note">{{item.note}}</div>
        </div>
      </div>
      <div class="cap">分子小于分母是真分数；分子大于或等于分母是假分数；假分数可以写成带分数</div>
    </template>
    <template v-else>
      <div v-for="(item, index) in d.rows" class="fc-row" :key="index">
        <div class="fc-lab">{{d.labs[index]}}</div>
        <div class="fc-bar">
          <div v-for="(c, index) in item.cells" :class="`fc-cell ${c ? 'fc-on' : ''}`" :key="index"></div>
        </div>
      </div>
      <div class="cap">{{d.note}}</div>
    </template>
  </div>

  <!-- 分数除法：乘倒数 -->
  <div v-if="d.type === 'recip'" class="blk">
    <div class="rc-row">
      <div class="rc-frac"><div class="rc-n">{{d.a}}</div><div class="rc-line"></div><div class="rc-d">{{d.b}}</div></div>
      <div class="rc-op">÷</div>
      <div class="rc-frac"><div class="rc-n">{{d.c}}</div><div class="rc-line"></div><div class="rc-d">{{d.d}}</div></div>
      <div class="rc-arrow">→ 变 ×</div>
    </div>
    <div class="rc-row">
      <div class="rc-frac"><div class="rc-n">{{d.a}}</div><div class="rc-line"></div><div class="rc-d">{{d.b}}</div></div>
      <div class="rc-op">×</div>
      <div class="rc-frac rc-flip"><div class="rc-n">{{d.d}}</div><div class="rc-line"></div><div class="rc-d">{{d.c}}</div></div>
    </div>
    <div class="sum-t" v-if="d.result">= {{d.result}}</div>
    <div class="cap">除以一个分数，等于乘它的倒数（分子分母交换）</div>
  </div>

  <!-- 植树问题 -->
  <div v-if="d.type === 'trees'" class="blk">
    <div class="tree-line">
      <div v-for="(item, index) in d.slots" class="tree-slot" :key="index">
        <span class="tree-em" v-if="item.planted">🌳</span>
        <span class="tree-gap" v-else>·</span>
      </div>
    </div>
    <div class="cap">{{d.capText}}</div>
    <div class="sum-t">{{d.formula}} = {{d.count}} 棵</div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 和差倍：线段图 -->
  <div v-if="d.type === 'segment'" class="blk">
    <div class="seg-wrap">
      <div class="seg-row">
        <div class="seg-name">小数</div>
        <div class="seg-bar seg-small" :style="`width:${d.wSmall}%`">
          <div class="seg-part sp-same" style="flex:1"><span class="seg-part-t">{{d.small}}</span></div>
        </div>
      </div>
      <div class="seg-row">
        <div class="seg-name">大数</div>
        <div class="seg-bar seg-big" :style="`width:${d.wBig}%`">
          <div v-for="(item, index) in d.bigParts" :class="`seg-part ${item.cls} ${item.div ? 'sp-div' : ''}`" :style="`flex:${item.u}`" :key="index">
            <span class="seg-part-t" v-if="item.lab">{{item.lab}}</span>
          </div>
        </div>
      </div>
      <div class="seg-diffrow" v-if="d.showDiff">
        <div class="seg-diff" :style="`margin-left:${d.diffFrom}%;width:${d.diffW}%`">
          <div class="seg-bracket"></div>
          <span class="seg-diff-lab">差 {{d.diff}}</span>
        </div>
      </div>
    </div>
    <div class="cap">{{d.capText}}</div>
    <div class="sum-t">{{d.formula}}</div>
  </div>

  <!-- 盈亏问题 -->
  <div v-if="d.type === 'profitloss'" class="blk">
    <div v-for="(item, index) in d.rows" class="pl-row" :key="index">
      <div class="pl-lab">{{item.label}}</div>
      <div :class="`pl-badge ${item.sign === '+' ? 'pl-plus' : 'pl-minus'}`">{{item.sign === '+' ? '多 ' : '少 '}}{{item.amount}} 个</div>
    </div>
    <div class="sum-t">{{d.formula}}</div>
    <div class="cap">人数 = {{d.people}} 人，物品总数 = {{d.total}} 个</div>
  </div>

  <!-- 追及 / 流水 -->
  <div v-if="d.type === 'travel'" class="blk">
    <template v-if="d.mode === 'chase'">
      <div class="tv-road">
        <div class="tv-car tv-front">🚗 {{d.v2}} km/h</div>
        <div class="tv-gap">相距 {{d.gap}} 千米</div>
        <div class="tv-car tv-back">🚙 {{d.v1}} km/h</div>
      </div>
      <div class="cap">同向而行，快的追慢的：追及距离 = 速度差 × 时间</div>
    </template>
    <template v-else>
      <div class="tv-river">
        <div class="tv-boat">⛵</div>
        <div class="tv-arrow tv-down">顺水 {{d.down}} km/h →</div>
        <div class="tv-arrow tv-up">← 逆水 {{d.up}} km/h</div>
      </div>
      <div class="cap">静水速度 {{d.still}}，水流速度 {{d.cur}}</div>
    </template>
    <div class="sum-t">{{d.formula}}</div>
  </div>

  <!-- 运算顺序 -->
  <div v-if="d.type === 'order'" class="blk">
    <div class="od-expr">
      <span :class="`od-t ${d.first === 'op1' ? 'od-hi' : ''}`">{{d.left}} {{d.op1}}</span>
      <span :class="`od-t ${d.first === 'op2' ? 'od-hi' : ''}`">{{d.mid}} {{d.op2}} {{d.right}}</span>
    </div>
    <div class="arrow">⬇ 先算高亮的部分</div>
    <div class="sum-t">= {{d.total}}</div>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 圆柱三视图 -->
  <div v-if="d.type === 'cylinder'" class="blk">
    <template v-if="d.mode === 'lateral'">
      <div class="cy-lateral">
        <div class="cy-unroll" :style="`width:${ru(d.circ * 16)};height:${ru(d.h * 16)}`">侧面展开</div>
      </div>
      <div class="cap">沿高剪开，侧面展开是一个长方形：长 = 底面周长 {{d.circ}}，宽 = 高 {{d.h}}</div>
      <div class="sum-t">S侧 = 2πrh = 2 × 3.14 × {{d.r}} × {{d.h}} = {{d.lateral}}</div>
    </template>
    <template v-else-if="d.mode === 'surface'">
      <div class="cy-net">
        <div class="cy-circle" :style="`width:${ru(d.r * 30)};height:${ru(d.r * 30)}`"></div>
        <div class="cy-unroll" :style="`width:${ru(d.circ * 12)};height:${ru(d.h * 12)}`">侧面</div>
        <div class="cy-circle" :style="`width:${ru(d.r * 30)};height:${ru(d.r * 30)}`"></div>
      </div>
      <div class="cap">上下两个圆底 + 一个长方形侧面</div>
      <div class="sum-t">S表 = 侧面积 + 2 × 底面积 = {{d.lateral}} + 2 × {{d.base}} = {{d.surface}}</div>
    </template>
    <template v-else>
      <div class="cy-body">
        <div class="cy-top"></div>
        <div class="cy-tube" :style="`height:${ru(d.h * 20)};width:${ru(d.r * 60)}`"></div>
      </div>
      <div class="cap">圆柱体积 = 底面积 × 高</div>
      <div class="sum-t">V = πr²h = 3.14 × {{d.r}}² × {{d.h}} = {{d.volume}}</div>
    </template>
    <div class="cap">{{d.note}}</div>
  </div>

  <!-- 规则要点卡 -->
  <div v-if="d.type === 'rule'" class="blk">
    <div class="rl-title">{{d.title}}</div>
    <div v-for="(item, index) in d.points" class="rl-point" :key="index"><span class="rl-idx">{{ Number(index) + 1 }}</span><span class="rl-text">{{item}}</span></div>
    <div class="rl-example"><span class="rl-elab">{{d.exampleLabel}}</span><span class="rl-eval">{{d.example}}</span></div>
  </div>

  <!-- 三位数乘两位数：两层积 -->
  <div v-if="d.type === 'mul2'" class="blk">
    <div class="vcol">
      <div class="vrow vs-head"><div v-for="(item, index) in d.head" class="vcell v-hcell" :key="index">{{item.ch}}</div></div>
      <div class="vrow"><div v-for="(item, index) in d.aRow" class="vcell" :key="index">{{item.ch}}</div></div>
      <div class="vrow"><div class="vcell vs-op">×</div><div v-for="(item, index) in d.bRow" class="vcell" :key="index">{{item.ch}}</div></div>
      <div class="vline"></div>
      <div class="vrow vs-res"><div v-for="(item, index) in d.p1Row" class="vcell" :key="index">{{item.ch}}</div></div>
      <div class="vrow"><div v-for="(item, index) in d.p2Row" class="vcell" :key="index">{{item.ch}}</div></div>
      <div class="vline"></div>
      <div class="vrow vs-res"><div v-for="(item, index) in d.resRow" class="vcell" :key="index">{{item.ch}}</div></div>
    </div>
    <div class="vs-steps"><div v-for="(item, index) in d.steps" class="vs-step" :key="index">{{item}}</div></div>
    <div class="sum-t">{{d.ans}}</div>
  </div>
</div>
  </div>
</template>
