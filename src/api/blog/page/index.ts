import type { BlogPageForm, BlogPageQuery, BlogPageVO } from '@/api/blog/page/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询页面列表
 */
export const listPage = (query?: BlogPageQuery): AxiosPromise<PageResult<BlogPageVO>> => {
  return request({
    url: '/blog/page/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询页面详细
 */
export const getPage = (pageId: string | number): AxiosPromise<BlogPageVO> => {
  return request({
    url: '/blog/page/' + pageId,
    method: 'get'
  });
};

/**
 * 新增页面
 */
export const addPage = (data: BlogPageForm) => {
  return request({
    url: '/blog/page',
    method: 'post',
    data: data
  });
};

/**
 * 修改页面
 */
export const updatePage = (data: BlogPageForm) => {
  return request({
    url: '/blog/page',
    method: 'put',
    data: data
  });
};

/**
 * 删除页面
 */
export const delPage = (pageIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/page/' + pageIds,
    method: 'delete'
  });
};
