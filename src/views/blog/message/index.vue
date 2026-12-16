<template>
  <div class="p-2 app-container blog-message-page">
    <div class="search-wrap">
      <el-card shadow="hover" class="search-panel" :class="{ 'is-collapsed': !showSearch }">
        <template #header>
          <div class="panel-heading search-panel-toggle" @click.stop="showSearch = !showSearch">
            <div><h3>筛选条件</h3></div>
          </div>
        </template>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="query-form">
          <el-form-item label="昵称" prop="nickname">
            <el-input
              v-model="queryParams.nickname"
              placeholder="请输入昵称"
              clearable
              style="width: 180px"
              @keyup.enter="handleQuery"
            />
          </el-form-item>
          <el-form-item label="审核状态" prop="isReview">
            <el-select v-model="queryParams.isReview" placeholder="请选择审核状态" clearable style="width: 140px">
              <el-option v-for="item in reviewOptions" :key="item.value" :label="item.label" :value="item.value" />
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
            <h3>留言列表</h3>
          </div>
          <div class="toolbar-actions">
            <el-button v-hasPermi="['blog:message:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
            <el-button
              v-hasPermi="['blog:message:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate()"
            >
              修改
            </el-button>
            <el-button
              v-hasPermi="['blog:message:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete()"
            >
              删除
            </el-button>
            <el-button v-hasPermi="['blog:message:export']" type="warning" plain icon="Download" @click="handleExport">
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
        :data="messageList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="头像" align="center" prop="avatar" width="90">
          <template #default="scope">
            <el-image
              v-if="scope.row.avatar"
              :src="scope.row.avatar"
              :preview-src-list="[scope.row.avatar]"
              preview-teleported
              fit="cover"
              class="avatar-img"
            />
          </template>
        </el-table-column>
        <el-table-column label="昵称" align="center" prop="nickname" width="120" />
        <el-table-column label="留言内容" align="center" prop="messageContent" min-width="220" show-overflow-tooltip />
        <el-table-column label="来源地" align="center" prop="ipSource" width="110" />
        <el-table-column label="弹幕速度" align="center" prop="time" width="90" />
        <el-table-column label="审核状态" align="center" prop="isReview" width="100">
          <template #default="scope">
            <el-tag :type="isReviewed(scope.row.isReview) ? 'success' : 'warning'">
              {{ isReviewed(scope.row.isReview) ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="170">
          <template #default="scope">
            <el-tooltip v-if="!isReviewed(scope.row.isReview)" content="审核通过" placement="top">
              <el-button
                v-hasPermi="['blog:message:edit']"
                link
                type="success"
                icon="Check"
                @click="handleAudit(scope.row, true)"
              ></el-button>
            </el-tooltip>
            <el-tooltip v-if="isReviewed(scope.row.isReview)" content="取消审核" placement="top">
              <el-button
                v-hasPermi="['blog:message:edit']"
                link
                type="warning"
                icon="CloseBold"
                @click="handleAudit(scope.row, false)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="修改" placement="top">
              <el-button
                v-hasPermi="['blog:message:edit']"
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['blog:message:remove']"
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

    <!-- 添加或修改留言对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="600px" append-to-body>
      <el-form ref="messageFormRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="头像" prop="avatar">
          <url-image-upload v-model="form.avatar" :limit="1" />
        </el-form-item>
        <el-form-item label="留言内容" prop="messageContent">
          <el-input v-model="form.messageContent" type="textarea" :rows="4" placeholder="请输入留言内容" />
        </el-form-item>
        <el-form-item label="用户ip" prop="ipAddress">
          <el-input v-model="form.ipAddress" placeholder="请输入用户ip" />
        </el-form-item>
        <el-form-item label="用户地址" prop="ipSource">
          <el-input v-model="form.ipSource" placeholder="请输入用户地址" />
        </el-form-item>
        <el-form-item label="弹幕速度" prop="time">
          <el-input-number v-model="form.time" :min="1" :max="15" controls-position="right" />
        </el-form-item>
        <el-form-item label="审核状态" prop="isReview">
          <el-select v-model="form.isReview" placeholder="请选择审核状态" style="width: 100%">
            <el-option v-for="item in reviewOptions" :key="item.value" :label="item.label" :value="item.value" />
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

<script setup name="Message" lang="ts">
import type { MessageForm, MessageQuery, MessageVO } from '@/api/blog/message/types';
import { listMessage, getMessage, delMessage, addMessage, updateMessage, auditMessage } from '@/api/blog/message';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import { useSearchReset } from '@/hooks/form/useSearchReset';
import { useSearchToggle } from '@/hooks/form/useSearchToggle';
import { useTableSelection } from '@/hooks/table/useTableSelection';
import modal from '@/plugins/modal';
import { download as requestDownload } from '@/utils/request';
import UrlImageUpload from '@/views/blog/components/UrlImageUpload.vue';

const reviewOptions = [
  { label: '已审核', value: 1 },
  { label: '待审核', value: 0 }
];
const isReviewed = (isReview: number | string | undefined) => {
  return ['1', 'Y'].includes(String(isReview ?? '').toUpperCase());
};

const messageList = ref<MessageVO[]>([]);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const { showSearch } = useSearchToggle();
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const messageFormRef = ref<ElFormInstance>();

const initFormData: MessageForm = {
  messageId: undefined,
  nickname: undefined,
  avatar: undefined,
  messageContent: undefined,
  ipAddress: '127.0.0.1',
  ipSource: '本地',
  time: 5,
  isReview: 1
};
const data = reactive<PageData<MessageForm, MessageQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    nickname: undefined,
    isReview: undefined
  },
  rules: {
    nickname: [{ required: true, message: '昵称不能为空', trigger: 'blur' }],
    avatar: [{ required: true, message: '头像不能为空', trigger: 'change' }],
    messageContent: [{ required: true, message: '留言内容不能为空', trigger: 'blur' }],
    ipAddress: [{ required: true, message: '用户ip不能为空', trigger: 'blur' }],
    ipSource: [{ required: true, message: '用户地址不能为空', trigger: 'blur' }],
    time: [{ required: true, message: '弹幕速度不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { ids, single, multiple, handleSelectionChange } = useTableSelection<MessageVO>(item => item.messageId);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: messageFormRef,
  initialFormData: initFormData
});

/** 查询留言列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listMessage(queryParams.value);
    messageList.value = res.data?.rows ?? [];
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
  openDialog('添加留言');
};

/** 修改按钮操作 */
const handleUpdate = async (row?: Partial<MessageVO>) => {
  reset();
  const messageId = row?.messageId || ids.value[0];
  const res = await getMessage(messageId);
  Object.assign(form.value, res.data);
  showDialog('修改留言');
};

/** 审核留言 */
const handleAudit = async (row: Partial<MessageVO>, review: boolean) => {
  await modal.confirm(`是否确认${review ? '通过' : '取消'}该留言的审核？`);
  await auditMessage(row.messageId!, review);
  modal.msgSuccess(review ? '审核通过' : '已取消审核');
  await getList();
};

/** 提交按钮 */
const submitForm = () => {
  messageFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    const request = form.value.messageId ? updateMessage(form.value) : addMessage(form.value);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.messageId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: Partial<MessageVO>) => {
  const messageIds = row?.messageId || ids.value;
  await modal.confirm('是否确认删除留言编号为"' + messageIds + '"的数据项？');
  await delMessage(messageIds);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/message/export',
    {
      ...queryParams.value
    },
    `message_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.avatar-img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}
</style>
