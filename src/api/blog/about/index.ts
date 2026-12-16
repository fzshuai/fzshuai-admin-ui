import type { BlogInfoVO } from '@/api/blog/about/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询关于我的信息
 */
export const getAbout = (): AxiosPromise<string> => {
  return request({
    url: '/blog/blogInfo/about',
    method: 'get'
  });
};

/**
 * 修改关于我
 */
export const updateAbout = (data: BlogInfoVO) => {
  return request({
    url: '/blog/blogInfo/admin/about',
    method: 'put',
    data: data
  });
};
