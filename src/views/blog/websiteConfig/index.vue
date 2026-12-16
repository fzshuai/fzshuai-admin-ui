<template>
  <div class="p-2 app-container blog-website-config-page">
    <el-card shadow="hover" class="table-panel" v-loading="loading">
      <el-tabs v-model="activeName">
        <!-- 网站信息 -->
        <el-tab-pane label="网站信息" name="info">
          <el-form label-width="100px" :model="form" label-position="left" class="config-form">
            <el-form-item label="网站头像">
              <image-upload v-model="form.websiteAvatar" :limit="1" />
            </el-form-item>
            <el-form-item label="网站名称">
              <el-input v-model="form.websiteName" placeholder="请输入网站名称" style="width: 400px" />
            </el-form-item>
            <el-form-item label="网站作者">
              <el-input v-model="form.websiteAuthor" placeholder="请输入网站作者" style="width: 400px" />
            </el-form-item>
            <el-form-item label="网站简介">
              <el-input v-model="form.websiteIntro" placeholder="请输入网站简介" style="width: 400px" />
            </el-form-item>
            <el-form-item label="网站创建日期">
              <el-date-picker
                v-model="form.websiteCreateTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                style="width: 400px"
              />
            </el-form-item>
            <el-form-item label="网站公告">
              <el-input
                v-model="form.websiteNotice"
                type="textarea"
                :rows="5"
                placeholder="请输入公告内容"
                style="width: 600px"
              />
            </el-form-item>
            <el-form-item label="备案号">
              <el-input v-model="form.websiteRecordNo" placeholder="请输入备案号" style="width: 400px" />
            </el-form-item>
            <el-form-item label="第三方登录">
              <el-checkbox-group v-model="form.socialLoginList">
                <el-checkbox value="qq" label="qq">QQ</el-checkbox>
                <el-checkbox value="gitee" label="gitee">gitee</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item>
              <el-button :loading="buttonLoading" type="primary" @click="submitForm">修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 社交信息 -->
        <el-tab-pane label="社交信息" name="social">
          <el-form label-width="100px" :model="form" label-position="left" class="config-form">
            <el-form-item label="QQ">
              <el-input v-model="form.qq" placeholder="请输入 QQ 号" style="width: 400px" />
              <el-checkbox-group v-model="form.socialUrlList" class="social-check">
                <el-checkbox value="qq" label="qq">是否展示</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="Github">
              <el-input v-model="form.github" placeholder="请输入 Github 地址" style="width: 400px" />
              <el-checkbox-group v-model="form.socialUrlList" class="social-check">
                <el-checkbox value="github" label="github">是否展示</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="Gitee">
              <el-input v-model="form.gitee" placeholder="请输入 Gitee 地址" style="width: 400px" />
              <el-checkbox-group v-model="form.socialUrlList" class="social-check">
                <el-checkbox value="gitee" label="gitee">是否展示</el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item>
              <el-button :loading="buttonLoading" type="primary" @click="submitForm">修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 其他设置 -->
        <el-tab-pane label="其他设置" name="other">
          <el-form label-width="120px" :model="form" label-position="left" class="config-form">
            <el-row>
              <el-col :span="12">
                <el-form-item label="用户头像">
                  <image-upload v-model="form.userAvatar" :limit="1" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="游客头像">
                  <image-upload v-model="form.touristAvatar" :limit="1" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="邮箱通知">
              <el-radio-group v-model="form.isEmailNotice">
                <el-radio :value="0">关闭</el-radio>
                <el-radio :value="1">开启</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="评论审核">
              <el-radio-group v-model="form.isCommentReview">
                <el-radio :value="0">关闭</el-radio>
                <el-radio :value="1">开启</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="留言审核">
              <el-radio-group v-model="form.isMessageReview">
                <el-radio :value="0">关闭</el-radio>
                <el-radio :value="1">开启</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="打赏状态">
              <el-radio-group v-model="form.isReward">
                <el-radio :value="0">关闭</el-radio>
                <el-radio :value="1">开启</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-row v-show="form.isReward === 1">
              <el-col :span="12">
                <el-form-item label="微信收款码">
                  <image-upload v-model="form.weiXinQRCode" :limit="1" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="支付宝收款码">
                  <image-upload v-model="form.alipayQRCode" :limit="1" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="聊天室状态">
              <el-radio-group v-model="form.isChatRoom">
                <el-radio :value="0">关闭</el-radio>
                <el-radio :value="1">开启</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-show="form.isChatRoom === 1" label="Websocket地址">
              <el-input v-model="form.websocketUrl" placeholder="请输入 Websocket 地址" style="width: 400px" />
            </el-form-item>
            <el-form-item label="音乐播放器状态">
              <el-radio-group v-model="form.isMusicPlayer">
                <el-radio :value="0">关闭</el-radio>
                <el-radio :value="1">开启</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item>
              <el-button :loading="buttonLoading" type="primary" @click="submitForm">修改</el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup name="WebsiteConfig" lang="ts">
import type { WebsiteConfigForm } from '@/api/blog/websiteConfig/types';
import { getWebsiteConfig, updateWebsiteConfig } from '@/api/blog/websiteConfig';
import { useLoading } from '@/hooks/async/useLoading';
import modal from '@/plugins/modal';

const activeName = ref('info');
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(false);

const form = ref<WebsiteConfigForm>({});

/** 查询网站配置 */
const getConfig = async () => {
  await withLoading(async () => {
    const res = await getWebsiteConfig();
    form.value = {
      ...res.data,
      socialLoginList: [...(res.data?.socialLoginList ?? [])],
      socialUrlList: [...(res.data?.socialUrlList ?? [])]
    };
  });
};

/** 修改网站配置 */
const submitForm = async () => {
  buttonLoading.value = true;
  try {
    await updateWebsiteConfig(form.value);
    modal.msgSuccess('修改成功');
    await getConfig();
  } finally {
    buttonLoading.value = false;
  }
};

onMounted(() => {
  getConfig();
});
</script>

<style scoped lang="scss">
.config-form {
  max-width: 900px;
  padding-top: 12px;
}

.social-check {
  margin-left: 16px;
}
</style>
