<template>
  <div class="p-2 app-container blog-talk-page">
    <div class="search-wrap">
      <el-card shadow="hover" class="search-panel" :class="{ 'is-collapsed': !showSearch }">
        <template #header>
          <div class="panel-heading search-panel-toggle" @click.stop="showSearch = !showSearch">
            <div><h3>筛选条件</h3></div>
          </div>
        </template>
        <el-form ref="queryFormRef" :model="queryParams" :inline="true" class="query-form">
          <el-form-item label="是否置顶" prop="isTop">
            <el-select v-model="queryParams.isTop" placeholder="请选择" clearable style="width: 120px">
              <el-option label="置顶" :value="1" />
              <el-option label="不置顶" :value="0" />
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
            <h3>说说列表</h3>
          </div>
          <div class="toolbar-actions">
            <el-button v-hasPermi="['blog:talk:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新增
            </el-button>
            <el-button
              v-hasPermi="['blog:talk:edit']"
              type="success"
              plain
              icon="Edit"
              :disabled="single"
              @click="handleUpdate()"
            >
              修改
            </el-button>
            <el-button
              v-hasPermi="['blog:talk:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="multiple"
              @click="handleDelete()"
            >
              删除
            </el-button>
            <el-button v-hasPermi="['blog:talk:export']" type="warning" plain icon="Download" @click="handleExport">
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
        :data="talkList"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column label="作者" align="center" width="140">
          <template #default="scope">
            <div class="author-cell">
              <el-image v-if="scope.row.avatar" :src="scope.row.avatar" fit="cover" class="avatar-img" />
              <span>{{ scope.row.nickName }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="内容" align="center" prop="content" min-width="240" show-overflow-tooltip />
        <el-table-column label="图片" align="center" width="220">
          <template #default="scope">
            <div v-if="scope.row.imgList?.length" class="img-list">
              <el-image
                v-for="(img, index) in scope.row.imgList"
                :key="img"
                :src="img"
                :preview-src-list="scope.row.imgList"
                :initial-index="Number(index)"
                preview-teleported
                fit="cover"
                class="talk-img"
              />
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="置顶" align="center" prop="isTop" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.isTop === 1 ? 'danger' : 'info'">{{ scope.row.isTop === 1 ? '是' : '否' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
          <template #default="scope">
            <el-tooltip content="修改" placement="top">
              <el-button
                v-hasPermi="['blog:talk:edit']"
                link
                type="primary"
                icon="Edit"
                @click="handleUpdate(scope.row)"
              ></el-button>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <el-button
                v-hasPermi="['blog:talk:remove']"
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

    <!-- 添加或修改说说对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="640px" append-to-body>
      <el-form ref="talkFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="5" placeholder="请输入说说内容" />
        </el-form-item>
        <el-form-item label="图片" prop="images">
          <url-image-upload v-model="form.images" :limit="9" tip="最多 9 张，支持 png/jpg/jpeg/gif/webp" />
        </el-form-item>
        <el-form-item label="是否置顶" prop="isTop">
          <el-radio-group v-model="form.isTop">
            <el-radio :value="1">置顶</el-radio>
            <el-radio :value="0">不置顶</el-radio>
          </el-radio-group>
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

<script setup name="Talk" lang="ts">
import type { TalkForm, TalkQuery, TalkVO } from '@/api/blog/talk/types';
import { listTalk, getTalk, delTalk, addTalk, updateTalk } from '@/api/blog/talk';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import { useSearchReset } from '@/hooks/form/useSearchReset';
import { useSearchToggle } from '@/hooks/form/useSearchToggle';
import { useTableSelection } from '@/hooks/table/useTableSelection';
import modal from '@/plugins/modal';
import { download as requestDownload } from '@/utils/request';
import UrlImageUpload from '@/views/blog/components/UrlImageUpload.vue';

const talkList = ref<TalkVO[]>([]);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const { showSearch } = useSearchToggle();
const total = ref(0);

const queryFormRef = ref<ElFormInstance>();
const talkFormRef = ref<ElFormInstance>();

const initFormData: TalkForm = {
  talkId: undefined,
  content: undefined,
  images: '',
  isTop: 0
};
const data = reactive<PageData<TalkForm, TalkQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    isTop: undefined
  },
  rules: {
    content: [{ required: true, message: '说说内容不能为空', trigger: 'blur' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const { ids, single, multiple, handleSelectionChange } = useTableSelection<TalkVO>(item => item.talkId);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: talkFormRef,
  initialFormData: initFormData
});

/** 查询说说列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listTalk(queryParams.value);
    talkList.value = res.data?.rows ?? [];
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
  openDialog('添加说说');
};

/** 修改按钮操作 */
const handleUpdate = async (row?: Partial<TalkVO>) => {
  reset();
  const talkId = row?.talkId || ids.value[0];
  const res = await getTalk(talkId);
  Object.assign(form.value, res.data);
  showDialog('修改说说');
};

/** 提交按钮 */
const submitForm = () => {
  talkFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    const payload: TalkForm = { ...form.value, imgList: form.value.images ? form.value.images.split(',') : [] };
    const request = form.value.talkId ? updateTalk(payload) : addTalk(payload);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.talkId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除按钮操作 */
const handleDelete = async (row?: Partial<TalkVO>) => {
  const talkIds = row?.talkId || ids.value;
  await modal.confirm('是否确认删除说说编号为"' + talkIds + '"的数据项？');
  await delTalk(talkIds);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/talk/export',
    {
      ...queryParams.value
    },
    `talk_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.author-cell {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
}

.img-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
}

.talk-img {
  width: 48px;
  height: 48px;
  border-radius: 4px;
}
</style>
