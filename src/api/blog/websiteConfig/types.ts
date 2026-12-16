export interface WebsiteConfigVO {
  /**
   * 主键
   */
  websiteConfigId: string | number;
  /**
   * 配置信息（json）
   */
  config: string;
  /**
   * 网站头像（ossId）
   */
  websiteAvatar: string;
  /**
   * 网站头像url
   */
  websiteAvatarUrl: string;
  /**
   * 网站名
   */
  websiteName: string;
  /**
   * 网站作者
   */
  websiteAuthor: string;
  /**
   * 网站简介
   */
  websiteIntro: string;
  /**
   * 网站公告
   */
  websiteNotice: string;
  /**
   * 网站创建日期
   */
  websiteCreateTime: string;
  /**
   * 备案号
   */
  websiteRecordNo: string;
  /**
   * 第三方登录（qq/gitee）
   */
  socialLoginList: string[];
  /**
   * 社交信息展示（qq/github/gitee）
   */
  socialUrlList: string[];
  /**
   * QQ
   */
  qq: string;
  /**
   * github
   */
  github: string;
  /**
   * gitee
   */
  gitee: string;
  /**
   * 游客头像（ossId）
   */
  touristAvatar: string;
  /**
   * 游客头像url
   */
  touristAvatarUrl: string;
  /**
   * 用户头像（ossId）
   */
  userAvatar: string;
  /**
   * 用户头像url
   */
  userAvatarUrl: string;
  /**
   * 是否评论审核 0否 1是
   */
  isCommentReview: number;
  /**
   * 是否留言审核 0否 1是
   */
  isMessageReview: number;
  /**
   * 是否邮箱通知 0否 1是
   */
  isEmailNotice: number;
  /**
   * 是否打赏 0否 1是
   */
  isReward: number;
  /**
   * 微信收款码（ossId）
   */
  weiXinQRCode: string;
  /**
   * 微信收款码url
   */
  weiXinQRCodeUrl: string;
  /**
   * 支付宝收款码（ossId）
   */
  alipayQRCode: string;
  /**
   * 支付宝收款码url
   */
  alipayQRCodeUrl: string;
  /**
   * 是否开启聊天室 0否 1是
   */
  isChatRoom: number;
  /**
   * Websocket地址
   */
  websocketUrl: string;
  /**
   * 是否开启音乐播放器 0否 1是
   */
  isMusicPlayer: number;
}

export interface WebsiteConfigForm extends BaseEntity {
  websiteConfigId?: string | number;
  websiteAvatar?: string;
  websiteName?: string;
  websiteAuthor?: string;
  websiteIntro?: string;
  websiteNotice?: string;
  websiteCreateTime?: string;
  websiteRecordNo?: string;
  socialLoginList?: string[];
  socialUrlList?: string[];
  qq?: string;
  github?: string;
  gitee?: string;
  touristAvatar?: string;
  userAvatar?: string;
  isCommentReview?: number;
  isMessageReview?: number;
  isEmailNotice?: number;
  isReward?: number;
  weiXinQRCode?: string;
  alipayQRCode?: string;
  isChatRoom?: number;
  websocketUrl?: string;
  isMusicPlayer?: number;
}
