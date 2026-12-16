import type { ArticleForm, ArticleQuery, ArticleVO } from '@/api/blog/article/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询文章列表
 */
export const listArticle = (query?: ArticleQuery): AxiosPromise<PageResult<ArticleVO>> => {
  return request({
    url: '/blog/article/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询文章详细
 */
export const getArticle = (articleId: string | number): AxiosPromise<ArticleVO> => {
  return request({
    url: '/blog/article/' + articleId,
    method: 'get'
  });
};

/**
 * 新增文章
 */
export const addArticle = (data: ArticleForm) => {
  return request({
    url: '/blog/article',
    method: 'post',
    data: data
  });
};

/**
 * 修改文章
 */
export const updateArticle = (data: ArticleForm) => {
  return request({
    url: '/blog/article',
    method: 'put',
    data: data
  });
};

/**
 * 删除文章
 */
export const delArticle = (articleIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/article/' + articleIds,
    method: 'delete'
  });
};
