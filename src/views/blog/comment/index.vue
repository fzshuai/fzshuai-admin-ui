<template>
  <div class="p-2 app-container blog-comment-page">
    <div class="search-wrap">
      <el-card shadow="hover" class="search-panel" :class="{ 'is-collapsed': !showSearch }">
        <template #header>
          <div class="panel-heading search-panel-toggle" @click.stop="showSearch = !showSearch">
            <div><h3>筛选条件</h3></div>
          </div>
        </template>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="query-form">
          <el-form-item label="评论类型" prop="type">
            <el-select v-model="queryParams.type" placeholder="请选择评论类型" clearable style="width: 140px">
              <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="评论状态" prop="state">
            <el-select v-model="queryParams.state" placeholder="请选择评论状态" clearable style="width: 140px">
              <el-option v-for="item in stateOptions" :key="item.value" :label="item.label" :value="item.value" />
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
            <h3>评论列表</h3>
          </div>
          <div class="toolbar-actions">
            <el-button v-hasPermi="['blog:comment:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
            <el-button
              v-hasPermi="['blog:comment:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate()"
            >
              修改
            </el-button>
            <el-button
              v-hasPermi="['blog:comment:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete()"
            >
              删除
            </el-button>
            <el-button v-hasPermi="['blog:comment:export']" type="warning" plain icon="Download" @click="handleExport">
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
        :data="commentList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="评论用户" align="center" prop="nickname" width="120" />
        <el-table-column label="类型" align="center" prop="type" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.type === 1 ? 'primary' : 'info'">{{ typeLabel(scope.row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评论对象" align="center" prop="articleTitle" min-width="140" show-overflow-tooltip>
          <template #default="scope">
            <span v-if="scope.row.type === 1">{{ scope.row.articleTitle || scope.row.topicId }}</span>
            <span v-else>{{ typeLabel(scope.row.type) }} #{{ scope.row.topicId }}</span>
          </template>
        </el-table-column>
        <el-table-column label="评论内容" align="center" prop="commentContent" min-width="200" show-overflow-tooltip />
        <el-table-column label="回复用户" align="center" prop="replyUserName" width="110" />
        <el-table-column label="来源地" align="center" prop="ipSource" width="110" />
        <el-table-column label="状态" align="center" prop="state" width="90">
          <template #default="scope">
            <el-tag :type="stateType(scope.row.state)">{{ stateLabel(scope.row.state) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="190">
          <template #default="scope">
            <el-tooltip v-if="scope.row.state !== 1" content="审核通过" placement="top">
              <el-button
                v-hasPermi="['blog:comment:edit']"
                link
                type="success"
                icon="Check"
                @click="handleAudit(scope.row, true)"
              ></el-button>
            </el-tooltip>
            <el-tooltip v-if="scope.row.state !== 3" content="拒绝" placement="top">
              <el-button
                v-hasPermi="['blog:comment:edit']"
                link
                type="warning"
                icon="CloseBold"
                @click="handleAudit(scope.row, false)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button
                v-hasPermi="['blog:comment:edit']"
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['blog:comment:remove']"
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

    <!-- 添加或修改评论对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="600px" append-to-body>
      <el-form ref="commentFormRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="评论类型" prop="type">
          <el-select v-model="form.type" placeholder="请选择评论类型" style="width: 100%">
            <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="评论主题id" prop="topicId">
          <el-input v-model="form.topicId" placeholder="请输入评论主题id" />
        </el-form-item>
        <el-form-item label="评论用户id" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入评论用户id" />
        </el-form-item>
        <el-form-item label="评论内容" prop="commentContent">
          <el-input v-model="form.commentContent" type="textarea" :rows="4" placeholder="请输入评论内容" />
        </el-form-item>
        <el-form-item label="来源地" prop="ipSource">
          <el-input v-model="form.ipSource" placeholder="请输入来源地" />
        </el-form-item>
        <el-form-item label="评论状态" prop="state">
          <el-select v-model="form.state" placeholder="请选择评论状态" style="width: 100%">
            <el-option v-for="item in stateOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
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

<script setup name="Comment" lang="ts">
import type { CommentForm, CommentQuery, CommentVO } from '@/api/blog/comment/types';
import { listComment, getComment, delComment, addComment, updateComment, auditComment } from '@/api/blog/comment';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import { useSearchReset } from '@/hooks/form/useSearchReset';
import { useSearchToggle } from '@/hooks/form/useSearchToggle';
import { useTableSelection } from '@/hooks/table/useTableSelection';
import modal from '@/plugins/modal';
import { download as requestDownload } from '@/utils/request';

const typeOptions = [
  { label: '文章', value: 1 },
  { label: '友链', value: 2 },
  { label: '说说', value: 3 }
];
const stateOptions = [
  { label: '已通过', value: 1 },
  { label: '待审核', value: 2 },
  { label: '未通过', value: 3 }
];

const typeLabel = (type: number) => typeOptions.find(item => item.value === type)?.label ?? '未知';
const stateLabel = (state: number) => stateOptions.find(item => item.value === state)?.label ?? '待审核';
const stateType = (state: number) => {
  if (state === 1) return 'success';
  if (state === 3) return 'danger';
  return 'warning';
};

const commentList = ref<CommentVO[]>([]);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const { showSearch } = useSearchToggle();
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const commentFormRef = ref<ElFormInstance>();

const initFormData: CommentForm = {
  commentId: undefined,
  userId: undefined,
  topicId: undefined,
  commentContent: undefined,
  ipAddress: '127.0.0.1',
  ipSource: '本地',
  isDelete: 0,
  type: 1,
  state: 2
};
const data = reactive<PageData<CommentForm, CommentQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    type: undefined,
    state: undefined
  },
  rules: {
    type: [{ required: true, message: '评论类型不能为空', trigger: 'change' }],
    topicId: [{ required: true, message: '评论主题id不能为空', trigger: 'blur' }],
    userId: [{ required: true, message: '评论用户id不能为空', trigger: 'blur' }],
    commentContent: [{ required: true, message: '评论内容不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { ids, single, multiple, handleSelectionChange } = useTableSelection<CommentVO>(item => item.commentId);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: commentFormRef,
  initialFormData: initFormData
});

/** 查询评论列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listComment(queryParams.value);
    commentList.value = res.data?.rows ?? [];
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
  openDialog('添加评论');
};

/** 修改按钮操作 */
const handleUpdate = async (row?: Partial<CommentVO>) => {
  reset();
  const commentId = row?.commentId || ids.value[0];
  const res = await getComment(commentId);
  Object.assign(form.value, res.data);
  showDialog('修改评论');
};

/** 审核评论 */
const handleAudit = async (row: Partial<CommentVO>, status: boolean) => {
  await modal.confirm(`是否确认${status ? '通过' : '拒绝'}该评论？`);
  await auditComment(row.commentId!, status);
  modal.msgSuccess(status ? '审核通过' : '已拒绝');
  await getList();
};

/** 提交按钮 */
const submitForm = () => {
  commentFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    // 后端 Add/Edit 校验要求以下字段非空，顶级评论默认补 0
    const payload: CommentForm = {
      ...form.value,
      parentId: form.value.parentId ?? 0,
      replyUserId: form.value.replyUserId ?? 0,
      isDelete: form.value.isDelete ?? 0,
      ipAddress: form.value.ipAddress || '127.0.0.1',
      ipSource: form.value.ipSource || '本地'
    };
    const request = form.value.commentId ? updateComment(payload) : addComment(payload);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.commentId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: Partial<CommentVO>) => {
  const commentIds = row?.commentId || ids.value;
  await modal.confirm('是否确认删除评论编号为"' + commentIds + '"的数据项？');
  await delComment(commentIds);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/comment/export',
    {
      ...queryParams.value
    },
    `comment_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>
