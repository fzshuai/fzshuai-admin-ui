import type { MessageForm, MessageQuery, MessageVO } from '@/api/blog/message/types';
import type { PageResult } from '@/api/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询留言列表
 */
export const listMessage = (query?: MessageQuery): AxiosPromise<PageResult<MessageVO>> => {
  return request({
    url: '/blog/message/list',
    method: 'get',
    params: query
  });
};

/**
 * 查询留言详细
 */
export const getMessage = (messageId: string | number): AxiosPromise<MessageVO> => {
  return request({
    url: '/blog/message/' + messageId,
    method: 'get'
  });
};

/**
 * 新增留言
 */
export const addMessage = (data: MessageForm) => {
  return request({
    url: '/blog/message',
    method: 'post',
    data: data
  });
};

/**
 * 修改留言
 */
export const updateMessage = (data: MessageForm) => {
  return request({
    url: '/blog/message',
    method: 'put',
    data: data
  });
};

/**
 * 删除留言
 */
export const delMessage = (messageIds: string | number | Array<string | number>) => {
  return request({
    url: '/blog/message/' + messageIds,
    method: 'delete'
  });
};

/**
 * 审核留言
 * @param messageId 留言id
 * @param review 是否通过
 */
export const auditMessage = (messageId: string | number, review: boolean) => {
  return request({
    url: '/blog/message/audit',
    method: 'get',
    params: { id: messageId, review }
  });
};
