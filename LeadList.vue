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
        <input
          v-model="keyword"
          type="search"
          class="search-input"
          placeholder="搜索姓名、公司或手机号"
        />
        <button
          v-if="keyword"
          type="button"
          class="icon-button"
          @click="keyword = ''"
        >
          <span class="icon delete-icon"></span>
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
      </section>
    </main>

    <!-- 右下角浮动新增按钮 -->
    <button type="button" class="fab-button">
      <span class="fab-icon">+</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

type LeadStatus = 'new' | 'following' | 'won' | 'lost';

interface LeadItem {
  id: number | string;
  name: string;
  mobile: string;
  company: string;
  source: string;
  status: LeadStatus;
  owner: string;
  updatedAt: string;
}

const tabs = [
  { label: '全部', value: 'all' },
  { label: '新线索', value: 'new' },
  { label: '跟进中', value: 'following' },
  { label: '已成交', value: 'won' },
];

const activeTab = ref<'all' | LeadStatus>('all');
const keyword = ref('');

const statusTextMap: Record<LeadStatus, string> = {
  new: '新线索',
  following: '跟进中',
  won: '已成交',
  lost: '已关闭',
};

const leads = reactive<LeadItem[]>([
  {
    id: 1,
    name: '张三',
    mobile: '138****1234',
    company: '杭州星云科技有限公司',
    source: '官网注册',
    status: 'new',
    owner: '王销售',
    updatedAt: '今天 10:23',
  },
  {
    id: 2,
    name: '李四',
    mobile: '186****5678',
    company: '上海蓝图信息',
    source: '线下活动',
    status: 'following',
    owner: '李客户',
    updatedAt: '昨天 18:01',
  },
  {
    id: 3,
    name: '王五',
    mobile: '139****9999',
    company: '北京云程科技',
    source: '渠道分配',
    status: 'won',
    owner: '陈销售',
    updatedAt: '3 天前',
  },
]);

const filteredLeads = computed(() => {
  const kw = keyword.value.trim();
  return leads.filter((item) => {
    const matchStatus =
      activeTab.value === 'all' ? true : item.status === activeTab.value;

    const matchKeyword = kw
      ? [item.name, item.company, item.mobile]
          .filter(Boolean)
          .some((field) => field.includes(kw))
      : true;

    return matchStatus && matchKeyword;
  });
});
</script>

<style scoped>
.lead-list-page {
  min-height: 100vh;
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
    'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.lead-list-header {
  padding: 12px 16px;
  border-bottom: 1px solid #f2f2f2;
  text-align: center;
}
.lead-list-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
}

.lead-list-filters {
  padding: 12px 16px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
}

.filter-tab {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #f0f0f0;
  background-color: #ffffff;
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
  gap: 8px;
  padding: 6px 12px;
  background-color: #f7f8fa;
  border-radius: 999px;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #333333;
}

.search-input::placeholder {
  color: #bfbfbf;
}

.lead-list-content {
  flex: 1;
  padding: 12px 16px 80px;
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
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  padding: 10px 14px;
}

.lead-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lead-card-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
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

.lead-status-won {
  border-color: #2196f3;
  color: #1565c0;
  background-color: rgba(33, 150, 243, 0.08);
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

.lead-label {
  color: #999999;
}

.lead-value {
  color: #333333;
}

.lead-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: #999999;
  border-top: 0.5px solid #f2f2f2;
  padding-top: 6px;
}

.lead-meta-text {
  max-width: 40%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.lead-meta-time {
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
  color: #b0b0b0;
}

.fab-button {
  position: fixed;
  right: 16px;
  bottom: 24px;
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
</style>

