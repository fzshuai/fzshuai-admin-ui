export interface BlogPageVO {
  /**
   * 主键
   */
  pageId: string | number;
  /**
   * 页面名
   */
  pageName: string;
  /**
   * 页面标签
   */
  pageLabel: string;
  /**
   * 页面封面（ossId）
   */
  pageCover: string;
  /**
   * 页面封面url
   */
  pageCoverUrl: string;
  /**
   * 是否自定义封面 0否 1是（为 1 时 pageCover 为 ossId）
   */
  isCustomCover: number;
}

export interface BlogPageForm extends BaseEntity {
  /**
   * 主键
   */
  pageId?: string | number;
  /**
   * 页面名
   */
  pageName?: string;
  /**
   * 页面标签
   */
  pageLabel?: string;
  /**
   * 页面封面（ossId；未上传时为默认图片路径，此时 isCustomCover 为 0）
   */
  pageCover?: string;
  /**
   * 是否自定义封面 0否 1是（pageCover 为 ossId 时传 1，否则传 0）
   */
  isCustomCover?: number;
}

export interface BlogPageQuery extends PageQuery {
  /**
   * 页面名
   */
  pageName?: string;
  /**
   * 页面标签
   */
  pageLabel?: string;
  /**
   * 日期范围参数
   */
  params?: any;
}
