import jsonData from './site.json'

export interface SiteLink {
  label: string
  url: string
}

export interface SiteInfo {
  name: string
  intro: string
  about: string[]
  links: SiteLink[]
}

// 站点信息的数据源是 src/site.json（会被本地面板编辑），这里只负责类型和导出
// 渲染兜底：只放行 http(s) 与 mailto，防止手改 JSON 塞进 javascript: 链接
const SAFE_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

function isSafeLink(url: string): boolean {
  try {
    return SAFE_LINK_PROTOCOLS.has(new URL(url).protocol)
  }
  catch {
    return false
  }
}

export const site: SiteInfo = {
  ...jsonData,
  links: jsonData.links.filter(link => isSafeLink(link.url)),
}
