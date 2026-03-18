<template>
  <div class="lead-detail-page">
    <header class="lead-detail-header">
      <button type="button" class="back-button" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="lead-detail-title">线索详情</h1>
      <span class="header-placeholder"></span>
    </header>

    <main class="lead-detail-content" v-if="lead">
      
      
      <!-- 基本信息 -->
      <section class="card">
        <div class="card-header">
          <span class="card-title">基本信息</span>
          <span class="lead-status-tag" :class="`lead-status-${lead.status}`">
            {{ statusTextMap[lead.status] }}
          </span>
        </div>
        <div class="info-row" v-if="lead.category">
          <span class="info-label">分类</span>
          <span class="info-value">{{ lead.category }}</span>
        </div>
        <div class="info-row" v-if="lead.level">
          <span class="info-label">级别</span>
          <span class="info-value">{{ lead.level }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">公司名称</span>
          <span class="info-value info-value-with-icon">
            {{ lead.company || '-' }}
            <span
              class="verified-icon"
              :class="lead.verified ? 'verified-icon-done' : 'verified-icon-pending'"
              :title="lead.verified ? '已实名' : '未实名'"
              aria-label="实名状态"
            >
              <span class="material-icons">{{ lead.verified ? 'verified' : 'info' }}</span>
            </span>
          </span>
        </div>
        <div class="info-row" v-if="lead.addressDisplay">
          <span class="info-label">客户地址</span>
          <span class="info-value">{{ lead.addressDisplay }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">线索来源</span>
          <span class="info-value">{{ lead.source || '-' }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">负责人</span>
          <span class="info-value">{{ lead.owner || '-' }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">更新时间</span>
          <span class="info-value">{{ lead.updatedAt }}</span>
        </div>
      </section>

      <!-- 客户核心画像（与新增页业务需求字段一一对应） -->
      <section class="card card-profile">
        <div class="card-header">
          <span class="card-title">客户核心画像</span>
        </div>
        <div class="profile-grid">
          <div class="profile-item">
            <span class="profile-label">客户行业</span>
            <span class="profile-value">{{ lead.profile?.industry || '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">主营渠道</span>
            <span class="profile-value">{{ lead.profile?.mainChannel || '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">主营平台</span>
            <span class="profile-value">{{ lead.profile?.mainPlatform || '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">产品类型</span>
            <span class="profile-value">{{ lead.profile?.productType || '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">预估货量</span>
            <span class="profile-value">{{ lead.profile?.estimatedVolume != null && lead.profile?.estimatedVolume !== '' ? lead.profile.estimatedVolume + (lead.profile.volumeUnit || '票') : '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">货物标签</span>
            <span class="profile-value">{{ lead.profile?.cargoTags || '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">发货频率</span>
            <span class="profile-value">{{ lead.profile?.shippingFrequency || '-' }}</span>
          </div>
          <div class="profile-item">
            <span class="profile-label">客户性质</span>
            <span class="profile-value">{{ lead.profile?.customerType || '-' }}</span>
          </div>
        </div>
      </section>

      <!-- 附件（网格式缩略图） -->
      <section class="card card-attachments">
        <div class="card-header">
          <span class="card-title">附件</span>
        </div>
        <div class="attachment-grid">
          <div class="attachment-cell">
            <div
              class="attachment-thumb"
              :class="{ 'attachment-thumb-uploaded': lead.attachments?.businessLicense }"
            >
              <img
                v-if="isImageUrl(lead.attachments?.businessLicense)"
                :src="lead.attachments!.businessLicense"
                alt="营业执照"
                class="attachment-thumb-img"
              />
              <span v-else-if="lead.attachments?.businessLicense" class="material-icons attachment-thumb-icon">description</span>
              <span v-else class="material-icons attachment-thumb-empty">add_photo_alternate</span>
            </div>
            <span class="attachment-cell-label">营业执照</span>
          </div>
          <div class="attachment-cell">
            <div
              class="attachment-thumb"
              :class="{ 'attachment-thumb-uploaded': lead.attachments?.idFront }"
            >
              <img
                v-if="isImageUrl(lead.attachments?.idFront)"
                :src="lead.attachments!.idFront"
                alt="身份证正面"
                class="attachment-thumb-img"
              />
              <span v-else-if="lead.attachments?.idFront" class="material-icons attachment-thumb-icon">badge</span>
              <span v-else class="material-icons attachment-thumb-empty">add_photo_alternate</span>
            </div>
            <span class="attachment-cell-label">身份证正面</span>
          </div>
          <div class="attachment-cell">
            <div
              class="attachment-thumb"
              :class="{ 'attachment-thumb-uploaded': lead.attachments?.idBack }"
            >
              <img
                v-if="isImageUrl(lead.attachments?.idBack)"
                :src="lead.attachments!.idBack"
                alt="身份证反面"
                class="attachment-thumb-img"
              />
              <span v-else-if="lead.attachments?.idBack" class="material-icons attachment-thumb-icon">badge</span>
              <span v-else class="material-icons attachment-thumb-empty">add_photo_alternate</span>
            </div>
            <span class="attachment-cell-label">身份证反面</span>
          </div>
        </div>
      </section>

      <!-- 联系人（多个，可拨打电话） -->
      <section class="card card-contacts">
        <div class="card-header card-header-with-action">
          <span class="card-title">联系人</span>
          <button type="button" class="card-action-link" @click="onAddContact">
            新增
          </button>
        </div>
        <div
          v-for="(contact, index) in lead.contacts"
          :key="index"
          class="contact-block"
          :class="{ 'contact-block-border': index < lead.contacts.length - 1 }"
        >
          <div class="contact-row">
            <span class="contact-name">
              {{ contact.name }}
              <span v-if="contact.role" class="contact-role"> · {{ contact.role }}</span>
              <span v-if="contact.isDecisionMaker" class="contact-decision-tag">决策人</span>
            </span>
          </div>
          <div class="contact-detail" v-if="contact.phone">
            <span class="info-label">手机</span>
            <span class="info-value info-value-inline">
              {{ contact.phone }}
              <a
                :href="`tel:${contact.phone}`"
                class="phone-inline-link"
                aria-label="拨打电话"
                @click.stop
              >
                <span class="material-icons">phone</span>
              </a>
            </span>
          </div>
          <div class="contact-detail" v-if="contact.email">
            <span class="info-label">邮箱</span>
            <span class="info-value">{{ contact.email }}</span>
          </div>
          <div class="contact-detail" v-if="contact.wechat">
            <span class="info-label">微信</span>
            <span class="info-value">{{ contact.wechat }}</span>
          </div>
        </div>
      </section>

      <!-- 跟进记录 & 拜访记录（时间轴） -->
      <section class="card card-timeline">
        <div class="card-header card-header-with-link">
          <span class="card-title">跟进与拜访记录</span>
          <router-link to="/follows?tab=lead" class="follow-all-link">查看全部跟进</router-link>
        </div>
        <div class="timeline">
          <div
            v-for="(item, index) in timelineItems"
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
              <div v-if="item.attachments?.length" class="timeline-attachments">
                <a
                  v-for="(att, aIdx) in item.attachments"
                  :key="aIdx"
                  :href="att.dataUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="timeline-attachment-link"
                >
                  <img v-if="att.type.startsWith('image/')" :src="att.dataUrl" :alt="att.name" class="timeline-attachment-thumb" />
                  <span v-else class="timeline-attachment-file">{{ att.name }}</span>
                </a>
              </div>
              <p v-if="item.creator" class="timeline-creator">{{ item.creator }}</p>
            </div>
            <div v-if="index < timelineItems.length - 1" class="timeline-line"></div>
          </div>
        </div>
        <p v-if="!timelineItems.length" class="timeline-empty">暂无跟进或拜访记录</p>
      </section>

      <!-- 底部操作栏 -->
      <footer class="lead-detail-footer">
        <div class="detail-footer-inner">
          <button type="button" class="detail-btn detail-btn-more" @click="toggleMoreMenu">
            <span class="material-icons">more_horiz</span>
            <span class="detail-btn-text">更多</span>
          </button>
          <button type="button" class="detail-btn detail-btn-outline" @click="onSign">
            <span class="material-icons">description</span>
            <span class="detail-btn-text">签约</span>
          </button>
          <button type="button" class="detail-btn detail-btn-primary" @click="onFollow">
            <span class="material-icons">record_voice_over</span>
            <span class="detail-btn-text">跟进</span>
          </button>
        </div>
        <Transition name="more-menu">
          <div v-show="showMoreMenu" class="more-menu-overlay" @click="showMoreMenu = false">
            <div class="more-menu" @click.stop>
              <button type="button" class="more-menu-item" @click="onEdit(); showMoreMenu = false">
                <span class="material-icons">edit</span>
                <span>编辑</span>
              </button>
              <button type="button" class="more-menu-item" @click="onChangeStatus(); showMoreMenu = false">
                <span class="material-icons">swap_horiz</span>
                <span>改状态</span>
              </button>
              <button type="button" class="more-menu-item" @click="onVerifyIdentity(); showMoreMenu = false">
                <span class="material-icons">badge</span>
                <span>实名认证</span>
              </button>
            </div>
          </div>
        </Transition>
      </footer>
    </main>

    <main class="lead-detail-content" v-else>
      <div class="detail-empty">
        <span class="material-icons detail-empty-icon">info</span>
        <p>未找到该线索</p>
        <button type="button" class="outline-button" @click="goBack">返回列表</button>
      </div>
    </main>

    <Transition name="more-menu">
      <div v-show="showStatusModal" class="more-menu-overlay" @click="showStatusModal = false">
        <div class="status-modal" @click.stop>
          <h3 class="status-modal-title">修改线索状态</h3>
          <div class="status-modal-options">
            <label v-for="opt in editableStatusOptions" :key="opt.value" class="status-option">
              <input v-model="selectedStatus" type="radio" :value="opt.value" />
              <span>{{ opt.label }}</span>
            </label>
          </div>
          <div class="status-modal-actions">
            <button type="button" class="outline-button status-modal-btn" @click="showStatusModal = false">取消</button>
            <button type="button" class="primary-button status-modal-btn" @click="confirmStatusChange">保存</button>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="more-menu">
      <div v-show="showVerifyModal" class="more-menu-overlay" @click="showVerifyModal = false">
        <div class="status-modal" @click.stop>
          <h3 class="status-modal-title">实名认证材料</h3>
          <div class="verify-check-list">
            <label class="verify-check-item">
              <input v-model="verifyForm.businessLicense" type="checkbox" />
              <span>营业执照</span>
            </label>
            <label class="verify-check-item">
              <input v-model="verifyForm.idFront" type="checkbox" />
              <span>身份证正面</span>
            </label>
            <label class="verify-check-item">
              <input v-model="verifyForm.idBack" type="checkbox" />
              <span>身份证反面</span>
            </label>
          </div>
          <div class="status-modal-actions">
            <button type="button" class="outline-button status-modal-btn" @click="showVerifyModal = false">取消</button>
            <button type="button" class="primary-button status-modal-btn" @click="confirmVerifyIdentity">保存</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getAppends } from '../data/leadDetailAppends';
import {
  getLeadById,
  updateLeadIdentity,
  updateLeadStatus,
  type LeadStatus,
} from '../data/crmStore';

interface TimelineItem {
  id: string;
  type: 'follow' | 'visit';
  content: string;
  time: string;
  address?: string;
  creator?: string;
  method?: string;
  attachments?: { name: string; dataUrl: string; type: string }[];
}

const statusTextMap: Record<LeadStatus, string> = {
  new: '新线索',
  following: '跟进中',
  aboutToDrop: '即将掉公',
  pendingAssign: '待分配',
  won: '已成交',
  lost: '已关闭',
};

const editableStatusOptions: { label: string; value: LeadStatus }[] = [
  { label: '新线索', value: 'new' },
  { label: '跟进中', value: 'following' },
  { label: '已成交', value: 'won' },
  { label: '已关闭', value: 'lost' },
];

const route = useRoute();
const router = useRouter();
const routeId = computed(() => String(route.params.id ?? ''));

const showMoreMenu = ref(false);
const showStatusModal = ref(false);
const selectedStatus = ref<LeadStatus>('new');
const showVerifyModal = ref(false);
const verifyForm = reactive({
  businessLicense: false,
  idFront: false,
  idBack: false,
});

const leadBase = computed(() => {
  if (!routeId.value) return null;
  return getLeadById(routeId.value) ?? null;
});

const lead = computed(() => {
  const base = leadBase.value;
  if (!base) return null;
  const appends = getAppends(routeId.value);
  return {
    ...base,
    followUps: [...base.followUps, ...appends.followUps],
    visits: [...base.visits, ...appends.visits],
    contacts: [
      ...base.contacts,
      ...appends.contacts.map((item) => ({
        name: item.name,
        role: item.role,
        phone: item.phone,
        email: item.email,
        wechat: item.wechat,
        isDecisionMaker: item.isDecisionMaker,
      })),
    ],
  };
});

function toggleMoreMenu() {
  showMoreMenu.value = !showMoreMenu.value;
}

function onEdit() {
  if (!routeId.value) return;
  router.push(`/leads/${routeId.value}/edit`);
}

function onChangeStatus() {
  if (!lead.value) return;
  selectedStatus.value = lead.value.status;
  showStatusModal.value = true;
}

function confirmStatusChange() {
  if (!routeId.value) return;
  updateLeadStatus(routeId.value, selectedStatus.value);
  showStatusModal.value = false;
}

function onVerifyIdentity() {
  if (!lead.value) return;
  verifyForm.businessLicense = Boolean(lead.value.attachments?.businessLicense);
  verifyForm.idFront = Boolean(lead.value.attachments?.idFront);
  verifyForm.idBack = Boolean(lead.value.attachments?.idBack);
  showVerifyModal.value = true;
}

function confirmVerifyIdentity() {
  if (!routeId.value || !lead.value) return;
  const prev = lead.value.attachments ?? {};
  const attachments = {
    businessLicense: verifyForm.businessLicense ? prev.businessLicense || 'mock_business_license' : undefined,
    idFront: verifyForm.idFront ? prev.idFront || 'mock_id_front' : undefined,
    idBack: verifyForm.idBack ? prev.idBack || 'mock_id_back' : undefined,
  };
  updateLeadIdentity(routeId.value, {
    verified: Boolean(attachments.businessLicense && attachments.idFront && attachments.idBack),
    attachments,
  });
  showVerifyModal.value = false;
}

function isImageUrl(value?: string): boolean {
  if (!value) return false;
  return value.startsWith('data:') || value.startsWith('http://') || value.startsWith('https://');
}

function onSign() {
  if (!routeId.value) return;
  router.push(`/leads/${routeId.value}/contract/new`);
}

function onFollow() {
  if (!routeId.value) return;
  router.push({ name: 'LeadFollow', params: { id: routeId.value } });
}

function onAddContact() {
  if (!routeId.value) return;
  router.push({ name: 'AddContact', params: { id: routeId.value } });
}

function toTimestamp(value: string): number {
  if (!value) return 0;
  const normalized = value.replace(/\./g, '-').replace(/\//g, '-').replace('T', ' ');
  const ts = Date.parse(normalized);
  return Number.isNaN(ts) ? 0 : ts;
}

const timelineItems = computed<TimelineItem[]>(() => {
  if (!lead.value) return [];
  const list: TimelineItem[] = [
    ...lead.value.followUps.map((item) => ({ ...item, type: 'follow' as const })),
    ...lead.value.visits.map((item) => ({ ...item, type: 'visit' as const })),
  ];
  list.sort((a, b) => toTimestamp(b.time) - toTimestamp(a.time));
  return list;
});

function goBack() {
  router.back();
}
</script>

<style scoped>
.lead-detail-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto',
    'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.lead-detail-header {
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

.lead-detail-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #333333;
}

.header-placeholder {
  width: 40px;
}

.lead-detail-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-sizing: border-box;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.04);
  padding: 14px 16px;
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

.card-title {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
}

.card-header-with-action {
  margin-bottom: 12px;
}

.card-action-link {
  font-size: 14px;
  color: #4caf50;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-weight: 500;
}

.card-action-link:active {
  opacity: 0.8;
}

.card-header-with-link {
  margin-bottom: 12px;
}

.follow-all-link {
  font-size: 13px;
  color: #4caf50;
  text-decoration: none;
  font-weight: 500;
}

.follow-all-link:active {
  opacity: 0.8;
}

/* 客户核心画像（网格展示，与新增页业务需求字段对应） */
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
}

/* 基本信息 */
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
  border-color: #2196f3;
  color: #1565c0;
  background-color: rgba(33, 150, 243, 0.08);
}

.lead-status-lost {
  border-color: #bdbdbd;
  color: #757575;
  background-color: #f5f5f5;
}

.info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  border-bottom: 1px solid #f5f5f5;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: #999999;
  flex-shrink: 0;
  margin-right: 12px;
}

.info-value {
  color: #333333;
  text-align: right;
  word-break: break-all;
}

.info-value-with-icon {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.verified-icon {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.verified-icon .material-icons {
  font-size: 18px;
}

.verified-icon-done {
  color: #4caf50;
}

.verified-icon-pending {
  color: #999999;
}

/* 附件卡片（网格式缩略图） */
.attachment-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.attachment-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.attachment-thumb {
  width: 100%;
  aspect-ratio: 4/3;
  max-height: 100px;
  border-radius: 8px;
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
  font-size: 32px;
  color: #4caf50;
}

.attachment-thumb-empty {
  font-size: 28px;
  color: #bdbdbd;
}

.attachment-cell-label {
  font-size: 12px;
  color: #666666;
  text-align: center;
}

/* 联系人 */
.contact-block {
  padding: 12px 0;
}

.contact-block-border {
  border-bottom: 1px solid #f0f0f0;
}

.contact-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.contact-name {
  font-size: 15px;
  font-weight: 600;
  color: #333333;
}

.contact-role {
  font-size: 13px;
  font-weight: 400;
  color: #999999;
}

.contact-decision-tag {
  margin-left: 6px;
  font-size: 11px;
  color: #4caf50;
  background: rgba(76, 175, 80, 0.12);
  padding: 1px 6px;
  border-radius: 4px;
}

.contact-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #666666;
  padding: 2px 0;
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

/* 时间轴 */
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

.timeline-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 8px 0 4px;
}

.timeline-attachment-link {
  display: block;
  width: 56px;
  height: 56px;
  border-radius: 6px;
  overflow: hidden;
  background: #f5f5f5;
}

.timeline-attachment-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.timeline-attachment-file {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 10px;
  color: #666666;
  padding: 4px;
  word-break: break-all;
  text-align: center;
}

.timeline-empty {
  font-size: 14px;
  color: #999999;
  text-align: center;
  padding: 24px 0;
  margin: 0;
}

/* 空状态 */
.detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  color: #999999;
}

.detail-empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
  color: #9ca3af;
}

.detail-empty p {
  margin: 0 0 16px;
  font-size: 15px;
}

.outline-button {
  padding: 10px 20px;
  border-radius: 8px;
  border: 1px solid #4caf50;
  background-color: #ffffff;
  color: #4caf50;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

.outline-button:active {
  opacity: 0.9;
}

/* 底部操作栏 */
.lead-detail-footer {
  position: relative;
  padding: 12px 16px 16px;
  padding-bottom: calc(16px + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);
}

.detail-footer-inner {
  display: flex;
  align-items: center;
  gap: 10px;
}

.detail-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 44px;
  padding: 0 14px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  cursor: pointer;
}

.detail-btn .material-icons {
  font-size: 20px;
}

.detail-btn-text {
  margin-left: 2px;
}

.detail-btn-more {
  flex: 0 0 auto;
  min-width: 72px;
  background-color: #f5f5f5;
  color: #666666;
}

.detail-btn-outline {
  flex: 1;
  border: 1px solid #4caf50;
  background-color: #ffffff;
  color: #4caf50;
}

.detail-btn-primary {
  flex: 1;
  background-color: #4caf50;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
}

.detail-btn:active {
  opacity: 0.88;
}

/* 更多菜单 */
.more-menu-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  background-color: rgba(0, 0, 0, 0.4);
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.more-menu {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  min-width: 140px;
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

.more-menu-item:active {
  background-color: #f5f5f5;
}

.more-menu-enter-active,
.more-menu-leave-active {
  transition: opacity 0.2s ease;
}

.more-menu-enter-from,
.more-menu-leave-to {
  opacity: 0;
}

.status-modal {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(360px, calc(100vw - 32px));
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  box-sizing: border-box;
}

.status-modal-title {
  margin: 0 0 12px;
  font-size: 16px;
  color: #333333;
}

.status-modal-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.status-option {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #333333;
}

.status-modal-actions {
  display: flex;
  gap: 8px;
}

.status-modal-btn {
  flex: 1;
  height: 40px;
}

.verify-check-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.verify-check-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}
</style>
