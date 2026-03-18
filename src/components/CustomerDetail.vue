<template>
  <div class="customer-detail-page">
    <header class="customer-detail-header">
      <button
        v-if="pageConfig.showBackBtn !== false"
        type="button"
        class="back-button"
        aria-label="返回"
        @click="goBack"
      >
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="customer-detail-title">{{ pageConfig.pageTitle }}</h1>
      <div class="header-actions">
        <button v-if="pageConfig.showExportBtn" type="button" class="header-action-btn" @click="onExport">导出</button>
      </div>
    </header>

    <!-- 锚点页签 -->
    <div class="anchor-tabs-wrap">
      <div class="anchor-tabs">
        <button
          v-for="tab in anchorTabs"
          :key="tab.id"
          type="button"
          class="anchor-tab"
          :class="{ 'anchor-tab-active': activeAnchor === tab.id }"
          @click="scrollToSection(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <main class="customer-detail-content" ref="contentRef">
      <!-- 配置驱动的分组卡片 -->
      <section
        v-for="(group, gIndex) in config.dataGroups"
        :key="group.groupTitle"
        :ref="(el) => setGroupRef(el as HTMLElement | null, gIndex)"
        class="card section-card"
        :class="{ 'section-card-collapsed': group.collapsible && collapsedGroups[gIndex] }"
      >
        <div
          class="card-header card-header-collapsible"
          @click="group.collapsible ? toggleGroup(gIndex) : undefined"
        >
          <span class="card-title">
            <span v-if="group.groupIcon" class="material-icons card-title-icon">{{ group.groupIcon }}</span>
            {{ group.groupTitle }}
          </span>
          <button
            v-if="group.groupTitle === '客户联系人'"
            type="button"
            class="header-add-btn"
            @click.stop="goAddContact"
          >
            新增
          </button>
          <button
            v-if="group.groupTitle === '地址'"
            type="button"
            class="header-add-btn"
            @click.stop="goAddAddress"
          >
            新增
          </button>
          <span v-if="group.collapsible" class="material-icons collapse-icon">
            {{ collapsedGroups[gIndex] ? 'expand_more' : 'expand_less' }}
          </span>
        </div>
        <div v-show="!group.collapsible || !collapsedGroups[gIndex]" class="card-body">
          <!-- 客户画像：网格式布局（与线索详情一致） -->
          <div v-if="group.groupTitle === '客户画像'" class="profile-grid">
            <div v-for="field in group.fields" :key="field.key" class="profile-item">
              <span class="profile-label">{{ field.label }}</span>
              <span class="profile-value">
                <template v-if="field.type === 'tag' && Array.isArray(field.value)">
                  <span
                    v-for="(v, i) in (field.value as string[])"
                    :key="i"
                    class="profile-tag"
                    :class="tagClass(Array.isArray(field.tagType) ? field.tagType[i] : field.tagType)"
                  >{{ v }}</span>
                </template>
                <template v-else>{{ formatValue(field.value) }}</template>
              </span>
            </div>
          </div>
          <!-- 附件：网格缩略图（营业执照、身份证正反面、服务合同） -->
          <div v-else-if="group.groupTitle === '附件'" class="attachment-grid">
            <div v-for="field in group.fields" :key="field.key" class="attachment-cell">
              <div
                class="attachment-thumb"
                :class="{ 'attachment-thumb-uploaded': getFieldValue(group, field.key) }"
              >
                <img
                  v-if="isImageUrl(getFieldValue(group, field.key))"
                  :src="getFieldValue(group, field.key)"
                  :alt="field.label"
                  class="attachment-thumb-img"
                />
                <span v-else-if="getFieldValue(group, field.key)" class="material-icons attachment-thumb-icon">
                  {{ field.key === 'serviceContract' ? 'description' : field.key === 'businessLicense' ? 'description' : 'badge' }}
                </span>
                <span v-else class="material-icons attachment-thumb-empty">add_photo_alternate</span>
              </div>
              <span class="attachment-cell-label">{{ field.label }}</span>
            </div>
          </div>
          <!-- 服务人员：网格卡片，头像+角色+名称 -->
          <div v-else-if="group.groupTitle === '服务人员'" class="staff-grid">
            <div v-for="field in group.fields" :key="field.key" class="staff-card">
              <div class="staff-avatar">
                <span class="material-icons">person</span>
              </div>
              <span class="staff-role">{{ field.label }}</span>
              <span class="staff-name">{{ formatValue(field.value) }}</span>
            </div>
          </div>
          <!-- 客户联系人：参考图样式，姓名·职务突出，手机行带拨号图标 -->
          <div v-else-if="group.groupTitle === '客户联系人'" class="contact-block-wrap">
            <div
              v-for="(contact, idx) in customerContacts"
              :key="contact.id"
              class="contact-block"
              :class="{ 'contact-block-border': idx < customerContacts.length - 1 }"
            >
              <div class="contact-row">
                <span class="contact-name">{{ contact.name || '--' }}</span>
                <span v-if="contact.role" class="contact-role">· {{ contact.role }}</span>
                <span v-if="contact.isDecisionMaker" class="contact-decision-tag">决策人</span>
              </div>
              <div class="contact-detail contact-detail-phone" v-if="contact.phone">
                <span class="contact-detail-label">手机</span>
                <span class="contact-detail-value">
                  {{ contact.phone }}
                  <a :href="`tel:${contact.phone}`" class="contact-phone-btn" aria-label="拨打电话" @click.stop>
                    <span class="material-icons">phone</span>
                  </a>
                </span>
              </div>
              <div class="contact-detail" v-if="contact.email">
                <span class="contact-detail-label">邮箱</span>
                <span class="contact-detail-value">{{ contact.email }}</span>
              </div>
              <div class="contact-detail" v-if="contact.wechat">
                <span class="contact-detail-label">微信</span>
                <span class="contact-detail-value">{{ contact.wechat }}</span>
              </div>
            </div>
            <p v-if="!customerContacts.length" class="timeline-empty">暂无联系人</p>
          </div>
          <!-- 基础信息：签约+合同合并、客户标签下近30天下单量/最近下单日期、工商信息折叠 -->
          <div v-else-if="group.groupTitle === '基础信息'" class="card-body basic-info-body">
            <template v-for="(field, fIdx) in group.fields" :key="field.key">
              <div v-if="field.key === 'contractPeriod'" class="info-row info-row-skip" aria-hidden="true"></div>
              <div v-else-if="field.key === 'signStatus'" class="info-row">
                <span class="info-label">签约状态 · 合同期限</span>
                <span class="info-value">
                  <span class="info-tag" :class="tagClass(getBasicFieldTagType(group, 'signStatus'))">{{ getFieldValue(group, 'signStatus') }}</span>
                  <span v-if="getFieldValue(group, 'contractPeriod')" class="info-value-inline"> · {{ getFieldValue(group, 'contractPeriod') }}</span>
                </span>
              </div>
              <template v-else-if="field.key === 'customerTag'">
                <div class="info-row">
                  <span class="info-label">{{ field.label }}</span>
                  <span class="info-value">
                    <span class="info-tag" :class="tagClass(field.tagType)">{{ formatValue(field.value) }}</span>
                  </span>
                </div>
                <div class="info-row">
                  <span class="info-label">近30天下单量</span>
                  <span class="info-value">{{ getFieldValue(group, 'orderCount30d') || '103' }}<span v-if="getFieldValue(group, 'orderCount30d')" class="info-unit">票</span></span>
                </div>
                <div class="info-row">
                  <span class="info-label">最近下单日期</span>
                  <span class="info-value">{{ getFieldValue(group, 'lastOrderDate') || '2025-12-21' }}</span>
                </div>
              </template>
              <div v-else-if="isBasicBizKey(field.key)" class="info-row info-row-skip" aria-hidden="true"></div>
              <div v-else class="info-row">
                <span class="info-label">{{ field.label }}</span>
                <span class="info-value">
                  <template v-if="field.type === 'text'">{{ formatValue(field.value) }}</template>
                  <template v-else-if="field.type === 'date'">{{ formatValue(field.value) }}</template>
                  <span v-else-if="field.type === 'tag' && !Array.isArray(field.value)" class="info-tag" :class="tagClass(field.tagType)">{{ formatValue(field.value) }}</span>
                  <span v-else-if="field.type === 'tag' && Array.isArray(field.value)" class="info-tags">
                    <span v-for="(v, i) in (field.value as string[])" :key="i" class="info-tag" :class="tagClass(Array.isArray(field.tagType) ? field.tagType[i] : field.tagType)">{{ v }}</span>
                  </span>
                  <template v-else>{{ formatValue(field.value) }}</template>
                </span>
              </div>
            </template>
            <div class="biz-info-collapse">
              <div class="biz-info-header" @click="bizInfoCollapsed = !bizInfoCollapsed">
                <span class="biz-info-title">工商信息</span>
                <span class="material-icons biz-info-chevron">{{ bizInfoCollapsed ? 'expand_more' : 'expand_less' }}</span>
              </div>
              <div v-show="!bizInfoCollapsed" class="biz-info-body">
                <div class="info-row" v-for="key in basicBizKeys" :key="key">
                  <span class="info-label">{{ getBasicBizFieldLabel(key) }}</span>
                  <span class="info-value">{{ getFieldValue(group, key) || '--' }}</span>
                </div>
              </div>
            </div>
          </div>
          <!-- 地址：两行布局，首行联系人+电话，次行地址类型标签+详细地址 -->
          <div v-else-if="group.groupTitle === '地址'" class="address-card-wrap">
            <div
              v-for="address in customerAddresses"
              :key="address.id"
              class="address-card"
            >
              <div class="address-card-line1">
                <span class="address-contact">{{ address.addressContact || '--' }}<template v-if="address.addressContact && address.addressPhone">，</template></span>
                <span class="address-phone">{{ address.addressPhone || '--' }}</span>
                <a v-if="address.addressPhone" :href="`tel:${address.addressPhone}`" class="address-phone-link" aria-label="拨打电话" @click.stop>
                  <span class="material-icons">phone</span>
                </a>
              </div>
              <div class="address-card-line2">
                <span v-if="address.addressType" class="address-type-tag">{{ address.addressType }}</span>
                <span class="address-detail-text">{{ address.addressDetail || '--' }}</span>
              </div>
            </div>
            <p v-if="!customerAddresses.length" class="timeline-empty">暂无地址</p>
          </div>
          <!-- 物流产品、业务系统：仅表格，无左侧标识 -->
          <template v-else-if="isTableOnlyGroup(group)">
            <div
              v-for="field in group.fields"
              v-show="field.type === 'table' && field.tableColumns"
              :key="field.key"
              class="info-table-wrap table-only"
            >
              <table class="info-table">
                <thead>
                  <tr>
                    <th v-for="col in field.tableColumns" :key="col.key">{{ col.label }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, rIdx) in (field.value as Record<string, unknown>[])" :key="rIdx">
                    <td v-for="col in field.tableColumns" :key="col.key">{{ row[col.key] ?? '--' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
          <!-- 其他分组：信息行或表格 -->
          <template v-else>
            <div
              v-for="(field, fIdx) in group.fields"
              :key="field.key"
              class="info-row"
              :class="{ 'info-row-last': fIdx === group.fields.length - 1 }"
            >
              <span class="info-label">{{ field.label }}</span>
              <span class="info-value">
                <template v-if="field.type === 'text'">{{ formatValue(field.value) }}</template>
                <a v-else-if="field.type === 'link'" :href="String(field.value)" target="_blank" rel="noopener noreferrer" class="info-link">{{ formatValue(field.value) }}</a>
                <span v-else-if="field.type === 'phone'" class="info-phone">
                  {{ formatValue(field.value) }}
                  <a :href="`tel:${field.value}`" class="phone-link" aria-label="拨打电话" @click.stop>
                    <span class="material-icons">phone</span>
                  </a>
                </span>
                <template v-else-if="field.type === 'date'">{{ formatValue(field.value) }}</template>
                <span v-else-if="field.type === 'tag' && !Array.isArray(field.value)" class="info-tag" :class="tagClass(field.tagType)">
                  {{ formatValue(field.value) }}
                </span>
                <span v-else-if="field.type === 'tag' && Array.isArray(field.value)" class="info-tags">
                  <span
                    v-for="(v, i) in (field.value as string[])"
                    :key="i"
                    class="info-tag"
                    :class="tagClass(Array.isArray(field.tagType) ? field.tagType[i] : field.tagType)"
                  >
                    {{ v }}
                  </span>
                </span>
                <div v-else-if="field.type === 'table' && field.tableColumns" class="info-table-wrap">
                  <table class="info-table">
                    <thead>
                      <tr>
                        <th v-for="col in field.tableColumns" :key="col.key">{{ col.label }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(row, rIdx) in (field.value as Record<string, unknown>[])" :key="rIdx">
                        <td v-for="col in field.tableColumns" :key="col.key">{{ row[col.key] ?? '--' }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <template v-else>{{ formatValue(field.value) }}</template>
              </span>
            </div>
          </template>
        </div>
      </section>

      <section v-if="visibleOperateBtns.length" class="card section-card">
        <div class="card-header">
          <span class="card-title">快捷操作</span>
        </div>
        <div class="operate-btn-list">
          <button
            v-for="btn in visibleOperateBtns"
            :key="btn.action"
            type="button"
            class="operate-btn-item"
            :class="`operate-btn-${btn.type}`"
            @click="onOperate(btn)"
          >
            {{ btn.label }}
          </button>
        </div>
      </section>

      <!-- 跟进记录 / 操作记录（页签切换） -->
      <section
        ref="followRecordRef"
        class="card section-card card-timeline"
      >
        <div class="card-header card-header-tabs">
          <span class="card-title">跟进与操作</span>
          <div class="record-tabs">
            <button
              type="button"
              class="record-tab"
              :class="{ 'record-tab-active': recordSubTab === 'follow' }"
              @click="recordSubTab = 'follow'"
            >
              跟进记录
            </button>
            <button
              type="button"
              class="record-tab"
              :class="{ 'record-tab-active': recordSubTab === 'operate' }"
              @click="recordSubTab = 'operate'"
            >
              操作记录
            </button>
          </div>
          <router-link v-if="recordSubTab === 'follow'" to="/follows?tab=customer" class="follow-all-link">查看全部跟进</router-link>
        </div>
        <!-- 跟进记录：时间轴 -->
        <div v-show="recordSubTab === 'follow'" class="record-panel">
          <div class="timeline">
            <div
              v-for="(item, index) in followRecords"
              :key="item.id"
              class="timeline-item"
            >
              <div class="timeline-marker" :class="`timeline-marker-${item.type}`">
                <span class="material-icons">{{ item.type === 'visit' ? 'place' : 'record_voice_over' }}</span>
              </div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <span class="timeline-type-tag" :class="`timeline-type-${item.type}`">
                    {{ item.type === 'visit' ? '拜访' : '跟进' }}
                  </span>
                  <span v-if="item.method" class="timeline-method-tag">{{ item.method }}</span>
                  <span class="timeline-time">{{ item.time }}</span>
                </div>
                <p class="timeline-desc">{{ item.content }}</p>
                <p v-if="item.address" class="timeline-extra">地点：{{ item.address }}</p>
                <p v-if="item.operator" class="timeline-creator">{{ item.operator }}</p>
              </div>
              <div v-if="index < followRecords.length - 1" class="timeline-line"></div>
            </div>
          </div>
          <p v-if="!followRecords.length" class="timeline-empty">暂无跟进记录</p>
        </div>
        <!-- 操作记录：表格 -->
        <div v-show="recordSubTab === 'operate'" class="record-panel">
          <div v-if="operateRecord.length" class="info-table-wrap">
            <table class="info-table">
              <thead>
                <tr>
                  <th>操作类型</th>
                  <th>操作时间</th>
                  <th>操作人</th>
                  <th>操作内容</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, rIdx) in operateRecord" :key="rIdx">
                  <td>{{ row.operateType }}</td>
                  <td>{{ row.operateTime }}</td>
                  <td>{{ row.operator }}</td>
                  <td>{{ row.content }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="timeline-empty">暂无操作记录</p>
        </div>
      </section>
    </main>

    <!-- 底部操作栏：编辑、写跟进（通用按钮样式） -->
    <footer class="customer-detail-footer">
      <div class="detail-footer-inner">
        <button
          v-if="hasPermission('customer:edit')"
          type="button"
          class="primary-button detail-footer-primary"
          @click="onEdit"
        >
          <span class="material-icons">edit</span>
          <span>编辑</span>
        </button>
        <button
          v-if="hasPermission('customer:follow:view')"
          type="button"
          class="outline-button detail-footer-outline"
          @click="onWriteFollow"
        >
          <span class="material-icons">record_voice_over</span>
          <span>写跟进</span>
        </button>
      </div>
    </footer>

    <!-- 删除确认弹层 -->
    <Transition name="more-menu">
      <div v-show="showDeleteConfirm" class="more-menu-overlay" @click="showDeleteConfirm = false">
        <div class="confirm-dialog" @click.stop>
          <p class="confirm-text">{{ deleteConfirmText }}</p>
          <div class="confirm-actions">
            <button type="button" class="confirm-btn cancel" @click="showDeleteConfirm = false">取消</button>
            <button type="button" class="confirm-btn danger" @click="confirmDelete">确认删除</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, reactive, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  type CustomerDetailConfig,
  type DataField,
  type DataGroup,
  type OperateBtn,
  type OperateRecordRow,
} from '../data/customerDetailConfig';
import { getCustomerFollowRecords } from '../data/customerFollowAppends';
import {
  getCustomerAddresses,
  getCustomerContacts,
  getCustomerDetailConfigById,
} from '../data/customerAppends';
import { hasPermission } from '../data/permissions';
import { deleteCustomerById } from '../data/crmStore';

const route = useRoute();
const router = useRouter();

const customerId = computed(() => String(route.params.id ?? '1'));
const config = reactive<CustomerDetailConfig>(getCustomerDetailConfigById(customerId.value));
watch(
  customerId,
  (id) => {
    Object.assign(config, getCustomerDetailConfigById(id));
  },
  { immediate: true }
);
const pageConfig = computed(() => config.pageConfig);

/** 锚点页签：各分组 + 跟进记录 */
const anchorTabs = computed(() => {
  const tabs = config.dataGroups.map((g, i) => ({
    id: `group-${i}`,
    label: g.groupTitle,
    index: i,
  }));
  tabs.push({ id: 'follow-record', label: '跟进记录', index: -1 });
  return tabs;
});

const contentRef = ref<HTMLElement | null>(null);
const followRecordRef = ref<HTMLElement | null>(null);
const groupRefs = ref<(HTMLElement | null)[]>([]);
const activeAnchor = ref(anchorTabs.value[0]?.id ?? 'group-0');
const collapsedGroups = reactive<Record<number, boolean>>({});
const bizInfoCollapsed = ref(true);
const recordSubTab = ref<'follow' | 'operate'>('follow');

const basicBizKeys = ['legalPerson', 'legalPersonIdCard', 'creditCode', 'registerAddress'] as const;
const basicBizFieldLabels: Record<string, string> = {
  legalPerson: '法人代表',
  legalPersonIdCard: '法人身份证',
  creditCode: '社会信用代码',
  registerAddress: '注册地址',
};
const operateRecord = computed<OperateRecordRow[]>(() => config.operateRecord ?? []);
const showDeleteConfirm = ref(false);
const deleteConfirmText = ref('');
const pendingDeleteAction = ref<OperateBtn | null>(null);
const visibleOperateBtns = computed(() =>
  (pageConfig.value.operateBtns ?? []).filter((btn) => hasPermission(btn.permission))
);
const customerContacts = computed(() => getCustomerContacts(customerId.value));
const customerAddresses = computed(() => getCustomerAddresses(customerId.value));

function setGroupRef(el: HTMLElement | null, index: number) {
  groupRefs.value[index] = el;
}

function formatValue(val: DataField['value']): string {
  if (val == null) return '--';
  if (typeof val === 'string') return val || '--';
  if (Array.isArray(val) && val.every((v) => typeof v === 'string')) return (val as string[]).join('、');
  return '--';
}

function getFieldValue(group: DataGroup, key: string): string {
  const field = group.fields.find((f) => f.key === key);
  if (!field) return '';
  const v = field.value;
  if (v == null || v === '') return '';
  if (typeof v === 'string') return v;
  return '--';
}

/** 仅含一个表格字段的分组（物流产品、业务系统），不显示左侧标识 */
function isTableOnlyGroup(group: DataGroup): boolean {
  return group.fields.length === 1 && group.fields[0].type === 'table';
}

function isImageUrl(value: string): boolean {
  if (!value) return false;
  return value.startsWith('data:') || value.startsWith('http://') || value.startsWith('https://');
}

function isBasicBizKey(key: string): boolean {
  return basicBizKeys.includes(key as (typeof basicBizKeys)[number]);
}

function getBasicBizFieldLabel(key: string): string {
  return basicBizFieldLabels[key] ?? key;
}

function getBasicFieldTagType(group: DataGroup, key: string): string | undefined {
  const field = group.fields.find((f) => f.key === key);
  return field && field.type === 'tag' ? (Array.isArray(field.tagType) ? field.tagType[0] : field.tagType) : undefined;
}

function onEdit() {
  const id = route.params.id as string;
  if (id) router.push(`/customers/${id}/edit`);
}

function onWriteFollow() {
  const id = route.params.id as string;
  if (id) router.push(`/customers/${id}/follow`);
}

function tagClass(tagType?: string | string[]): string {
  const t = Array.isArray(tagType) ? tagType[0] : tagType;
  if (!t) return 'info-tag-default';
  return `info-tag-${t}`;
}

function toggleGroup(index: number) {
  collapsedGroups[index] = !collapsedGroups[index];
}

function scrollToSection(id: string) {
  activeAnchor.value = id;
  const idx = anchorTabs.value.findIndex((t) => t.id === id);
  if (idx < 0) return;
  const sections = [...groupRefs.value, followRecordRef.value].filter(Boolean) as HTMLElement[];
  sections[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function onScroll() {
  const content = contentRef.value;
  if (!content) return;
  const sections = [...groupRefs.value, followRecordRef.value].filter(Boolean) as HTMLElement[];
  const scrollTop = content.scrollTop;
  const viewportMid = scrollTop + content.clientHeight / 3;
  for (let i = sections.length - 1; i >= 0; i--) {
    const el = sections[i];
    const top = el.offsetTop;
    if (top <= viewportMid) {
      activeAnchor.value = anchorTabs.value[i]?.id ?? `group-${i}`;
      break;
    }
  }
}

function goBack() {
  router.push('/customers');
}

function goAddContact() {
  const id = route.params.id as string;
  if (id) router.push(`/customers/${id}/contacts/new`);
}

function goAddAddress() {
  const id = route.params.id as string;
  if (id) router.push(`/customers/${id}/addresses/new`);
}

function onExport() {
  const payload = {
    customerId: customerId.value,
    exportedAt: new Date().toISOString(),
    pageConfig: pageConfig.value,
    dataGroups: config.dataGroups,
    contacts: customerContacts.value,
    addresses: customerAddresses.value,
    followRecords: followRecords.value,
    operateRecord: operateRecord.value,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `customer-${customerId.value}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function onOperate(btn: OperateBtn) {
  if (btn.action === 'deleteCustomer' && btn.confirm) {
    deleteConfirmText.value = btn.confirmText ?? '确认删除吗？';
    pendingDeleteAction.value = btn;
    showDeleteConfirm.value = true;
    return;
  }
  if (btn.action === 'editCustomer') {
    const id = route.params.id as string;
    if (id) router.push(`/customers/${id}/edit`);
    return;
  }
  if (btn.action === 'viewFollowRecord') {
    scrollToSection('follow-record');
    return;
  }
  if (btn.action === 'viewOrderData') {
    router.push('/contracts');
    return;
  }
}

function confirmDelete() {
  if (customerId.value) {
    deleteCustomerById(customerId.value);
  }
  showDeleteConfirm.value = false;
  pendingDeleteAction.value = null;
  router.push('/customers');
}

function toTimestamp(value: string): number {
  if (!value) return 0;
  const normalized = value.replace(/\./g, '-').replace(/\//g, '-').replace('T', ' ');
  const ts = Date.parse(normalized);
  return Number.isNaN(ts) ? 0 : ts;
}

/** 跟进记录（时间轴） */
interface FollowRecordItem {
  id: string;
  type: 'follow' | 'visit';
  method?: string;
  time: string;
  content: string;
  address?: string;
  operator?: string;
}

const followRecordsMock: FollowRecordItem[] = [
  {
    id: '1',
    type: 'follow',
    method: '电话',
    time: '2025-03-16 10:30',
    content: '沟通本月发货计划，客户确认增加中美线货量。',
    operator: '张三三',
  },
  {
    id: '2',
    type: 'visit',
    method: '上门',
    time: '2025-03-10 14:00',
    content: '拜访客户仓库，了解仓储与发货流程。',
    address: '深圳市宝安区福永街道',
    operator: '张三三',
  },
  {
    id: '3',
    type: 'follow',
    method: '微信',
    time: '2025-03-05 09:00',
    content: '确认合同续签事宜，客户已盖章。',
    operator: '李四',
  },
];

const followRecords = computed<FollowRecordItem[]>(() => {
  const customerId = route.params.id as string;
  if (!customerId) return followRecordsMock;
  const appended = getCustomerFollowRecords(customerId);
  const fromFollow: FollowRecordItem[] = appended.followUps.map((r) => ({
    id: r.id,
    type: 'follow' as const,
    method: r.method,
    time: r.time,
    content: r.content,
    operator: r.creator,
  }));
  const fromVisit: FollowRecordItem[] = appended.visits.map((r) => ({
    id: r.id,
    type: 'visit' as const,
    method: r.method,
    time: r.time,
    content: r.content,
    address: r.address,
    operator: r.creator,
  }));
  const merged = [...followRecordsMock, ...fromFollow, ...fromVisit];
  merged.sort((a, b) => toTimestamp(b.time) - toTimestamp(a.time));
  return merged;
});

onMounted(() => {
  contentRef.value?.addEventListener('scroll', onScroll, { passive: true });
});

onUnmounted(() => {
  contentRef.value?.removeEventListener('scroll', onScroll);
});
</script>

<style scoped>
.customer-detail-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.customer-detail-header {
  flex-shrink: 0;
  padding: 12px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  display: flex;
  align-items: center;
  gap: 8px;
}

.back-button {
  padding: 4px;
  border: none;
  background: transparent;
  color: #333333;
  cursor: pointer;
}

.back-button .material-icons {
  font-size: 24px;
}

.customer-detail-title {
  flex: 1;
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-actions {
  min-width: 40px;
  display: flex;
  justify-content: flex-end;
}

.header-action-btn {
  border: 1px solid #4caf50;
  color: #2e7d32;
  background: #ffffff;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
}

.header-action-btn:active {
  opacity: 0.85;
}

/* 锚点页签 */
.anchor-tabs-wrap {
  flex-shrink: 0;
  padding: 10px 16px;
  background-color: #ffffff;
  border-bottom: 1px solid #eeeeee;
  overflow-x: auto;
}

.anchor-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: nowrap;
  min-width: max-content;
}

.anchor-tab {
  flex-shrink: 0;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid #e8e8e8;
  background-color: #fafafa;
  font-size: 13px;
  color: #666666;
  cursor: pointer;
}

.anchor-tab-active {
  border-color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  color: #2e7d32;
}

/* 内容区 */
.customer-detail-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px calc(24px + 72px);
  box-sizing: border-box;
  -webkit-overflow-scrolling: touch;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
  padding: 14px 16px;
  margin-bottom: 12px;
}

.section-card:last-of-type {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header-collapsible {
  cursor: pointer;
  user-select: none;
}

.card-title {
  flex: 1;
  min-width: 0;
  font-size: 15px;
  font-weight: 600;
  color: #333333;
  display: flex;
  align-items: center;
  gap: 6px;
}

.card-title-icon {
  font-size: 18px;
  color: #666666;
}

.collapse-icon {
  font-size: 22px;
  color: #999999;
}

.header-add-btn {
  flex-shrink: 0;
  padding: 4px 12px;
  margin-right: 4px;
  font-size: 13px;
  color: #4caf50;
  background: rgba(76, 175, 80, 0.1);
  border: 1px solid #4caf50;
  border-radius: 6px;
  cursor: pointer;
}

.header-add-btn:active {
  opacity: 0.85;
}

.card-body {
  padding-top: 4px;
}

/* 客户画像：网格式（与线索详情一致） */
.profile-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
}

.profile-item {
  flex: 1 1 calc(50% - 8px);
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-label {
  font-size: 12px;
  color: #999999;
}

.profile-value {
  font-size: 14px;
  color: #333333;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.profile-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

/* 服务人员：网格卡片 头像+角色+名称 */
.staff-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.staff-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 8px;
  background-color: #fafafa;
  border-radius: 10px;
  border: 1px solid #f0f0f0;
}

.staff-avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background-color: #e8e8e8;
  color: #999999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.staff-avatar .material-icons {
  font-size: 24px;
}

.staff-role {
  font-size: 11px;
  color: #999999;
}

.staff-name {
  font-size: 14px;
  font-weight: 500;
  color: #333333;
  text-align: center;
  word-break: break-all;
}

/* 客户联系人：参考图样式，白底卡片、姓名·职务突出、手机行带绿色拨号 */
.contact-block-wrap {
  padding-top: 0;
}

.contact-block {
  padding: 4px 0 8px;
}

.contact-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 2px 6px;
  margin-bottom: 12px;
}

.contact-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
}

.contact-role {
  font-size: 14px;
  font-weight: 400;
  color: #666666;
}

.contact-decision-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 999px;
  background: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
  font-size: 11px;
}

.contact-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  padding: 6px 0;
  font-size: 14px;
  border-bottom: 1px solid #f5f5f5;
}

.contact-detail:last-child {
  border-bottom: none;
}

.contact-detail-label {
  color: #999999;
  font-size: 14px;
  flex-shrink: 0;
  margin-right: 12px;
}

.contact-detail-value {
  color: #333333;
  font-weight: 500;
  text-align: right;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.contact-detail-phone .contact-detail-value {
  font-weight: 500;
  color: #1a1a1a;
}

.contact-phone-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #4caf50;
  background-color: rgba(76, 175, 80, 0.1);
  text-decoration: none;
  flex-shrink: 0;
}

.contact-phone-btn .material-icons {
  font-size: 18px;
}

.info-value-inline {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.phone-inline-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  text-decoration: none;
}

.phone-inline-link .material-icons {
  font-size: 18px;
}

/* 提货地址信息：两行布局，参考图（首行联系人+电话，次行类型标签+详细地址） */
.address-card-wrap {
  padding-top: 0;
}

.address-card {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.address-card:last-child {
  border-bottom: none;
}

.address-card-line1 {
  font-size: 14px;
  color: #333333;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.address-contact,
.address-phone {
  color: #333333;
}

.address-phone-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  text-decoration: none;
  flex-shrink: 0;
}

.address-phone-link .material-icons {
  font-size: 18px;
}

.address-card-line2 {
  font-size: 13px;
  color: #333333;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  line-height: 1.5;
}

.address-type-tag {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #e57373;
  color: #c62828;
  background-color: #fff;
  font-size: 12px;
}

.address-detail-text {
  flex: 1;
  min-width: 0;
  word-break: break-all;
  color: #333333;
}

/* 物流产品/业务系统：仅表格无左侧标识 */
.table-only {
  margin-top: 0;
}

/* 附件：网格式缩略图，一行四格，缩略图缩小 */
.attachment-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.attachment-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.attachment-thumb {
  width: 100%;
  aspect-ratio: 4/3;
  max-height: 56px;
  border-radius: 6px;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.attachment-thumb-uploaded {
  background-color: #e8f5e9;
  border: 1px solid rgba(76, 175, 80, 0.3);
}

.attachment-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.attachment-thumb-icon {
  font-size: 22px;
  color: #4caf50;
}

.attachment-thumb-empty {
  font-size: 20px;
  color: #bdbdbd;
}

.attachment-cell-label {
  font-size: 11px;
  color: #666666;
  text-align: center;
}

/* 跟进/操作记录 页签 */
.card-header-tabs {
  flex-wrap: wrap;
  gap: 12px;
}

.record-tabs {
  display: flex;
  gap: 4px;
}

.record-tab {
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #e8e8e8;
  background-color: #fafafa;
  font-size: 13px;
  color: #666666;
  cursor: pointer;
}

.record-tab-active {
  border-color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  color: #2e7d32;
}

.follow-all-link {
  flex-shrink: 0;
  font-size: 13px;
  color: #4caf50;
  text-decoration: none;
}

.follow-all-link:active {
  opacity: 0.8;
}

.record-panel {
  margin-top: 0;
}

.info-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid #f5f5f5;
  gap: 12px;
}

.info-row-last {
  border-bottom: none;
}

.info-row-skip {
  display: none;
}

.info-unit {
  font-size: 12px;
  color: #999999;
  margin-left: 2px;
}

/* 基础信息 - 工商信息折叠 */
.basic-info-body {
  padding-top: 4px;
}

.biz-info-collapse {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.biz-info-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  cursor: pointer;
  user-select: none;
  color: #666666;
  font-size: 14px;
}

.biz-info-title {
  font-weight: 500;
  color: #333333;
}

.biz-info-chevron {
  font-size: 22px;
  color: #999999;
}

.biz-info-body .info-row {
  padding: 6px 0;
}

.info-label {
  color: #999999;
  flex-shrink: 0;
  min-width: 90px;
}

.info-value {
  color: #333333;
  text-align: right;
  word-break: break-all;
  flex: 1;
  min-width: 0;
}

.info-link {
  color: #4caf50;
  text-decoration: none;
}

.info-phone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.phone-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 999px;
  color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  text-decoration: none;
}

.phone-link .material-icons {
  font-size: 18px;
}

.info-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}

.info-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.info-tag-default,
.info-tag-info {
  background-color: rgba(33, 150, 243, 0.1);
  color: #1565c0;
}

.info-tag-success {
  background-color: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
}

.info-tag-warning {
  background-color: rgba(255, 152, 0, 0.12);
  color: #e65100;
}

.info-tag-danger {
  background-color: rgba(244, 67, 54, 0.12);
  color: #c62828;
}

.info-tag-primary {
  background-color: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
}

.info-table-wrap {
  width: 100%;
  overflow-x: auto;
  margin-top: 4px;
}

.info-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

.info-table th,
.info-table td {
  padding: 8px 10px;
  text-align: left;
  border: 1px solid #eeeeee;
}

.info-table th {
  background-color: #fafafa;
  color: #666666;
  font-weight: 500;
}

.info-table td {
  color: #333333;
}

/* 时间轴 */
.card-timeline .card-body {
  padding-top: 0;
}

.timeline {
  position: relative;
}

.timeline-item {
  position: relative;
  padding-left: 40px;
  padding-bottom: 16px;
}

.timeline-marker {
  position: absolute;
  left: 0;
  top: 2px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.timeline-marker-follow {
  background-color: #4caf50;
}

.timeline-marker-visit {
  background-color: #2196f3;
}

.timeline-marker .material-icons {
  font-size: 18px;
}

.timeline-line {
  position: absolute;
  left: 15px;
  top: 36px;
  bottom: 0;
  width: 2px;
  background-color: #e8e8e8;
}

.timeline-content {
  margin-top: 0;
}

.timeline-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.timeline-type-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
}

.timeline-type-follow {
  background-color: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
}

.timeline-type-visit {
  background-color: rgba(33, 150, 243, 0.12);
  color: #1565c0;
}

.timeline-method-tag {
  font-size: 11px;
  color: #666666;
  padding: 2px 6px;
  border-radius: 4px;
  background: #f0f0f0;
}

.timeline-time {
  font-size: 12px;
  color: #999999;
  margin-left: auto;
}

.timeline-desc {
  font-size: 14px;
  color: #333333;
  margin: 0 0 4px;
  line-height: 1.5;
}

.timeline-extra,
.timeline-creator {
  font-size: 12px;
  color: #999999;
  margin: 0;
}

.timeline-empty {
  font-size: 14px;
  color: #999999;
  text-align: center;
  padding: 24px 0;
  margin: 0;
}

.operate-btn-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 0 16px 16px;
}

.operate-btn-item {
  border-radius: 8px;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #d9d9d9;
  background: #ffffff;
  font-size: 13px;
  cursor: pointer;
}

.operate-btn-primary {
  border-color: #4caf50;
  background: #4caf50;
  color: #ffffff;
}

.operate-btn-default {
  border-color: #d9d9d9;
  color: #333333;
}

.operate-btn-danger {
  border-color: #ef5350;
  color: #ef5350;
}

.operate-btn-item:active {
  opacity: 0.88;
}

/* 底部操作栏 */
.customer-detail-footer {
  flex-shrink: 0;
  padding: 12px 16px;
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
}

.detail-footer-inner {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-footer-primary {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.detail-footer-primary .material-icons {
  font-size: 20px;
}

.detail-footer-outline {
  height: 44px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.detail-footer-outline .material-icons {
  font-size: 20px;
}

/* 更多菜单（保留删除确认弹层用） */
.more-menu-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: rgba(0, 0, 0, 0.4);
}

.more-menu {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  min-width: 160px;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  padding: 8px 0;
  overflow: hidden;
}

.more-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px 16px;
  border: none;
  background: transparent;
  font-size: 14px;
  color: #333333;
  text-align: left;
  cursor: pointer;
}

.more-menu-item .material-icons {
  font-size: 20px;
  color: #666666;
}

.more-menu-item-primary .material-icons {
  color: #4caf50;
}

.more-menu-item-danger {
  color: #d32f2f;
}

.more-menu-item-danger .material-icons {
  color: #d32f2f;
}

.more-menu-item:active {
  background-color: #f5f5f5;
}

/* 确认弹层 */
.confirm-dialog {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 86%;
  max-width: 320px;
  background-color: #ffffff;
  border-radius: 12px;
  padding: 20px 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.confirm-text {
  font-size: 15px;
  color: #333333;
  margin: 0 0 20px;
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.confirm-btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

.confirm-btn.cancel {
  background-color: #f5f5f5;
  color: #666666;
}

.confirm-btn.danger {
  background-color: #f44336;
  color: #ffffff;
}

.more-menu-enter-active,
.more-menu-leave-active {
  transition: opacity 0.2s ease;
}

.more-menu-enter-from,
.more-menu-leave-to {
  opacity: 0;
}
</style>
