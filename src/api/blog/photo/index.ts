import type { PhotoForm, PhotoQuery, PhotoUploadForm, PhotoVO, UpdateAlbumForm } from '@/api/blog/photo/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询照片列表
 */
export const listPhoto = (query?: PhotoQuery): AxiosPromise<PageResult<PhotoVO>> => {
  return request({
    url: '/blog/photo/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询照片详细
 */
export const getPhoto = (photoId: string | number): AxiosPromise<PhotoVO> => {
  return request({
    url: '/blog/photo/' + photoId,
    method: 'get'
  });
};

/**
 * 批量上传照片
 */
export const addPhoto = (data: PhotoUploadForm) => {
  return request({
    url: '/blog/photo',
    method: 'post',
    data: data
  });
};

/**
 * 修改照片
 */
export const updatePhoto = (data: PhotoForm) => {
  return request({
    url: '/blog/photo',
    method: 'put',
    data: data
  });
};

/**
 * 移动照片到其他相册
 */
export const updatePhotoAlbum = (data: UpdateAlbumForm) => {
  return request({
    url: '/blog/photo/album',
    method: 'put',
    data: data
  });
};

/**
 * 删除照片
 */
export const delPhoto = (photoIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/photo/' + photoIds,
    method: 'delete'
  });
};
