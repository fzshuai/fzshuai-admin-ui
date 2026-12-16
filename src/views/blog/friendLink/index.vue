<template>
  <div class="p-2 app-container blog-friend-link-page">
    <div class="search-wrap">
      <el-card shadow="hover" class="search-panel" :class="{ 'is-collapsed': !showSearch }">
        <template #header>
          <div class="panel-heading search-panel-toggle" @click.stop="showSearch = !showSearch">
            <div><h3>筛选条件</h3></div>
          </div>
        </template>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="query-form">
          <el-form-item label="链接名" prop="linkName">
            <el-input
              v-model="queryParams.linkName"
              placeholder="请输入链接名"
              clearable
              style="width: 200px"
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
            <h3>友人链接列表</h3>
          </div>
          <div class="toolbar-actions">
            <el-button v-hasPermi="['blog:friendLink:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
            <el-button
              v-hasPermi="['blog:friendLink:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate()"
            >
              修改
            </el-button>
            <el-button
              v-hasPermi="['blog:friendLink:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete()"
            >
              删除
            </el-button>
            <el-button
              v-hasPermi="['blog:friendLink:export']"
              type="warning"
              plain
              icon="Download"
              @click="handleExport"
            >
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
        :data="friendLinkList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="头像" align="center" prop="linkAvatar" width="90">
          <template #default="scope">
            <el-image
              v-if="scope.row.linkAvatar"
              :src="scope.row.linkAvatar"
              :preview-src-list="[scope.row.linkAvatar]"
              preview-teleported
              fit="cover"
              class="avatar-img"
            />
          </template>
        </el-table-column>
        <el-table-column label="链接名" align="center" prop="linkName" width="160" />
        <el-table-column label="链接地址" align="center" prop="linkAddress" min-width="220" show-overflow-tooltip>
          <template #default="scope">
            <el-link type="primary" :href="scope.row.linkAddress" target="_blank" rel="noopener">
              {{ scope.row.linkAddress }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="链接介绍" align="center" prop="linkIntro" min-width="180" show-overflow-tooltip />
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button
                v-hasPermi="['blog:friendLink:edit']"
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['blog:friendLink:remove']"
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

    <!-- 添加或修改友人链接对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="600px" append-to-body>
      <el-form ref="friendLinkFormRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="链接名" prop="linkName">
          <el-input v-model="form.linkName" placeholder="请输入链接名" />
        </el-form-item>
        <el-form-item label="链接头像" prop="linkAvatar">
          <url-image-upload v-model="form.linkAvatar" :limit="1" tip="支持 png/jpg/jpeg/gif/webp，大小不超过 5MB" />
        </el-form-item>
        <el-form-item label="链接地址" prop="linkAddress">
          <el-input v-model="form.linkAddress" placeholder="请输入链接地址，如 https://example.com" />
        </el-form-item>
        <el-form-item label="链接介绍" prop="linkIntro">
          <el-input v-model="form.linkIntro" type="textarea" :rows="3" placeholder="请输入链接介绍" />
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

<script setup name="FriendLink" lang="ts">
import type { FriendLinkForm, FriendLinkQuery, FriendLinkVO } from '@/api/blog/friendLink/types';
import { listFriendLink, getFriendLink, delFriendLink, addFriendLink, updateFriendLink } from '@/api/blog/friendLink';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import { useSearchReset } from '@/hooks/form/useSearchReset';
import { useSearchToggle } from '@/hooks/form/useSearchToggle';
import { useTableSelection } from '@/hooks/table/useTableSelection';
import modal from '@/plugins/modal';
import { download as requestDownload } from '@/utils/request';
import UrlImageUpload from '@/views/blog/components/UrlImageUpload.vue';

const friendLinkList = ref<FriendLinkVO[]>([]);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const { showSearch } = useSearchToggle();
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const friendLinkFormRef = ref<ElFormInstance>();

const initFormData: FriendLinkForm = {
  friendLinkId: undefined,
  linkName: undefined,
  linkAvatar: undefined,
  linkAddress: undefined,
  linkIntro: undefined
};
const data = reactive<PageData<FriendLinkForm, FriendLinkQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    linkName: undefined
  },
  rules: {
    linkName: [{ required: true, message: '链接名不能为空', trigger: 'blur' }],
    linkAvatar: [{ required: true, message: '链接头像不能为空', trigger: 'change' }],
    linkAddress: [
      { required: true, message: '链接地址不能为空', trigger: 'blur' },
      { type: 'url', message: '请输入正确的链接地址', trigger: 'blur' }
    ],
    linkIntro: [{ required: true, message: '链接介绍不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { ids, single, multiple, handleSelectionChange } = useTableSelection<FriendLinkVO>(item => item.friendLinkId);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: friendLinkFormRef,
  initialFormData: initFormData
});

/** 查询友人链接列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listFriendLink(queryParams.value);
    friendLinkList.value = res.data?.rows ?? [];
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
  openDialog('添加友人链接');
};

/** 修改按钮操作 */
const handleUpdate = async (row?: Partial<FriendLinkVO>) => {
  reset();
  const friendLinkId = row?.friendLinkId || ids.value[0];
  const res = await getFriendLink(friendLinkId);
  Object.assign(form.value, res.data);
  showDialog('修改友人链接');
};

/** 提交按钮 */
const submitForm = () => {
  friendLinkFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    const request = form.value.friendLinkId ? updateFriendLink(form.value) : addFriendLink(form.value);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.friendLinkId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: Partial<FriendLinkVO>) => {
  const friendLinkIds = row?.friendLinkId || ids.value;
  await modal.confirm('是否确认删除友人链接编号为"' + friendLinkIds + '"的数据项？');
  await delFriendLink(friendLinkIds);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/friendLink/export',
    {
      ...queryParams.value
    },
    `friendLink_${new Date().getTime()}.xlsx`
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
