<template>
  <div class="follow-record-list-page">
    <header class="follow-record-list-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="follow-record-list-title">跟进记录</h1>
      <span class="header-placeholder"></span>
    </header>

    <section class="follow-record-list-filters">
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
          :placeholder="activeTab === 'customer' ? '搜索客户、内容、操作人' : '搜索线索、内容、操作人'"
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
      </div>
    </section>

    <main class="follow-record-list-content">
      <section v-if="filteredList.length" class="follow-record-list-section">
        <article
          v-for="item in filteredList"
          :key="item.id"
          class="card follow-record-card"
          @click="goToDetail(item)"
        >
          <div class="follow-record-card-main">
            <div class="follow-record-card-title-row">
              <span class="follow-record-entity-name">{{ item.entityName }}</span>
              <span
                class="follow-record-type-tag"
                :class="item.type === 'visit' ? 'follow-record-type-visit' : 'follow-record-type-follow'"
              >
                {{ item.type === 'visit' ? '拜访' : '跟进' }}
              </span>
            </div>
            <div class="follow-record-card-row">
              <span class="follow-record-label">时间</span>
              <span class="follow-record-value">{{ item.time }}</span>
            </div>
            <div class="follow-record-card-row" v-if="item.method">
              <span class="follow-record-label">方式</span>
              <span class="follow-record-value">{{ item.method }}</span>
            </div>
            <div class="follow-record-card-row" v-if="item.content">
              <span class="follow-record-label">内容</span>
              <span class="follow-record-value follow-record-value-ellipsis">{{ contentSummary(item.content) }}</span>
            </div>
            <div class="follow-record-card-row" v-if="item.address">
              <span class="follow-record-label">地址</span>
              <span class="follow-record-value follow-record-value-ellipsis">{{ item.address }}</span>
            </div>
          </div>
          <div class="follow-record-card-meta">
            <span class="follow-record-meta-text">{{ item.creator || '-' }}</span>
          </div>
        </article>
      </section>
      <section v-else class="empty-state">
        <div class="empty-icon"></div>
        <p class="empty-title">暂无跟进记录</p>
        <p class="empty-subtitle">{{ activeTab === 'customer' ? '在客户详情中可新增跟进' : '在线索详情中可新建跟进' }}</p>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  getFollowByCustomerIdMap,
  buildAllCustomerFollowRecords,
  type CustomerFollowListItem,
} from '../data/customerFollowAppends';
import {
  getAppendsByLeadIdMap,
  buildAllLeadFollowRecords,
  type LeadFollowListItem,
} from '../data/leadDetailAppends';
import { getCustomerNameById, getLeadCompanyById } from '../data/entityLookup';

type TabValue = 'customer' | 'lead';

const route = useRoute();
const router = useRouter();

const tabs: { label: string; value: TabValue }[] = [
  { label: '客户跟进', value: 'customer' },
  { label: '线索跟进', value: 'lead' },
];

const activeTab = ref<TabValue>('customer');
const keyword = ref('');

// 初始化 Tab：支持 ?tab=customer 或 ?tab=lead
watch(
  () => route.query.tab as string | undefined,
  (q) => {
    if (q === 'customer' || q === 'lead') activeTab.value = q;
  },
  { immediate: true }
);

const customerMap = getFollowByCustomerIdMap();
const leadMap = getAppendsByLeadIdMap();

const customerRecords = computed(() => {
  const list = buildAllCustomerFollowRecords(customerMap).map((r) => ({
    ...r,
    entityName: getCustomerNameById(r.customerId),
    detailPath: `/customers/${r.customerId}`,
  }));
  return list;
});

const leadRecords = computed(() => {
  const list = buildAllLeadFollowRecords(leadMap).map((r) => ({
    ...r,
    entityName: getLeadCompanyById(r.leadId),
    detailPath: `/leads/${r.leadId}`,
  }));
  return list;
});

type FollowRecordRow = (CustomerFollowListItem | LeadFollowListItem) & {
  entityName: string;
  detailPath: string;
};

const filteredList = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  const list: FollowRecordRow[] =
    activeTab.value === 'customer' ? (customerRecords.value as FollowRecordRow[]) : (leadRecords.value as FollowRecordRow[]);
  if (!kw) return list;
  return list.filter(
    (item) =>
      item.entityName.toLowerCase().includes(kw) ||
      (item.content && item.content.toLowerCase().includes(kw)) ||
      (item.creator && item.creator.toLowerCase().includes(kw)) ||
      (item.method && item.method.toLowerCase().includes(kw))
  );
});

function contentSummary(content: string, maxLen = 30): string {
  if (!content) return '-';
  return content.length <= maxLen ? content : content.slice(0, maxLen) + '...';
}

function goBack() {
  router.back();
}

function goToDetail(item: FollowRecordRow) {
  router.push(item.detailPath);
}
</script>

<style scoped>
.follow-record-list-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.follow-record-list-header {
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

.follow-record-list-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.header-placeholder {
  width: 40px;
  flex-shrink: 0;
}

.follow-record-list-filters {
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

.follow-record-list-content {
  flex: 1;
  padding: 12px 16px calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 24px);
  box-sizing: border-box;
}

.follow-record-list-section {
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

.follow-record-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  cursor: pointer;
}

.follow-record-card-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.follow-record-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.follow-record-entity-name {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.follow-record-type-tag {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  flex-shrink: 0;
}

.follow-record-type-follow {
  background-color: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
}

.follow-record-type-visit {
  background-color: rgba(33, 150, 243, 0.12);
  color: #1976d2;
}

.follow-record-card-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
}

.follow-record-label {
  color: #999999;
  flex-shrink: 0;
  min-width: 40px;
}

.follow-record-value {
  color: #333333;
  flex: 1;
  min-width: 0;
}

.follow-record-value-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.follow-record-card-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-top: 4px;
  border-top: 1px solid #f5f5f5;
}

.follow-record-meta-text {
  font-size: 12px;
  color: #999999;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
}

.empty-icon {
  width: 80px;
  height: 80px;
  margin-bottom: 16px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23e0e0e0'%3E%3Cpath d='M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z'/%3E%3C/svg%3E") center/contain no-repeat;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: #666666;
  margin: 0 0 8px;
}

.empty-subtitle {
  font-size: 13px;
  color: #999999;
  margin: 0;
}
</style>
