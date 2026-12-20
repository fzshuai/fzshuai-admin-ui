<template>
  <div class="p-2 app-container blog-page-page">
    <div class="search-wrap">
      <el-card shadow="hover" class="search-panel" :class="{ 'is-collapsed': !showSearch }">
        <template #header>
          <div class="panel-heading search-panel-toggle" @click.stop="showSearch = !showSearch">
            <div><h3>筛选条件</h3></div>
          </div>
        </template>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="query-form">
          <el-form-item label="页面名" prop="pageName">
            <el-input
              v-model="queryParams.pageName"
              placeholder="请输入页面名"
              clearable
              style="width: 180px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="页面标签" prop="pageLabel">
            <el-input
              v-model="queryParams.pageLabel"
              placeholder="请输入页面标签"
              clearable
              style="width: 180px"
              @keyup.enter="handleQuery"
            />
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
            <h3>页面列表</h3>
          </div>
          <div class="toolbar-actions">
            <el-button v-hasPermi="['blog:page:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
            <el-button
              v-hasPermi="['blog:page:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate()"
            >
              修改
            </el-button>
            <el-button
              v-hasPermi="['blog:page:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete()"
            >
              删除
            </el-button>
            <el-button v-hasPermi="['blog:page:export']" type="warning" plain icon="Download" @click="handleExport">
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
        :data="pageList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="页面名" align="center" prop="pageName" width="160" />
        <el-table-column label="页面标签" align="center" prop="pageLabel" width="140" />
        <el-table-column label="页面封面" align="center" prop="pageCover" min-width="320">
          <template #default="scope">
            <image-preview :src="scope.row.pageCoverUrl || defaultPageCover" :width="300" :height="150" />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button
                v-hasPermi="['blog:page:edit']"
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['blog:page:remove']"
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

    <!-- 添加或修改页面对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="600px" append-to-body>
      <el-form ref="pageFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="页面名" prop="pageName">
          <el-input v-model="form.pageName" placeholder="请输入页面名" />
        </el-form-item>
        <el-form-item label="页面标签" prop="pageLabel">
          <el-input v-model="form.pageLabel" placeholder="请输入页面标签" />
        </el-form-item>
        <el-form-item label="页面封面" prop="pageCover">
          <image-upload v-model="form.pageCover" :limit="1" />
          <div class="cover-tip">未上传时将使用默认封面</div>
        </el-form-item>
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

<script setup name="Page" lang="ts">
import type { BlogPageForm, BlogPageQuery, BlogPageVO } from '@/api/blog/page/types';
import { listPage, getPage, delPage, addPage, updatePage } from '@/api/blog/page';
import defaultPageCover from '@/assets/images/default/photo.jpg';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import { useSearchReset } from '@/hooks/form/useSearchReset';
import { useSearchToggle } from '@/hooks/form/useSearchToggle';
import { useTableSelection } from '@/hooks/table/useTableSelection';
import modal from '@/plugins/modal';
import { isOssIds } from '@/utils/ossContent';
import { download as requestDownload } from '@/utils/request';

const pageList = ref<BlogPageVO[]>([]);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const { showSearch } = useSearchToggle();
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const pageFormRef = ref<ElFormInstance>();

const initFormData: BlogPageForm = {
  pageId: undefined,
  pageName: undefined,
  pageLabel: undefined,
  pageCover: undefined
};
const data = reactive<PageData<BlogPageForm, BlogPageQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    pageName: undefined,
    pageLabel: undefined
  },
  rules: {
    pageName: [{ required: true, message: '页面名不能为空', trigger: 'blur' }],
    pageLabel: [{ required: true, message: '页面标签不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { ids, single, multiple, handleSelectionChange } = useTableSelection<BlogPageVO>(item => item.pageId);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: pageFormRef,
  initialFormData: initFormData
});

/** 查询页面列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listPage(queryParams.value);
    pageList.value = res.data?.rows ?? [];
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

/** 新增按钮操作 */
const handleAdd = () => {
  openDialog('添加页面');
};

/** 修改按钮操作 */
const handleUpdate = async (row?: Partial<BlogPageVO>) => {
  reset();
  const pageId = row?.pageId || ids.value[0];
  const res = await getPage(pageId);
  Object.assign(form.value, res.data);
  showDialog('修改页面');
};

/** 提交按钮 */
const submitForm = () => {
  pageFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    // 未上传封面时仍写入默认图片路径；isCustomCover 标记是否为自定义上传的 OSS 封面（为 0 时后端跳过 OSS 翻译，前台用默认封面兜底）
    const payload: BlogPageForm = {
      ...form.value,
      pageCover: form.value.pageCover || defaultPageCover,
      isCustomCover: isOssIds(form.value.pageCover) ? 1 : 0
    };
    const request = payload.pageId ? updatePage(payload) : addPage(payload);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.pageId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: Partial<BlogPageVO>) => {
  const pageIds = row?.pageId || ids.value;
  await modal.confirm('是否确认删除页面编号为"' + pageIds + '"的数据项？');
  await delPage(pageIds);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/page/export',
    {
      ...queryParams.value
    },
    `page_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.cover-tip {
  width: 100%;
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}
</style>
