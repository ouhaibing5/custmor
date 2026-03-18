<template>
  <div class="fieldwork-detail-page">
    <header class="fieldwork-detail-header">
      <button type="button" class="back-btn" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="fieldwork-detail-title">外勤详情</h1>
    </header>

    <main v-if="record" class="fieldwork-detail-content" :class="{ 'has-footer': record.status === '未复核' }">
      <section class="card">
        <div class="card-header card-header-with-bar card-header-with-status">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">基本信息</span>
          <span class="status-tag" :class="'status-tag-' + statusClass(record.status)">
            {{ record.status }}
          </span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="info-label">人员</span>
            <span class="info-value">{{ record.staffName || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">外出类型</span>
            <span class="info-value">{{ record.outType || '--' }}</span>
          </div>
          <div v-if="record.status === '无效' && record.invalidReason" class="info-row">
            <span class="info-label">无效原因</span>
            <span class="info-value">{{ record.invalidReason }}</span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">关联客户</span>
        </div>
        <div class="card-body">
          <div class="info-row info-row-link">
            <span class="info-label">客户</span>
            <span class="info-value">
              <router-link v-if="record.customerId" :to="`/customers/${record.customerId}`" class="info-link">{{ record.customerName || '--' }}</router-link>
              <span v-else>{{ record.customerName || '--' }}</span>
            </span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">时间与地点</span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="info-label">开始时间</span>
            <span class="info-value">{{ record.startTime || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">结束时间</span>
            <span class="info-value">{{ record.endTime || '--' }}</span>
          </div>
          <div class="info-row info-row-address">
            <span class="info-label">打卡地址</span>
            <span class="info-value info-value-with-icon">
              <span>{{ record.checkInAddress || '--' }}</span>
              <button
                v-if="record.checkInAddress || (record.images && record.images.length)"
                type="button"
                class="icon-btn-map"
                aria-label="查看打卡位置与图片"
                @click="openLocationModal"
              >
                <span class="material-icons">map</span>
              </button>
            </span>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">沟通内容</span>
        </div>
        <div class="card-body">
          <p class="content-text">{{ record.content || '--' }}</p>
        </div>
      </section>

      <section v-if="record.images?.length" class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">图片</span>
        </div>
        <div class="card-body">
          <div class="image-grid">
            <div v-for="(img, idx) in record.images" :key="idx" class="image-cell">
              <img v-if="img.type.startsWith('image/')" :src="img.dataUrl" :alt="img.name" class="image-thumb" @click="previewImage(img.dataUrl)" />
              <div v-else class="image-file">
                <span class="material-icons">description</span>
                <span>{{ img.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="card card-operate-record">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">操作记录</span>
        </div>
        <div class="card-body">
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

      <!-- 无效原因弹层 -->
      <Transition name="sheet">
        <div v-show="showInvalidReasonModal" class="modal-overlay modal-overlay-sheet" @click.self="showInvalidReasonModal = false">
          <div class="modal-panel modal-panel-sheet invalid-reason-modal" @click.stop>
            <div class="sheet-handle" aria-hidden="true"></div>
            <div class="modal-header">
              <h2 class="modal-title">无效原因</h2>
              <button type="button" class="modal-close" aria-label="关闭" @click="showInvalidReasonModal = false">
                <span class="material-icons">close</span>
              </button>
            </div>
            <div class="modal-body">
              <label class="invalid-reason-label">请填写无效原因（必填）</label>
              <textarea
                v-model="invalidReasonText"
                class="invalid-reason-textarea"
                rows="3"
                placeholder="请输入无效原因"
              ></textarea>
              <p v-if="invalidReasonError" class="invalid-reason-error">{{ invalidReasonError }}</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="detail-btn detail-btn-outline" @click="showInvalidReasonModal = false">取消</button>
              <button type="button" class="detail-btn detail-btn-primary" @click="confirmInvalid">确定</button>
            </div>
          </div>
        </div>
      </Transition>

      <footer v-if="record.status === '未复核'" class="fieldwork-detail-footer">
        <div class="detail-footer-inner detail-footer-review">
          <button type="button" class="detail-btn detail-btn-primary" @click="onReviewValid">
            <span class="material-icons">check_circle</span>
            <span class="detail-btn-text">有效→已复核</span>
          </button>
          <button type="button" class="detail-btn detail-btn-outline" @click="openInvalidReasonModal">
            <span class="material-icons">cancel</span>
            <span class="detail-btn-text">无效</span>
          </button>
        </div>
      </footer>
    </main>

    <template v-else>
      <!-- 打卡位置与图片弹层（与下方 main 同属 v-else 分支） -->
      <Transition name="modal">
        <div v-show="showLocationModal" class="modal-overlay" @click="showLocationModal = false">
          <div class="modal-panel location-modal" @click.stop>
            <div class="modal-header">
              <h2 class="modal-title">打卡位置与图片</h2>
              <button type="button" class="modal-close" aria-label="关闭" @click="showLocationModal = false">
                <span class="material-icons">close</span>
              </button>
            </div>
            <div class="modal-body" v-if="recordForModal">
              <div v-if="recordForModal.checkInAddress" class="modal-section">
                <div class="modal-section-title">打卡位置</div>
                <p class="modal-address-text">{{ recordForModal.checkInAddress }}</p>
                <a
                  :href="mapSearchUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="modal-map-link"
                >
                  <span class="material-icons">map</span>
                  <span>在地图中查看</span>
                </a>
              </div>
              <div v-if="recordForModal.images && recordForModal.images.length" class="modal-section">
                <div class="modal-section-title">图片信息</div>
                <div class="modal-image-grid">
                  <div v-for="(img, idx) in recordForModal.images" :key="idx" class="modal-image-cell">
                    <img
                      v-if="img.type.startsWith('image/')"
                      :src="img.dataUrl"
                      :alt="img.name"
                      class="modal-image-thumb"
                      @click="previewImage(img.dataUrl)"
                    />
                    <div v-else class="modal-image-file">
                      <span class="material-icons">description</span>
                      <span>{{ img.name }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p v-if="!recordForModal.checkInAddress && (!recordForModal.images || !recordForModal.images.length)" class="modal-empty">暂无打卡位置与图片</p>
            </div>
          </div>
        </div>
      </Transition>

      <main class="fieldwork-detail-content">
        <div class="detail-empty">
          <span class="material-icons detail-empty-icon">info</span>
          <p>未找到该外勤记录</p>
          <button type="button" class="outline-button" @click="goBack">返回列表</button>
        </div>
      </main>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getFieldworkById, updateFieldwork, appendFieldworkOperateLog, type FieldworkStatus } from '../data/fieldworkAppends';

interface OperateRecordRow {
  operateType: string;
  operateTime: string;
  operator: string;
  content: string;
}

const route = useRoute();
const router = useRouter();
const id = computed(() => route.params.id as string);

const record = computed(() => {
  const r = getFieldworkById(id.value);
  return r ?? null;
});

/** 弹层用：始终按 id 取记录，避免 v-else 分支内 record 被推断为 null */
const recordForModal = computed(() => getFieldworkById(id.value));

const showLocationModal = ref(false);

const mapSearchUrl = computed(() => {
  const r = recordForModal.value;
  const address = r?.checkInAddress?.trim();
  if (!address) return '#';
  // 高德地图搜索 URL（国内常用）
  return 'https://uri.amap.com/search?keyword=' + encodeURIComponent(address);
});

function openLocationModal() {
  showLocationModal.value = true;
}

const showInvalidReasonModal = ref(false);
const invalidReasonText = ref('');
const invalidReasonError = ref('');

/** 复核操作人（实际可改为当前登录用户） */
const reviewOperator = '管理员';

function statusClass(s: FieldworkStatus): string {
  const map: Record<FieldworkStatus, string> = {
    未复核: 'unreviewed',
    已复核: 'reviewed',
    无效: 'invalid',
  };
  return map[s] ?? 'default';
}

const operateRecord = computed<OperateRecordRow[]>(() => {
  const r = record.value;
  if (!r) return [];
  const creation = { operateType: '创建外勤', operateTime: r.createdAt, operator: r.staffName, content: '新建外勤记录' };
  const logs = r.operationLog || [];
  return [creation, ...logs];
});

function goBack() {
  router.push('/fieldwork');
}

function previewImage(url: string) {
  window.open(url, '_blank');
}

function onReviewValid() {
  if (!record.value) return;
  const id = record.value.id;
  updateFieldwork(id, { status: '已复核' });
  appendFieldworkOperateLog(id, { operateType: '复核', operator: reviewOperator, content: '有效，已复核' });
  router.push('/fieldwork');
}

function openInvalidReasonModal() {
  invalidReasonText.value = '';
  invalidReasonError.value = '';
  showInvalidReasonModal.value = true;
}

function confirmInvalid() {
  const reason = invalidReasonText.value.trim();
  invalidReasonError.value = '';
  if (!reason) {
    invalidReasonError.value = '请填写无效原因';
    return;
  }
  if (!record.value) return;
  const id = record.value.id;
  updateFieldwork(id, { status: '无效', invalidReason: reason });
  appendFieldworkOperateLog(id, { operateType: '复核', operator: reviewOperator, content: '无效；无效原因：' + reason });
  showInvalidReasonModal.value = false;
  invalidReasonText.value = '';
  router.push('/fieldwork');
}
</script>

<style scoped>
.fieldwork-detail-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.fieldwork-detail-header {
  flex-shrink: 0;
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

.fieldwork-detail-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  flex: 1;
  text-align: center;
}

.fieldwork-detail-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  overflow-y: auto;
}

.fieldwork-detail-content.has-footer {
  padding-bottom: 100px;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 6px 18px rgba(17, 24, 39, 0.06);
  margin-bottom: 16px;
  overflow: hidden;
}

.card-header-with-bar {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.card-header-with-status {
  flex-wrap: wrap;
  gap: 8px;
}

.card-header-with-status .card-title {
  flex: 1;
  min-width: 0;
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

.status-tag {
  font-size: 13px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 999px;
  flex-shrink: 0;
}

.status-tag-unreviewed {
  background-color: rgba(255, 152, 0, 0.12);
  color: #e65100;
}

.status-tag-reviewed {
  background-color: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
}

.status-tag-invalid {
  background-color: rgba(244, 67, 54, 0.12);
  color: #c62828;
}

.status-tag-default {
  background-color: #f5f5f5;
  color: #666666;
}

.card-body {
  padding: 12px 16px 16px;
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

.info-row:last-child {
  border-bottom: none;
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

.info-value-with-icon {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  justify-content: flex-end;
}

.info-value-with-icon > span:first-child {
  word-break: break-all;
}

.icon-btn-map {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.icon-btn-map:hover {
  background: rgba(76, 175, 80, 0.22);
  color: #1b5e20;
}

.icon-btn-map .material-icons {
  font-size: 20px;
}

.info-link {
  color: #4caf50;
  text-decoration: none;
}

.content-text {
  margin: 0;
  font-size: 14px;
  color: #333333;
  line-height: 1.6;
  white-space: pre-wrap;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.image-cell {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}

.image-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
}

.image-file {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #666666;
  font-size: 12px;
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

.timeline-empty {
  font-size: 13px;
  color: #999999;
  text-align: center;
  margin: 12px 0 0;
  padding: 0;
}

.fieldwork-detail-footer {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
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

.detail-footer-review {
  flex: 1;
  display: flex;
  gap: 12px;
}

.detail-footer-review .detail-btn {
  flex: 1;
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

/* 打卡位置与图片弹层 */
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
}

.modal-panel {
  background: #fff;
  border-radius: 12px;
  max-width: 480px;
  width: 100%;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.modal-overlay-sheet {
  align-items: flex-end;
  justify-content: center;
  padding: 0;
}

.modal-panel-sheet {
  max-width: 720px;
  width: 100%;
  max-height: 78vh;
  border-radius: 16px 16px 0 0;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.22);
}

.sheet-handle {
  width: 44px;
  height: 5px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.14);
  margin: 10px auto 0;
}

.location-modal .modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.modal-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #666;
  cursor: pointer;
}

.modal-close:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 16px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
}

.modal-section {
  margin-bottom: 16px;
}

.modal-section:last-child {
  margin-bottom: 0;
}

.modal-section-title {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
}

.modal-address-text {
  margin: 0 0 10px;
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  word-break: break-all;
}

.modal-map-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #4caf50;
  text-decoration: none;
}

.modal-map-link:hover {
  text-decoration: underline;
}

.modal-map-link .material-icons {
  font-size: 18px;
}

.modal-image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.modal-image-cell {
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
}

.modal-image-thumb {
  width: 100%;
  height: 100%;
  object-fit: cover;
  cursor: pointer;
}

.modal-image-file {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: #666;
  font-size: 12px;
}

.modal-empty {
  margin: 0;
  font-size: 14px;
  color: #999;
  text-align: center;
  padding: 16px 0;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal-panel,
.modal-leave-active .modal-panel {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal-panel,
.modal-leave-to .modal-panel {
  transform: scale(0.96);
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.22s ease;
}

.sheet-enter-active .modal-panel-sheet,
.sheet-leave-active .modal-panel-sheet {
  transition: transform 0.22s ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from .modal-panel-sheet,
.sheet-leave-to .modal-panel-sheet {
  transform: translateY(24px);
}

.detail-btn-primary {
  background-color: #4caf50;
  color: #ffffff;
  box-shadow: 0 2px 8px rgba(76, 175, 80, 0.3);
}

.detail-btn-full {
  flex: 1;
  width: 100%;
}

.detail-btn-outline {
  background-color: #fff;
  color: #666;
  border: 1px solid #ddd;
}

.detail-btn-outline:hover {
  background-color: #f5f5f5;
  border-color: #ccc;
}

/* 无效原因弹层 */
.invalid-reason-modal .modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 12px 16px 16px;
  border-top: 1px solid #f0f0f0;
}

.invalid-reason-modal .modal-header {
  padding-top: 10px;
}

.invalid-reason-modal .modal-title {
  font-size: 15px;
}

.invalid-reason-label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.invalid-reason-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  box-sizing: border-box;
}

.invalid-reason-textarea:focus {
  outline: none;
  border-color: #4caf50;
}

.invalid-reason-error {
  margin: 8px 0 0;
  font-size: 13px;
  color: #c62828;
}

.detail-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  color: #666666;
}

.detail-empty-icon {
  font-size: 48px;
  color: #b0b0b0;
  margin-bottom: 12px;
}

.detail-empty p {
  margin: 0 0 16px;
  font-size: 14px;
}

.outline-button {
  padding: 10px 20px;
  border: 1px solid #4caf50;
  border-radius: 8px;
  background: transparent;
  color: #4caf50;
  font-size: 14px;
  cursor: pointer;
}
</style>
