<template>
  <div class="lead-list-page">
    <!-- 顶部标题 -->
    <header class="lead-list-header">
      <h1 class="lead-list-title">线索列表</h1>
    </header>

    <!-- 顶部筛选与搜索 -->
    <section class="lead-list-filters">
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
          placeholder="搜索姓名、公司或手机号"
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

    <!-- 列表内容 -->
    <main class="lead-list-content">
      <section v-if="filteredLeads.length" class="lead-list-section">
        <article
          v-for="item in filteredLeads"
          :key="item.id"
          class="card lead-card"
          @click="goToDetail(item.id)"
        >
          <div class="lead-card-main">
            <div class="lead-card-title-row">
              <span class="lead-name">{{ item.name }}</span>
              <span
                class="lead-status-tag"
                :class="`lead-status-${item.status}`"
              >
                {{ statusTextMap[item.status] }}
              </span>
            </div>

            <div class="lead-profile-tags" v-if="item.mainChannel || item.mainPlatform || item.customerType">
              <span v-if="item.mainChannel" class="profile-tag">
                {{ item.mainChannel }}
              </span>
              <span v-if="item.mainPlatform" class="profile-tag profile-tag-weak">
                {{ item.mainPlatform }}
              </span>
              <span v-if="item.customerType" class="profile-tag profile-tag-outline">
                {{ item.customerType }}
              </span>
            </div>

            <div class="lead-card-row">
              <span class="lead-label">手机号</span>
              <span class="lead-value">{{ item.mobile || '-' }}</span>
            </div>
            <div class="lead-card-row">
              <span class="lead-label">公司</span>
              <span class="lead-value">{{ item.company || '-' }}</span>
            </div>
            <div class="lead-card-row">
              <span class="lead-label">线索来源</span>
              <span class="lead-value">{{ item.source || '-' }}</span>
            </div>
          </div>

          <div class="lead-card-meta">
            <span class="lead-meta-text">
              {{ item.owner || '未分配' }}
            </span>
            <span class="lead-meta-time">
              {{ item.updatedAt }}
            </span>
          </div>
        </article>
      </section>

      <section v-else class="empty-state">
        <div class="empty-icon"></div>
        <p class="empty-title">暂无线索</p>
        <p class="empty-subtitle">可以点击右下角按钮快速新增一条线索</p>
        <button type="button" class="empty-cta-btn" @click="goToAddLead">新增线索</button>
      </section>
    </main>

    <!-- 右下角浮动新增按钮：跳转到新增线索页 -->
    <button type="button" class="fab-button" @click="goToAddLead">
      <span class="fab-icon">+</span>
    </button>

    <!-- 筛选条件滑出层 -->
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
            <div class="filter-field">
              <label class="filter-field-label">线索来源</label>
              <select v-model="filterSource" class="filter-select">
                <option value="">全部</option>
                <option v-for="opt in sourceOptions" :key="opt" :value="opt">{{ opt }}</option>
              </select>
            </div>
            <div class="filter-field">
              <label class="filter-field-label">销售员</label>
              <select v-model="filterOwner" class="filter-select">
                <option value="">全部</option>
                <option v-for="opt in ownerOptions" :key="opt" :value="opt">{{ opt }}</option>
              </select>
            </div>
            <div class="filter-field">
              <label class="filter-field-label">跟进日期</label>
              <select v-model="filterDate" class="filter-select">
                <option value="">全部</option>
                <option value="today">今天</option>
                <option value="yesterday">昨天</option>
                <option value="week">本周</option>
                <option value="month">本月</option>
              </select>
            </div>

            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">主营渠道</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterChannel }"
                  @click="filterChannel = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in channelOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterChannel === opt }"
                  @click="filterChannel = filterChannel === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">主营平台</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterPlatform }"
                  @click="filterPlatform = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in platformOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterPlatform === opt }"
                  @click="filterPlatform = filterPlatform === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">客户性质</label>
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
          </div>
          <div class="filter-drawer-footer">
            <button type="button" class="filter-reset-btn" @click="resetFilter">
              重置
            </button>
            <button type="button" class="filter-confirm-btn" @click="applyFilter">
              确定
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { getLeadList, type LeadRecord, type LeadStatus } from '../data/crmStore';

const router = useRouter();

const tabs: { label: string; value: 'all' | Exclude<LeadStatus, 'won' | 'lost'> }[] = [
  { label: '全部', value: 'all' },
  { label: '新线索', value: 'new' },
  { label: '跟进中', value: 'following' },
  { label: '即将掉公', value: 'aboutToDrop' },
  { label: '待分配', value: 'pendingAssign' },
];

const activeTab = ref<'all' | Exclude<LeadStatus, 'won' | 'lost'>>('all');
const keyword = ref('');
const filterDrawerOpen = ref(false);
const filterSource = ref('');
const filterOwner = ref('');
const filterDate = ref('');
const filterChannel = ref('');
const filterPlatform = ref('');
const filterCustomerType = ref('');

const statusTextMap: Record<LeadStatus, string> = {
  new: '新线索',
  following: '跟进中',
  aboutToDrop: '即将掉公',
  pendingAssign: '待分配',
  won: '已成交',
  lost: '已关闭',
};

const leads = getLeadList();

type LeadListItem = LeadRecord & {
  mainChannel?: string;
  mainPlatform?: string;
  customerType?: string;
};

const leadRows = computed<LeadListItem[]>(() =>
  leads.map((item) => ({
    ...item,
    mainChannel: item.profile?.mainChannel ?? '',
    mainPlatform: item.profile?.mainPlatform ?? '',
    customerType: item.profile?.customerType ?? '',
  }))
);

const sourceOptions = computed(() => {
  const set = new Set(leadRows.value.map((l) => l.source).filter(Boolean));
  return Array.from(set).sort();
});
const ownerOptions = computed(() => {
  const set = new Set(leadRows.value.map((l) => l.owner).filter(Boolean));
  return Array.from(set).sort();
});

// 渠道/平台/客户性质：从数据中拆出可选值（支持 "A / B" 形式）并去重
function splitOptions(field: 'mainChannel' | 'mainPlatform' | 'customerType'): string[] {
  const set = new Set<string>();
  leadRows.value.forEach((l) => {
    const raw = l[field];
    if (!raw) return;
    raw.split(/[/、\s]+/).forEach((s) => {
      const t = s.trim();
      if (t) set.add(t);
    });
  });
  return Array.from(set).sort();
}
const channelOptions = computed(() => splitOptions('mainChannel'));
const platformOptions = computed(() => splitOptions('mainPlatform'));
const customerTypeOptions = computed(() => splitOptions('customerType'));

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

const filteredLeads = computed(() => {
  const kw = keyword.value.trim();
  const range = getDateRangeForFilter(filterDate.value);
  return leadRows.value.filter((item) => {
    // 成交的线索在成交客户列表管理，不在此列表展示
    if (item.status === 'won') return false;

    const matchStatus =
      activeTab.value === 'all' ? true : item.status === activeTab.value;

    const matchKeyword = kw
      ? [item.name, item.company, item.mobile]
          .filter(Boolean)
          .some((field) => field.includes(kw))
      : true;

    const matchSource = !filterSource.value || item.source === filterSource.value;
    const matchOwner = !filterOwner.value || item.owner === filterOwner.value;
    const matchDate = !range
      ? true
      : item.followedAt >= range.start && item.followedAt <= range.end;
    const matchChannel = !filterChannel.value ||
      (item.mainChannel != null && item.mainChannel.includes(filterChannel.value));
    const matchPlatform = !filterPlatform.value ||
      (item.mainPlatform != null && item.mainPlatform.includes(filterPlatform.value));
    const matchCustomerType = !filterCustomerType.value ||
      (item.customerType != null && item.customerType.includes(filterCustomerType.value));

    return matchStatus && matchKeyword && matchSource && matchOwner && matchDate &&
      matchChannel && matchPlatform && matchCustomerType;
  });
});

const goToAddLead = () => {
  router.push('/leads/new');
};

const goToDetail = (id: number | string) => {
  router.push(`/leads/${id}`);
};

const onMoreFilter = () => {
  filterDrawerOpen.value = true;
};

const closeFilterDrawer = () => {
  filterDrawerOpen.value = false;
};

const applyFilter = () => {
  filterDrawerOpen.value = false;
};

const resetFilter = () => {
  filterSource.value = '';
  filterOwner.value = '';
  filterDate.value = '';
  filterChannel.value = '';
  filterPlatform.value = '';
  filterCustomerType.value = '';
};
</script>

<style scoped>
.lead-list-page {
  min-height: 100vh;
  background-color: #f5f6f8; /* 浅灰背景，突出白色卡片 */
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
    'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.lead-list-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  text-align: center;
}
.lead-list-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.lead-list-filters {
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

.lead-list-content {
  flex: 1;
  padding: 12px 16px calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 24px);
  box-sizing: border-box;
}

.lead-list-section {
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

.lead-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.lead-card-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lead-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lead-name {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
}

.lead-status-tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  border: 1px solid #e0e0e0;
}

.lead-status-new {
  border-color: #4caf50;
  color: #2e7d32;
  background-color: rgba(76, 175, 80, 0.06);
}

.lead-status-following {
  border-color: #ff9800;
  color: #e65100;
  background-color: rgba(255, 152, 0, 0.08);
}

.lead-status-aboutToDrop {
  border-color: #f44336;
  color: #c62828;
  background-color: rgba(244, 67, 54, 0.08);
}

.lead-status-pendingAssign {
  border-color: #9c27b0;
  color: #6a1b9a;
  background-color: rgba(156, 39, 176, 0.08);
}

.lead-status-won {
  border-color: #4caf50;
  color: #2e7d32;
  background-color: rgba(76, 175, 80, 0.12);
}

.lead-status-lost {
  border-color: #bdbdbd;
  color: #757575;
  background-color: #f5f5f5;
}

.lead-card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #666666;
}

.lead-profile-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 2px;
}

.profile-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 999px;
  background-color: rgba(76, 175, 80, 0.08);
  color: #2e7d32;
}

.profile-tag-weak {
  background-color: #f2f4f7;
  color: #666666;
}

.profile-tag-outline {
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  color: #666666;
}

.lead-label {
  color: #6b7280;
}

.lead-value {
  color: #333333;
}

.lead-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #6b7280;
  border-top: 1px solid #f0f0f0;
  padding-top: 8px;
  margin-top: 2px;
}

.lead-meta-text {
  max-width: 40%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lead-meta-time {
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

.fab-button:active,
.filter-tab:active,
.icon-button:active {
  opacity: 0.85;
}

/* 筛选滑出层 */
.filter-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: flex-end;
}

.filter-drawer {
  width: 100%;
  max-width: 320px;
  height: 100%;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
}

.filter-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.filter-drawer-title {
  font-size: 17px;
  font-weight: 600;
  margin: 0;
  color: #333333;
}

.filter-drawer-close {
  width: 36px;
  height: 36px;
  padding: 0;
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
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
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-field-label {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
}

.filter-select {
  width: 100%;
  padding: 12px 14px;
  font-size: 14px;
  color: #333333;
  background-color: #ffffff;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 18px;
  padding-right: 40px;
}

.filter-select:focus {
  border-color: #4caf50;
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
  padding: 16px;
  border-top: 1px solid #f0f0f0;
  background-color: #ffffff;
  display: flex;
  gap: 12px;
}

.filter-reset-btn {
  flex: 1;
  height: 44px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  background-color: #ffffff;
  color: #666666;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

.filter-reset-btn:active {
  opacity: 0.9;
}

.filter-confirm-btn {
  flex: 1;
  height: 44px;
  border: none;
  border-radius: 8px;
  background-color: #4caf50;
  color: #ffffff;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
}

.filter-confirm-btn:active {
  opacity: 0.9;
}

/* 滑出动画 */
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.25s ease;
}

.drawer-enter-active .filter-drawer,
.drawer-leave-active .filter-drawer {
  transition: transform 0.25s ease;
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .filter-drawer {
  transform: translateX(100%);
}

.drawer-enter-to .filter-drawer,
.drawer-leave-from .filter-drawer {
  transform: translateX(0);
}

.drawer-leave-to .filter-drawer {
  transform: translateX(100%);
}
</style>
