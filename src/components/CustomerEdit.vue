<template>
  <div class="customer-edit-page">
    <header class="customer-edit-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="customer-edit-title">编辑客户</h1>
      <span class="header-placeholder"></span>
    </header>

    <main class="customer-edit-content" v-if="ready">
      <section v-for="group in editableGroups" :key="group.groupTitle" class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">{{ group.groupTitle }}</span>
        </div>
        <div
          v-for="field in group.fields"
          :key="field.key"
          class="form-row"
          :class="{ 'textarea-row': isTextareaField(field) }"
        >
          <label class="form-label">
            {{ field.label }}
            <span v-if="field.remark" class="optional-tag">({{ field.remark }})</span>
          </label>
          <div class="form-input-wrapper">
            <input
              v-if="isSimpleInput(field.type) && !isTagArray(field)"
              v-model="editModel[field.key]"
              :type="field.type === 'date' ? 'date' : 'text'"
              class="form-input"
              :placeholder="`请输入${field.label}`"
            />
            <textarea
              v-else
              v-model="editModel[field.key]"
              class="form-textarea"
              rows="2"
              :placeholder="field.type === 'tag' ? '多个值用逗号或顿号(、)分隔' : `请输入${field.label}`"
            ></textarea>
          </div>
        </div>
      </section>
    </main>

    <footer class="page-footer customer-edit-footer">
      <p v-if="validationError" class="form-footer-error">{{ validationError }}</p>
      <button type="button" class="primary-button primary-button-full" :disabled="saving" @click="onSave">
        {{ saving ? '保存中...' : '保存' }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getCustomerDetailConfigById, updateCustomerGroupsById, appendCustomerOperateRecord } from '../data/customerAppends';
import type { CustomerDetailConfig, DataField, DataGroup } from '../data/customerDetailConfig';

const route = useRoute();
const router = useRouter();
const customerId = computed(() => String(route.params.id ?? ''));

const ready = ref(false);
const saving = ref(false);
const validationError = ref('');

const editableGroupTitles = ['基础信息', '客户画像', '银行账户'];

const originalConfig = ref<CustomerDetailConfig | null>(null);
const editableGroups = ref<DataGroup[]>([]);

const editModel = reactive<Record<string, string>>({});

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function isTagArray(field: DataField): boolean {
  return field.type === 'tag' && Array.isArray(field.value);
}

function isTextareaField(field: DataField): boolean {
  return field.type === 'tag' && Array.isArray(field.value);
}

function isSimpleInput(type: DataField['type']): boolean {
  return type === 'text' || type === 'phone' || type === 'link' || type === 'date' || type === 'tag';
}

function normalizeToString(field: DataField): string {
  const v = field.value;
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (Array.isArray(v) && v.every((x) => typeof x === 'string')) return (v as string[]).join('、');
  return '';
}

function parseToValue(field: DataField, raw: string): DataField['value'] {
  const text = (raw ?? '').trim();
  if (field.type === 'tag') {
    if (Array.isArray(field.value)) {
      if (!text) return [];
      return text
        .split(/[、,，]/g)
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return text;
  }
  return text;
}

function init() {
  const id = customerId.value || '1';
  const cfg = getCustomerDetailConfigById(id);
  originalConfig.value = cfg;
  const groups = cfg.dataGroups.filter((g) => editableGroupTitles.includes(g.groupTitle));
  editableGroups.value = deepClone(groups);
  // 建立 key -> string 的编辑模型
  Object.keys(editModel).forEach((k) => delete editModel[k]);
  editableGroups.value.forEach((g) => {
    g.fields.forEach((f) => {
      editModel[f.key] = normalizeToString(f);
    });
  });
  ready.value = true;
}

function goBack() {
  router.push(`/customers/${customerId.value}`);
}

function onSave() {
  validationError.value = '';
  if (!originalConfig.value) return;
  saving.value = true;

  const cfg = originalConfig.value;
  const updatedEditable = editableGroups.value.map((g) => {
    const ng = deepClone(g);
    ng.fields = ng.fields.map((f) => {
      const nf = deepClone(f);
      nf.value = parseToValue(nf, editModel[nf.key] ?? '');
      return nf;
    });
    return ng;
  });

  const mergedGroups = cfg.dataGroups.map((g) => {
    const replacement = updatedEditable.find((x) => x.groupTitle === g.groupTitle);
    return replacement ? replacement : g;
  });

  updateCustomerGroupsById(customerId.value || '1', mergedGroups);
  appendCustomerOperateRecord(customerId.value || '1', {
    operateType: '修改',
    operator: '管理员',
    content: '修改客户信息（基础信息/客户画像/银行信息）',
  });

  saving.value = false;
  router.push(`/customers/${customerId.value}`);
}

onMounted(init);
</script>

<style scoped>
/* 页面骨架与通用样式见 src/styles/common.css，此处仅保留本页专属与覆盖 */
.customer-edit-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.customer-edit-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #f2f2f2;
  display: flex;
  align-items: center;
  gap: 8px;
}

.customer-edit-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  flex: 1;
  text-align: center;
}

.header-placeholder {
  width: 28px;
  flex-shrink: 0;
}

.customer-edit-content {
  flex: 1;
  padding: 16px;
  padding-bottom: calc(24px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
  overflow-y: auto;
}

.card {
  padding: 8px 16px 4px;
}

.textarea-row .form-input-wrapper {
  align-items: flex-start;
  border-bottom: none;
  padding-bottom: 0;
}

.customer-edit-footer {
  display: flex;
  flex-direction: column;
}
</style>

