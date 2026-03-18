<template>
  <div class="customer-list-page">
    <header class="customer-list-header">
      <h1 class="customer-list-title">客户列表</h1>
    </header>

    <section class="customer-list-filters">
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
          placeholder="搜索公司全称、编号"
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

    <main class="customer-list-content">
      <section v-if="filteredCustomers.length" class="customer-list-section">
        <article
          v-for="item in filteredCustomers"
          :key="item.id"
          class="card customer-card"
          @click="goToDetail(item.id)"
        >
          <div class="customer-card-main">
            <div class="customer-card-title-row">
              <span class="customer-name">{{ item.companyName }}</span>
              <span
                class="customer-status-tag"
                :class="`customer-status-${item.cooperationStatus}`"
              >
                {{ cooperationStatusTextMap[item.cooperationStatus] }}
              </span>
            </div>

            <div class="customer-profile-tags" v-if="item.customerType">
              <span class="profile-tag profile-tag-type">
                {{ customerTypeTextMap[item.customerType] }}
              </span>
            </div>

            <div class="customer-card-row">
              <span class="customer-label">编号</span>
              <span class="customer-value">{{ item.code || '-' }}</span>
            </div>
            <div class="customer-card-row">
              <span class="customer-label">客户级别</span>
              <span class="customer-value">{{ item.customerLevel || '-' }}</span>
            </div>

            <div class="customer-card-row">
              <span class="customer-label">结算 · 信用额度</span>
              <span class="customer-value">{{ settlementTextMap[item.settlementMethod] || item.settlementMethod || '-' }} · {{ item.creditLimit ?? '-' }}</span>
            </div>
            <div class="customer-card-row">
              <span class="customer-label">最新下单日期</span>
              <span class="customer-value">{{ item.lastOrderDate || '-' }}</span>
            </div>
          </div>

          <div class="customer-card-meta">
            <span class="customer-meta-text">{{ item.owner || '未分配' }}</span>
            <span class="customer-meta-time">{{ item.lastOrderDate || '-' }}</span>
          </div>
        </article>
      </section>

      <section v-else class="empty-state">
        <div class="empty-icon"></div>
        <p class="empty-title">暂无客户</p>
        <p class="empty-subtitle">成交客户将在此展示</p>
        <button type="button" class="empty-cta-btn" @click="goToLeads">去线索列表</button>
      </section>
    </main>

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
              <label class="filter-field-label">合作状态</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterCooperation }"
                  @click="filterCooperation = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in cooperationOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterCooperation === opt }"
                  @click="filterCooperation = filterCooperation === opt ? '' : opt"
                >
                  {{ cooperationStatusTextMap[opt] }}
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
                  {{ customerTypeTextMap[opt] }}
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
                  {{ settlementTextMap[opt] }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">最新下单日期</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterLastOrderDate }"
                  @click="filterLastOrderDate = ''"
                >
                  全部
                </button>
                <button
                  v-for="item in lastOrderDateOptions"
                  :key="item.value"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterLastOrderDate === item.value }"
                  @click="filterLastOrderDate = filterLastOrderDate === item.value ? '' : item.value"
                >
                  {{ item.label }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">归属人</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterOwner }"
                  @click="filterOwner = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in ownerOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterOwner === opt }"
                  @click="filterOwner = filterOwner === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">归属部门</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterDepartment }"
                  @click="filterDepartment = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in departmentOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterDepartment === opt }"
                  @click="filterDepartment = filterDepartment === opt ? '' : opt"
                >
                  {{ opt }}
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
  getCustomerList,
  type CooperationStatus,
  type CustomerLevel,
  type CustomerRecord,
  type CustomerType,
  type SettlementMethod,
} from '../data/crmStore';

const router = useRouter();

/** 顶部页签：按客户级别筛选 */
const tabs: { label: string; value: 'all' | CustomerLevel }[] = [
  { label: '全部', value: 'all' },
  { label: 'V1', value: 'V1' },
  { label: 'V2', value: 'V2' },
  { label: 'V3', value: 'V3' },
  { label: 'V4', value: 'V4' },
];

const activeTab = ref<'all' | CustomerLevel>('all');
const keyword = ref('');
const filterDrawerOpen = ref(false);
const filterOwner = ref('');
const filterDepartment = ref('');
const filterCooperation = ref<'' | CooperationStatus>('');
const filterCustomerType = ref<'' | CustomerType>('');
const filterSettlement = ref<'' | SettlementMethod>('');
const filterLastOrderDate = ref('');

const lastOrderDateOptions: { value: string; label: string }[] = [
  { value: 'today', label: '今天' },
  { value: 'yesterday', label: '昨天' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
];

const cooperationStatusTextMap: Record<CooperationStatus, string> = {
  noOrder: '未下单',
  cooperating: '合作中',
};

const customerTypeTextMap: Record<CustomerType, string> = {
  peer: '同行客户',
  terminal: '终端客户',
};

const settlementTextMap: Record<SettlementMethod, string> = {
  prepay: '预付',
  weekly: '周结',
  monthly: '月结',
};

const customers = getCustomerList() as CustomerRecord[];

const ownerOptions = computed(() => {
  const set = new Set(customers.map((c) => c.owner).filter(Boolean));
  return Array.from(set).sort();
});

const departmentOptions = computed(() => {
  const set = new Set(customers.map((c) => c.department).filter(Boolean) as string[]);
  return Array.from(set).sort();
});

const cooperationOptions: CooperationStatus[] = ['noOrder', 'cooperating'];
const customerTypeOptions: CustomerType[] = ['peer', 'terminal'];
const settlementOptions: SettlementMethod[] = ['prepay', 'weekly', 'monthly'];

function getDateRangeForFilter(dateFilter: string): { start: string; end: string } | null {
  if (!dateFilter) return null;
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const todayStr = `${y}-${m}-${d}`;
  if (dateFilter === 'today') return { start: todayStr, end: todayStr };
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yd = String(yesterday.getDate()).padStart(2, '0');
  const ym = String(yesterday.getMonth() + 1).padStart(2, '0');
  const yesterdayStr = `${yesterday.getFullYear()}-${ym}-${yd}`;
  if (dateFilter === 'yesterday') return { start: yesterdayStr, end: yesterdayStr };
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);
  const ws = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;
  if (dateFilter === 'week') return { start: ws, end: todayStr };
  const monthStart = new Date(today);
  monthStart.setDate(monthStart.getDate() - 29);
  const ms = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, '0')}-${String(monthStart.getDate()).padStart(2, '0')}`;
  if (dateFilter === 'month') return { start: ms, end: todayStr };
  return null;
}

const filteredCustomers = computed(() => {
  const kw = keyword.value.trim();
  const levelFilter = activeTab.value;
  const dateRange = getDateRangeForFilter(filterLastOrderDate.value);

  return customers.filter((item) => {
    const matchLevel = levelFilter === 'all' ? true : item.customerLevel === levelFilter;
    const matchKeyword = kw
      ? [item.companyName, item.code].some((field) => String(field).includes(kw))
      : true;
    const matchOwner = !filterOwner.value || item.owner === filterOwner.value;
    const matchDepartment = !filterDepartment.value || item.department === filterDepartment.value;
    const matchCooperation = !filterCooperation.value || item.cooperationStatus === filterCooperation.value;
    const matchCustomerType = !filterCustomerType.value || item.customerType === filterCustomerType.value;
    const matchSettlement = !filterSettlement.value || item.settlementMethod === filterSettlement.value;
    const matchDate = !dateRange
      ? true
      : item.lastOrderDate >= dateRange.start && item.lastOrderDate <= dateRange.end;

    return matchLevel && matchKeyword && matchOwner && matchDepartment && matchCooperation && matchCustomerType && matchSettlement && matchDate;
  });
});

function goToDetail(id: number | string) {
  router.push(`/customers/${id}`);
}

function goToLeads() {
  router.push('/leads');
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
  filterOwner.value = '';
  filterDepartment.value = '';
  filterCooperation.value = '';
  filterCustomerType.value = '';
  filterSettlement.value = '';
  filterLastOrderDate.value = '';
}
</script>

<style scoped>
.customer-list-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
    'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.customer-list-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  text-align: center;
}

.customer-list-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.customer-list-filters {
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

.customer-list-content {
  flex: 1;
  padding: 12px 16px calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 24px);
  box-sizing: border-box;
}

.customer-list-section {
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

.customer-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.customer-card-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.customer-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.customer-name {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-status-tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  flex-shrink: 0;
}

.customer-status-noOrder {
  border: 1px solid #ff9800;
  color: #e65100;
  background-color: rgba(255, 152, 0, 0.08);
}

.customer-status-cooperating {
  border: 1px solid #4caf50;
  color: #2e7d32;
  background-color: rgba(76, 175, 80, 0.08);
}

.customer-profile-tags {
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

.customer-card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #666666;
}

.customer-label {
  color: #6b7280;
  flex-shrink: 0;
  margin-right: 8px;
}

.customer-value {
  color: #333333;
  text-align: right;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.customer-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #6b7280;
  border-top: 1px solid #f0f0f0;
  padding-top: 8px;
  margin-top: 2px;
}

.customer-meta-text {
  max-width: 40%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.customer-meta-time {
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
