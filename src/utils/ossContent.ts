import { listByIds } from '@/api/system/oss';

const OSS_MARKER_RE = /oss:\/\/([\w-]+)/g;

/** ossId 或逗号分隔的 ossId 列表（否则视为历史数据中的 URL / 默认图片路径） */
const OSS_IDS_RE = /^\d+(,\d+)*$/;

/**
 * 判断给定值是否为 ossId 或逗号分隔的 ossId 列表
 *
 * 用于区分「自定义上传的 OSS 文件」与「历史遗留的 URL / 默认图片路径」
 */
export const isOssIds = (val: unknown): boolean => OSS_IDS_RE.test(String(val ?? ''));

/**
 * 将 HTML 中的 oss://{ossId} 标记批量解析为真实的 OSS 授权 URL
 *
 * 适用于富文本内容展示场景（Editor 组件 / 详情页只读渲染等）
 *
 * @example
 * const html = await resolveOssContent('<p><img src="oss://12345"/></p>');
 */
export async function resolveOssContent(html: string): Promise<string> {
  if (!html) return html;

  const matches = [...html.matchAll(OSS_MARKER_RE)];
  if (matches.length === 0) return html;

  const ossIds = [...new Set(matches.map(m => m[1]))];

  try {
    const res = await listByIds(ossIds.join(','));
    let result = html;
    for (const oss of res.data) {
      result = result.replaceAll(`oss://${oss.ossId}`, oss.url);
    }
    return result;
  } catch {
    return html;
  }
}
