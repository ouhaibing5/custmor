import { reactive } from 'vue';

export interface FollowUpAttachment {
  name: string;
  dataUrl: string;
  type: string;
}

export interface FollowUpRecord {
  id: string;
  content: string;
  time: string;
  creator?: string;
  /** 跟进方式：电话/微信/短信/其他 */
  method?: string;
  attachments?: FollowUpAttachment[];
}

export interface VisitRecord extends FollowUpRecord {
  address?: string;
}

export interface ContactRecord {
  name: string;
  role?: string;
  phone?: string;
  email?: string;
  wechat?: string;
  isDecisionMaker?: boolean;
}

interface AppendsByLead {
  followUps: FollowUpRecord[];
  visits: VisitRecord[];
  contacts: ContactRecord[];
}

const appendsByLeadId = reactive<Record<string, AppendsByLead>>({});

function ensureAppends(leadId: string): AppendsByLead {
  if (!appendsByLeadId[leadId]) {
    appendsByLeadId[leadId] = { followUps: [], visits: [], contacts: [] };
  }
  return appendsByLeadId[leadId];
}

/** 初始化线索跟进 mock 数据 */
function initLeadFollowMock() {
  const l1 = ensureAppends('1');
  l1.followUps.push(
    { id: 'lf_m1', content: '首次电话沟通，了解客户物流需求与体量。', time: '2025-03-16 10:00', creator: '王销售', method: '电话' },
    { id: 'lf_m2', content: '发送产品介绍与报价单，客户已读。', time: '2025-03-15 14:20', creator: '王销售', method: '微信' }
  );
  l1.visits.push({
    id: 'lv_m1',
    content: '上门拜访，现场演示系统与案例。',
    time: '2025-03-14 15:00',
    creator: '王销售',
    method: '上门',
    address: '杭州市余杭区',
  });
  const l2 = ensureAppends('2');
  l2.followUps.push(
    { id: 'lf_m3', content: '跟进线下活动意向，客户希望参与下月展会。', time: '2025-03-13 09:30', creator: '李客户', method: '电话' }
  );
  const l3 = ensureAppends('3');
  l3.followUps.push(
    { id: 'lf_m4', content: '提醒即将掉公，沟通续约方案。', time: '2025-03-12 11:00', creator: '陈销售', method: '短信' }
  );
  l3.visits.push({
    id: 'lv_m2',
    content: '到访客户工厂，了解产能与发货节奏。',
    time: '2025-03-11 10:00',
    creator: '陈销售',
    method: '上门',
    address: '北京市大兴区',
  });
}

initLeadFollowMock();

/** 供列表页等需要响应式遍历的调用方使用 */
export function getAppendsByLeadIdMap(): Record<string, AppendsByLead> {
  return appendsByLeadId;
}

/** 单条记录（扁平，带 leadId 与 type） */
export interface LeadFollowListItem {
  leadId: string;
  type: 'follow' | 'visit';
  id: string;
  content: string;
  time: string;
  creator?: string;
  method?: string;
  address?: string;
}

/** 返回所有线索的跟进/拜访记录（扁平、按 time 倒序）；在组件的 computed 中调用并传入 getAppendsByLeadIdMap() 以保证响应式 */
export function buildAllLeadFollowRecords(
  map: Record<string, AppendsByLead>
): LeadFollowListItem[] {
  const list: LeadFollowListItem[] = [];
  for (const [leadId, data] of Object.entries(map)) {
    for (const r of data.followUps) {
      list.push({
        leadId,
        type: 'follow',
        id: r.id,
        content: r.content,
        time: r.time,
        creator: r.creator,
        method: r.method,
      });
    }
    for (const r of data.visits) {
      list.push({
        leadId,
        type: 'visit',
        id: r.id,
        content: r.content,
        time: r.time,
        creator: r.creator,
        method: r.method,
        address: r.address,
      });
    }
  }
  list.sort((a, b) => toTimestamp(b.time) - toTimestamp(a.time));
  return list;
}

function toTimestamp(value: string): number {
  if (!value) return 0;
  const normalized = value.replace(/\./g, '-').replace(/\//g, '-').replace('T', ' ');
  const ts = Date.parse(normalized);
  return Number.isNaN(ts) ? 0 : ts;
}

export function getAppends(leadId: string): AppendsByLead {
  return ensureAppends(leadId);
}

export function addFollowUp(leadId: string, record: FollowUpRecord): void {
  ensureAppends(leadId).followUps.push(record);
}

export function addVisit(leadId: string, record: VisitRecord): void {
  ensureAppends(leadId).visits.push(record);
}

export function addContact(leadId: string, record: ContactRecord): void {
  ensureAppends(leadId).contacts.push(record);
}
