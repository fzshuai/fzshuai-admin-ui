<template>
  <div class="p-2 app-container blog-about-page">
    <el-card shadow="hover" class="table-panel">
      <template #header>
        <div class="toolbar-shell">
          <div class="table-heading">
            <h3>关于我</h3>
          </div>
          <div class="toolbar-actions">
            <el-button :loading="buttonLoading" type="danger" icon="Check" @click="submitForm">修改</el-button>
          </div>
        </div>
      </template>

      <div v-loading="loading">
        <md-editor
          v-model="form.aboutContent"
          :style="{ height: editorHeight }"
          placeholder="请输入关于我的内容"
          @onUploadImg="handleUploadImage"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup name="About" lang="ts">
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import type { BlogInfoVO } from '@/api/blog/about/types';
import { getAbout, updateAbout } from '@/api/blog/about';
import { uploadOss } from '@/api/system/oss';
import { useLoading } from '@/hooks/async/useLoading';
import modal from '@/plugins/modal';

const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(false);
const editorHeight = 'calc(100vh - 250px)';
const form = reactive<BlogInfoVO>({ aboutContent: '' });

/** 查询关于我 */
const getAboutInfo = async () => {
  await withLoading(async () => {
    const res = await getAbout();
    form.aboutContent = res.data ?? '';
  });
};

/** 编辑器图片上传 */
const handleUploadImage = async (files: File[], callback: (urls: string[]) => void) => {
  const urls: string[] = [];
  for (const file of files) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await uploadOss(formData);
    urls.push(res.data.url);
  }
  callback(urls);
};

/** 修改关于我 */
const submitForm = async () => {
  buttonLoading.value = true;
  try {
    await updateAbout({ aboutContent: form.aboutContent });
    modal.msgSuccess('修改成功');
  } finally {
    buttonLoading.value = false;
  }
};

onMounted(() => {
  getAboutInfo();
});
</script>
