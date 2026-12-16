import type { CommentForm, CommentQuery, CommentVO } from '@/api/blog/comment/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询文章评论列表
 */
export const listComment = (query?: CommentQuery): AxiosPromise<PageResult<CommentVO>> => {
  return request({
    url: '/blog/comment/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询文章评论详细
 */
export const getComment = (commentId: string | number): AxiosPromise<CommentVO> => {
  return request({
    url: '/blog/comment/' + commentId,
    method: 'get'
  });
};

/**
 * 新增文章评论
 */
export const addComment = (data: CommentForm) => {
  return request({
    url: '/blog/comment',
    method: 'post',
    data: data
  });
};

/**
 * 修改文章评论
 */
export const updateComment = (data: CommentForm) => {
  return request({
    url: '/blog/comment',
    method: 'put',
    data: data
  });
};

/**
 * 删除文章评论
 */
export const delComment = (commentIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/comment/' + commentIds,
    method: 'delete'
  });
};

/**
 * 审核评论
 * @param commentId 评论id
 * @param status 是否通过
 */
export const auditComment = (commentId: string | number, status: boolean) => {
  return request({
    url: '/blog/comment/audit',
    method: 'get',
    params: { id: commentId, status }
  });
};
