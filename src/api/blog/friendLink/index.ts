import type { FriendLinkForm, FriendLinkQuery, FriendLinkVO } from '@/api/blog/friendLink/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询友人链接列表
 */
export const listFriendLink = (query?: FriendLinkQuery): AxiosPromise<PageResult<FriendLinkVO>> => {
  return request({
    url: '/blog/friendLink/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询友人链接详细
 */
export const getFriendLink = (friendLinkId: string | number): AxiosPromise<FriendLinkVO> => {
  return request({
    url: '/blog/friendLink/' + friendLinkId,
    method: 'get'
  });
};

/**
 * 新增友人链接
 */
export const addFriendLink = (data: FriendLinkForm) => {
  return request({
    url: '/blog/friendLink',
    method: 'post',
    data: data
  });
};

/**
 * 修改友人链接
 */
export const updateFriendLink = (data: FriendLinkForm) => {
  return request({
    url: '/blog/friendLink',
    method: 'put',
    data: data
  });
};

/**
 * 删除友人链接
 */
export const delFriendLink = (friendLinkIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/friendLink/' + friendLinkIds,
    method: 'delete'
  });
};
