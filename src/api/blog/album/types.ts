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
   * 相册封面（url）
   */
  albumCover: string;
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
   * 相册封面（url）
   */
  albumCover?: string;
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
