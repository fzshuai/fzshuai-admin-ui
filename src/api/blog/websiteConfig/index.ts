import type { WebsiteConfigForm, WebsiteConfigVO } from '@/api/blog/websiteConfig/types';
import type { AxiosPromise } from '@/utils/api-types';
import request from '@/utils/request';

/**
 * 查询网站配置
 */
export const getWebsiteConfig = (): AxiosPromise<WebsiteConfigVO> => {
  return request({
    url: '/blog/website/admin/config',
    method: 'get'
  });
};

/**
 * 修改网站配置
 */
export const updateWebsiteConfig = (data: WebsiteConfigForm) => {
  return request({
    url: '/blog/website/config',
    method: 'put',
    data: data
  });
};
