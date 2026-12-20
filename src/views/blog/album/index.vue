<template>
  <div class="p-2 app-container blog-album-page">
    <el-card shadow="hover" class="table-panel">
      <template #header>
        <div class="toolbar-shell">
          <div class="table-heading">
            <h3>{{ isRecycle ? '相册回收站' : '相册列表' }}</h3>
          </div>
          <div class="toolbar-actions">
            <el-input
              v-model="queryParams.albumName"
              placeholder="请输入相册名"
              clearable
              style="width: 200px"
              @keyup.enter="handleQuery"
              @clear="handleQuery"
            />
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button v-hasPermi="['blog:album:add']" type="primary" plain icon="Plus" @click="handleAdd">
              新建相册
            </el-button>
            <el-button icon="Delete" @click="toggleRecycle">{{ isRecycle ? '返回列表' : '回收站' }}</el-button>
            <el-button v-hasPermi="['blog:album:export']" type="warning" plain icon="Download" @click="handleExport">
              导出
            </el-button>
            <right-toolbar :search="false" @query-table="getList"></right-toolbar>
          </div>
        </div>
      </template>

      <el-row v-loading="loading" :gutter="12" class="album-container">
        <el-empty v-if="!loading && albumList.length === 0" :description="isRecycle ? '回收站暂无相册' : '暂无相册'" />
        <el-col v-for="item in albumList" :key="item.albumId" :xs="12" :sm="8" :md="6">
          <div class="album-item" @click="checkPhoto(item)">
            <div class="album-operation" @click.stop>
              <el-dropdown trigger="click" @command="(command: string) => handleCommand(command, item)">
                <el-icon class="album-more"><MoreFilled /></el-icon>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item v-if="!isRecycle && checkPermi(['blog:album:edit'])" command="edit">
                      编辑
                    </el-dropdown-item>
                    <el-dropdown-item v-if="checkPermi(['blog:album:remove'])" command="delete">
                      {{ isRecycle ? '彻底删除' : '删除' }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div class="album-photo-count">
              <span>{{ item.photoCount }}</span>
              <el-icon v-if="item.status === 2"><Lock /></el-icon>
            </div>
            <el-image fit="cover" :src="item.albumCoverUrl || defaultAlbumCover" class="album-cover" />
            <div class="album-name">{{ item.albumName }}</div>
          </div>
        </el-col>
      </el-row>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        :page-sizes="[8, 12, 24, 36]"
        @pagination="getList"
      />
    </el-card>

    <!-- 新建或修改相册对话框 -->
    <el-dialog v-model="dialog.visible" :title="dialog.title" width="560px" append-to-body>
      <el-form ref="albumFormRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="相册名称" prop="albumName">
          <el-input v-model="form.albumName" placeholder="请输入相册名称" />
        </el-form-item>
        <el-form-item label="相册描述" prop="albumDesc">
          <el-input v-model="form.albumDesc" placeholder="请输入相册描述" />
        </el-form-item>
        <el-form-item label="相册封面" prop="albumCover">
          <url-image-upload
            v-model="form.albumCover"
            :limit="1"
            drag
            tip="支持 png/jpg/jpeg/gif/webp，大小不超过 5MB；不上传时将使用默认封面"
          />
        </el-form-item>
        <el-form-item label="发布形式" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">公开</el-radio>
            <el-radio :value="2">私密</el-radio>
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

<script setup name="Album" lang="ts">
import type { AlbumForm, AlbumQuery, AlbumVO } from '@/api/blog/album/types';
import { listAlbum, getAlbum, delAlbum, addAlbum, updateAlbum } from '@/api/blog/album';
import defaultAlbumCover from '@/assets/images/default/photo.jpg';
import { useLoading } from '@/hooks/async/useLoading';
import { useFormDialog } from '@/hooks/dialog/useFormDialog';
import modal from '@/plugins/modal';
import { checkPermi } from '@/utils/permission';
import { download as requestDownload } from '@/utils/request';
import UrlImageUpload from '@/views/blog/components/UrlImageUpload.vue';

const router = useRouter();

const albumList = ref<AlbumVO[]>([]);
const buttonLoading = ref(false);
const isRecycle = ref(false);
const { loading, withLoading } = useLoading(true);
const total = ref(0);

const albumFormRef = ref<ElFormInstance>();

const initFormData: AlbumForm = {
  albumId: undefined,
  albumName: undefined,
  albumDesc: undefined,
  albumCover: '',
  status: 1
};
const data = reactive<PageData<AlbumForm, AlbumQuery>>({
  form: { ...initFormData },
  queryParams: {
    pageNum: 1,
    pageSize: 8,
    albumName: undefined,
    isDelete: 0
  },
  rules: {
    albumName: [{ required: true, message: '相册名称不能为空', trigger: 'blur' }],
    albumDesc: [{ required: true, message: '相册描述不能为空', trigger: 'blur' }],
    status: [{ required: true, message: '发布形式不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);
const {
  dialog,
  resetForm: reset,
  openDialog,
  showDialog,
  closeDialog
} = useFormDialog({
  form,
  formRef: albumFormRef,
  initialFormData: initFormData
});

/** 查询相册列表 */
const getList = async () => {
  await withLoading(async () => {
    const res = await listAlbum(queryParams.value);
    albumList.value = res.data?.rows ?? [];
    total.value = res.data?.total ?? 0;
  });
};

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
};

/** 切换回收站 */
const toggleRecycle = () => {
  isRecycle.value = !isRecycle.value;
  queryParams.value.isDelete = isRecycle.value ? 1 : 0;
  handleQuery();
};

/** 查看相册照片 */
const checkPhoto = (item: AlbumVO) => {
  if (isRecycle.value) return;
  router.push({ path: '/blog/photo', query: { albumId: String(item.albumId) } });
};

/** 卡片下拉菜单 */
const handleCommand = (command: string, item: AlbumVO) => {
  if (command === 'edit') {
    handleUpdate(item);
  } else {
    handleDelete(item);
  }
};

/** 取消按钮 */
const cancel = () => {
  reset();
  closeDialog();
};

/** 新建相册 */
const handleAdd = () => {
  openDialog('新建相册');
};

/** 修改相册 */
const handleUpdate = async (row?: Partial<AlbumVO>) => {
  reset();
  const res = await getAlbum(row!.albumId!);
  Object.assign(form.value, res.data);
  showDialog('修改相册');
};

/** 提交按钮 */
const submitForm = () => {
  albumFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    // 未上传封面时仍写入默认图片路径；isCustomCover 标记是否为用户真正上传的封面（为 0 时前台用默认封面兜底）
    const payload: AlbumForm = {
      ...form.value,
      albumCover: form.value.albumCover || defaultAlbumCover,
      isCustomCover: form.value.albumCover && form.value.albumCover !== defaultAlbumCover ? 1 : 0
    };
    const request = payload.albumId ? updateAlbum(payload) : addAlbum(payload);
    await request.finally(() => (buttonLoading.value = false));
    modal.msgSuccess(form.value.albumId ? '修改成功' : '新增成功');
    closeDialog();
    await getList();
  });
};

/** 删除相册 */
const handleDelete = async (row: Partial<AlbumVO>) => {
  await modal.confirm(`是否确认删除相册"${row.albumName}"？`);
  await delAlbum(row.albumId!);
  modal.msgSuccess('删除成功');
  await getList();
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/album/export',
    {
      ...queryParams.value
    },
    `album_${new Date().getTime()}.xlsx`
  );
};

onMounted(() => {
  getList();
});
</script>

<style scoped lang="scss">
.album-container {
  min-height: 240px;
}

.album-item {
  position: relative;
  margin-bottom: 12px;
  cursor: pointer;
  border-radius: 6px;
  overflow: hidden;
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
  }
}

.album-cover {
  display: block;
  width: 100%;
  height: 170px;
}

.album-photo-count {
  position: absolute;
  z-index: 1;
  left: 0;
  right: 0;
  bottom: 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
  font-size: 22px;
  color: #fff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.album-operation {
  position: absolute;
  z-index: 2;
  top: 6px;
  right: 6px;
}

.album-more {
  font-size: 20px;
  color: #fff;
  cursor: pointer;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.album-name {
  text-align: center;
  padding: 8px 0;
  font-weight: bold;
}
</style>
