import type { TagForm, TagQuery, TagVO } from '@/api/blog/tag/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询文章标签列表
 */
export const listTag = (query?: TagQuery): AxiosPromise<PageResult<TagVO>> => {
  return request({
    url: '/blog/tag/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询文章标签详细
 */
export const getTag = (tagId: string | number): AxiosPromise<TagVO> => {
  return request({
    url: '/blog/tag/' + tagId,
    method: 'get'
  });
};

/**
 * 新增文章标签
 */
export const addTag = (data: TagForm) => {
  return request({
    url: '/blog/tag',
    method: 'post',
    data: data
  });
};

/**
 * 修改文章标签
 */
export const updateTag = (data: TagForm) => {
  return request({
    url: '/blog/tag',
    method: 'put',
    data: data
  });
};

/**
 * 删除文章标签
 */
export const delTag = (tagIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/tag/' + tagIds,
    method: 'delete'
  });
};
