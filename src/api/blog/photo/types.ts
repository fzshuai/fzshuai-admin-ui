export interface PhotoVO {
  /**
   * 主键
   */
  photoId: string | number;
  /**
   * 相册id
   */
  albumId: string | number;
  /**
   * 照片名
   */
  photoName: string;
  /**
   * 照片描述
   */
  photoDesc: string;
  /**
   * 照片地址（url）
   */
  photoSrc: string;
  /**
   * 是否删除 0否 1是
   */
  isDelete: number;
}

export interface PhotoForm extends BaseEntity {
  /**
   * 主键
   */
  photoId?: string | number;
  /**
   * 相册id
   */
  albumId?: string | number;
  /**
   * 照片名
   */
  photoName?: string;
  /**
   * 照片描述
   */
  photoDesc?: string;
  /**
   * 照片地址（url）
   */
  photoSrc?: string;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
}

/**
 * 批量上传照片入参
 */
export interface PhotoUploadForm {
  /**
   * 相册id
   */
  albumId: string | number;
  /**
   * 照片地址列表
   */
  photoUrlList: string[];
  /**
   * 照片名称列表
   */
  photoNameList: string[];
}

/**
 * 移动照片入参
 */
export interface UpdateAlbumForm {
  /**
   * 选中的照片id
   */
  ids: Array<string | number>;
  /**
   * 更新后的相册id
   */
  albumId: string | number;
}

export interface PhotoQuery extends PageQuery {
  /**
   * 相册id
   */
  albumId?: string | number;
  /**
   * 照片名
   */
  photoName?: string;
  /**
   * 是否删除 0否 1是
   */
  isDelete?: number;
  /**
   * 日期范围参数
   */
  params?: any;
}
