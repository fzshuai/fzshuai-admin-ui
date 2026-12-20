<template>
  <div class="url-image-upload">
    <el-upload
      :accept="accept"
      :limit="limit"
      :multiple="limit > 1"
      :show-file-list="false"
      :drag="drag"
      :http-request="handleUpload"
      :before-upload="handleBeforeUpload"
      :class="{ 'url-image-upload__hide': urls.length >= limit }"
      class="url-image-upload__trigger"
    >
      <template v-if="drag">
        <div class="url-image-upload__drag">
          <el-icon class="url-image-upload__icon"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或
            <em>点击上传</em>
          </div>
        </div>
      </template>
      <el-icon v-else class="url-image-upload__icon"><Plus /></el-icon>
    </el-upload>
    <div v-if="urls.length" class="url-image-upload__list">
      <div v-for="(url, index) in urls" :key="url" class="url-image-upload__item">
        <el-image
          :src="url"
          fit="cover"
          :preview-src-list="urls"
          :initial-index="index"
          preview-teleported
          class="url-image-upload__img"
        />
        <div class="url-image-upload__mask" @click="handleRemove(index)">
          <el-icon><Delete /></el-icon>
        </div>
      </div>
    </div>
    <div v-if="tip" class="url-image-upload__tip">{{ tip }}</div>
  </div>
</template>

<script setup lang="ts">
import type { UploadRequestOptions } from 'element-plus';
import type { PropType } from 'vue';
import { uploadOss } from '@/api/system/oss';
import modal from '@/plugins/modal';

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  limit: {
    type: Number,
    default: 1
  },
  fileSize: {
    type: Number,
    default: 5
  },
  fileType: {
    type: Array as PropType<string[]>,
    default: () => ['png', 'jpg', 'jpeg', 'gif', 'webp']
  },
  drag: {
    type: Boolean,
    default: false
  },
  tip: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'change']);

const urls = ref<string[]>([]);
const accept = computed(() => props.fileType.map(type => `.${type}`).join(','));

watch(
  () => props.modelValue,
  val => {
    urls.value = val ? val.split(',').filter(Boolean) : [];
  },
  { immediate: true }
);

const emitChange = () => {
  emit('update:modelValue', urls.value.join(','));
  emit('change', [...urls.value]);
};

const handleBeforeUpload = (file: File) => {
  const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.') + 1).toLowerCase() : '';
  const isValid = props.fileType.includes(extension);
  if (!isValid) {
    modal.msgError(`文件格式不正确, 请上传${props.fileType.join('/')}图片格式文件!`);
    return false;
  }
  const isLt = file.size / 1024 / 1024 < props.fileSize;
  if (!isLt) {
    modal.msgError(`上传图片大小不能超过 ${props.fileSize} MB!`);
    return false;
  }
  return true;
};

const handleUpload = async (options: UploadRequestOptions) => {
  const formData = new FormData();
  formData.append('file', options.file);
  const res = await uploadOss(formData);
  urls.value.push(res.data.url);
  emitChange();
};

const handleRemove = (index: number) => {
  urls.value.splice(index, 1);
  emitChange();
};
</script>

<style scoped lang="scss">
.url-image-upload {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;

  &__trigger {
    width: 100%;

    &.el-upload {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100px;
      height: 100px;
      border: 1px dashed var(--el-border-color);
      border-radius: 6px;
      cursor: pointer;
      transition: border-color var(--el-transition-duration);

      &:hover {
        border-color: var(--el-color-primary);
      }

      &.is-drag {
        display: block;
        width: 100%;
        height: auto;
        border: 0;
      }
    }

    :deep(.el-upload-dragger) {
      box-sizing: border-box;
      width: 100%;
      max-width: 360px;
      padding: 0;
    }
  }

  &__hide {
    &.el-upload {
      display: none;
    }
  }

  &__drag {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 180px;
  }

  &__icon {
    font-size: 28px;
    color: var(--el-text-color-secondary);
  }

  &__list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__item {
    position: relative;
    width: 100px;
    height: 100px;
    border-radius: 6px;
    overflow: hidden;
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__mask {
    position: absolute;
    inset: 0;
    display: none;
    align-items: center;
    justify-content: center;
    background: rgba(0, 0, 0, 0.5);
    color: #fff;
    cursor: pointer;
  }

  &__item:hover &__mask {
    display: flex;
  }

  &__tip {
    margin: 0;
    font-size: 12px;
    line-height: 20px;
    color: var(--el-text-color-secondary);
  }
}
</style>
