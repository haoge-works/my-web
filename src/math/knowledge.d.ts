// 类型声明：为 src/math/knowledge.js（原样复制自小程序的纯 JS 数据文件）提供类型
// 数据源见该文件头部注释；改字段要先同步小程序端再改这里。

import type { DemoSpec } from './demo-model.js'

export interface Grade {
  g: number
  name: string
  color: string
}

export interface Formula {
  /** 公式文本，例如 `a + b = b + a` */
  f: string
  /** 一句话解释 */
  n: string
  /** 可选图解 spec，交给 MathDemo 渲染 */
  demo?: DemoSpec
}

export interface Example {
  q: string
  steps: string[]
  a: string
}

export interface KnowledgePoint {
  id: string
  grade: number
  icon: string
  name: string
  /** 前置知识点 id（小程序里用于解题解锁，网页端只做展示） */
  deps: string[]
  summary: string
  formulas: Formula[]
  example: Example
  tip: string
}

export declare const GRADES: Grade[]
export declare const KPS: KnowledgePoint[]
export declare function find(id: string): KnowledgePoint | null
export declare function gradeName(g: number): string
