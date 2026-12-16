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
   * 页面封面（ossId）
   */
  pageCover?: string;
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
