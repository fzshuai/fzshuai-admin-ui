export interface CommentVO {
  /**
   * 主键
   */
  commentId: string | number;
  /**
   * 评论用户Id
   */
  userId: string | number;
  /**
   * 评论用户昵称
   */
  nickname: string;
  /**
   * 评论主题id
   */
  topicId: string | number;
  /**
   * 评论内容
   */
  commentContent: string;
  /**
   * 回复用户id
   */
  replyUserId: string | number;
  /**
   * 回复用户昵称
   */
  replyUserName: string;
  /**
   * 父评论id
   */
  parentId: string | number;
  /**
   * 评论类型 1.文章 2.友链 3.说说
   */
  type: number;
  /**
   * 是否删除 0否 1是
   */
  isDelete: number;
  /**
   * 评论文章名
   */
  articleTitle: string;
  /**
   * 评论ip
   */
  ipAddress: string;
  /**
   * 真实地址
   */
  ipSource: string;
  /**
   * 评论状态 1.已通过 2.待审核 3.未通过
   */
  state: number;
}

export interface CommentForm extends BaseEntity {
  /**
   * 主键
   */
  commentId?: string | number;
  /**
   * 评论用户Id
   */
  userId?: string | number;
  /**
   * 评论主题id
   */
  topicId?: string | number;
  /**
   * 评论内容
   */
  commentContent?: string;
  /**
   * 回复用户id
   */
  replyUserId?: string | number;
  /**
   * 父评论id
   */
  parentId?: string | number;
  /**
   * 评论类型 1.文章 2.友链 3.说说
   */
  type?: number;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
  /**
   * 评论ip
   */
  ipAddress?: string;
  /**
   * 真实地址
   */
  ipSource?: string;
  /**
   * 评论状态 1.已通过 2.待审核 3.未通过
   */
  state?: number;
}

export interface CommentQuery extends PageQuery {
  /**
   * 评论用户Id
   */
  userId?: string | number;
  /**
   * 评论主题id
   */
  topicId?: string | number;
  /**
   * 评论类型 1.文章 2.友链 3.说说
   */
  type?: number;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
  /**
   * 评论状态 1.已通过 2.待审核 3.未通过
   */
  state?: number;
  /**
   * 日期范围参数
   */
  params?: any;
}
