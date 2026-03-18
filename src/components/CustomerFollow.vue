<template>
  <div class="customer-follow-page">
    <header class="follow-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="follow-title">新增跟进</h1>
      <span class="header-placeholder"></span>
    </header>

    <main class="follow-content">
      <section class="card">
        <div class="card-header">
          <span class="card-title">记录类型</span>
        </div>
        <div class="form-row type-row">
          <div class="type-segmented">
            <button
              type="button"
              :class="['type-option', form.type === 'follow' && 'type-option-active']"
              @click="form.type = 'follow'"
            >
              跟进
            </button>
            <button
              type="button"
              :class="['type-option', form.type === 'visit' && 'type-option-active']"
              @click="form.type = 'visit'"
            >
              拜访
            </button>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <span class="card-title">跟进方式<span class="optional-tag">(选填)</span></span>
        </div>
        <div class="form-row method-row">
          <div class="method-chips">
            <button
              v-for="opt in methodOptions"
              :key="opt.value"
              type="button"
              :class="['method-chip', form.method === opt.value && 'method-chip-active']"
              @click="form.method = form.method === opt.value ? '' : opt.value"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <span class="card-title">跟进内容</span>
        </div>
        <div class="form-row textarea-row">
          <label class="form-label">内容</label>
          <div class="form-input-wrapper form-input-wrapper-textarea">
            <textarea
              v-model="form.content"
              class="form-textarea"
              rows="4"
              placeholder="记录沟通要点、客户需求、下一步计划等"
            ></textarea>
          </div>
        </div>
        <p v-if="validationError" class="validation-error">{{ validationError }}</p>
      </section>

      <section v-show="form.type === 'visit'" class="card">
        <div class="card-header">
          <span class="card-title">拜访地点</span>
        </div>
        <div class="form-row">
          <label class="form-label">地点</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.address"
              type="text"
              class="form-input"
              placeholder="如：杭州滨江区 xx 路"
            />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <span class="card-title">附件/图片<span class="optional-tag">(选填)</span></span>
        </div>
        <div class="form-row attachments-row">
          <div class="attachments-wrap">
            <div v-for="(file, idx) in form.attachments" :key="idx" class="attachment-preview">
              <img v-if="file.type.startsWith('image/')" :src="file.dataUrl" :alt="file.name" class="attachment-thumb" />
              <div v-else class="attachment-file">
                <span class="material-icons">description</span>
                <span class="attachment-name">{{ file.name }}</span>
              </div>
              <button type="button" class="attachment-remove" aria-label="删除" @click="removeAttachment(idx)">
                <span class="material-icons">close</span>
              </button>
            </div>
            <label v-if="form.attachments.length < maxAttachments" class="attachment-add">
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                multiple
                class="attachment-input"
                @change="onFileSelect"
              />
              <span class="material-icons">add_photo_alternate</span>
              <span class="attachment-add-text">添加</span>
            </label>
          </div>
        </div>
        <p class="attachments-hint">支持图片、PDF、Word，最多 {{ maxAttachments }} 个</p>
      </section>

      <section class="card">
        <div class="card-header">
          <span class="card-title">下次跟进时间<span class="optional-tag">(选填)</span></span>
        </div>
        <div class="form-row">
          <label class="form-label">日期</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.nextFollowDate"
              type="date"
              class="form-input"
            />
          </div>
        </div>
      </section>
    </main>

    <footer class="follow-footer">
      <button
        type="button"
        class="primary-button primary-button-full"
        :disabled="submitting"
        @click="onSubmit"
      >
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  addCustomerFollowUp,
  addCustomerVisit,
  type CustomerFollowAttachment,
} from '../data/customerFollowAppends';

const route = useRoute();
const router = useRouter();
const customerId = computed(() => route.params.id as string);

const methodOptions = [
  { label: '电话', value: '电话' },
  { label: '微信', value: '微信' },
  { label: '短信', value: '短信' },
  { label: '其他', value: '其他' },
];

const maxAttachments = 9;
const maxFileSize = 10 * 1024 * 1024; // 10MB per file

const form = reactive({
  type: 'follow' as 'follow' | 'visit',
  method: '' as string,
  content: '',
  address: '',
  nextFollowDate: '',
  attachments: [] as CustomerFollowAttachment[],
});

const submitting = ref(false);
const validationError = ref('');

function goBack() {
  router.push(`/customers/${customerId.value}`);
}

function formatTime(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function generateId(): string {
  return 'cf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

function removeAttachment(index: number) {
  form.attachments.splice(index, 1);
}

function onFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = input.files;
  if (!files?.length) return;
  const remaining = maxAttachments - form.attachments.length;
  if (remaining <= 0) return;
  for (let i = 0; i < files.length; i++) {
    if (form.attachments.length >= maxAttachments) break;
    const file = files[i];
    if (file.size > maxFileSize) continue;
    const reader = new FileReader();
    reader.onload = () => {
      if (form.attachments.length >= maxAttachments) return;
      const dataUrl = reader.result as string;
      form.attachments.push({ name: file.name, dataUrl, type: file.type });
    };
    reader.readAsDataURL(file);
  }
  input.value = '';
}

function onSubmit() {
  validationError.value = '';
  const content = form.content.trim();
  if (!content) {
    validationError.value = '请填写跟进内容';
    return;
  }
  submitting.value = true;
  const id = generateId();
  const time = formatTime();
  const creator = '当前用户';
  const method = form.method.trim() || undefined;
  const attachments = form.attachments.length ? [...form.attachments] : undefined;

  const record = { id, content, time, creator, method, attachments };

  if (form.type === 'follow') {
    addCustomerFollowUp(customerId.value, record);
  } else {
    addCustomerVisit(customerId.value, { ...record, address: form.address.trim() || undefined });
  }

  submitting.value = false;
  router.push(`/customers/${customerId.value}`);
}
</script>

<style scoped>
.customer-follow-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.follow-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 8px 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
}

.back-button {
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #333333;
  cursor: pointer;
}

.back-button .material-icons {
  font-size: 24px;
}

.follow-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.header-placeholder {
  width: 40px;
}

.follow-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.03);
  padding: 8px 16px 4px;
}

.card-header {
  padding: 8px 0;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
}

.optional-tag {
  margin-left: 4px;
  font-size: 12px;
  color: #999999;
}

.form-row {
  display: flex;
  align-items: center;
  padding: 8px 0;
}

.type-row {
  justify-content: flex-start;
}

.textarea-row {
  align-items: flex-start;
}

.type-segmented {
  display: flex;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
}

.type-option {
  flex: 1;
  min-width: 80px;
  padding: 10px 20px;
  font-size: 14px;
  color: #666666;
  border: none;
  background: #ffffff;
  cursor: pointer;
}

.type-option-active {
  background-color: #4caf50;
  color: #ffffff;
  font-weight: 500;
}

.method-row {
  justify-content: flex-start;
}

.method-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.method-chip {
  padding: 8px 14px;
  font-size: 13px;
  color: #666666;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  background: #ffffff;
  cursor: pointer;
}

.method-chip-active {
  border-color: #4caf50;
  background: rgba(76, 175, 80, 0.1);
  color: #4caf50;
}

.form-label {
  flex: 0 0 88px;
  font-size: 14px;
  color: #333333;
  text-align: left;
}

.form-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  border-bottom: 0.5px solid #f0f0f0;
  padding-bottom: 4px;
}

.form-input-wrapper-textarea {
  align-items: flex-start;
}

.form-input {
  flex: 1;
  font-size: 14px;
  border: none;
  outline: none;
  background: transparent;
  text-align: right;
  color: #333333;
}

.form-textarea {
  flex: 1;
  font-size: 14px;
  border: none;
  outline: none;
  background: transparent;
  resize: none;
  text-align: right;
  color: #333333;
  min-height: 80px;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: #9ca3af;
}

.validation-error {
  margin: 0 0 8px;
  padding: 0;
  font-size: 12px;
  color: #e53935;
}

.attachments-row {
  align-items: flex-start;
}

.attachments-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.attachment-preview {
  position: relative;
  width: 72px;
  height: 72px;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}

.attachment-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.attachment-file {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: #666666;
  font-size: 10px;
}

.attachment-file .material-icons {
  font-size: 24px;
}

.attachment-name {
  max-width: 64px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.attachment-remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 22px;
  height: 22px;
  border: none;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}

.attachment-remove .material-icons {
  font-size: 16px;
}

.attachment-add {
  width: 72px;
  height: 72px;
  border: 1px dashed #ddd;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  color: #999999;
  font-size: 12px;
}

.attachment-add .material-icons {
  font-size: 28px;
}

.attachment-input {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
}

.attachments-hint {
  margin: 6px 0 0;
  font-size: 12px;
  color: #999999;
}

.follow-footer {
  padding: 10px 16px 16px;
  display: flex;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.02);
  background-color: #ffffff;
}

.primary-button {
  flex: 1;
  height: 44px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  border: none;
  background-color: #4caf50;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.primary-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.primary-button-full {
  width: 100%;
}

.primary-button:active:not(:disabled) {
  opacity: 0.8;
}
</style>
