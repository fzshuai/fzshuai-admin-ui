<template>
  <div class="p-2 app-container blog-article-publish-page">
    <el-card v-loading="loading" shadow="hover" class="main-card">
      <template #header>
        <div class="toolbar-shell">
          <div class="table-heading">
            <h3>{{ articleId ? '修改文章' : '发布文章' }}</h3>
          </div>
          <div class="toolbar-actions">
            <el-button icon="Back" @click="handleBack">返回</el-button>
            <el-button v-hasPermi="['blog:article:add']" type="danger" icon="Promotion" @click="openSettingDialog">
              发布文章
            </el-button>
          </div>
        </div>
      </template>

      <el-input v-model="form.articleTitle" class="title-input" size="large" placeholder="输入文章标题" />
      <md-editor
        v-model="form.articleContent"
        :style="{ height: editorHeight }"
        placeholder="请输入文章内容"
        @onUploadImg="handleUploadImage"
      />
    </el-card>

    <!-- 文章设置对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="700px" append-to-body>
      <el-form ref="articleFormRef" :model="form" :rules="rules" label-width="80px">
        <article-meta-form :form="form" />
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button :loading="buttonLoading" type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Publish" lang="ts">
import { MdEditor } from 'md-editor-v3';
import 'md-editor-v3/lib/style.css';
import type { ArticleForm } from '@/api/blog/article/types';
import { getArticle, addArticle, updateArticle } from '@/api/blog/article';
import { uploadOss } from '@/api/system/oss';
import defaultArticleCover from '@/assets/images/default/photo.jpg';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import modal from '@/plugins/modal';
import { isOssIds } from '@/utils/ossContent';
import ArticleMetaForm from '../components/ArticleMetaForm.vue';

const route = useRoute();
const router = useRouter();

const articleId = computed(() => route.query.articleId as string | undefined);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(false);
const editorHeight = 'calc(100vh - 310px)';

const articleFormRef = ref<ElFormInstance>();

const initFormData: ArticleForm = {
  articleId: undefined,
  userId: undefined,
  categoryId: undefined,
  categoryName: undefined,
  tagNameList: [],
  articleCover: undefined,
  articleTitle: undefined,
  articleContent: '',
  type: 1,
  originalUrl: undefined,
  isTop: 0,
  isDelete: 0,
  status: 1
};

const data = reactive<PageData<ArticleForm, PageQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10
  },
  rules: {
    articleTitle: [{ required: true, message: '标题不能为空', trigger: 'blur' }],
    type: [{ required: true, message: '文章类型不能为空', trigger: 'change' }],
    status: [{ required: true, message: '文章状态不能为空', trigger: 'change' }]
  }
});

const { form, rules } = toRefs(data);
const { dialog, showDialog, closeDialog } = useFormDialog({
  form,
  formRef: articleFormRef,
  initialFormData: initFormData
});

/** 加载文章 */
const getArticleInfo = async () => {
  if (!articleId.value) return;
  await withLoading(async () => {
    const res = await getArticle(articleId.value);
    Object.assign(form.value, res.data, { tagNameList: [...(res.data?.tagNameList ?? [])] });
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

/** 打开文章设置对话框 */
const openSettingDialog = () => {
  if (!form.value.articleTitle?.trim()) {
    modal.msgError('文章标题不能为空');
    return;
  }
  if (!form.value.articleContent?.trim()) {
    modal.msgError('文章内容不能为空');
    return;
  }
  // 发布页的标题/正文已在页面上编辑，打开设置弹窗时不能重置表单
  showDialog(articleId.value ? '修改文章' : '发布文章');
};

/** 取消按钮 */
const cancel = () => {
  closeDialog();
};

/** 提交按钮 */
const submitForm = () => {
  articleFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    // 未上传封面时仍写入默认图片路径；isCustomCover 标记是否为自定义上传的 OSS 封面（为 0 时后端跳过 OSS 翻译，前台用默认封面兜底）
    const payload: ArticleForm = {
      ...form.value,
      articleCover: form.value.articleCover || defaultArticleCover,
      isCustomCover: isOssIds(form.value.articleCover) ? 1 : 0
    };
    const request = payload.articleId ? updateArticle(payload) : addArticle(payload);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.articleId ? '修改成功' : '发布成功');
    closeDialog();
    router.push('/blog/article');
  });
};

/** 返回列表 */
const handleBack = () => {
  router.push('/blog/article');
};

onMounted(() => {
  getArticleInfo();
});
</script>

<style scoped lang="scss">
.blog-article-publish-page {
  .main-card {
    :deep(.el-card__body) {
      padding-top: 12px;
    }
  }

  .title-input {
    margin-bottom: 12px;

    :deep(.el-input__wrapper) {
      padding-left: 12px;
    }

    :deep(.el-input__inner) {
      font-size: 18px;
      font-weight: bold;
    }
  }
}
</style>
