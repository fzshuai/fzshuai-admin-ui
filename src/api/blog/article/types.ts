export interface ArticleVO {
  /**
   * 主键
   */
  articleId: string | number;
  /**
   * 作者id
   */
  userId: string | number;
  /**
   * 作者名字
   */
  userName: string;
  /**
   * 文章分类id
   */
  categoryId: string | number;
  /**
   * 文章分类名称
   */
  categoryName: string;
  /**
   * 文章标签
   */
  tagNameList: string[];
  /**
   * 文章缩略图（ossId）
   */
  articleCover: string;
  /**
   * 文章缩略图url
   */
  articleCoverUrl: string;
  /**
   * 是否自定义封面 0否 1是（为 1 时 articleCover 为 ossId）
   */
  isCustomCover: number;
  /**
   * 标题
   */
  articleTitle: string;
  /**
   * 内容
   */
  articleContent: string;
  /**
   * 文章类型 1原创 2转载 3翻译
   */
  type: number;
  /**
   * 原文链接
   */
  originalUrl: string;
  /**
   * 是否置顶 0否 1是
   */
  isTop: number;
  /**
   * 是否删除 0否 1是
   */
  isDelete: number;
  /**
   * 状态值 1公开 2私密 3评论可见
   */
  status: number;
  /**
   * 浏览量
   */
  viewCount: number;
}

export interface ArticleForm extends BaseEntity {
  /**
   * 主键
   */
  articleId?: string | number;
  /**
   * 作者id
   */
  userId?: string | number;
  /**
   * 文章分类id
   */
  categoryId?: string | number;
  /**
   * 文章分类名称（自定义分类时传入，后端不存在则自动创建）
   */
  categoryName?: string;
  /**
   * 文章标签
   */
  tagNameList?: string[];
  /**
   * 文章缩略图（ossId）
   */
  articleCover?: string;
  /**
   * 是否自定义封面 0否 1是（articleCover 为 ossId 时传 1，否则传 0）
   */
  isCustomCover?: number;
  /**
   * 标题
   */
  articleTitle?: string;
  /**
   * 内容
   */
  articleContent?: string;
  /**
   * 文章类型 1原创 2转载 3翻译
   */
  type?: number;
  /**
   * 原文链接
   */
  originalUrl?: string;
  /**
   * 是否置顶 0否 1是
   */
  isTop?: number;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
  /**
   * 状态值 1公开 2私密 3评论可见
   */
  status?: number;
}

export interface ArticleQuery extends PageQuery {
  /**
   * 作者id
   */
  userId?: string | number;
  /**
   * 文章分类id
   */
  categoryId?: string | number;
  /**
   * 文章类型 1原创 2转载 3翻译
   */
  type?: number;
  /**
   * 是否置顶 0否 1是
   */
  isTop?: number;
  /**
   * 状态值 1公开 2私密 3评论可见
   */
  status?: number;
  /**
   * 日期范围参数
   */
  params?: any;
}
