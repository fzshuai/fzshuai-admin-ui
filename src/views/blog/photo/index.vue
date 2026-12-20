<template>
  <div class="p-2 app-container blog-photo-page">
    <el-card shadow="hover" class="table-panel">
      <template #header>
        <div class="toolbar-shell">
          <div class="table-heading">
            <h3>{{ currentAlbumId ? '相册照片' : '照片列表' }}</h3>
          </div>
          <div class="toolbar-actions">
            <el-select
              v-model="albumSelectId"
              placeholder="全部相册"
              clearable
              filterable
              style="width: 180px"
              @change="handleAlbumChange"
            >
              <el-option v-for="item in albumList" :key="item.albumId" :label="item.albumName" :value="item.albumId" />
            </el-select>
            <el-button
              v-hasPermi="['blog:photo:add']"
              type="primary"
              plain
              icon="Upload"
              :disabled="!currentAlbumId"
              @click="openUploadDialog"
            >
              上传照片
            </el-button>
            <el-button
              v-hasPermi="['blog:photo:edit']"
              type="success"
              plain
              icon="Switch"
              :disabled="selectedPhotoIds.length === 0"
              @click="openMoveDialog"
            >
              移动到
            </el-button>
            <el-button
              v-hasPermi="['blog:photo:remove']"
              type="danger"
              plain
              icon="Delete"
              :disabled="selectedPhotoIds.length === 0"
              @click="openBatchDelete"
            >
              批量删除
            </el-button>
            <el-button v-hasPermi="['blog:photo:export']" type="warning" plain icon="Download" @click="handleExport">
              导出
            </el-button>
            <right-toolbar :search="false" @query-table="getList"></right-toolbar>
          </div>
        </div>
      </template>

      <!-- 相册信息 -->
      <div v-if="albumInfo.albumId" class="album-info">
        <el-image
          fit="cover"
          :src="albumInfo.albumCover || defaultAlbumCover"
          :preview-src-list="[albumInfo.albumCover || defaultAlbumCover]"
          preview-teleported
          class="album-cover"
        />
        <div class="album-detail">
          <div class="album-detail-title">
            <span class="album-name">{{ albumInfo.albumName }}</span>
            <span class="photo-count">{{ albumInfo.photoCount }}张</span>
          </div>
          <span v-if="albumInfo.albumDesc" class="album-desc">{{ albumInfo.albumDesc }}</span>
        </div>
      </div>

      <!-- 全选操作 -->
      <div class="operation">
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="handleCheckAllChange">
          全选
        </el-checkbox>
        <span class="check-count">已选择 {{ selectedPhotoIds.length }} 张</span>
      </div>

      <!-- 照片列表 -->
      <el-row v-loading="loading" :gutter="10" class="photo-container">
        <el-empty v-if="!loading && photoList.length === 0" description="暂无照片" />
        <el-checkbox-group v-model="selectedPhotoIds" class="photo-group" @change="handleCheckedPhotoChange">
          <el-col v-for="item in photoList" :key="item.photoId" :xs="12" :sm="8" :md="6">
            <el-checkbox :value="item.photoId" class="photo-checkbox">
              <div class="photo-item">
                <div class="photo-operation" @click.stop>
                  <el-dropdown trigger="click">
                    <el-icon class="photo-more"><MoreFilled /></el-icon>
                    <template #dropdown>
                      <el-dropdown-menu>
                        <el-dropdown-item v-if="checkPermi(['blog:photo:edit'])" @click="openEditDialog(item)">
                          编辑
                        </el-dropdown-item>
                      </el-dropdown-menu>
                    </template>
                  </el-dropdown>
                </div>
                <el-image
                  fit="cover"
                  :src="item.photoSrc"
                  :preview-src-list="photoSrcList"
                  :initial-index="photoSrcList.indexOf(item.photoSrc)"
                  preview-teleported
                  class="photo-img"
                  @click.stop
                >
                  <template #error>
                    <div class="photo-img-placeholder">
                      <el-icon><picture-filled /></el-icon>
                      <span>暂无图片</span>
                    </div>
                  </template>
                </el-image>
                <div class="photo-name">{{ item.photoName }}</div>
              </div>
            </el-checkbox>
          </el-col>
        </el-checkbox-group>
      </el-row>

      <pagination
        v-show="total > 0"
        v-model:page="queryParams.pageNum"
        v-model:limit="queryParams.pageSize"
        :total="total"
        :page-sizes="[18, 36, 54, 72]"
        @pagination="getList"
      />
    </el-card>

    <!-- 上传照片对话框 -->
    <el-dialog v-model="uploadDialog.visible" :title="uploadDialog.title" width="720px" append-to-body>
      <url-image-upload
        v-model="uploadForm.urls"
        :limit="50"
        drag
        tip="支持 jpg/png/gif/webp，单张不超过 5MB，可多选或拖拽上传"
        @change="handleUploadChange"
      />
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="closeUploadDialog">取 消</el-button>
          <el-button type="primary" :loading="buttonLoading" :disabled="uploadUrls.length === 0" @click="savePhotos">
            开始上传
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 修改照片对话框 -->
    <el-dialog v-model="editDialog.visible" :title="editDialog.title" width="520px" append-to-body>
      <el-form ref="photoFormRef" :model="photoForm" :rules="photoRules" label-width="80px">
        <el-form-item label="照片名称" prop="photoName">
          <el-input v-model="photoForm.photoName" placeholder="请输入照片名称" />
        </el-form-item>
        <el-form-item label="照片描述" prop="photoDesc">
          <el-input v-model="photoForm.photoDesc" type="textarea" :rows="3" placeholder="请输入照片描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="editDialog.visible = false">取 消</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="updatePhotoInfo">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 批量删除对话框 -->
    <el-dialog v-model="batchDeleteDialog.visible" :title="batchDeleteDialog.title" width="420px" append-to-body>
      <div class="dialog-tip">是否删除选中的 {{ selectedPhotoIds.length }} 张照片？</div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="batchDeleteDialog.visible = false">取 消</el-button>
          <el-button :loading="buttonLoading" type="primary" @click="deletePhotos">确 定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 移动照片对话框 -->
    <el-dialog v-model="moveDialog.visible" :title="moveDialog.title" width="480px" append-to-body>
      <el-empty v-if="otherAlbums.length === 0" description="暂无其他相册" />
      <el-radio-group v-else v-model="targetAlbumId" class="album-radio-group">
        <el-radio v-for="item in otherAlbums" :key="item.albumId" :value="item.albumId" class="album-radio">
          <div class="album-radio-item">
            <el-image fit="cover" :src="item.albumCover || defaultAlbumCover" class="album-radio-cover" />
            <span>{{ item.albumName }}</span>
          </div>
        </el-radio>
      </el-radio-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="moveDialog.visible = false">取 消</el-button>
          <el-button :loading="buttonLoading" :disabled="!targetAlbumId" type="primary" @click="movePhotos">
            确 定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Photo" lang="ts">
import type { AlbumVO } from '@/api/blog/album/types';
import type { PhotoForm, PhotoQuery, PhotoVO } from '@/api/blog/photo/types';
import { listAlbum, getAlbum } from '@/api/blog/album';
import { listPhoto, updatePhoto, addPhoto, updatePhotoAlbum, delPhoto } from '@/api/blog/photo';
import defaultAlbumCover from '@/assets/images/default/photo.jpg';
import { useLoading } from '@/hooks/async/useLoading';
import { useDialogState } from '@/hooks/dialog/useDialogState';
import modal from '@/plugins/modal';
import { checkPermi } from '@/utils/permission';
import { download as requestDownload } from '@/utils/request';
import UrlImageUpload from '@/views/blog/components/UrlImageUpload.vue';

const route = useRoute();
const router = useRouter();

const photoList = ref<PhotoVO[]>([]);
const albumList = ref<AlbumVO[]>([]);
const albumInfo = ref<Partial<AlbumVO>>({});
const albumSelectId = ref<string | number | undefined>(undefined);
const buttonLoading = ref(false);
const { loading, withLoading } = useLoading(true);
const total = ref(0);

const checkAll = ref(false);
const isIndeterminate = ref(false);
const selectedPhotoIds = ref<Array<string | number>>([]);

const { dialog: uploadDialog, openDialog: openUploadState, closeDialog: closeUploadState } = useDialogState('上传照片');
const { dialog: editDialog, openDialog: openEditState, closeDialog: closeEditState } = useDialogState('修改信息');
const {
  dialog: batchDeleteDialog,
  openDialog: openBatchDeleteState,
  closeDialog: closeBatchDeleteState
} = useDialogState('提示');
const { dialog: moveDialog, openDialog: openMoveState, closeDialog: closeMoveState } = useDialogState('移动照片');

const uploadForm = reactive({ urls: '' });
const uploadUrls = ref<string[]>([]);
const targetAlbumId = ref<string | number | undefined>(undefined);

const photoFormRef = ref<ElFormInstance>();
const photoForm = reactive<PhotoForm>({
  photoId: undefined,
  albumId: undefined,
  photoName: undefined,
  photoDesc: undefined
});
const photoRules = {
  photoName: [{ required: true, message: '照片名称不能为空', trigger: 'blur' }],
  photoDesc: [{ required: true, message: '照片描述不能为空', trigger: 'blur' }]
};

const queryParams = reactive<PhotoQuery>({
  pageNum: 1,
  pageSize: 18,
  albumId: undefined
});

/** 当前相册id（来自路由） */
const currentAlbumId = computed(() => {
  const id = route.query.albumId;
  return id ? String(id) : undefined;
});

/** 预览图片列表 */
const photoSrcList = computed(() => photoList.value.map(item => item.photoSrc).filter(Boolean));

/** 除当前相册外的其他相册 */
const otherAlbums = computed(() =>
  albumList.value.filter(item => String(item.albumId) !== String(currentAlbumId.value ?? ''))
);

/** 加载相册信息 */
const getAlbumInfo = async () => {
  if (!currentAlbumId.value) {
    albumInfo.value = {};
    return;
  }
  const res = await getAlbum(currentAlbumId.value);
  albumInfo.value = res.data ?? {};
};

/** 加载相册下拉 */
const listAlbums = async () => {
  const res = await listAlbum({ pageNum: 1, pageSize: 200, isDelete: 0 });
  albumList.value = res.data?.rows ?? [];
};

/** 查询照片列表 */
const getList = async () => {
  await withLoading(async () => {
    queryParams.albumId = currentAlbumId.value;
    const res = await listPhoto(queryParams);
    photoList.value = res.data?.rows ?? [];
    total.value = res.data?.total ?? 0;
    clearSelection();
  });
};

/** 清空选择 */
const clearSelection = () => {
  selectedPhotoIds.value = [];
  checkAll.value = false;
  isIndeterminate.value = false;
};

/** 全选 */
const handleCheckAllChange = (val: boolean) => {
  selectedPhotoIds.value = val ? photoList.value.map(item => item.photoId) : [];
  isIndeterminate.value = false;
};

/** 选择变化 */
const handleCheckedPhotoChange = () => {
  const count = selectedPhotoIds.value.length;
  checkAll.value = photoList.value.length > 0 && count === photoList.value.length;
  isIndeterminate.value = count > 0 && count < photoList.value.length;
};

/** 切换相册 */
const handleAlbumChange = (albumId: string | number | undefined) => {
  router.replace({ path: '/blog/photo', query: albumId ? { albumId: String(albumId) } : {} });
};

/** 打开上传对话框 */
const openUploadDialog = () => {
  uploadForm.urls = '';
  uploadUrls.value = [];
  openUploadState();
};

const closeUploadDialog = () => {
  closeUploadState();
};

/** 上传选择变化 */
const handleUploadChange = (urls: string[]) => {
  uploadUrls.value = urls;
};

/** 提交上传 */
const savePhotos = async () => {
  if (!currentAlbumId.value || uploadUrls.value.length === 0) return;
  buttonLoading.value = true;
  try {
    await addPhoto({
      albumId: currentAlbumId.value,
      photoUrlList: uploadUrls.value,
      photoNameList: uploadUrls.value.map(url => decodeURIComponent(url.substring(url.lastIndexOf('/') + 1)))
    });
    modal.msgSuccess(`成功上传 ${uploadUrls.value.length} 张照片`);
    closeUploadDialog();
    await Promise.all([getAlbumInfo(), getList()]);
  } finally {
    buttonLoading.value = false;
  }
};

/** 打开修改对话框 */
const openEditDialog = (item: PhotoVO) => {
  Object.assign(photoForm, item);
  openEditState('修改信息');
};

/** 提交修改 */
const updatePhotoInfo = () => {
  photoFormRef.value?.validate(async (valid: boolean) => {
    if (!valid) return;
    buttonLoading.value = true;
    try {
      await updatePhoto(photoForm);
      modal.msgSuccess('修改成功');
      closeEditState();
      await getList();
    } finally {
      buttonLoading.value = false;
    }
  });
};

/** 打开批量删除对话框 */
const openBatchDelete = () => {
  openBatchDeleteState('提示');
};

/** 批量删除 */
const deletePhotos = async () => {
  if (selectedPhotoIds.value.length === 0) return;
  buttonLoading.value = true;
  try {
    await delPhoto(selectedPhotoIds.value);
    modal.msgSuccess('删除成功');
    closeBatchDeleteState();
    await Promise.all([getAlbumInfo(), getList()]);
  } finally {
    buttonLoading.value = false;
  }
};

/** 打开移动对话框 */
const openMoveDialog = () => {
  targetAlbumId.value = undefined;
  openMoveState('移动照片');
};

/** 移动照片 */
const movePhotos = async () => {
  if (!targetAlbumId.value || selectedPhotoIds.value.length === 0) return;
  buttonLoading.value = true;
  try {
    await updatePhotoAlbum({ ids: selectedPhotoIds.value, albumId: targetAlbumId.value });
    modal.msgSuccess('转移成功');
    closeMoveState();
    await Promise.all([getAlbumInfo(), getList()]);
  } finally {
    buttonLoading.value = false;
  }
};

/** 导出按钮操作 */
const handleExport = () => {
  requestDownload(
    'blog/photo/export',
    {
      ...queryParams
    },
    `photo_${new Date().getTime()}.xlsx`
  );
};

/** 初始化 */
const init = async () => {
  albumSelectId.value = currentAlbumId.value;
  await listAlbums();
  await Promise.all([getAlbumInfo(), getList()]);
};

watch(currentAlbumId, () => {
  queryParams.pageNum = 1;
  init();
});

onMounted(() => {
  init();
});
</script>

<style scoped lang="scss">
.album-info {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.album-cover {
  width: 64px;
  height: 64px;
  border-radius: 6px;
  flex-shrink: 0;
}

.album-detail {
  margin-left: 12px;
}

.album-detail-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.album-name {
  font-size: 16px;
  font-weight: bold;
}

.photo-count {
  color: var(--el-text-color-secondary);
}

.album-desc {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.operation {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
}

.check-count {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.photo-container {
  min-height: 240px;
}

.photo-group {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
}

.photo-checkbox {
  display: flex;
  height: auto;
  width: 100%;
  margin: 0 0 10px;
  align-items: flex-start;
  white-space: normal;

  :deep(.el-checkbox__label) {
    display: block;
    width: 100%;
    min-width: 0;
    padding-left: 0;
    line-height: normal;
  }

  :deep(.el-checkbox__input) {
    position: absolute;
    z-index: 3;
    top: 8px;
    left: 8px;
  }
}

.photo-item {
  position: relative;
  border-radius: 6px;
  overflow: hidden;
  background: var(--el-fill-color-dark);
  line-height: normal;
}

.photo-img {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
}

.photo-img-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  font-size: 13px;
  color: var(--el-text-color-placeholder);

  .el-icon {
    font-size: 32px;
  }
}

.photo-name {
  padding: 6px 8px;
  font-size: 13px;
  line-height: 20px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.photo-operation {
  position: absolute;
  z-index: 2;
  top: 4px;
  right: 4px;
}

.photo-more {
  font-size: 18px;
  color: #fff;
  cursor: pointer;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.6);
}

.dialog-tip {
  font-size: 14px;
}

.album-radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  max-height: 360px;
  overflow-y: auto;
}

.album-radio {
  margin-right: 0;
  height: auto;
}

.album-radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.album-radio-cover {
  width: 40px;
  height: 40px;
  border-radius: 4px;
  flex-shrink: 0;
}
</style>
