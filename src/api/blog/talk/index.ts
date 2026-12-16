import type { TalkForm, TalkQuery, TalkVO } from '@/api/blog/talk/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询说说列表
 */
export const listTalk = (query?: TalkQuery): AxiosPromise<PageResult<TalkVO>> => {
  return request({
    url: '/blog/talk/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询说说详细
 */
export const getTalk = (talkId: string | number): AxiosPromise<TalkVO> => {
  return request({
    url: '/blog/talk/' + talkId,
    method: 'get'
  });
};

/**
 * 新增说说
 */
export const addTalk = (data: TalkForm) => {
  return request({
    url: '/blog/talk',
    method: 'post',
    data: data
  });
};

/**
 * 修改说说
 */
export const updateTalk = (data: TalkForm) => {
  return request({
    url: '/blog/talk',
    method: 'put',
    data: data
  });
};

/**
 * 删除说说
 */
export const delTalk = (talkIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/talk/' + talkIds,
    method: 'delete'
  });
};
