export interface AlbumVO {
  /**
   * 主键
   */
  albumId: string | number;
  /**
   * 相册名
   */
  albumName: string;
  /**
   * 相册描述
   */
  albumDesc: string;
  /**
   * 相册封面（url，未上传自定义封面时为默认图片路径）
   */
  albumCover: string;
  /**
   * 相册封面 URL（仅自定义封面返回，非自定义封面为 null，列表展示用默认封面兜底）
   */
  albumCoverUrl: string;
  /**
   * 是否自定义封面 0否 1是
   */
  isCustomCover: number;
  /**
   * 相册内照片数量
   */
  photoCount: number;
  /**
   * 状态值 1公开 2私密
   */
  status: number;
}

export interface AlbumForm extends BaseEntity {
  /**
   * 主键
   */
  albumId?: string | number;
  /**
   * 相册名
   */
  albumName?: string;
  /**
   * 相册描述
   */
  albumDesc?: string;
  /**
   * 相册封面（url，未上传自定义封面时传默认图片路径）
   */
  albumCover?: string;
  /**
   * 是否自定义封面 0否 1是（albumCover 为用户上传的 url 时传 1，否则传 0）
   */
  isCustomCover?: number;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
  /**
   * 状态值 1公开 2私密
   */
  status?: number;
}

export interface AlbumQuery extends PageQuery {
  /**
   * 相册名
   */
  albumName?: string;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
  /**
   * 状态值 1公开 2私密
   */
  status?: number;
  /**
   * 日期范围参数
   */
  params?: any;
}
