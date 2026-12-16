import type { AlbumForm, AlbumQuery, AlbumVO } from '@/api/blog/album/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询相册列表
 */
export const listAlbum = (query?: AlbumQuery): AxiosPromise<PageResult<AlbumVO>> => {
  return request({
    url: '/blog/album/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询相册详细
 */
export const getAlbum = (albumId: string | number): AxiosPromise<AlbumVO> => {
  return request({
    url: '/blog/album/' + albumId,
    method: 'get'
  });
};

/**
 * 新增相册
 */
export const addAlbum = (data: AlbumForm) => {
  return request({
    url: '/blog/album',
    method: 'post',
    data: data
  });
};

/**
 * 修改相册
 */
export const updateAlbum = (data: AlbumForm) => {
  return request({
    url: '/blog/album',
    method: 'put',
    data: data
  });
};

/**
 * 删除相册
 */
export const delAlbum = (albumIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/album/' + albumIds,
    method: 'delete'
  });
};
