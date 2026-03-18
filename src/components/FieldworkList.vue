<template>
  <div class="fieldwork-list-page">
    <header class="fieldwork-list-header">
      <h1 class="fieldwork-list-title">外勤列表</h1>
    </header>

    <section class="fieldwork-list-filters">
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
          placeholder="搜索客户、人员、沟通内容"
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

    <main class="fieldwork-list-content">
      <section v-if="filteredList.length" class="fieldwork-list-section">
        <article
          v-for="item in filteredList"
          :key="item.id"
          class="card fieldwork-card"
          @click="goToDetail(item.id)"
        >
          <div class="fieldwork-card-main">
            <div class="fieldwork-card-title-row">
              <span class="fieldwork-customer">{{ item.customerName || '未关联客户' }}</span>
              <span
                class="fieldwork-status-tag"
                :class="'fieldwork-status-' + statusClass(item.status)"
              >
                {{ item.status }}
              </span>
            </div>
            <div class="fieldwork-profile-tags">
              <span class="profile-tag profile-tag-type">{{ item.outType }}</span>
              <span class="profile-tag profile-tag-weak">{{ item.staffName }}</span>
            </div>
            <div class="fieldwork-card-row">
              <span class="fieldwork-label">时间</span>
              <span class="fieldwork-value">{{ formatTimeRange(item.startTime, item.endTime) }}</span>
            </div>
            <div class="fieldwork-card-row" v-if="item.checkInAddress">
              <span class="fieldwork-label">打卡地址</span>
              <span class="fieldwork-value fieldwork-value-ellipsis">{{ item.checkInAddress }}</span>
            </div>
            <div class="fieldwork-card-row" v-if="item.content">
              <span class="fieldwork-label">沟通内容</span>
              <span class="fieldwork-value fieldwork-value-ellipsis">{{ contentSummary(item.content) }}</span>
            </div>
          </div>
          <div class="fieldwork-card-meta">
            <span class="fieldwork-meta-text">{{ item.staffName }}</span>
            <span class="fieldwork-meta-time">{{ item.startTime }}</span>
          </div>
        </article>
      </section>

      <section v-else class="empty-state">
        <div class="empty-icon"></div>
        <p class="empty-title">暂无外勤记录</p>
        <p class="empty-subtitle">可以点击右下角按钮新增外勤</p>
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
              <label class="filter-field-label">状态</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterStatus }"
                  @click="filterStatus = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in fieldworkStatusOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterStatus === opt }"
                  @click="filterStatus = filterStatus === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">外出类型</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterOutType }"
                  @click="filterOutType = ''"
                >
                  全部
                </button>
                <button
                  v-for="opt in fieldworkOutTypeOptions"
                  :key="opt"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterOutType === opt }"
                  @click="filterOutType = filterOutType === opt ? '' : opt"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <div class="filter-field">
              <label class="filter-field-label">人员</label>
              <select v-model="filterStaff" class="filter-select">
                <option value="">全部</option>
                <option v-for="opt in staffOptions" :key="opt" :value="opt">{{ opt }}</option>
              </select>
            </div>
            <div class="filter-field filter-field-chips">
              <label class="filter-field-label">日期范围</label>
              <div class="filter-chips">
                <button
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': !filterDateRange }"
                  @click="filterDateRange = ''"
                >
                  全部
                </button>
                <button
                  v-for="item in dateRangeOptions"
                  :key="item.value"
                  type="button"
                  class="filter-chip"
                  :class="{ 'filter-chip-active': filterDateRange === item.value }"
                  @click="filterDateRange = filterDateRange === item.value ? '' : item.value"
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
  getFieldworkList,
  fieldworkStatusOptions,
  fieldworkOutTypeOptions,
  type FieldworkStatus,
  type FieldworkRecord,
} from '../data/fieldworkAppends';

const router = useRouter();

const tabs: { label: string; value: 'all' | FieldworkStatus }[] = [
  { label: '全部', value: 'all' },
  { label: '未复核', value: '未复核' },
  { label: '已复核', value: '已复核' },
  { label: '无效', value: '无效' },
];

const activeTab = ref<'all' | FieldworkStatus>('all');
const keyword = ref('');
const filterDrawerOpen = ref(false);
const filterStatus = ref<'' | FieldworkStatus>('');
const filterOutType = ref('');
const filterStaff = ref('');
const filterDateRange = ref('');

const dateRangeOptions: { value: string; label: string }[] = [
  { value: 'today', label: '今天' },
  { value: 'week', label: '本周' },
  { value: 'month', label: '本月' },
];

function statusClass(s: FieldworkStatus): string {
  const map: Record<FieldworkStatus, string> = {
    未复核: 'unreviewed',
    已复核: 'reviewed',
    无效: 'invalid',
  };
  return map[s] ?? 'default';
}

const list = computed(() => getFieldworkList());

const staffOptions = computed(() => {
  const set = new Set(list.value.map((r) => r.staffName).filter(Boolean));
  return Array.from(set).sort();
});

function getDateRangeForFilter(range: string): { start: string; end: string } | null {
  if (!range) return null;
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  const today = `${y}-${pad(m + 1)}-${pad(d)}`;
  if (range === 'today') return { start: today, end: today };
  const weekStart = new Date(now);
  weekStart.setDate(d - weekStart.getDay() + (weekStart.getDay() === 0 ? -6 : 1));
  const ws = `${weekStart.getFullYear()}-${pad(weekStart.getMonth() + 1)}-${pad(weekStart.getDate())}`;
  if (range === 'week') return { start: ws, end: today };
  const monthStart = `${y}-${pad(m + 1)}-01`;
  if (range === 'month') return { start: monthStart, end: today };
  return null;
}

function formatTimeRange(start: string, end?: string): string {
  if (!start) return '-';
  if (!end) return start;
  return start + ' ～ ' + end;
}

function contentSummary(content: string, maxLen = 20): string {
  if (!content) return '-';
  return content.length <= maxLen ? content : content.slice(0, maxLen) + '...';
}

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  const dateRange = getDateRangeForFilter(filterDateRange.value);
  const raw = list.value;
  return raw.filter((item) => {
    const matchTab = activeTab.value === 'all' ? true : item.status === activeTab.value;
    const matchKeyword = kw
      ? [item.customerName, item.staffName, item.content]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(kw))
      : true;
    const matchStatus = !filterStatus.value || item.status === filterStatus.value;
    const matchOutType = !filterOutType.value || item.outType === filterOutType.value;
    const matchStaff = !filterStaff.value || item.staffName === filterStaff.value;
    const startDate = item.startTime.slice(0, 10);
    const matchDate = !dateRange
      ? true
      : startDate >= dateRange.start && startDate <= dateRange.end;
    return matchTab && matchKeyword && matchStatus && matchOutType && matchStaff && matchDate;
  });
});

function goToDetail(id: string) {
  router.push(`/fieldwork/${id}`);
}

function goToAdd() {
  router.push('/fieldwork/new');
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
  filterStatus.value = '';
  filterOutType.value = '';
  filterStaff.value = '';
  filterDateRange.value = '';
}
</script>

<style scoped>
.fieldwork-list-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.fieldwork-list-header {
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  text-align: center;
}

.fieldwork-list-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.fieldwork-list-filters {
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

.icon-button-text {
  color: #999999;
  padding: 4px;
}

.icon-button-text .material-icons {
  font-size: 22px;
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

.fieldwork-list-content {
  flex: 1;
  padding: 12px 16px calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 24px);
  box-sizing: border-box;
}

.fieldwork-list-section {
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

.fieldwork-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.fieldwork-card-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.fieldwork-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.fieldwork-customer {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fieldwork-status-tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  flex-shrink: 0;
}

.fieldwork-status-unreviewed {
  border: 1px solid #ff9800;
  color: #e65100;
  background-color: rgba(255, 152, 0, 0.12);
}

.fieldwork-status-reviewed {
  border: 1px solid #4caf50;
  color: #2e7d32;
  background-color: rgba(76, 175, 80, 0.08);
}

.fieldwork-status-invalid {
  border: 1px solid #f44336;
  color: #c62828;
  background-color: rgba(244, 67, 54, 0.12);
}

.fieldwork-status-default {
  border: 1px solid #e0e0e0;
  color: #666666;
  background-color: #f5f5f5;
}

.fieldwork-profile-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 2px;
}

.profile-tag-type {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 999px;
  background-color: #fff;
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

.fieldwork-card-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #666666;
  gap: 8px;
}

.fieldwork-label {
  color: #999999;
  flex-shrink: 0;
}

.fieldwork-value {
  color: #333333;
  text-align: right;
  min-width: 0;
}

.fieldwork-value-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.fieldwork-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: #999999;
  border-top: 1px solid #f0f0f0;
  padding-top: 8px;
  margin-top: 2px;
}

.fieldwork-meta-text {
  max-width: 40%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fieldwork-meta-time {
  color: #b0b0b0;
}

.empty-state {
  height: calc(100vh - 200px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #999999;
}

.empty-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #f7f8fa, #eceff4);
  margin-bottom: 12px;
}

.empty-title {
  font-size: 15px;
  margin: 0 0 4px;
  color: #666666;
}

.empty-subtitle {
  font-size: 12px;
  margin: 0;
  color: #b0b0b0;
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
