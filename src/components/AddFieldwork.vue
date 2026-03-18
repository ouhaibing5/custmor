<template>
  <div class="add-fieldwork-page">
    <header class="add-fieldwork-header">
      <button type="button" class="back-btn" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="add-fieldwork-title">新增外勤</h1>
    </header>

    <main class="add-fieldwork-content">
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">基本信息</span>
        </div>
        <div class="form-row">
          <label class="form-label">人员</label>
          <div class="form-input-wrapper">
            <select v-model="form.staffId" class="form-select" :class="{ 'form-select-placeholder': !form.staffId }">
              <option value="">请选择</option>
              <option v-for="s in staffOptions" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label"><span class="form-required">*</span>外出类型</label>
          <div class="form-chips-wrap" :class="{ 'form-input-invalid': validationError && !form.outType }">
            <button
              v-for="opt in fieldworkOutTypeOptions"
              :key="opt"
              type="button"
              :class="['form-chip', form.outType === opt && 'form-chip-active']"
              @click="form.outType = form.outType === opt ? '' : opt"
            >
              {{ opt }}
            </button>
          </div>
        </div>
     
        <div class="form-row">
          <label class="form-label">客户</label>
          <div class="form-input-wrapper">
            <select v-model="form.customerId" class="form-select" :class="{ 'form-select-placeholder': !form.customerId }">
              <option value="">无 / 请选择</option>
              <option v-for="c in customerOptions" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
        </div>
      </section>


      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">时间与地点</span>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>开始时间</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.startTime }">
            <input v-model="form.startTime" type="datetime-local" class="form-input" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">结束时间</label>
          <div class="form-input-wrapper">
            <input v-model="form.endTime" type="datetime-local" class="form-input" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">打卡地址</label>
          <div class="form-input-wrapper">
            <input v-model="form.checkInAddress" type="text" class="form-input" placeholder="可填写或从定位获取" />
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">沟通与凭证</span>
        </div>
        <div class="form-row form-row-textarea">
          <label class="form-label"><span class="form-required">*</span>沟通内容</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.content.trim() }">
            <textarea v-model="form.content" class="form-textarea" rows="4" placeholder="记录沟通要点、客户需求等"></textarea>
          </div>
        </div>
        <div class="form-row form-row-upload">
          <label class="form-label">图片</label>
          <div class="attachments-wrap">
            <div v-for="(file, idx) in form.images" :key="idx" class="attachment-preview">
              <img v-if="file.type.startsWith('image/')" :src="file.dataUrl" :alt="file.name" class="attachment-thumb" />
              <div v-else class="attachment-file">
                <span class="material-icons">description</span>
                <span class="attachment-name">{{ file.name }}</span>
              </div>
              <button type="button" class="attachment-remove" aria-label="删除" @click="removeImage(idx)">
                <span class="material-icons">close</span>
              </button>
            </div>
            <label v-if="form.images.length < maxImages" class="attachment-add">
              <input
                type="file"
                accept="image/*"
                multiple
                class="attachment-input"
                @change="onFileSelect"
              />
              <span class="material-icons">add_photo_alternate</span>
              <span class="attachment-add-text">添加</span>
            </label>
          </div>
        </div>
        <p class="attachments-hint">支持图片，最多 {{ maxImages }} 张</p>
      </section>
    </main>

    <footer class="add-fieldwork-footer">
      <p v-if="validationError" class="form-footer-error">{{ validationError }}</p>
      <button class="primary-button primary-button-full" type="button" :disabled="submitting" @click="onSubmit">
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  addFieldwork,
  fieldworkOutTypeOptions,
  type FieldworkImage,
  type FieldworkRecord,
  type FieldworkOutType,
} from '../data/fieldworkAppends';

const router = useRouter();
const validationError = ref('');
const submitting = ref(false);
const maxImages = 9;
const maxFileSize = 10 * 1024 * 1024;

const staffOptions = [
  { id: 's1', name: '王销售' },
  { id: 's2', name: '李客户' },
  { id: 's3', name: '陈销售' },
];

const customerOptions = [
  { id: '1', name: '深圳永利八达通物流有限公司' },
  { id: '2', name: '华东国际物流有限公司' },
  { id: '3', name: '跨境优选供应链管理有限公司' },
];

const form = reactive({
  staffId: 's1',
  outType: '' as FieldworkOutType | '',
  customerId: '',
  startTime: '',
  endTime: '',
  checkInAddress: '',
  content: '',
  images: [] as FieldworkImage[],
});

function goBack() {
  router.push('/fieldwork');
}

function removeImage(index: number) {
  form.images.splice(index, 1);
}

function onFileSelect(e: Event) {
  const input = e.target as HTMLInputElement;
  const files = input.files;
  if (!files?.length) return;
  const remaining = maxImages - form.images.length;
  if (remaining <= 0) return;
  for (let i = 0; i < files.length; i++) {
    if (form.images.length >= maxImages) break;
    const file = files[i];
    if (file.size > maxFileSize) continue;
    const reader = new FileReader();
    reader.onload = () => {
      if (form.images.length >= maxImages) return;
      const dataUrl = reader.result as string;
      form.images.push({ name: file.name, dataUrl, type: file.type });
    };
    reader.readAsDataURL(file);
  }
  input.value = '';
}

function generateId(): string {
  return 'fw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

function onSubmit() {
  validationError.value = '';
  if (!form.outType) {
    validationError.value = '请选择外出类型';
    return;
  }
  if (!form.content.trim()) {
    validationError.value = '请填写沟通内容';
    return;
  }
  if (!form.startTime) {
    validationError.value = '请选择开始时间';
    return;
  }
  const staff = staffOptions.find((s) => s.id === form.staffId);
  const customer = customerOptions.find((c) => c.id === form.customerId);
  if (!staff) {
    validationError.value = '请选择人员';
    return;
  }
  submitting.value = true;
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const record: FieldworkRecord = {
    id: generateId(),
    staffId: form.staffId,
    staffName: staff.name,
    outType: form.outType as FieldworkOutType,
    status: '未复核',
    customerId: form.customerId || undefined,
    customerName: customer?.name,
    content: form.content.trim(),
    images: [...form.images],
    startTime: form.startTime.replace('T', ' '),
    endTime: form.endTime ? form.endTime.replace('T', ' ') : undefined,
    checkInAddress: form.checkInAddress.trim() || undefined,
    operationLog: [{ operateType: '创建外勤', operateTime: now, operator: staff.name, content: '新建外勤记录' }],
    createdAt: now,
    updatedAt: now,
  };
  addFieldwork(record);
  submitting.value = false;
  router.push('/fieldwork');
}
</script>

<style scoped>
.add-fieldwork-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.add-fieldwork-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  display: flex;
  align-items: center;
  gap: 8px;
}

.add-fieldwork-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  flex: 1;
  text-align: center;
}

.add-fieldwork-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 100px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
}

.card {
  padding: 12px 16px 16px;
}

.card-header-with-bar {
  margin-bottom: 4px;
}

.form-row {
  min-height: 44px;
  box-sizing: border-box;
}

.form-row-textarea,
.form-row-upload {
  align-items: flex-start;
}

.form-label {
  flex: 0 0 100px;
}

.form-input-invalid.form-input-wrapper,
.form-input-invalid.form-chips-wrap {
  border-bottom-color: #e53935;
}

.form-input-wrapper {
  padding-bottom: 6px;
}

.form-input-readonly .form-readonly-text {
  font-size: 14px;
  color: #666666;
}

.form-textarea {
  min-height: 80px;
}

.form-select {
  padding: 0 24px 0 0;
}

.form-chip {
  padding: 6px 12px;
  border: 1px solid #e8e8e8;
  background-color: #fafafa;
}

.form-chip-active {
  background-color: rgba(76, 175, 80, 0.08);
}

.attachments-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  flex: 1;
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

.add-fieldwork-footer {
  padding: 12px 16px 16px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
}

.add-fieldwork-footer .form-footer-error {
  margin: 0 0 8px;
  font-size: 12px;
}

.primary-button {
  width: 100%;
}
</style>
