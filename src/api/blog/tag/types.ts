export interface TagVO {
  /**
   * 主键
   */
  tagId: string | number;
  /**
   * 标签名
   */
  tagName: string;
}

export interface TagForm extends BaseEntity {
  /**
   * 主键
   */
  tagId?: string | number;
  /**
   * 标签名
   */
  tagName?: string;
}

export interface TagQuery extends PageQuery {
  /**
   * 标签名
   */
  tagName?: string;
  /**
   * 日期范围参数
   */
  params?: any;
}
