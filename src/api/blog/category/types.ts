export interface CategoryVO {
  /**
   * 主键
   */
  categoryId: string | number;
  /**
   * 分类名
   */
  categoryName: string;
}

export interface CategoryForm extends BaseEntity {
  /**
   * 主键
   */
  categoryId?: string | number;
  /**
   * 分类名
   */
  categoryName?: string;
}

export interface CategoryQuery extends PageQuery {
  /**
   * 分类名
   */
  categoryName?: string;
  /**
   * 日期范围参数
   */
  params?: any;
}
