<template>
  <div class="add-contact-page">
    <header class="add-contact-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="add-contact-title">新增联系人</h1>
      <span class="header-placeholder"></span>
    </header>

    <main class="add-contact-content">
      <section class="card">
        <div class="card-header">
          <span class="card-title">联系人信息</span>
        </div>
        <div class="form-row">
          <label class="form-label">姓名</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.name"
              type="text"
              class="form-input"
              placeholder="请输入姓名"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">
            职务<span class="optional-tag">(选填)</span>
          </label>
          <div class="form-input-wrapper">
            <input
              v-model="form.role"
              type="text"
              class="form-input"
              placeholder="如：销售经理"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">
            手机<span class="optional-tag">(选填)</span>
          </label>
          <div class="form-input-wrapper">
            <input
              v-model="form.phone"
              type="tel"
              class="form-input"
              placeholder="请输入手机号"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">
            邮箱<span class="optional-tag">(选填)</span>
          </label>
          <div class="form-input-wrapper">
            <input
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="请输入邮箱"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">
            微信<span class="optional-tag">(选填)</span>
          </label>
          <div class="form-input-wrapper">
            <input
              v-model="form.wechat"
              type="text"
              class="form-input"
              placeholder="请输入"
            />
          </div>
        </div>
        <div class="form-row form-row-switch">
          <label class="form-label">是否决策人</label>
          <div class="form-input-wrapper form-input-wrapper-switch">
            <button
              type="button"
              :class="['switch-button', form.isDecisionMaker && 'switch-button-on']"
              role="switch"
              :aria-checked="form.isDecisionMaker"
              @click="form.isDecisionMaker = !form.isDecisionMaker"
            >
              <span class="switch-thumb"></span>
            </button>
          </div>
        </div>
        <p v-if="validationError" class="validation-error">{{ validationError }}</p>
      </section>
    </main>

    <footer class="add-contact-footer">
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
import { addContact } from '../data/leadDetailAppends';
import { addCustomerContact } from '../data/customerAppends';

const route = useRoute();
const router = useRouter();
const entityId = computed(() => route.params.id as string);
const isCustomerContact = computed(() => route.path.includes('/customers/'));

const form = reactive({
  name: '',
  role: '',
  phone: '',
  email: '',
  wechat: '',
  isDecisionMaker: false,
});

const submitting = ref(false);
const validationError = ref('');

function goBack() {
  router.back();
}

function onSubmit() {
  validationError.value = '';
  const name = form.name.trim();
  if (!name) {
    validationError.value = '请填写联系人姓名';
    return;
  }
  submitting.value = true;
  if (isCustomerContact.value) {
    addCustomerContact(entityId.value, {
      name,
      role: form.role.trim() || undefined,
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      wechat: form.wechat.trim() || undefined,
      isDecisionMaker: form.isDecisionMaker,
    });
    router.push(`/customers/${entityId.value}`);
  } else {
    addContact(entityId.value, {
      name,
      role: form.role.trim() || undefined,
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      wechat: form.wechat.trim() || undefined,
      isDecisionMaker: form.isDecisionMaker,
    });
    router.back();
  }
  submitting.value = false;
}
</script>

<style scoped>
.add-contact-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
    'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.add-contact-header {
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

.add-contact-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.header-placeholder {
  width: 40px;
}

.add-contact-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  box-sizing: border-box;
}

.card {
  padding: 8px 16px 4px;
}

.form-row-switch {
  padding-bottom: 12px;
}

.form-input-wrapper {
  justify-content: flex-end;
}

.form-input-wrapper-switch {
  border-bottom: none;
  padding-bottom: 0;
  justify-content: flex-end;
}

.form-input {
  text-align: right;
}

.form-input::placeholder {
  color: #9ca3af;
}

.switch-button {
  width: 48px;
  height: 28px;
  border-radius: 14px;
  border: none;
  padding: 2px;
  background-color: #e0e0e0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.switch-button-on {
  background-color: #4caf50;
}

.switch-thumb {
  display: block;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s;
  margin-left: 0;
}

.switch-button-on .switch-thumb {
  transform: translateX(20px);
}

.add-contact-footer {
  padding: 10px 16px 16px;
  display: flex;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.02);
  background-color: #ffffff;
}

.primary-button {
  flex: 1;
}
</style>
