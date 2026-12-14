// 类型声明：src/math/demo-model.js 由小程序 demo.js 机械移植而来，
// 函数体保持原样（纯计算），这里只描述入参/出参。

export interface DemoSpec {
  /** 图解类型：add / sub / tenframe / clock / slices / ... 共 42 种 */
  type: string
  [key: string]: any
}

export interface DemoView {
  type: string
  [key: string]: any
}

export declare function buildDemo(spec: DemoSpec | null | undefined): DemoView | null
