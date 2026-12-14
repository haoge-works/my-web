<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import MathDemo from '../components/MathDemo.vue'
import { GRADES, KPS } from '../math/knowledge.js'

/* 小学数学图解：42 个知识点 / 142 条公式的网页版只读图解。
   数据源是小程序仓库（src/math/knowledge.js），图解渲染见 MathDemo.vue。
   列表态与详情态用查询参数表达（?kp=k101、?grade=2），刷新与分享都能复原。 */

const route = useRoute()
const router = useRouter()

const current = computed(() => {
  const id = String(route.query.kp ?? '')
  return id ? KPS.find(k => k.id === id) ?? null : null
})

const activeGrade = computed(() => Number(route.query.grade) || 0)

const groups = computed(() =>
  GRADES.map(g => ({ ...g, items: KPS.filter(k => k.grade === g.g) })),
)

const visibleGroups = computed(() =>
  activeGrade.value
    ? groups.value.filter(g => g.g === activeGrade.value)
    : groups.value,
)

const totals = computed(() => ({
  formulas: KPS.reduce((n, k) => n + k.formulas.length, 0),
  demos: KPS.reduce((n, k) => n + k.formulas.filter(f => f.demo).length, 0),
}))

const gradeColor = (g: number) => GRADES.find(x => x.g === g)?.color ?? 'var(--fg)'
const gradeLabel = (g: number) => GRADES.find(x => x.g === g)?.name ?? ''

/* 详情态同时只展开一张图解，切换知识点时收起 */
const openFormula = ref(-1)
watch(current, () => { openFormula.value = -1 })

function setGrade(g: number) {
  router.push({ name: 'math-lab', query: g ? { grade: String(g) } : {} })
}

function openKp(id: string) {
  router.push({ name: 'math-lab', query: { kp: id } })
}

function toggleDemo(i: number) {
  openFormula.value = openFormula.value === i ? -1 : i
}
</script>

<template>
  <section v-if="current" class="math-detail">
    <div class="math-crumbs">
      <RouterLink to="/math" class="math-back">← 全部知识点</RouterLink>
      <span>{{ gradeLabel(current.grade) }}</span>
    </div>

    <header class="math-kp-head" :style="{ borderLeftColor: gradeColor(current.grade) }">
      <span class="math-kp-icon">{{ current.icon }}</span>
      <div>
        <h1 class="math-kp-name">{{ current.name }}</h1>
        <p class="math-kp-summary">{{ current.summary }}</p>
      </div>
    </header>

    <section class="math-block">
      <h2 class="math-block-title">
        公式与规则
        <span class="math-block-hint">（点「看图解」展开对应图示）</span>
      </h2>
      <article
        v-for="(f, i) in current.formulas"
        :key="i"
        class="math-formula"
        :class="{ 'math-formula--open': openFormula === i }"
      >
        <div class="math-formula-head">
          <code class="math-formula-text">{{ f.f }}</code>
          <button
            v-if="f.demo"
            class="math-formula-btn"
            type="button"
            @click="toggleDemo(i)"
          >{{ openFormula === i ? '收起 ▲' : '看图解 👁' }}</button>
        </div>
        <p class="math-formula-note">{{ f.n }}</p>
        <MathDemo v-if="f.demo && openFormula === i" :spec="f.demo" />
      </article>
    </section>

    <section class="math-block">
      <h2 class="math-block-title">✏️ 例题</h2>
      <div class="math-example">
        <p class="math-example-q">{{ current.example.q }}</p>
        <ol class="math-example-steps">
          <li v-for="(step, i) in current.example.steps" :key="i">{{ step }}</li>
        </ol>
        <p class="math-example-a">{{ current.example.a }}</p>
      </div>
    </section>

    <section class="math-block">
      <h2 class="math-block-title">💡 小提示</h2>
      <p class="math-tip">{{ current.tip }}</p>
    </section>

    <p class="math-foot">
      <RouterLink to="/projects/elementary-math-miniprogram">查看这个项目的完整介绍 →</RouterLink>
    </p>
  </section>

  <section v-else>
    <header class="page-head">
      <h1 class="page-title">小学数学图解</h1>
      <p class="page-subtitle">
        {{ KPS.length }} 个知识点 · {{ totals.formulas }} 条公式 · {{ totals.demos }} 张互动图解，覆盖 1–6 年级
      </p>
    </header>

    <div class="math-grade-tabs">
      <button
        type="button"
        class="math-grade-btn"
        :class="{ 'math-grade-btn--on': activeGrade === 0 }"
        @click="setGrade(0)"
      >全部</button>
      <button
        v-for="g in GRADES"
        :key="g.g"
        type="button"
        class="math-grade-btn"
        :class="{ 'math-grade-btn--on': activeGrade === g.g }"
        :style="activeGrade === g.g ? { background: g.color, borderColor: g.color, color: '#fff' } : undefined"
        @click="setGrade(g.g)"
      >{{ g.name }}</button>
    </div>

    <div v-for="g in visibleGroups" :key="g.g" class="math-grade-group">
      <h2 class="math-grade-title" :style="{ color: g.color }">
        {{ g.name }}
        <span class="math-grade-count">{{ g.items.length }} 个知识点</span>
      </h2>
      <ul class="math-kp-grid">
        <li v-for="k in g.items" :key="k.id">
          <button
            type="button"
            class="math-kp-card"
            :style="{ borderLeftColor: g.color }"
            @click="openKp(k.id)"
          >
            <span class="math-kp-card-icon">{{ k.icon }}</span>
            <span class="math-kp-card-name">{{ k.name }}</span>
            <span class="math-kp-card-sum">{{ k.summary }}</span>
            <span class="math-kp-card-meta">
              {{ k.formulas.length }} 条公式 · {{ k.formulas.filter(f => f.demo).length }} 张图解
            </span>
          </button>
        </li>
      </ul>
    </div>

    <p class="math-foot">
      <RouterLink to="/projects/elementary-math-miniprogram">这个页面来自「小学数学闯关」小程序 →</RouterLink>
    </p>
  </section>
</template>
