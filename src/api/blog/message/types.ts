export interface MessageVO {
  /**
   * 主键
   */
  messageId: string | number;
  /**
   * 昵称
   */
  nickname: string;
  /**
   * 头像
   */
  avatar: string;
  /**
   * 留言内容
   */
  messageContent: string;
  /**
   * 用户ip
   */
  ipAddress: string;
  /**
   * 用户地址
   */
  ipSource: string;
  /**
   * 弹幕速度
   */
  time: number;
  /**
   * 是否审核（1/Y 已审核，0/N 待审核）
   */
  isReview: number | string;
}

export interface MessageForm extends BaseEntity {
  /**
   * 主键
   */
  messageId?: string | number;
  /**
   * 昵称
   */
  nickname?: string;
  /**
   * 头像
   */
  avatar?: string;
  /**
   * 留言内容
   */
  messageContent?: string;
  /**
   * 用户ip
   */
  ipAddress?: string;
  /**
   * 用户地址
   */
  ipSource?: string;
  /**
   * 弹幕速度
   */
  time?: number;
  /**
   * 是否审核（1/Y 已审核，0/N 待审核）
   */
  isReview?: number | string;
}

export interface MessageQuery extends PageQuery {
  /**
   * 昵称
   */
  nickname?: string;
  /**
   * 是否审核（1/Y 已审核，0/N 待审核）
   */
  isReview?: number | string;
  /**
   * 日期范围参数
   */
  params?: any;
}
