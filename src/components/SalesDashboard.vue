<template>
  <div class="sales-dashboard-page">
    <header class="sales-dashboard-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="sales-dashboard-title">销售看板</h1>
      <span class="header-placeholder"></span>
    </header>

    <section class="dashboard-filters">
      <div class="dashboard-filter-row">
        <label class="dashboard-filter-label">部门</label>
        <select v-model="filterDepartment" class="dashboard-filter-select">
          <option value="">全部</option>
          <option v-for="d in departmentOptions" :key="d" :value="d">{{ d }}</option>
        </select>
      </div>
      <div class="dashboard-filter-row">
        <label class="dashboard-filter-label">人员</label>
        <select v-model="filterPerson" class="dashboard-filter-select">
          <option value="">全部</option>
          <option v-for="p in personOptions" :key="p" :value="p">{{ p }}</option>
        </select>
      </div>
    </section>

    <main class="sales-dashboard-content">
      <div class="dashboard-kpi-row">
        <div class="dashboard-kpi-card">
          <span class="dashboard-kpi-value">{{ leadStats.total }}</span>
          <span class="dashboard-kpi-label">线索总数</span>
        </div>
        <div class="dashboard-kpi-card">
          <span class="dashboard-kpi-value">{{ customerStats.total }}</span>
          <span class="dashboard-kpi-label">客户总数</span>
        </div>
        <div class="dashboard-kpi-card">
          <span class="dashboard-kpi-value">{{ contractStats.total }}</span>
          <span class="dashboard-kpi-label">签约总数</span>
        </div>
        <div class="dashboard-kpi-card">
          <span class="dashboard-kpi-value">{{ fieldworkStats.total }}</span>
          <span class="dashboard-kpi-label">外勤总数</span>
        </div>
      </div>

      <!-- 线索转化 -->
      <section class="card dashboard-card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">线索转化</span>
          <span class="dashboard-badge">{{ conversionRateText }}</span>
        </div>
        <div class="card-body dashboard-card-body">
          <v-chart class="dashboard-chart" :option="leadChartOption" autoresize />
        </div>
      </section>

      <!-- 客户与签约统计 -->
      <section class="card dashboard-card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">客户与签约</span>
        </div>
        <div class="card-body dashboard-card-body dashboard-two-charts">
          <div class="dashboard-chart-wrap">
            <div class="dashboard-chart-label">客户分布</div>
            <v-chart class="dashboard-chart dashboard-chart-small" :option="customerChartOption" autoresize />
          </div>
          <div class="dashboard-chart-wrap">
            <div class="dashboard-chart-label">签约状态</div>
            <v-chart class="dashboard-chart dashboard-chart-small" :option="contractChartOption" autoresize />
          </div>
        </div>
      </section>

      <!-- 外勤统计 -->
      <section class="card dashboard-card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">外勤统计</span>
          <span class="dashboard-badge">共 {{ fieldworkStats.total }} 条</span>
        </div>
        <div class="card-body dashboard-card-body">
          <div class="dashboard-chart-label">按状态</div>
          <v-chart class="dashboard-chart dashboard-chart-bar" :option="fieldworkStatusChartOption" autoresize />
          <div class="dashboard-chart-label">按类型</div>
          <v-chart class="dashboard-chart dashboard-chart-bar" :option="fieldworkTypeChartOption" autoresize />
        </div>
      </section>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { use } from 'echarts/core';
import { CanvasRenderer } from 'echarts/renderers';
import { PieChart, BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
import VChart from 'vue-echarts';
import {
  getLeadStats,
  getCustomerStats,
  getContractStats,
  getFieldworkStats,
  getDepartmentOptions,
  getPersonOptions,
  type DashboardFilters,
} from '../data/salesDashboard';

use([CanvasRenderer, PieChart, BarChart, GridComponent, TooltipComponent, LegendComponent]);

const router = useRouter();

const filterDepartment = ref('');
const filterPerson = ref('');
const departmentOptions = getDepartmentOptions();
const personOptions = getPersonOptions();

const filters = computed<DashboardFilters>(() => ({
  department: filterDepartment.value || undefined,
  person: filterPerson.value || undefined,
}));

const leadStats = computed(() => getLeadStats(filters.value));
const customerStats = computed(() => getCustomerStats(filters.value));
const contractStats = computed(() => getContractStats(filters.value));
const fieldworkStats = computed(() => getFieldworkStats(filters.value));

const conversionRateText = computed(() => {
  const s = leadStats.value;
  if (s.total === 0 || (s.conversionRate === 0 && s.won === 0)) return '暂无转化';
  return `转化率 ${s.conversionRate}%`;
});

const leadChartOption = computed(() => {
  const s = leadStats.value;
  const data = [
    { value: s.new, name: '新线索', itemStyle: { color: '#4caf50' } },
    { value: s.following, name: '跟进中', itemStyle: { color: '#2196f3' } },
    { value: s.aboutToDrop, name: '即将掉公', itemStyle: { color: '#ff9800' } },
    { value: s.pendingAssign, name: '待分配', itemStyle: { color: '#9e9e9e' } },
    { value: s.won, name: '已成交', itemStyle: { color: '#2e7d32' } },
    { value: s.lost, name: '已关闭', itemStyle: { color: '#757575' } },
  ].filter((d) => d.value > 0);
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { bottom: 0, left: 'center', type: 'scroll' },
    series: [
      {
        type: 'pie',
        radius: ['42%', '70%'],
        center: ['50%', '42%'],
        avoidLabelOverlap: false,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{c}' },
        data: data.length ? data : [{ value: 0, name: '暂无数据', itemStyle: { color: '#e0e0e0' } }],
      },
    ],
  };
});

const customerChartOption = computed(() => {
  const s = customerStats.value;
  const data = [
    { value: s.cooperating, name: '合作中', itemStyle: { color: '#4caf50' } },
    { value: s.noOrder, name: '未下单', itemStyle: { color: '#ff9800' } },
  ].filter((d) => d.value > 0);
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '72%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{c}' },
        data: data.length ? data : [{ value: 0, name: '暂无', itemStyle: { color: '#e0e0e0' } }],
      },
    ],
  };
});

const contractChartOption = computed(() => {
  const s = contractStats.value;
  const data = [
    { value: s.draft, name: '草稿中', itemStyle: { color: '#9e9e9e' } },
    { value: s.pendingApproval, name: '待审批', itemStyle: { color: '#2196f3' } },
    { value: s.rejected, name: '审批驳回', itemStyle: { color: '#f44336' } },
    { value: s.pendingSign, name: '待签署', itemStyle: { color: '#ff9800' } },
    { value: s.signing, name: '签署中', itemStyle: { color: '#03a9f4' } },
    { value: s.signed, name: '已签署', itemStyle: { color: '#4caf50' } },
  ].filter((d) => d.value > 0);
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '72%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{c}' },
        data: data.length ? data : [{ value: 0, name: '暂无', itemStyle: { color: '#e0e0e0' } }],
      },
    ],
  };
});

const fieldworkStatusChartOption = computed(() => {
  const s = fieldworkStats.value.byStatus;
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: '12%', right: '8%', top: 8, bottom: 24, containLabel: true },
    xAxis: { type: 'category', data: ['未复核', '已复核', '无效'], axisLabel: { fontSize: 11 } },
    yAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 11 } },
    series: [
      {
        type: 'bar',
        data: [
          { value: s['未复核'], itemStyle: { color: '#ff9800' } },
          { value: s['已复核'], itemStyle: { color: '#4caf50' } },
          { value: s['无效'], itemStyle: { color: '#9e9e9e' } },
        ],
        barWidth: '50%',
      },
    ],
  };
});

const fieldworkTypeChartOption = computed(() => {
  const s = fieldworkStats.value.byOutType;
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: '12%', right: '8%', top: 8, bottom: 24, containLabel: true },
    xAxis: {
      type: 'category',
      data: ['客户拜访', '展会', '出差', '应酬', '其他'],
      axisLabel: { fontSize: 11 },
    },
    yAxis: { type: 'value', minInterval: 1, axisLabel: { fontSize: 11 } },
    series: [
      {
        type: 'bar',
        data: [
          { value: s['客户拜访'], itemStyle: { color: '#2563eb' } },
          { value: s['展会'], itemStyle: { color: '#7c3aed' } },
          { value: s['出差'], itemStyle: { color: '#0ea5e9' } },
          { value: s['应酬'], itemStyle: { color: '#f59e0b' } },
          { value: s['其他'], itemStyle: { color: '#64748b' } },
        ],
        barWidth: '50%',
      },
    ],
  };
});

function goBack() {
  router.back();
}
</script>

<style scoped>
.sales-dashboard-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.sales-dashboard-header {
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

.sales-dashboard-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.header-placeholder {
  width: 40px;
  flex-shrink: 0;
}

.dashboard-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
}

.dashboard-filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.dashboard-filter-label {
  font-size: 13px;
  color: #666666;
  flex-shrink: 0;
}

.dashboard-filter-select {
  flex: 1;
  min-width: 100px;
  max-width: 140px;
  padding: 8px 12px;
  font-size: 14px;
  color: #333333;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background-color: #ffffff;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='%23999'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  padding-right: 28px;
}

.sales-dashboard-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
}

.dashboard-kpi-row {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.dashboard-kpi-card {
  flex: 1;
  min-width: 72px;
  padding: 12px 10px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.dashboard-kpi-value {
  font-size: 20px;
  font-weight: 700;
  color: #4caf50;
  line-height: 1.2;
}

.dashboard-kpi-label {
  font-size: 11px;
  color: #999999;
  text-align: center;
}

.dashboard-card {
  margin-bottom: 16px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
}

.card-header-with-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.card-title-bar {
  width: 4px;
  height: 16px;
  background-color: #4caf50;
  border-radius: 2px;
  margin-right: 4px;
  flex-shrink: 0;
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.dashboard-badge {
  font-size: 12px;
  color: #4caf50;
  font-weight: 500;
}

.dashboard-card-body {
  padding: 12px 16px 16px;
}

.dashboard-chart {
  width: 100%;
  height: 240px;
}

.dashboard-chart-small {
  height: 200px;
}

.dashboard-chart-bar {
  height: 160px;
}

.dashboard-chart-label {
  font-size: 12px;
  color: #999999;
  margin-bottom: 4px;
}

.dashboard-chart-label + .dashboard-chart {
  margin-bottom: 12px;
}

.dashboard-two-charts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.dashboard-chart-wrap {
  min-width: 0;
}

.dashboard-chart-wrap .dashboard-chart-label {
  margin-bottom: 4px;
}
</style>
