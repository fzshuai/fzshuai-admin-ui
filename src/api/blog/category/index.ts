import type { CategoryForm, CategoryQuery, CategoryVO } from '@/api/blog/category/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询文章分类列表
 */
export const listCategory = (query?: CategoryQuery): AxiosPromise<PageResult<CategoryVO>> => {
  return request({
    url: '/blog/category/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询文章分类详细
 */
export const getCategory = (categoryId: string | number): AxiosPromise<CategoryVO> => {
  return request({
    url: '/blog/category/' + categoryId,
    method: 'get'
  });
};

/**
 * 新增文章分类
 */
export const addCategory = (data: CategoryForm) => {
  return request({
    url: '/blog/category',
    method: 'post',
    data: data
  });
};

/**
 * 修改文章分类
 */
export const updateCategory = (data: CategoryForm) => {
  return request({
    url: '/blog/category',
    method: 'put',
    data: data
  });
};

/**
 * 删除文章分类
 */
export const delCategory = (categoryIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/category/' + categoryIds,
    method: 'delete'
  });
};
