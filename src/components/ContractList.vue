<template>
  <div class="contract-list-page">
    <header class="contract-list-header">
      <h1 class="contract-list-title">签约列表</h1>
    </header>

    <section class="contract-list-filters">
      <div class="filter-tabs">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          type="button"
          class="filter-tab"
          :class="{ 'filter-tab-active': tab.value === activeTab }"
          @click="activeTab = tab.value"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="search-bar">
        <span class="material-icons search-bar-icon" aria-hidden="true">search</span>
        <input
          v-model="keyword"
          type="search"
          class="search-input"
          placeholder="搜索公司全称、客户编码、联系人"
          autocomplete="off"
        />
        <button
          v-if="keyword"
          type="button"
          class="icon-button icon-button-text"
          aria-label="清空"
          @click="keyword = ''"
        >
          <span class="material-icons">close</span>
        </button>
        <button
          type="button"
          class="icon-button icon-button-text"
          aria-label="更多搜索条件"
          @click="onMoreFilter"
        >
          <span class="material-icons">tune</span>
        </button>
      </div>
    </section>

    <main class="contract-list-content">
      <section v-if="filteredContracts.length" class="contract-list-section">
        <article
          v-for="item in filteredContracts"
          :key="item.id"
          class="card contract-card"
          @click="goToDetail(item.id)"
        >
          <div class="contract-card-main">
            <div class="contract-card-title-row">
              <span class="contract-name">{{ item.companyFullName }}</span>
              <span
                class="contract-status-tag"
                :class="`contract-status-${contractStatusClass(item.contractStatus)}`"
              >
                {{ item.contractStatus }}
              </span>
            </div>

            <div class="contract-profile-tags" v-if="item.customerType || item.customerTag">
              <span v-if="item.customerType" class="profile-tag profile-tag-type">{{ item.customerType }}</span>
              <span v-if="item.customerTag" class="profile-tag profile-tag-weak">{{ item.customerTag }}</span>
            </div>

            <div class="contract-card-row">
              <span class="contract-label">客户编码</span>
              <span class="contract-value">{{ item.customerCode || '-' }}</span>
            </div>
            <div class="contract-card-row">
              <span class="contract-label">合同期限</span>
              <span class="contract-value">{{ formatContractPeriod(item.contractStart, item.contractEnd) }}</span>
            </div>
            <div class="contract-card-row">
              <span class="contract-label">结算 · 授信</span>
              <span class="contract-value">{{ item.settlement || '-' }} · {{ item.creditLimit || '-' }}</span>
            </div>
            <div class="contract-card-row">
              <span class="contract-label">联系人</span>
              <span class="contract-value">{{ item.contactName || '-' }} {{ item.contactPhone ? `· ${item.contactPhone}` : '' }}</span>
            </div>
          </div>

          <div class="contract-card-meta">
            <span class="contract-meta-text">{{ item.salesOwner || '未分配' }}</span>
            <span class="contract-meta-time">{{ item.updatedAt || '-' }}</span>
          </div>
        </article>
      </section>

      <section v-else class="empty-state">
        <div class="empty-icon"></div>
        <p class="empty-title">暂无签约</p>
        <p class="empty-subtitle">可以点击右下角按钮新增签约</p>
        <button type="button" class="empty-cta-btn" @click="goToAdd">新增签约</button>
      </section>
    </main>

    <button type="button" class="fab-button" @click="goToAdd">
      <span class="fab-icon">+</span>
    </button>

    <Transition name="drawer">
      <div v-show="filterDrawerOpen" class="filter-drawer-overlay" @click="closeFilterDrawer">
        <div class="filter-drawer" @click.stop>
          <div class="filter-drawer-header">
            <h2 class="filter-drawer-title">筛选条件</h2>
            <button type="button" class="filter-drawer-close" aria-label="关闭" @click="closeFilterDrawer">
              <span class="material-icons">close</span>
            </button>
          </div>
          <div class="filter-drawer-body">
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">合同状态</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterContractStatus }"
                  @click="filterContractStatus = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in contractStatusOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterContractStatus === opt }"
                  @click="filterContractStatus = filterContractStatus === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">结算方式</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterSettlement }"
                  @click="filterSettlement = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in settlementOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterSettlement === opt }"
                  @click="filterSettlement = filterSettlement === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">客户类型</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterCustomerType }"
                  @click="filterCustomerType = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in customerTypeOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterCustomerType === opt }"
                  @click="filterCustomerType = filterCustomerType === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field">
              <label class="filter-field-label">负责销售</label>
              <select v-model="filterSalesOwner" class="filter-select">
                <option value="">全部</option>
                <option v-for="opt in salesOwnerOptions" :key="opt" :value="opt">{{ opt }}</option>
              </select>
            </div>
            <div class="filter-field">
              <label class="filter-field-label">服务网点</label>
              <select v-model="filterBranch" class="filter-select">
                <option value="">全部</option>
                <option v-for="opt in branchOptions" :key="opt" :value="opt">{{ opt }}</option>
              </select>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">合同期限</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterContractPeriod }"
                  @click="filterContractPeriod = ''"
                >
                  全部
                </button>
                <button
                  v-for="item in contractPeriodOptions"
                  :key="item.value"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterContractPeriod === item.value }"
                  @click="filterContractPeriod = filterContractPeriod === item.value ? '' : item.value"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
          </div>
          <div class="filter-drawer-footer">
            <button type="button" class="filter-reset-btn" @click="resetFilter">重置</button>
            <button type="button" class="filter-confirm-btn" @click="applyFilter">确定</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  getContractList,
  type ContractRecord,
  type ContractStatusType,
} from '../data/crmStore';

const router = useRouter();

const tabs: { label: string; value: 'all' | ContractStatusType }[] = [
  { label: '全部', value: 'all' },
  { label: '草稿中', value: '草稿中' },
  { label: '待审批', value: '待审批' },
  { label: '审批驳回', value: '审批驳回' },
  { label: '待签署', value: '待签署' },
  { label: '签署中', value: '签署中' },
  { label: '已签署', value: '已签署' },
];

const activeTab = ref<'all' | ContractStatusType>('all');
const keyword = ref('');
const filterDrawerOpen = ref(false);
const filterContractStatus = ref<'' | ContractStatusType>('');
const filterSettlement = ref('');
const filterCustomerType = ref('');
const filterSalesOwner = ref('');
const filterBranch = ref('');
const filterContractPeriod = ref('');

const contractStatusOptions: ContractStatusType[] = ['草稿中', '待审批', '审批驳回', '待签署', '签署中', '已签署'];
const settlementOptions = ['现结', '周结', '半月结', '月结', '预存'];
const customerTypeOptions = ['直客', '同行', '电商平台', '货代'];
const branchOptions = ['上海网点', '深圳网点', '广州网点', '北京网点'];
const contractPeriodOptions: { value: string; label: string }[] = [
  { value: 'month', label: '本月' },
  { value: 'quarter', label: '本季' },
  { value: 'year', label: '本年' },
];

function contractStatusClass(s: ContractStatusType): string {
  const map: Record<ContractStatusType, string> = {
    草稿中: 'draft',
    待审批: 'pending_approval',
    审批驳回: 'rejected',
    待签署: 'pending_sign',
    签署中: 'signing',
    已签署: 'signed',
  };
  return map[s] ?? 'default';
}

const contracts = getContractList() as ContractRecord[];

const salesOwnerOptions = computed(() => {
  const set = new Set(contracts.map((c) => c.salesOwner).filter(Boolean));
  return Array.from(set).sort();
});

function formatContractPeriod(start: string, end: string): string {
  if (!start && !end) return '-';
  if (!start) return end;
  if (!end) return start;
  return `${start} ～ ${end}`;
}

function getContractPeriodRange(periodFilter: string): { start: string; end: string } | null {
  if (!periodFilter) return null;
  const today = new Date();
  const y = today.getFullYear();
  const m = today.getMonth();
  const start = new Date(y, m, 1);
  const format = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (periodFilter === 'month') {
    const end = new Date(y, m + 1, 0);
    return { start: format(start), end: format(end) };
  }
  if (periodFilter === 'quarter') {
    const q = Math.floor(m / 3) + 1;
    const qStart = new Date(y, (q - 1) * 3, 1);
    const qEnd = new Date(y, q * 3, 0);
    return { start: format(qStart), end: format(qEnd) };
  }
  if (periodFilter === 'year') {
    return { start: `${y}-01-01`, end: `${y}-12-31` };
  }
  return null;
}

const filteredContracts = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  const periodRange = getContractPeriodRange(filterContractPeriod.value);

  return contracts.filter((item) => {
    const matchTab = activeTab.value === 'all' ? true : item.contractStatus === activeTab.value;
    const matchKeyword = kw
      ? [item.companyFullName, item.customerCode, item.contactName, item.contactPhone]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(kw))
      : true;
    const matchContractStatus = !filterContractStatus.value || item.contractStatus === filterContractStatus.value;
    const matchSettlement = !filterSettlement.value || item.settlement === filterSettlement.value;
    const matchCustomerType = !filterCustomerType.value || item.customerType === filterCustomerType.value;
    const matchSalesOwner = !filterSalesOwner.value || item.salesOwner === filterSalesOwner.value;
    const matchBranch = !filterBranch.value || item.branch === filterBranch.value;
    const matchPeriod = !periodRange
      ? true
      : (item.contractStart >= periodRange.start && item.contractStart <= periodRange.end) ||
        (item.contractEnd >= periodRange.start && item.contractEnd <= periodRange.end) ||
        (item.contractStart <= periodRange.start && item.contractEnd >= periodRange.end);

    return (
      matchTab &&
      matchKeyword &&
      matchContractStatus &&
      matchSettlement &&
      matchCustomerType &&
      matchSalesOwner &&
      matchBranch &&
      matchPeriod
    );
  });
});

function goToDetail(id: number | string) {
  router.push(`/contracts/${id}`);
}

function goToAdd() {
  router.push('/contracts/new');
}

function onMoreFilter() {
  filterDrawerOpen.value = true;
}

function closeFilterDrawer() {
  filterDrawerOpen.value = false;
}

function applyFilter() {
  filterDrawerOpen.value = false;
}

function resetFilter() {
  filterContractStatus.value = '';
  filterSettlement.value = '';
  filterCustomerType.value = '';
  filterSalesOwner.value = '';
  filterBranch.value = '';
  filterContractPeriod.value = '';
}
</script>

<style scoped>
.contract-list-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.contract-list-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  text-align: center;
}

.contract-list-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.contract-list-filters {
  padding: 12px 16px 16px;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
}

.filter-tab {
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid #e8e8e8;
  background-color: #fafafa;
  font-size: 13px;
  color: #666666;
  cursor: pointer;
}

.filter-tab-active {
  border-color: #4caf50;
  background-color: rgba(76, 175, 80, 0.06);
  color: #2e7d32;
}

.search-bar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  min-height: 44px;
  box-sizing: border-box;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid #eeeeee;
}

.search-bar-icon {
  font-size: 22px;
  color: #999999;
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #333333;
  padding: 0 6px;
  -webkit-appearance: none;
  appearance: none;
}

.search-input::placeholder {
  color: #9ca3af;
}

.search-input::-webkit-search-cancel-button,
.search-input::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
}

.icon-button-text {
  color: #999999;
  padding: 4px;
}

.icon-button-text .material-icons {
  font-size: 22px;
}

.contract-list-content {
  flex: 1;
  padding: 12px 16px calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 24px);
  box-sizing: border-box;
}

.contract-list-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
  padding: 14px 16px;
}

.contract-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.contract-card-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.contract-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.contract-name {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.contract-status-tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  flex-shrink: 0;
}

.contract-status-draft {
  border: 1px solid #9e9e9e;
  color: #616161;
  background-color: rgba(158, 158, 158, 0.12);
}

.contract-status-pending_approval {
  border: 1px solid #ff9800;
  color: #e65100;
  background-color: rgba(255, 152, 0, 0.12);
}

.contract-status-rejected {
  border: 1px solid #f44336;
  color: #c62828;
  background-color: rgba(244, 67, 54, 0.12);
}

.contract-status-pending_sign {
  border: 1px solid #2196f3;
  color: #1565c0;
  background-color: rgba(33, 150, 243, 0.12);
}

.contract-status-signing {
  border: 1px solid #9c27b0;
  color: #6a1b9a;
  background-color: rgba(156, 39, 176, 0.12);
}

.contract-status-signed {
  border: 1px solid #4caf50;
  color: #2e7d32;
  background-color: rgba(76, 175, 80, 0.08);
}

.contract-status-default {
  border: 1px solid #e0e0e0;
  color: #666666;
  background-color: #f5f5f5;
}

.contract-profile-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 2px;
}

.profile-tag-type {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 999px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  color: #666666;
}

.profile-tag-weak {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 999px;
  background-color: #f5f5f5;
  color: #999999;
}

.contract-card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #666666;
}

.contract-label {
  color: #6b7280;
  flex-shrink: 0;
  margin-right: 8px;
}

.contract-value {
  color: #333333;
  text-align: right;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contract-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #6b7280;
  border-top: 1px solid #f0f0f0;
  padding-top: 8px;
  margin-top: 2px;
}

.contract-meta-text {
  max-width: 40%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contract-meta-time {
  color: #6b7280;
}

.empty-state {
  height: calc(100vh - 200px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #6b7280;
}

.empty-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f7f8fa, #eceff4);
  margin-bottom: 12px;
  position: relative;
}

.empty-icon::before,
.empty-icon::after {
  content: '';
  position: absolute;
  background-color: #d0d4dc;
  border-radius: 999px;
}

.empty-icon::before {
  width: 32px;
  height: 6px;
  left: 16px;
  top: 20px;
}

.empty-icon::after {
  width: 20px;
  height: 6px;
  left: 22px;
  top: 32px;
}

.empty-title {
  font-size: 15px;
  margin: 0 0 4px;
  color: #666666;
}

.empty-subtitle {
  font-size: 12px;
  margin: 0;
  color: #6b7280;
}

.empty-cta-btn {
  margin-top: 14px;
  height: 38px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid #4caf50;
  background: rgba(76, 175, 80, 0.08);
  color: #2e7d32;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.fab-button {
  position: fixed;
  right: 16px;
  bottom: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 16px);
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: none;
  background-color: #4caf50;
  box-shadow: 0 6px 16px rgba(76, 175, 80, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.fab-icon {
  font-size: 28px;
  line-height: 1;
  color: #ffffff;
}

.fab-button:active,
.filter-tab:active,
.icon-button:active {
  opacity: 0.85;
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

.filter-drawer-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.4);
  z-index: 100;
}

.filter-drawer {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  width: 88%;
  max-width: 340px;
  background-color: #ffffff;
  box-shadow: -4px 0 16px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  z-index: 101;
}

.filter-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #eeeeee;
}

.filter-drawer-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #333333;
}

.filter-drawer-close {
  padding: 4px;
  border: none;
  background: transparent;
  color: #666666;
  cursor: pointer;
}

.filter-drawer-close .material-icons {
  font-size: 24px;
}

.filter-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.filter-field {
  margin-bottom: 16px;
}

.filter-field-label {
  display: block;
  font-size: 13px;
  color: #666666;
  margin-bottom: 6px;
}

.filter-select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  color: #333333;
  background-color: #ffffff;
}

.filter-field-chips {
  gap: 10px;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #e8e8e8;
  background-color: #fafafa;
  font-size: 13px;
  color: #666666;
  cursor: pointer;
}

.filter-chip-active {
  border-color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  color: #2e7d32;
}

.filter-chip:active {
  opacity: 0.85;
}

.filter-drawer-footer {
  display: flex;
  gap: 12px;
  padding: 16px;
  border-top: 1px solid #eeeeee;
}

.filter-reset-btn {
  flex: 1;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #ffffff;
  font-size: 14px;
  color: #666666;
  cursor: pointer;
}

.filter-confirm-btn {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 8px;
  background-color: #4caf50;
  font-size: 14px;
  color: #ffffff;
  cursor: pointer;
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.2s ease;
}

.drawer-enter-active .filter-drawer,
.drawer-leave-active .filter-drawer {
  transition: transform 0.25s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .filter-drawer,
.drawer-leave-to .filter-drawer {
  transform: translateX(100%);
}
</style>
