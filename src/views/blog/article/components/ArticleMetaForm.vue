<template>
  <div class="article-meta-form">
    <el-form-item ref="categoryItemRef" label="文章分类" prop="categoryName" :rules="categoryRules">
      <el-tag v-if="form.categoryName" type="success" closable class="meta-tag" @close="removeCategory">
        {{ form.categoryName }}
      </el-tag>
      <el-popover v-else placement="bottom-start" :width="460" trigger="click">
        <div class="popover-title">分类</div>
        <el-autocomplete
          v-model="categoryKeyword"
          style="width: 100%"
          :fetch-suggestions="searchCategories"
          :trigger-on-focus="false"
          placeholder="请输入分类名搜索，回车可直接使用自定义分类"
          @keyup.enter="saveCategory"
          @select="handleSelectCategory"
        >
          <template #default="{ item }">
            <div>{{ item.categoryName }}</div>
          </template>
        </el-autocomplete>
        <div class="popover-container">
          <div v-for="item in categoryList" :key="item.categoryId" class="category-item" @click="selectCategory(item)">
            {{ item.categoryName }}
          </div>
        </div>
        <template #reference>
          <el-button type="success" plain size="small" icon="Plus">添加分类</el-button>
        </template>
      </el-popover>
    </el-form-item>

    <el-form-item ref="tagItemRef" label="文章标签" prop="tagNameList" :rules="tagRules">
      <el-tag
        v-for="(item, index) in form.tagNameList"
        :key="item + index"
        closable
        class="meta-tag"
        @close="removeTag(item)"
      >
        {{ item }}
      </el-tag>
      <el-popover v-if="(form.tagNameList?.length ?? 0) < 3" placement="bottom-start" :width="460" trigger="click">
        <div class="popover-title">标签</div>
        <el-autocomplete
          v-model="tagKeyword"
          style="width: 100%"
          :fetch-suggestions="searchTags"
          :trigger-on-focus="false"
          placeholder="请输入标签名搜索，回车可直接添加自定义标签"
          @keyup.enter="saveTag"
          @select="handleSelectTag"
        >
          <template #default="{ item }">
            <div>{{ item.tagName }}</div>
          </template>
        </el-autocomplete>
        <div class="popover-container">
          <div class="popover-subtitle">添加标签</div>
          <el-tag
            v-for="item in tagList"
            :key="item.tagId"
            :class="isTagSelected(item.tagName) ? 'tag-item-select' : 'tag-item'"
            @click="addTag(item.tagName)"
          >
            {{ item.tagName }}
          </el-tag>
        </div>
        <template #reference>
          <el-button type="primary" plain size="small" icon="Plus">添加标签</el-button>
        </template>
      </el-popover>
    </el-form-item>

    <el-form-item label="文章封面" prop="articleCover">
      <image-upload v-model="form.articleCover" :limit="1" />
      <div class="cover-tip">未上传时将使用默认封面</div>
    </el-form-item>
    <el-form-item label="标题" prop="articleTitle">
      <el-input v-model="form.articleTitle" placeholder="请输入标题" />
    </el-form-item>
    <el-form-item label="文章类型" prop="type">
      <el-radio-group v-model="form.type">
        <el-radio v-for="dict in article_type" :key="dict.value" :value="parseInt(dict.value)">
          {{ dict.label }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item v-if="form.type === 2" label="原文链接" prop="originalUrl">
      <el-input v-model="form.originalUrl" placeholder="转载文章请输入原文链接" />
    </el-form-item>
    <el-form-item label="状态" prop="status">
      <el-radio-group v-model="form.status">
        <el-radio v-for="dict in article_status" :key="dict.value" :value="parseInt(dict.value)">
          {{ dict.label }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
  </div>
</template>

<script setup lang="ts">
import type { FormItemRule } from 'element-plus';
import type { ArticleForm } from '@/api/blog/article/types';
import type { CategoryVO } from '@/api/blog/category/types';
import type { TagVO } from '@/api/blog/tag/types';
import { listCategory } from '@/api/blog/category';
import { listTag } from '@/api/blog/tag';
import { useDict } from '@/utils/dict';

const props = defineProps<{
  form: ArticleForm;
}>();

const categoryItemRef = ref<ElFormItemInstance>();
const tagItemRef = ref<ElFormItemInstance>();
const categoryRules: FormItemRule[] = [{ required: true, message: '文章分类不能为空', trigger: 'change' }];
const tagRules: FormItemRule[] = [{ type: 'array', required: true, message: '文章标签不能为空', trigger: 'change' }];

const { article_type, article_status } = toRefs<any>(useDict('article_type', 'article_status'));

const categoryKeyword = ref('');
const categoryList = ref<CategoryVO[]>([]);
const tagKeyword = ref('');
const tagList = ref<TagVO[]>([]);

const loadCategories = async (keyword?: string) => {
  const res = await listCategory({ categoryName: keyword, pageNum: 1, pageSize: 50 });
  categoryList.value = res.data?.rows ?? [];
};

const loadTags = async (keyword?: string) => {
  const res = await listTag({ tagName: keyword, pageNum: 1, pageSize: 100 });
  tagList.value = res.data?.rows ?? [];
};

const searchCategories = (queryString: string, cb: (items: CategoryVO[]) => void) => {
  loadCategories(queryName(queryString)).then(() => cb(categoryList.value));
};

const searchTags = (queryString: string, cb: (items: TagVO[]) => void) => {
  loadTags(queryName(queryString)).then(() => cb(tagList.value));
};

const queryName = (queryString: string) => (queryString.trim() === '' ? undefined : queryString.trim());

/** 分类变更后即时校验必填 */
const validateCategoryField = () => {
  categoryItemRef.value?.validate('change', () => {});
};

/** 标签变更后即时校验必填 */
const validateTagField = () => {
  tagItemRef.value?.validate('change', () => {});
};

const removeCategory = () => {
  props.form.categoryId = undefined;
  props.form.categoryName = undefined;
  validateCategoryField();
};

const selectCategory = (item: CategoryVO) => {
  props.form.categoryId = item.categoryId;
  props.form.categoryName = item.categoryName;
  validateCategoryField();
};

const handleSelectCategory = (item: CategoryVO) => {
  selectCategory(item);
};

const saveCategory = () => {
  const name = categoryKeyword.value.trim();
  if (name === '') return;
  const matched = categoryList.value.find(item => item.categoryName === name);
  if (matched) {
    selectCategory(matched);
  } else {
    props.form.categoryId = undefined;
    props.form.categoryName = name;
  }
  categoryKeyword.value = '';
  validateCategoryField();
};

const isTagSelected = (tagName: string) => {
  return (props.form.tagNameList ?? []).includes(tagName);
};

const addTag = (tagName: string) => {
  if (!tagName || isTagSelected(tagName)) return;
  props.form.tagNameList = [...(props.form.tagNameList ?? []), tagName];
  validateTagField();
};

const removeTag = (tagName: string) => {
  props.form.tagNameList = (props.form.tagNameList ?? []).filter(item => item !== tagName);
  validateTagField();
};

const handleSelectTag = (item: TagVO) => {
  addTag(item.tagName);
};

const saveTag = () => {
  const name = tagKeyword.value.trim();
  if (name === '') return;
  addTag(name);
  tagKeyword.value = '';
};

onMounted(() => {
  loadCategories();
  loadTags();
});
</script>

<style scoped lang="scss">
.article-meta-form {
  width: 100%;
}

.meta-tag {
  margin-right: 8px;
}

.cover-tip {
  width: 100%;
  margin-top: 6px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}

.popover-title {
  margin-bottom: 12px;
  text-align: center;
  font-weight: bold;
}

.popover-subtitle {
  margin-bottom: 12px;
}

.popover-container {
  margin-top: 12px;
  max-height: 260px;
  overflow-y: auto;
}

.category-item {
  cursor: pointer;
  padding: 8px 6px;

  &:hover {
    background-color: var(--el-color-success-light-9);
    color: var(--el-color-success);
  }
}

.tag-item {
  cursor: pointer;
  margin: 0 6px 6px 0;
}

.tag-item-select {
  cursor: pointer;
  margin: 0 6px 6px 0;
  background-color: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary-light-5);
  color: var(--el-color-primary);
}
</style>
