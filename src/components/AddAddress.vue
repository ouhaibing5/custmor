<template>
  <div class="add-address-page">
    <header class="add-address-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="add-address-title">新增地址</h1>
      <span class="header-placeholder"></span>
    </header>

    <main class="add-address-content">
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">
            <span class="material-icons card-title-icon">place</span>
            地址信息
          </span>
        </div>
        <div class="card-body">
          <div class="form-row form-row-chips">
            <label class="form-label">地址类型</label>
            <div class="form-chips-wrap">
              <button
                v-for="opt in addressTypeOptions"
                :key="opt"
                type="button"
                :class="['form-chip', form.addressType === opt && 'form-chip-active']"
                @click="form.addressType = form.addressType === opt ? '' : opt"
              >
                {{ opt }}
              </button>
            </div>
          </div>
          <div class="form-row">
            <label class="form-label">联系人</label>
            <div class="form-input-wrapper">
              <input
                v-model="form.addressContact"
                type="text"
                class="form-input"
                placeholder="请输入联系人姓名"
              />
            </div>
          </div>
          <div class="form-row">
            <label class="form-label">联系电话</label>
            <div class="form-input-wrapper">
              <input
                v-model="form.addressPhone"
                type="tel"
                class="form-input"
                placeholder="请输入手机或固话"
              />
            </div>
          </div>
          <div class="form-row form-row-textarea">
            <label class="form-label"><span class="form-required">*</span>详细地址</label>
            <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError }">
              <textarea
                v-model="form.addressDetail"
                class="form-textarea"
                rows="3"
                placeholder="省市区 + 街道门牌等详细地址"
              ></textarea>
            </div>
          </div>
          <p v-if="validationError" class="form-footer-error">{{ validationError }}</p>
        </div>
      </section>
    </main>

    <footer class="add-address-footer">
      <button
        type="button"
        class="primary-button primary-button-full"
        :disabled="submitting"
        @click="onSubmit"
      >
        {{ submitting ? '提交中...' : '保存地址' }}
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { addCustomerAddress } from '../data/customerAppends';

const route = useRoute();
const router = useRouter();
const customerId = computed(() => route.params.id as string);

const addressTypeOptions = ['提货地址', '收货地址', '其他'];

const form = reactive({
  addressType: '',
  addressContact: '',
  addressPhone: '',
  addressDetail: '',
});

const submitting = ref(false);
const validationError = ref('');

function goBack() {
  router.push(`/customers/${customerId.value}`);
}

function onSubmit() {
  validationError.value = '';
  const addressDetail = form.addressDetail.trim();
  if (!addressDetail) {
    validationError.value = '请填写详细地址';
    return;
  }
  submitting.value = true;
  addCustomerAddress(customerId.value, {
    addressType: form.addressType.trim(),
    addressContact: form.addressContact.trim(),
    addressPhone: form.addressPhone.trim(),
    addressDetail,
  });
  submitting.value = false;
  router.push(`/customers/${customerId.value}`);
}
</script>

<style scoped>
.add-address-page {
  min-height: 100vh;
  background-color: var(--color-bg-page);
  display: flex;
  flex-direction: column;
  font-family: var(--font-family-base);
  color: var(--color-text-primary);
}

.add-address-header {
  display: flex;
  align-items: center;
  padding: 12px 8px 12px 16px;
  background-color: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border-soft);
  gap: 8px;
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
  color: var(--color-text-primary);
  cursor: pointer;
}

.add-address-title {
  flex: 1;
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: var(--color-text-primary);
  text-align: center;
}

.header-placeholder {
  width: 40px;
  flex-shrink: 0;
}

.add-address-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  box-sizing: border-box;
}

.card {
  background-color: var(--color-bg-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  border: 1px solid rgba(15, 23, 42, 0.06);
  padding: 8px 16px 4px;
}

.card-header-with-bar {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.card-title-bar {
  width: 4px;
  height: 16px;
  background: var(--color-primary);
  border-radius: 2px;
  margin-right: 10px;
  flex-shrink: 0;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.card-title-icon {
  font-size: 18px;
  color: var(--color-text-muted);
}

.card-body {
  padding: 0;
}

.form-row {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 8px 0;
}

.form-row-textarea {
  align-items: flex-start;
}

.form-label {
  flex: 0 0 88px;
  font-size: 14px;
  color: var(--color-text-primary);
  text-align: left;
  min-width: 0;
}

.form-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  border-bottom: 0.5px solid var(--color-border-soft);
  padding-bottom: 4px;
}

.form-input-wrapper:focus-within {
  border-bottom-color: var(--color-primary);
}

.form-input-invalid {
  border-bottom-color: var(--color-danger) !important;
}

.form-row-textarea .form-input-wrapper {
  align-items: flex-start;
  border-bottom: none;
  padding-bottom: 0;
}

.form-input,
.form-textarea {
  flex: 1;
  font-size: 14px;
  border: none;
  outline: none;
  background: transparent;
  text-align: left;
  color: var(--color-text-primary);
  min-width: 0;
}

.form-textarea {
  resize: none;
  line-height: 1.5;
}

.form-input::placeholder,
.form-textarea::placeholder {
  color: var(--color-text-placeholder);
}

.form-row-chips {
  align-items: flex-start;
}

.form-chips-wrap {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  border-bottom: 0.5px solid var(--color-border-soft);
  padding-bottom: 4px;
  min-width: 0;
}

.form-chip {
  padding: 8px 14px;
  font-size: 13px;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border-strong);
  border-radius: 999px;
  background: var(--color-bg-card);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.form-chip:hover {
  border-color: #cfe9d0;
}

.form-chip-active {
  border-color: var(--color-primary);
  background: rgba(76, 175, 80, 0.12);
  color: var(--color-primary-strong);
}

.form-footer-error {
  margin: 0 0 8px;
  font-size: 13px;
  color: var(--color-danger);
}

.add-address-footer {
  padding: 10px 16px 16px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background-color: var(--color-bg-card);
  box-shadow: var(--shadow-footer);
}

.primary-button {
  flex: 1;
}
</style>
