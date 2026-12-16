export interface TalkVO {
  /**
   * 主键
   */
  talkId: string | number;
  /**
   * 用户id
   */
  userId: string | number;
  /**
   * 作者头像
   */
  avatar: string;
  /**
   * 作者昵称
   */
  nickName: string;
  /**
   * 说说内容
   */
  content: string;
  /**
   * 图片（逗号分隔的url）
   */
  images: string;
  /**
   * 图片列表
   */
  imgList: string[];
  /**
   * 是否置顶 0否 1是
   */
  isTop: number;
}

export interface TalkForm extends BaseEntity {
  /**
   * 主键
   */
  talkId?: string | number;
  /**
   * 用户id
   */
  userId?: string | number;
  /**
   * 说说内容
   */
  content?: string;
  /**
   * 图片（逗号分隔的url）
   */
  images?: string;
  /**
   * 图片列表
   */
  imgList?: string[];
  /**
   * 是否置顶 0否 1是
   */
  isTop?: number;
}

export interface TalkQuery extends PageQuery {
  /**
   * 用户id
   */
  userId?: string | number;
  /**
   * 是否置顶 0否 1是
   */
  isTop?: number;
  /**
   * 日期范围参数
   */
  params?: any;
}
