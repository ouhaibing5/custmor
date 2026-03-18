<template>
  <div class="add-contract-page">
    <header class="add-contract-header">
      <button type="button" class="back-btn" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="add-contract-title">{{ pageTitle }}</h1>
    </header>

    <main class="add-contract-content">
      <!-- 一、主体资质 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">主体资质</span>
        </div>
        <div class="form-row">
          <label class="form-label">线索名称</label>
          <div class="form-input-wrapper">
            <select v-model="form.selectedLeadId" class="form-select" :class="{ 'form-select-placeholder': !form.selectedLeadId }" @change="onLeadSelect">
              <option value="">请选择</option>
              <option v-for="item in leadOptions" :key="item.id" :value="item.id">{{ item.name }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>公司全称</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.companyFullName.trim() }">
            <input v-model="form.companyFullName" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>社会信用代码</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.creditCode.trim() }">
            <input v-model="form.creditCode" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>法人姓名</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.legalPerson.trim() }">
            <input v-model="form.legalPerson" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>法人身份证号</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.legalPersonIdCard.trim() }">
            <input v-model="form.legalPersonIdCard" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>注册地址</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.registerAddress.trim() }">
            <input v-model="form.registerAddress" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row form-row-upload">
          <label class="form-label">实名资料</label>
          <div class="upload-grid">
            <div class="upload-cell">
              <div class="upload-box"><span class="material-icons">add_photo_alternate</span><span class="upload-label">营业执照</span></div>
            </div>
            <div class="upload-cell">
              <div class="upload-box"><span class="material-icons">badge</span><span class="upload-label">身份证正面</span></div>
            </div>
            <div class="upload-cell">
              <div class="upload-box"><span class="material-icons">badge</span><span class="upload-label">身份证反面</span></div>
            </div>
          </div>
        </div>
      </section>
    <!-- 联系人 -->
    <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">联系人</span>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>联系人名称</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.contactName.trim() }">
            <input v-model="form.contactName" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>电话</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.contactPhone.trim() }">
            <input v-model="form.contactPhone" type="tel" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">邮箱</label>
          <div class="form-input-wrapper">
            <input v-model="form.contactEmail" type="email" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">是否决策人</label>
          <div class="form-input-wrapper">
            <label class="form-checkbox-wrap">
              <input v-model="form.contactIsDecisionMaker" type="checkbox" class="form-checkbox" />
              <span class="form-checkbox-label">是</span>
            </label>
          </div>
        </div>
      </section>
      <!-- 二、签约信息 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">签约信息</span>
        </div>
        <div class="form-row">
          <label class="form-label">客户编码</label>
          <div class="form-input-wrapper form-input-readonly">
            <span class="form-readonly-text">{{ form.customerCode || '自动生成' }}</span>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>签约方式</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.signStatus }">
            <select v-model="form.signStatus" class="form-select" :class="{ 'form-select-placeholder': !form.signStatus }">
              <option value="">请选择</option>
              <option value="电子签约">电子签约</option>
              <option value="线下签约">线下签约</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>合同开始日期</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.contractStart }">
            <input v-model="form.contractStart" type="date" class="form-input" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>合同结束日期</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.contractEnd }">
            <input v-model="form.contractEnd" type="date" class="form-input" />
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label"><span class="form-required">*</span>结算方式</label>
          <div class="form-chips-wrap" :class="{ 'form-input-invalid': validationError && !form.settlement }">
            <button v-for="opt in settlementOptions" :key="opt" type="button" :class="['form-chip', form.settlement === opt && 'form-chip-active']" @click="form.settlement = form.settlement === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">授信额度</label>
          <div class="form-input-wrapper">
            <input v-model="form.creditLimit" type="text" class="form-input" placeholder="如有账期请填写" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>负责销售</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.salesOwner.trim() }">
            <input v-model="form.salesOwner" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">服务网点</label>
          <div class="form-input-wrapper">
            <select v-model="form.branch" class="form-select" :class="{ 'form-select-placeholder': !form.branch }">
              <option value="">请选择</option>
              <option v-for="opt in branchOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label"><span class="form-required">*</span>客户类型</label>
          <div class="form-chips-wrap" :class="{ 'form-input-invalid': validationError && !form.customerType }">
            <button v-for="opt in customerTypeOptions" :key="opt" type="button" :class="['form-chip', form.customerType === opt && 'form-chip-active']" @click="form.customerType = form.customerType === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label">客户标签</label>
          <div class="form-chips-wrap">
            <button v-for="opt in customerTagOptions" :key="opt" type="button" :class="['form-chip', form.customerTag === opt && 'form-chip-active']" @click="form.customerTag = form.customerTag === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
      </section>

      <!-- 三、业务需求 -->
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
          <label class="form-label">客户性质</label>
          <div class="form-input-wrapper">
            <select v-model="form.customerNature" class="form-select" :class="{ 'form-select-placeholder': !form.customerNature }">
              <option value="">请选择</option>
              <option v-for="opt in customerNatureOptions" :key="opt" :value="opt">{{ opt }}</option>
            </select>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label">主营线路</label>
          <div class="form-chips-wrap">
            <button v-for="opt in routeOptions" :key="opt" type="button" :class="['form-chip', form.mainRoute === opt && 'form-chip-active']" @click="form.mainRoute = form.mainRoute === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label">主营平台</label>
          <div class="form-chips-wrap">
            <button v-for="opt in platformOptions" :key="opt" type="button" :class="['form-chip', form.mainPlatform === opt && 'form-chip-active']" @click="form.mainPlatform = form.mainPlatform === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label">货物类型</label>
          <div class="form-chips-wrap">
            <button v-for="opt in cargoTypeOptions" :key="opt" type="button" :class="['form-chip', form.cargoType === opt && 'form-chip-active']" @click="form.cargoType = form.cargoType === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">主要产品</label>
          <div class="form-input-wrapper">
            <input v-model="form.mainProduct" type="text" class="form-input" placeholder="如：3C、服饰、家居、五金等" />
          </div>
        </div>
        <div class="form-row form-row-chips">
          <label class="form-label">产品类型</label>
          <div class="form-chips-wrap">
            <button v-for="opt in productTypeOptions" :key="opt" type="button" :class="['form-chip', form.productType === opt && 'form-chip-active']" @click="form.productType = form.productType === opt ? '' : opt">{{ opt }}</button>
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">预估货量</label>
          <div class="form-input-wrapper form-input-with-suffix">
            <input v-model="form.estimatedVolume" type="text" inputmode="decimal" class="form-input" placeholder="请输入" />
            <select v-model="form.volumeUnit" class="form-select form-select-unit">
              <option value="票/月">票/月</option>
              <option value="KG/月">KG/月</option>
              <option value="CBM/月">CBM/月</option>
            </select>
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
      </section>

  

      <!-- 银行信息 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">银行信息</span>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>银行账号</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.bankAccount.trim() }">
            <input v-model="form.bankAccount" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label"><span class="form-required">*</span>账户名称</label>
          <div class="form-input-wrapper" :class="{ 'form-input-invalid': validationError && !form.accountName.trim() }">
            <input v-model="form.accountName" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">银行名称</label>
          <div class="form-input-wrapper">
            <input v-model="form.bankName" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
        <div class="form-row">
          <label class="form-label">开户行</label>
          <div class="form-input-wrapper">
            <input v-model="form.bankBranch" type="text" class="form-input" placeholder="请输入" />
          </div>
        </div>
      </section>
    </main>

    <footer class="add-contract-footer">
      <p v-if="validationError" class="form-footer-error">{{ validationError }}</p>
      <button class="primary-button primary-button-full" type="button" @click="onSubmit">提交</button>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  appendContractOperateRecord,
  createContract,
  getContractById,
  getLeadList,
  updateContract,
  type CreateOrUpdateContractInput,
} from '../data/crmStore';

const route = useRoute();
const router = useRouter();

const leadId = computed(() => route.params.leadId as string | undefined);
const contractId = computed(() => route.params.id as string | undefined);
const isEditMode = computed(() => Boolean(contractId.value));
const pageTitle = computed(() => (isEditMode.value ? '编辑签约' : '新增签约'));
/** 线索下拉选项，可从接口获取 */
interface LeadOption { id: string; name: string; company?: string }
const leadOptions = ref<LeadOption[]>([]);

const settlementOptions = ['现结', '周结', '半月结', '月结', '预存'];
const customerTypeOptions = ['直客', '同行', '电商平台', '货代'];
const customerTagOptions = ['VIP', '普通', '高风险'];
const branchOptions = ['上海网点', '深圳网点', '广州网点', '北京网点'];
const industryOptions = ['储能产品', '3C产品', '日用品', '五金产品'];
const customerNatureOptions = ['外贸', '工贸一体', '工厂', '其他'];
const routeOptions = ['中美', '欧美', '东南亚', '全球'];
const platformOptions = ['亚马逊', 'TikTok', '速卖通', 'SHEIN', '独立站'];
const cargoTypeOptions = ['普货', '带电', '液体', '粉末', '敏感货'];
const productTypeOptions = ['FBA头程', '海外仓补货', '小包直邮'];
const shippingFrequencyOptions = ['日发', '周发', '月发'];

const form = reactive({
  selectedLeadId: '' as string,
  companyFullName: '',
  creditCode: '',
  legalPerson: '',
  legalPersonIdCard: '',
  registerAddress: '',
  customerCode: '',
  signStatus: '',
  contractStart: '',
  contractEnd: '',
  settlement: '',
  creditLimit: '',
  salesOwner: '',
  branch: '',
  customerType: '',
  customerTag: '',
  industry: '',
  customerNature: '',
  mainRoute: '',
  mainPlatform: '',
  cargoType: '',
  mainProduct: '',
  productType: '',
  estimatedVolume: '',
  volumeUnit: '票/月' as string,
  shippingFrequency: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  contactIsDecisionMaker: false,
  bankAccount: '',
  accountName: '',
  bankName: '',
  bankBranch: '',
});

const validationError = ref('');

function generateCustomerCode() {
  return 'C' + new Date().getFullYear() + String(new Date().getMonth() + 1).padStart(2, '0') + String(Math.floor(Math.random() * 10000)).padStart(4, '0');
}

function loadLeadOptions() {
  const list: LeadOption[] = getLeadList().map((item) => ({
    id: item.id,
    name: `${item.company}-${item.name}`,
    company: item.company,
  }));
  leadOptions.value = list;
}

function onLeadSelect() {
  const id = form.selectedLeadId;
  const lead = leadOptions.value.find((l) => l.id === id);
  if (lead?.company) form.companyFullName = lead.company;
}

onMounted(() => {
  loadLeadOptions();
  if (isEditMode.value && contractId.value) {
    const contract = getContractById(contractId.value);
    if (contract) {
      form.selectedLeadId = '';
      form.companyFullName = contract.companyFullName;
      form.creditCode = contract.creditCode;
      form.legalPerson = contract.legalPerson;
      form.legalPersonIdCard = contract.legalPersonIdCard;
      form.registerAddress = contract.registerAddress;
      form.customerCode = contract.customerCode;
      form.signStatus = contract.signStatus;
      form.contractStart = contract.contractStart;
      form.contractEnd = contract.contractEnd;
      form.settlement = contract.settlement;
      form.creditLimit = contract.creditLimit ?? '';
      form.salesOwner = contract.salesOwner;
      form.branch = contract.branch ?? '';
      form.customerType = contract.customerType ?? '';
      form.customerTag = contract.customerTag ?? '';
      form.industry = contract.industry ?? '';
      form.customerNature = contract.customerNature ?? '';
      form.mainRoute = contract.mainRoute ?? '';
      form.mainPlatform = contract.mainPlatform ?? '';
      form.cargoType = contract.cargoType ?? '';
      form.mainProduct = contract.mainProduct ?? '';
      form.productType = contract.productType ?? '';
      form.estimatedVolume = contract.estimatedVolume ?? '';
      form.volumeUnit = contract.volumeUnit ?? '票/月';
      form.shippingFrequency = contract.shippingFrequency ?? '';
      form.contactName = contract.contactName;
      form.contactPhone = contract.contactPhone;
      form.contactEmail = contract.contactEmail ?? '';
      form.contactIsDecisionMaker = contract.contactIsDecisionMaker;
      form.bankAccount = contract.bankAccount;
      form.accountName = contract.accountName;
      form.bankName = contract.bankName ?? '';
      form.bankBranch = contract.bankBranch ?? '';
    }
    return;
  }
  form.customerCode = generateCustomerCode();
  if (leadId.value) {
    form.selectedLeadId = leadId.value;
    const lead = leadOptions.value.find((l) => l.id === leadId.value);
    if (lead?.company) form.companyFullName = lead.company;
  }
});

function goBack() {
  if (isEditMode.value && contractId.value) router.push(`/contracts/${contractId.value}`);
  else if (leadId.value) router.push(`/leads/${leadId.value}`);
  else router.push('/contracts');
}

const requiredMessages: Record<string, string> = {
  companyFullName: '请填写公司全称',
  creditCode: '请填写统一社会信用代码',
  legalPerson: '请填写法人姓名',
  legalPersonIdCard: '请填写法人身份证号',
  registerAddress: '请填写注册地址',
  signStatus: '请选择签约状态',
  contractStart: '请选择合同开始日期',
  contractEnd: '请选择合同结束日期',
  settlement: '请选择结算方式',
  salesOwner: '请填写负责销售',
  customerType: '请选择客户类型',
  contactName: '请填写联系人名称',
  contactPhone: '请填写电话',
  bankAccount: '请填写银行账号',
  accountName: '请填写账户名称',
};

function onSubmit() {
  validationError.value = '';
  const checks: [boolean, string][] = [
    [!!form.companyFullName.trim(), requiredMessages.companyFullName],
    [!!form.creditCode.trim(), requiredMessages.creditCode],
    [!!form.legalPerson.trim(), requiredMessages.legalPerson],
    [!!form.legalPersonIdCard.trim(), requiredMessages.legalPersonIdCard],
    [!!form.registerAddress.trim(), requiredMessages.registerAddress],
    [!!form.signStatus, requiredMessages.signStatus],
    [!!form.contractStart, requiredMessages.contractStart],
    [!!form.contractEnd, requiredMessages.contractEnd],
    [!!form.settlement, requiredMessages.settlement],
    [!!form.salesOwner.trim(), requiredMessages.salesOwner],
    [!!form.customerType, requiredMessages.customerType],
    [!!form.contactName.trim(), requiredMessages.contactName],
    [!!form.contactPhone.trim(), requiredMessages.contactPhone],
    [!!form.bankAccount.trim(), requiredMessages.bankAccount],
    [!!form.accountName.trim(), requiredMessages.accountName],
  ];
  const fail = checks.find(([ok]) => !ok);
  if (fail) {
    validationError.value = fail[1];
    return;
  }

  const payload: CreateOrUpdateContractInput = {
    selectedLeadId: form.selectedLeadId || undefined,
    companyFullName: form.companyFullName.trim(),
    creditCode: form.creditCode.trim(),
    legalPerson: form.legalPerson.trim(),
    legalPersonIdCard: form.legalPersonIdCard.trim(),
    registerAddress: form.registerAddress.trim(),
    contactName: form.contactName.trim(),
    contactPhone: form.contactPhone.trim(),
    contactEmail: form.contactEmail.trim() || undefined,
    contactIsDecisionMaker: form.contactIsDecisionMaker,
    customerCode: form.customerCode.trim(),
    signStatus: form.signStatus,
    contractStart: form.contractStart,
    contractEnd: form.contractEnd,
    settlement: form.settlement,
    creditLimit: form.creditLimit.trim() || undefined,
    salesOwner: form.salesOwner.trim(),
    branch: form.branch || undefined,
    customerType: form.customerType || undefined,
    customerTag: form.customerTag || undefined,
    industry: form.industry || undefined,
    customerNature: form.customerNature || undefined,
    mainRoute: form.mainRoute || undefined,
    mainPlatform: form.mainPlatform || undefined,
    cargoType: form.cargoType || undefined,
    mainProduct: form.mainProduct.trim() || undefined,
    productType: form.productType || undefined,
    estimatedVolume: form.estimatedVolume.trim() || undefined,
    volumeUnit: form.volumeUnit || undefined,
    shippingFrequency: form.shippingFrequency || undefined,
    bankAccount: form.bankAccount.trim(),
    accountName: form.accountName.trim(),
    bankName: form.bankName.trim() || undefined,
    bankBranch: form.bankBranch.trim() || undefined,
  };

  if (isEditMode.value && contractId.value) {
    const { selectedLeadId: _ignored, ...updatePayload } = payload;
    const updated = updateContract(contractId.value, updatePayload);
    if (updated) {
      appendContractOperateRecord(contractId.value, {
        operateType: '修改签约',
        operator: payload.salesOwner,
        content: '更新签约信息',
      });
      router.push(`/contracts/${contractId.value}`);
      return;
    }
  }

  const created = createContract(payload);
  router.push(`/contracts/${created.id}`);
}
</script>

<style scoped>
.add-contract-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.add-contract-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-btn {
  padding: 4px;
  border: none;
  background: transparent;
  color: #333333;
  cursor: pointer;
}

.back-btn .material-icons {
  font-size: 24px;
}

.add-contract-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  flex: 1;
  text-align: center;
}

.add-contract-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 100px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  padding: 12px 16px 16px;
}

.card-header-with-bar {
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.card-title-bar {
  width: 4px;
  height: 16px;
  background-color: #4caf50;
  border-radius: 2px;
  margin-right: 10px;
  flex-shrink: 0;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: #333333;
}

.form-row {
  display: flex;
  align-items: center;
  padding: 8px 0;
  min-height: 44px;
  box-sizing: border-box;
}

.form-row-upload {
  align-items: flex-start;
}

.form-label {
  flex: 0 0 100px;
  font-size: 14px;
  color: #333333;
  flex-shrink: 0;
}

.form-required {
  color: #e53935;
  margin-right: 2px;
}

.form-input-invalid.form-input-wrapper,
.form-input-invalid.form-chips-wrap {
  border-bottom-color: #e53935;
}

.form-input-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 6px;
  min-width: 0;
}

.form-input-readonly .form-readonly-text {
  font-size: 14px;
  color: #666666;
}

.form-input {
  flex: 1;
  font-size: 14px;
  border: none;
  outline: none;
  background: transparent;
  color: #333333;
  min-width: 0;
}

.form-input::placeholder {
  color: #999999;
}

.form-select {
  flex: 1;
  font-size: 14px;
  color: #333333;
  border: none;
  outline: none;
  background: transparent;
  padding: 0 24px 0 0;
  min-width: 0;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='%23999'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0 center;
}

.form-select-placeholder {
  color: #999999;
}

.form-input-with-suffix {
  gap: 8px;
}

.form-select-unit {
  flex: 0 0 80px;
  padding-right: 24px;
}

.form-row-chips {
  align-items: flex-start;
}

.form-chips-wrap {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.form-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #e8e8e8;
  background-color: #fafafa;
  font-size: 13px;
  color: #666666;
  cursor: pointer;
}

.form-chip-active {
  border-color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  color: #2e7d32;
}

.form-hint {
  font-size: 12px;
  color: #999999;
  margin: 8px 0 0;
  padding-left: 0;
}

.form-checkbox-wrap {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.form-checkbox {
  width: 18px;
  height: 18px;
  accent-color: #4caf50;
}

.form-checkbox-label {
  font-size: 14px;
  color: #666666;
}

.upload-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.upload-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.upload-box {
  width: 100%;
  aspect-ratio: 4/3;
  max-height: 72px;
  border-radius: 8px;
  background-color: #f5f5f5;
  border: 1px dashed #ddd;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #999999;
}

.upload-box .material-icons {
  font-size: 24px;
}

.upload-label {
  font-size: 11px;
}

.add-contract-footer {
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
}

.form-footer-error {
  margin: 0 0 8px;
  font-size: 13px;
  color: #e53935;
}

.primary-button {
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  background-color: #4caf50;
  color: #ffffff;
}

.primary-button-full {
  width: 100%;
}
</style>
