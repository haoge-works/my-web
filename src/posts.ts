import type { Component } from 'vue'
import { httpUrlOrEmpty, toCollectionDoc, type ComponentLoader } from './markdown-meta'
import orderJson from './post-order.json'

export interface Post {
  slug: string
  title: string
  date: string
  /** 最后修订日期（frontmatter updated，面板编辑后有实际改动时自动写入） */
  updated: string
  tags: string[]
  summary: string
  /** 转载原文链接（原创文章为空） */
  source: string
  /** 正文字数（不含 frontmatter 与代码块） */
  words: number
  /** 预计阅读分钟数 */
  minutes: number
  component: Component
}

// 同一份 md 文件两次 glob：正文编译产物懒加载（各自独立 chunk，不进主包），
// 原文（?raw）保持 eager 用于同步解析 frontmatter / 字数——元数据必须首屏可用。
const componentLoaders = import.meta.glob('./posts/*.md') as Record<string, ComponentLoader>
const rawModules = import.meta.glob('./posts/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

// 草稿标记只用于构建期过滤，不进导出的 Post 列表
interface PostEntry extends Post {
  _draft: boolean
}

const orderIndex = new Map<string, number>(orderJson.map((slug, i) => [slug, i]))

function orderAwareCompare(a: PostEntry, b: PostEntry): number {
  const ia = orderIndex.has(a.slug)
  const ib = orderIndex.has(b.slug)
  if (ia && ib)
    return orderIndex.get(a.slug)! - orderIndex.get(b.slug)!
  if (ia)
    return -1
  if (ib)
    return 1
  return b.date.localeCompare(a.date)
}

export const posts: Post[] = Object.entries(componentLoaders)
  .map(([path, loader]) => {
    const raw = rawModules[path] ?? ''
    return toCollectionDoc<PostEntry>(path, loader, raw, (base, meta) => ({
      ...base,
      source: httpUrlOrEmpty(meta.source),
      // frontmatter draft: true 的文章不进站点（草稿机制）
      _draft: String(meta.draft ?? '') === 'true',
    }))
  })
  .filter(p => !p._draft)
  // 手动排序优先：清单（src/post-order.json）里的文章按清单顺序排最前；
  // 未登记的文章排其后、保持日期倒序
  .sort(orderAwareCompare)

export function getPost(slug: string): Post | undefined {
  return posts.find(p => p.slug === slug)
}
