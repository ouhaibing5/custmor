<template>
  <div class="contract-detail-page">
    <header class="contract-detail-header">
      <button type="button" class="back-btn" aria-label="返回" @click="goBack">
        <span class="material-icons">arrow_back</span>
      </button>
      <h1 class="contract-detail-title">签约详情</h1>
    </header>

    <main v-if="contract" class="contract-detail-content" :class="{ 'has-footer': contract.contractStatus === '待签署' }">
      <!-- 一、主体资质 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">主体资质</span>
        </div>
        <div class="card-body">
        
          <div class="info-row">
            <span class="info-label">公司全称</span>
            <span class="info-value">{{ contract.companyFullName || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">统一社会信用代码</span>
            <span class="info-value">{{ contract.creditCode || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">法人姓名</span>
            <span class="info-value">{{ contract.legalPerson || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">法人身份证号</span>
            <span class="info-value">{{ contract.legalPersonIdCard || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">注册地址</span>
            <span class="info-value">{{ contract.registerAddress || '--' }}</span>
          </div>
          <div class="info-row info-row-upload">
            <span class="info-label">实名资料</span>
            <div class="attachment-grid">
              <div class="attachment-cell">
                <div class="attachment-thumb" :class="{ 'attachment-thumb-uploaded': contract.businessLicense }">
                  <img v-if="contract.businessLicense" :src="contract.businessLicense" alt="营业执照" class="attachment-thumb-img" />
                  <span v-else class="material-icons attachment-thumb-empty">add_photo_alternate</span>
                </div>
                <span class="attachment-cell-label">营业执照</span>
              </div>
              <div class="attachment-cell">
                <div class="attachment-thumb" :class="{ 'attachment-thumb-uploaded': contract.idFront }">
                  <img v-if="contract.idFront" :src="contract.idFront" alt="身份证正面" class="attachment-thumb-img" />
                  <span v-else class="material-icons attachment-thumb-empty">badge</span>
                </div>
                <span class="attachment-cell-label">身份证正面</span>
              </div>
              <div class="attachment-cell">
                <div class="attachment-thumb" :class="{ 'attachment-thumb-uploaded': contract.idBack }">
                  <img v-if="contract.idBack" :src="contract.idBack" alt="身份证反面" class="attachment-thumb-img" />
                  <span v-else class="material-icons attachment-thumb-empty">badge</span>
                </div>
                <span class="attachment-cell-label">身份证反面</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 联系人 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">联系人</span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="info-label">联系人名称</span>
            <span class="info-value">{{ contract.contactName || '--' }}</span>
          </div>
          <div class="info-row info-row-phone">
            <span class="info-label">电话</span>
            <span class="info-value">
              {{ contract.contactPhone || '--' }}
              <a v-if="contract.contactPhone" :href="`tel:${contract.contactPhone}`" class="phone-link" aria-label="拨打电话" @click.stop>
                <span class="material-icons">phone</span>
              </a>
            </span>
          </div>
          <div class="info-row">
            <span class="info-label">邮箱</span>
            <span class="info-value">{{ contract.contactEmail || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">是否决策人</span>
            <span class="info-value">{{ contract.contactIsDecisionMaker ? '是' : '否' }}</span>
          </div>
        </div>
      </section>

      <!-- 二、签约信息（标题右侧显示当前状态） -->
      <section class="card">
        <div class="card-header card-header-with-bar card-header-with-status">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">签约信息</span>
          <span class="status-tag" :class="'status-tag-' + contractStatusClass(contract.contractStatus)">
            {{ contract.contractStatus }}
          </span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="info-label">客户编码</span>
            <span class="info-value">{{ contract.customerCode || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">签约方式</span>
            <span class="info-value">
              <span v-if="contract.signStatus" class="info-tag info-tag-default">{{ contract.signStatus }}</span>
              <span v-else>--</span>
            </span>
          </div>
          <div class="info-row">
            <span class="info-label">合同开始日期</span>
            <span class="info-value">{{ contract.contractStart || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">合同结束日期</span>
            <span class="info-value">{{ contract.contractEnd || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">结算方式</span>
            <span class="info-value">{{ contract.settlement || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">授信额度</span>
            <span class="info-value">{{ contract.creditLimit || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">负责销售</span>
            <span class="info-value">{{ contract.salesOwner || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">服务网点</span>
            <span class="info-value">{{ contract.branch || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">客户类型</span>
            <span class="info-value">{{ contract.customerType || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">客户标签</span>
            <span class="info-value">{{ contract.customerTag || '--' }}</span>
          </div>
        </div>
      </section>

      <!-- 三、业务需求 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">业务需求</span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="info-label">客户行业</span>
            <span class="info-value">{{ contract.industry || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">客户性质</span>
            <span class="info-value">{{ contract.customerNature || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">主营线路</span>
            <span class="info-value">{{ contract.mainRoute || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">主营平台</span>
            <span class="info-value">{{ contract.mainPlatform || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">货物类型</span>
            <span class="info-value">{{ contract.cargoType || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">主要产品</span>
            <span class="info-value">{{ contract.mainProduct || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">产品类型</span>
            <span class="info-value">{{ contract.productType || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">预估货量</span>
            <span class="info-value">{{ contract.estimatedVolume ? (contract.estimatedVolume + ' ' + (contract.volumeUnit || '票/月')) : '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">发货频率</span>
            <span class="info-value">{{ contract.shippingFrequency || '--' }}</span>
          </div>
        </div>
      </section>

      <!-- 银行信息 -->
      <section class="card">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">银行信息</span>
        </div>
        <div class="card-body">
          <div class="info-row">
            <span class="info-label">银行账号</span>
            <span class="info-value">{{ contract.bankAccount || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">账户名称</span>
            <span class="info-value">{{ contract.accountName || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">银行名称</span>
            <span class="info-value">{{ contract.bankName || '--' }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">开户行</span>
            <span class="info-value">{{ contract.bankBranch || '--' }}</span>
          </div>
        </div>
      </section>

      <!-- 操作记录（时间轴，与线索跟进样式一致） -->
      <section class="card card-operate-record card-timeline">
        <div class="card-header card-header-with-bar">
          <span class="card-title-bar" aria-hidden="true"></span>
          <span class="card-title">操作记录</span>
        </div>
        <div class="card-body">
          <div v-if="operateRecord.length" class="timeline">
            <div
              v-for="(row, index) in operateRecord"
              :key="index"
              class="timeline-item"
            >
              <div class="timeline-marker timeline-marker-operate">
                <span class="material-icons">history</span>
              </div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <span class="timeline-type-tag timeline-type-operate">{{ row.operateType }}</span>
                  <span class="timeline-time">{{ row.operateTime }}</span>
                </div>
                <p class="timeline-desc">{{ row.content }}</p>
                <p v-if="row.operator" class="timeline-creator">{{ row.operator }}</p>
              </div>
              <div v-if="index < operateRecord.length - 1" class="timeline-line"></div>
            </div>
          </div>
          <p v-else class="timeline-empty">暂无操作记录</p>
        </div>
      </section>

      <!-- 草稿中时显示的修改/提交按钮（在内容下方，使用通用按钮样式） -->
      <div v-if="contract.contractStatus === '草稿中'" class="contract-detail-edit-wrap">
        <button type="button" class="outline-button contract-detail-action-btn" @click="onEdit">
          <span class="material-icons">edit</span>
          <span>修改</span>
        </button>
        <button type="button" class="primary-button contract-detail-action-btn" @click="onSubmit">
          <span class="material-icons">send</span>
          <span>提交</span>
        </button>
      </div>

      <!-- 底部操作栏 -->
      <footer v-if="contract.contractStatus === '待签署'" class="contract-detail-footer">
        <div class="detail-footer-inner">
          <button type="button" class="detail-btn detail-btn-primary detail-btn-full" @click="onStartSign">
            <span class="material-icons">draw</span>
            <span class="detail-btn-text">发起签署</span>
          </button>
        </div>
      </footer>
    </main>

    <main v-else class="contract-detail-content">
      <div class="detail-empty">
        <span class="material-icons detail-empty-icon">info</span>
        <p>未找到该签约</p>
        <button type="button" class="outline-button" @click="goBack">返回列表</button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  getContractById,
  updateContractStatus,
  type ContractOperateRecord,
  type ContractRecord,
  type ContractStatusType,
} from '../data/crmStore';

type OperateRecordRow = ContractOperateRecord;

const route = useRoute();
const router = useRouter();
const contractId = computed(() => route.params.id as string);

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

const contract = computed<ContractRecord | null>(() => {
  if (!contractId.value) return null;
  return getContractById(contractId.value) ?? null;
});

const operateRecord = computed<OperateRecordRow[]>(() => contract.value?.operateRecord ?? []);

function goBack() {
  router.push('/contracts');
}

function onEdit() {
  if (!contract.value) return;
  router.push(`/contracts/${contract.value.id}/edit`);
}

function onSubmit() {
  if (!contract.value) return;
  if (contract.value.contractStatus !== '草稿中') return;
  updateContractStatus(contract.value.id, '待审批', {
    operateType: '提交审核',
    operator: contract.value.salesOwner || '当前用户',
    content: '提交合同审核',
  });
}

function onStartSign() {
  if (!contract.value) return;
  if (contract.value.contractStatus !== '待签署') return;
  updateContractStatus(contract.value.id, '签署中', {
    operateType: '发起签署',
    operator: contract.value.salesOwner || '当前用户',
    content: '发起电子签署流程',
  });
}
</script>

<style scoped>
.contract-detail-page {
  min-height: 100vh;
  background-color: #f5f6f8;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
  color: #333333;
}

.contract-detail-header {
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

.contract-detail-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  flex: 1;
  text-align: center;
}

.contract-detail-content {
  flex: 1;
  padding: 16px;
  padding-bottom: 24px;
  overflow-y: auto;
}

.contract-detail-content.has-footer {
  padding-bottom: 100px;
}

.status-tag {
  font-size: 13px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 999px;
}

.status-tag-draft {
  background-color: rgba(158, 158, 158, 0.15);
  color: #616161;
}

.status-tag-pending_approval {
  background-color: rgba(255, 152, 0, 0.12);
  color: #e65100;
}

.status-tag-rejected {
  background-color: rgba(244, 67, 54, 0.12);
  color: #c62828;
}

.status-tag-pending_sign {
  background-color: rgba(33, 150, 243, 0.12);
  color: #1565c0;
}

.status-tag-signing {
  background-color: rgba(156, 39, 176, 0.12);
  color: #6a1b9a;
}

.status-tag-signed {
  background-color: rgba(76, 175, 80, 0.12);
  color: #2e7d32;
}

.status-tag-default {
  background-color: #f5f5f5;
  color: #666666;
}

.contract-detail-edit-wrap {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 10px;
  padding: 0 16px 24px;
}

.contract-detail-edit-wrap .outline-button,
.contract-detail-edit-wrap .primary-button {
  flex: 1;
  min-width: 0;
  height: 44px;
}


.contract-detail-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.contract-detail-action-btn .material-icons {
  font-size: 20px;
}

.contract-detail-footer {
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

.detail-btn-outline {
  border: 1px solid #4caf50;
  background-color: #ffffff;
  color: #4caf50;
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

.detail-btn:active {
  opacity: 0.88;
}

.card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  margin-bottom: 16px;
  overflow: hidden;
}

.card-header-with-bar {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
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

.card-header-with-status {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.card-header-with-status .card-title {
  flex: 1;
  min-width: 0;
}

.card-header-with-status .status-tag {
  flex-shrink: 0;
}

.card-body {
  padding: 12px 16px 16px;
}

/* 操作记录时间轴（与线索跟进样式一致） */
.card-timeline .timeline {
  position: relative;
}

.card-timeline .timeline-item {
  position: relative;
  padding-left: 40px;
  padding-bottom: 16px;
}

.card-timeline .timeline-marker {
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

.card-timeline .timeline-marker-operate {
  background-color: #607d8b;
}

.card-timeline .timeline-marker .material-icons {
  font-size: 18px;
}

.card-timeline .timeline-line {
  position: absolute;
  left: 15px;
  top: 36px;
  bottom: 0;
  width: 2px;
  background-color: #e8e8e8;
}

.card-timeline .timeline-content {
  margin-top: 0;
}

.card-timeline .timeline-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.card-timeline .timeline-type-tag {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 4px;
}

.card-timeline .timeline-type-operate {
  background-color: rgba(96, 125, 139, 0.12);
  color: #455a64;
}

.card-timeline .timeline-time {
  font-size: 12px;
  color: #999999;
  margin-left: auto;
}

.card-timeline .timeline-desc {
  font-size: 14px;
  color: #333333;
  margin: 0 0 4px;
  line-height: 1.5;
}

.card-timeline .timeline-creator {
  font-size: 12px;
  color: #999999;
  margin: 0;
}

.card-timeline .timeline-empty {
  font-size: 14px;
  color: #999999;
  text-align: center;
  padding: 24px 0;
  margin: 0;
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

.info-row-upload {
  align-items: flex-start;
}

.info-row-upload .info-label {
  padding-top: 4px;
}

.info-label {
  color: #999999;
  flex-shrink: 0;
  min-width: 110px;
}

.info-value {
  color: #333333;
  text-align: right;
  word-break: break-all;
  flex: 1;
  min-width: 0;
}

.info-row-phone .info-value {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  justify-content: flex-end;
}

.phone-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 999px;
  color: #4caf50;
  background-color: rgba(76, 175, 80, 0.08);
  text-decoration: none;
}

.phone-link .material-icons {
  font-size: 18px;
}

.info-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.info-tag-default {
  background-color: rgba(33, 150, 243, 0.1);
  color: #1565c0;
}

.attachment-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  flex: 1;
  min-width: 0;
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
  max-height: 72px;
  border-radius: 8px;
  background-color: #f5f5f5;
  border: 1px dashed #ddd;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999999;
}

.attachment-thumb-uploaded {
  border-style: solid;
  border-color: #e0e0e0;
}

.attachment-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.attachment-thumb-empty .material-icons {
  font-size: 24px;
}

.attachment-cell-label {
  font-size: 11px;
  color: #666666;
  text-align: center;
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

.timeline-empty {
  font-size: 13px;
  color: #999999;
  text-align: center;
  margin: 12px 0 0;
  padding: 0;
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
