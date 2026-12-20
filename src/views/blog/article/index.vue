<template>
  <div class="p-2 app-container blog-article-page">
    <div class="search-wrap">
      <el-card shadow="hover" class="search-panel" :class="{ 'is-collapsed': !showSearch }">
        <template #header>
          <div class="panel-heading search-panel-toggle" @click.stop="showSearch = !showSearch">
            <div><h3>筛选条件</h3></div>
          </div>
        </template>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="query-form">
          <el-form-item label="文章类型" prop="type">
            <el-select v-model="queryParams.type" placeholder="请选择文章类型" clearable style="width: 160px">
              <el-option
                v-for="dict in article_type"
                :key="dict.value"
                :label="dict.label"
                :value="parseInt(dict.value)"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="文章状态" prop="status">
            <el-select v-model="queryParams.status" placeholder="请选择文章状态" clearable style="width: 160px">
              <el-option
                v-for="dict in article_status"
                :key="dict.value"
                :label="dict.label"
                :value="parseInt(dict.value)"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <el-card shadow="hover" class="table-panel">
      <template #header>
        <div class="toolbar-shell">
          <div class="table-heading">
            <h3>文章列表</h3>
          </div>
          <div class="toolbar-actions">
            <el-button v-hasPermi="['blog:article:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
            <el-button
              v-hasPermi="['blog:article:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate()"
            >
              修改信息
            </el-button>
            <el-button
              v-hasPermi="['blog:article:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete()"
            >
              删除
            </el-button>
            <el-button v-hasPermi="['blog:article:export']" type="warning" plain icon="Download" @click="handleExport">
              导出
            </el-button>
            <right-toolbar v-model:show-search="showSearch" :search="false" @query-table="getList"></right-toolbar>
          </div>
        </div>
      </template>

      <el-table
        v-loading="loading"
        border
        class="data-table"
        :data="articleList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="作者" align="center" prop="userName" width="110" />
        <el-table-column label="标题" align="center" prop="articleTitle" min-width="160" show-overflow-tooltip />
        <el-table-column label="缩略图" align="center" prop="articleCover" width="190">
          <template #default="scope">
            <image-preview :src="scope.row.articleCoverUrl || defaultArticleCover" :width="160" :height="90" />
          </template>
        </el-table-column>
        <el-table-column label="分类" align="center" prop="categoryName" width="110">
          <template #default="scope">
            <el-tag type="warning">{{ scope.row.categoryName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="标签" align="center" width="200">
          <template #default="scope">
            <el-tag v-for="item in scope.row.tagNameList" :key="item" class="tag-item" type="info">{{ item }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类型" align="center" prop="type" width="80">
          <template #default="scope">
            <dict-tag :options="article_type" :value="scope.row.type"></dict-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" align="center" prop="status" width="90">
          <template #default="scope">
            <dict-tag :options="article_status" :value="scope.row.status"></dict-tag>
          </template>
        </el-table-column>
        <el-table-column label="浏览量" align="center" prop="viewCount" width="80" />
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="130">
          <template #default="scope">
            <el-tooltip content="编辑文章" placement="top">
              <el-button
                v-hasPermi="['blog:article:edit']"
                link
                type="primary"
                icon="Edit"
                @click="editArticle(scope.row.articleId)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['blog:article:remove']"
                link
                type="primary"
                icon="Delete"
                @click="handleDelete(scope.row)"
              ></el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        @pagination="getList"
      />
    </el-card>

    <!-- 修改文章信息对话框 -->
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

<script setup name="Article" lang="ts">
import type { ArticleForm, ArticleQuery, ArticleVO } from '@/api/blog/article/types';
import { listArticle, getArticle, delArticle, addArticle, updateArticle } from '@/api/blog/article';
import defaultArticleCover from '@/assets/images/default/photo.jpg';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import { useSearchReset } from '@/hooks/form/useSearchReset';
import { useSearchToggle } from '@/hooks/form/useSearchToggle';
import { useTableSelection } from '@/hooks/table/useTableSelection';
import modal from '@/plugins/modal';
import { useDict } from '@/utils/dict';
import { isOssIds } from '@/utils/ossContent';
import { download as requestDownload } from '@/utils/request';
import ArticleMetaForm from './components/ArticleMetaForm.vue';

const router = useRouter();
const { article_type, article_status } = toRefs<any>(useDict('article_type', 'article_status'));

const articleList = ref<ArticleVO[]>([]);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const { showSearch } = useSearchToggle();
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const articleFormRef = ref<ElFormInstance>();

const initFormData: ArticleForm = {
  articleId: undefined,
  userId: undefined,
  categoryId: undefined,
  categoryName: undefined,
  tagNameList: [],
  articleCover: undefined,
  articleTitle: undefined,
  articleContent: undefined,
  type: 1,
  originalUrl: undefined,
  isTop: 0,
  isDelete: 0,
  status: 1
};

const data = reactive<PageData<ArticleForm, ArticleQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    type: undefined,
    status: undefined
  },
  rules: {
    articleTitle: [{ required: true, message: '标题不能为空', trigger: 'blur' }],
    type: [{ required: true, message: '文章类型不能为空', trigger: 'change' }],
    status: [{ required: true, message: '文章状态不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { ids, single, multiple, handleSelectionChange } = useTableSelection<ArticleVO>(item => item.articleId);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: articleFormRef,
  initialFormData: initFormData
});

/** 查询文章列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listArticle(queryParams.value);
    articleList.value = res.data?.rows ?? [];
    total.value = res.data?.total ?? 0;
  });
};

/** 取消按钮 */
const cancel = () => {
  reset();
  closeDialog();
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

const { resetQuery } = useSearchReset({
  queryFormRef,
  queryParams,
  pageNumKey: 'pageNum',
  afterReset: () => {
    handleQuery();
  }
});

/** 新增按钮操作：跳转发布页 */
const handleAdd = () => {
  router.push({ path: '/blog/publish' });
};

/** 编辑文章：跳转发布页 */
const editArticle = (articleId: string | number) => {
  router.push({ path: '/blog/publish', query: { articleId: String(articleId) } });
};

/** 修改文章信息（分类/标签/封面等） */
const handleUpdate = async (row?: Partial<ArticleVO>) => {
  reset();
  const articleId = row?.articleId || ids.value[0];
  const res = await getArticle(articleId);
  Object.assign(form.value, res.data, { tagNameList: [...(res.data?.tagNameList ?? [])] });
  showDialog('修改文章信息');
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
    modal.msgSuccess(form.value.articleId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: Partial<ArticleVO>) => {
  const articleIds = row?.articleId || ids.value;
  await modal.confirm('是否确认删除文章编号为"' + articleIds + '"的数据项？');
  await delArticle(articleIds);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/article/export',
    {
      ...queryParams.value
    },
    `article_${new Date().getTime()}.xlsx`
  );
};

// 首次挂载与 keep-alive 首次激活会同时触发，避免重复查询
let isFirstActivation = true;

onMounted(() => {
  getList();
});

onActivated(() => {
  if (isFirstActivation) {
    isFirstActivation = false;
    return;
  }
  getList();
});
</script>

<style scoped lang="scss">
.tag-item {
  margin: 2px 4px 2px 0;
}
</style>
