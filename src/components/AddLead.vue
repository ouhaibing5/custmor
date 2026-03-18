<template>
  <div class="add-lead-page">
    <!-- 顶部标题 -->
    <header class="add-lead-header">
      <h1 class="add-lead-title">{{ pageTitle }}</h1>
    </header>

    <main class="add-lead-content">
      <!-- 卡片：线索分类与来源 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">线索分类</span>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label"><span class="form-required">*</span>类型</label>
          <div class="form-chips-wrap" :class="{ 'form-input-invalid': validationError && !form.category }">
            <button
              v-for="opt in categoryOptions"
              :key="opt"
              type="button"
              :class="['form-chip', form.category === opt && 'form-chip-active']"
              @click="form.category = form.category === opt ? '' : opt"
            >
              {{ opt }}
            </button>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label">级别</label>
          <div class="form-chips-wrap">
            <button
              v-for="opt in levelOptions"
              :key="opt"
              type="button"
              :class="['form-chip', form.level === opt && 'form-chip-active']"
              @click="form.level = form.level === opt ? '' : opt"
            >
              {{ opt }}
            </button>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>来源</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.source }">
            <select v-model="form.source" class="form-select" :class="{ 'form-select-placeholder': !form.source }">
              <option value="">请选择</option>
              <option v-for="opt in sourceOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
      </section>

      <!-- 卡片：公司信息 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">公司信息</span>
        </div>
        <div class="form-row">
          <label class="form-label">公司名称</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.company"
              type="text"
              class="form-input"
              placeholder="请输入"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">城市</label>
          <div class="form-input-wrapper">
            <select v-model="form.city" class="form-select" :class="{ 'form-select-placeholder': !form.city }">
              <option value="">请选择</option>
              <option v-for="opt in cityOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">区域</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.area"
              type="text"
              class="form-input"
              placeholder="如：滨江区"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">详细地址</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.address"
              type="text"
              class="form-input"
              placeholder="请输入详细地址"
            />
          </div>
        </div>
      </section>

      <!-- 卡片：联系人信息 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">联系人信息</span>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>联系人</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.name.trim() }">
            <input
              v-model="form.name"
              type="text"
              class="form-input"
              placeholder="请输入"
            />
            <button class="icon-button icon-button-material" type="button" aria-label="从通讯录选择">
              <span class="material-icons">contacts</span>
            </button>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">职务</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.position"
              type="text"
              class="form-input"
              placeholder="请输入"
            />
            <label class="form-checkbox-wrap">
              <input v-model="form.isDecisionMaker" type="checkbox" class="form-checkbox" />
              <span class="form-checkbox-label">关键决策人</span>
            </label>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>电话</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.mobile.trim() }">
            <input
              v-model="form.mobile"
              type="tel"
              class="form-input"
              placeholder="请输入"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">邮箱</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="请输入"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">微信</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.wechat"
              type="text"
              class="form-input"
              placeholder="请输入"
            />
          </div>
        </div>
      </section>

      <!-- 卡片：业务需求 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">业务需求</span>
        </div>
        <div class="form-row">
          <label class="form-label">客户行业</label>
          <div class="form-input-wrapper">
            <select v-model="form.industry" class="form-select" :class="{ 'form-select-placeholder': !form.industry }">
              <option value="">请选择</option>
              <option v-for="opt in industryOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">主营渠道</label>
          <div class="form-input-wrapper">
            <select v-model="form.mainChannel" class="form-select" :class="{ 'form-select-placeholder': !form.mainChannel }">
              <option value="">请选择</option>
              <option v-for="opt in mainChannelOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">主营平台</label>
          <div class="form-input-wrapper">
            <select v-model="form.mainPlatform" class="form-select" :class="{ 'form-select-placeholder': !form.mainPlatform }">
              <option value="">请选择</option>
              <option v-for="opt in mainPlatformOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">产品类型</label>
          <div class="form-input-wrapper">
            <select v-model="form.productType" class="form-select" :class="{ 'form-select-placeholder': !form.productType }">
              <option value="">请选择</option>
              <option v-for="opt in productTypeOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">预估货量</label>
          <div class="form-input-wrapper form-input-with-suffix">
            <input
              v-model="form.estimatedVolume"
              type="text"
              inputmode="decimal"
              class="form-input"
              placeholder="请输入"
            />
            <select v-model="form.volumeUnit" class="form-select form-select-unit">
              <option value="票">票</option>
              <option value="KG">KG</option>
              <option value="CBM">CBM</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">货物标签</label>
          <div class="form-input-wrapper">
            <input
              v-model="form.cargoTags"
              type="text"
              class="form-input"
              placeholder="如：普货、敏感货"
            />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">发货频率</label>
          <div class="form-input-wrapper">
            <select v-model="form.shippingFrequency" class="form-select" :class="{ 'form-select-placeholder': !form.shippingFrequency }">
              <option value="">请选择</option>
              <option v-for="opt in shippingFrequencyOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">客户性质</label>
          <div class="form-input-wrapper">
            <select v-model="form.customerType" class="form-select" :class="{ 'form-select-placeholder': !form.customerType }">
              <option value="">请选择</option>
              <option v-for="opt in customerTypeOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
      </section>

      <!-- 卡片：备注 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">
            备注<span class="optional-tag">(选填)</span>
          </span>
        </div>
        <div class="form-row textarea-row">
          <label class="form-label">内容</label>
          <div class="form-input-wrapper">
            <textarea
              v-model="form.remark"
              class="form-textarea"
              rows="3"
              placeholder="可补充线索背景、跟进重点等"
            ></textarea>
            <!-- 删除图标 -->
            <button
              v-if="form.remark"
              class="icon-button"
              type="button"
              @click="form.remark = ''"
            >
              <span class="icon delete-icon"></span>
            </button>
          </div>
        </div>
      </section>
    </main>

    <!-- 底部操作区 -->
    <footer class="add-lead-footer">
      <p v-if="validationError" class="form-footer-error">{{ validationError }}</p>
      <button class="primary-button primary-button-full" type="button" @click="onSubmit">
        提交
      </button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { createLead, getLeadById, updateLead } from '../data/crmStore';

const categoryOptions = ['同行', '终端客户', '其他'];
const levelOptions = ['A', 'B', 'C'];
const sourceOptions = ['官网注册', '线下活动', '渠道分配', '转介绍', '其他'];
const cityOptions = ['杭州', '上海', '北京', '深圳', '广州', '宁波', '义乌', '其他'];
const industryOptions = ['电商', '传统外贸', '工贸一体', '制造业', '其他'];
const mainChannelOptions = ['中美线', '中欧线', '东南亚线', '美线', '欧线', '其他'];
const mainPlatformOptions = ['TK', '亚马逊', '速卖通', 'eBay', '沃尔玛', '其他'];
const productTypeOptions = ['国际快递', '海运', '空运', '海外仓', 'FBA头程', '其他'];
const shippingFrequencyOptions = ['日发', '周发', '月发', '不定期'];
const customerTypeOptions = ['外贸', '工贸一体', '工厂', '其他'];
const route = useRoute();
const router = useRouter();

const editingId = computed(() => (route.params.id ? String(route.params.id) : ''));
const isEditMode = computed(() => Boolean(editingId.value));
const pageTitle = computed(() => (isEditMode.value ? '编辑线索' : '新增线索'));

const form = reactive({
  category: '',
  level: '',
  source: '',
  company: '',
  city: '',
  area: '',
  address: '',
  name: '',
  position: '',
  isDecisionMaker: false,
  mobile: '',
  email: '',
  wechat: '',
  industry: '',
  mainChannel: '',
  mainPlatform: '',
  productType: '',
  estimatedVolume: '',
  volumeUnit: '票' as string,
  cargoTags: '',
  shippingFrequency: '',
  customerType: '',
  remark: '',
});

const validationError = ref('');

onMounted(() => {
  if (!isEditMode.value) return;
  const lead = getLeadById(editingId.value);
  if (!lead) return;
  form.category = lead.category ?? '';
  form.level = lead.level ?? '';
  form.source = lead.source ?? '';
  form.company = lead.company ?? '';
  form.name = lead.name ?? '';
  form.mobile = lead.mobile ?? '';
  form.position = lead.contacts[0]?.role ?? '';
  form.email = lead.contacts[0]?.email ?? '';
  form.wechat = lead.contacts[0]?.wechat ?? '';
  form.isDecisionMaker = Boolean(lead.contacts[0]?.isDecisionMaker);
  form.industry = lead.profile?.industry ?? '';
  form.mainChannel = lead.profile?.mainChannel ?? '';
  form.mainPlatform = lead.profile?.mainPlatform ?? '';
  form.productType = lead.profile?.productType ?? '';
  form.estimatedVolume = lead.profile?.estimatedVolume ?? '';
  form.volumeUnit = lead.profile?.volumeUnit ?? '票';
  form.cargoTags = lead.profile?.cargoTags ?? '';
  form.shippingFrequency = lead.profile?.shippingFrequency ?? '';
  form.customerType = lead.profile?.customerType ?? '';
});

function onSubmit() {
  validationError.value = '';
  const name = form.name.trim();
  const mobile = form.mobile.trim();
  if (!form.category) {
    validationError.value = '请选择类型';
    return;
  }
  if (!form.source) {
    validationError.value = '请选择来源';
    return;
  }
  if (!name) {
    validationError.value = '请填写联系人';
    return;
  }
  if (!mobile) {
    validationError.value = '请填写电话';
    return;
  }
  if (isEditMode.value) {
    const target = getLeadById(editingId.value);
    if (!target) {
      validationError.value = '线索不存在或已被删除';
      return;
    }
    updateLead(editingId.value, {
      name,
      mobile,
      source: form.source,
      company: form.company.trim() || target.company,
      category: form.category || undefined,
      level: form.level || undefined,
      addressDisplay: [form.city, form.area, form.address].filter(Boolean).join(' ') || undefined,
      profile: {
        ...target.profile,
        industry: form.industry || undefined,
        mainChannel: form.mainChannel || undefined,
        mainPlatform: form.mainPlatform || undefined,
        productType: form.productType || undefined,
        estimatedVolume: form.estimatedVolume || undefined,
        volumeUnit: form.volumeUnit || undefined,
        cargoTags: form.cargoTags || undefined,
        shippingFrequency: form.shippingFrequency || undefined,
        customerType: form.customerType || undefined,
      },
      contacts: [
        {
          name,
          role: form.position.trim() || undefined,
          phone: mobile,
          email: form.email.trim() || undefined,
          wechat: form.wechat.trim() || undefined,
          isDecisionMaker: form.isDecisionMaker,
        },
      ],
    });
    router.push(`/leads/${editingId.value}`);
    return;
  }

  const newLead = createLead({
    category: form.category,
    level: form.level || undefined,
    source: form.source,
    company: form.company.trim(),
    city: form.city || undefined,
    area: form.area.trim() || undefined,
    address: form.address.trim() || undefined,
    name,
    position: form.position.trim() || undefined,
    isDecisionMaker: form.isDecisionMaker,
    mobile,
    email: form.email.trim() || undefined,
    wechat: form.wechat.trim() || undefined,
    industry: form.industry || undefined,
    mainChannel: form.mainChannel || undefined,
    mainPlatform: form.mainPlatform || undefined,
    productType: form.productType || undefined,
    estimatedVolume: form.estimatedVolume || undefined,
    volumeUnit: form.volumeUnit || undefined,
    cargoTags: form.cargoTags.trim() || undefined,
    shippingFrequency: form.shippingFrequency || undefined,
    customerType: form.customerType || undefined,
  });
  router.push(`/leads/${newLead.id}`);
}
</script>

<style scoped>
/* 页面布局（通用样式见 src/styles/common.css） */
.add-lead-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.add-lead-header {
  padding: 12px 16px;
  border-bottom: 1px solid #f2f2f2;
  text-align: center;
}

.add-lead-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
}

.add-lead-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
}

.card {
  padding: 8px 16px 4px;
}

.form-input-with-suffix {
  display: flex;
  align-items: center;
  gap: 8px;
}

.form-select-unit {
  flex: 0 0 auto;
  width: 64px;
  text-align: left;
  padding-right: 20px;
}

.form-checkbox-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: 8px;
  cursor: pointer;
  white-space: nowrap;
}

.form-checkbox {
  width: 18px;
  height: 18px;
  accent-color: #4caf50;
}

.form-checkbox-label {
  font-size: 13px;
  color: #666666;
}

.form-select-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
}

.select-text {
  font-size: 14px;
  color: #333333;
}

.select-placeholder {
  color: #9ca3af;
}

.icon-button {
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.icon {
  width: 24px;
  height: 24px;
  display: inline-block;
  position: relative;
  box-sizing: border-box;
}

.icon-button-material {
  color: #999999;
}

.icon-button-material .material-icons {
  font-size: 22px;
}

.delete-icon::before,
.delete-icon::after {
  content: '';
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 50%;
  width: 1px;
  background-color: #999999;
  transform-origin: center;
}

.delete-icon::before {
  transform: translateX(-50%) rotate(45deg);
}

.delete-icon::after {
  transform: translateX(-50%) rotate(-45deg);
}

.arrow-icon {
  border-right: 1px solid #999999;
  border-bottom: 1px solid #999999;
  transform: rotate(-45deg);
  width: 8px;
  height: 8px;
}

.add-lead-footer {
  padding: 10px 16px 16px;
  display: flex;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.02);
  background-color: #ffffff;
}

.primary-button {
  flex: 1;
}
</style>
