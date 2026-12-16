export interface FriendLinkVO {
  /**
   * 主键
   */
  friendLinkId: string | number;
  /**
   * 链接名
   */
  linkName: string;
  /**
   * 链接头像
   */
  linkAvatar: string;
  /**
   * 链接地址
   */
  linkAddress: string;
  /**
   * 链接介绍
   */
  linkIntro: string;
}

export interface FriendLinkForm extends BaseEntity {
  /**
   * 主键
   */
  friendLinkId?: string | number;
  /**
   * 链接名
   */
  linkName?: string;
  /**
   * 链接头像
   */
  linkAvatar?: string;
  /**
   * 链接地址
   */
  linkAddress?: string;
  /**
   * 链接介绍
   */
  linkIntro?: string;
}

export interface FriendLinkQuery extends PageQuery {
  /**
   * 链接名
   */
  linkName?: string;
  /**
   * 日期范围参数
   */
  params?: any;
}
