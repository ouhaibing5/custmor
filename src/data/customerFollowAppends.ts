import { reactive } from 'vue';

export interface CustomerFollowAttachment {
  name: string;
  dataUrl: string;
  type: string;
}

export interface CustomerFollowRecord {
  id: string;
  content: string;
  time: string;
  creator?: string;
  method?: string;
  attachments?: CustomerFollowAttachment[];
}

export interface CustomerVisitRecord extends CustomerFollowRecord {
  address?: string;
}

interface FollowByCustomer {
  followUps: CustomerFollowRecord[];
  visits: CustomerVisitRecord[];
}

function ensureFollow(customerId: string): FollowByCustomer {
  if (!followByCustomerId[customerId]) {
    followByCustomerId[customerId] = { followUps: [], visits: [] };
  }
  return followByCustomerId[customerId];
}

const followByCustomerId = reactive<Record<string, FollowByCustomer>>({});

/** 初始化客户跟进 mock 数据 */
function initCustomerFollowMock() {
  const c1 = ensureFollow('1');
  c1.followUps.push(
    { id: 'cf_m1', content: '沟通本月发货计划，客户确认增加中美线货量。', time: '2025-03-16 10:30', creator: '张三三', method: '电话' },
    { id: 'cf_m2', content: '确认合同续签事宜，客户已盖章。', time: '2025-03-05 09:00', creator: '李四', method: '微信' }
  );
  c1.visits.push({
    id: 'cv_m1',
    content: '拜访客户仓库，了解仓储与发货流程。',
    time: '2025-03-10 14:00',
    creator: '张三三',
    method: '上门',
    address: '深圳市宝安区福永街道',
  });
  const c2 = ensureFollow('2');
  c2.followUps.push(
    { id: 'cf_m3', content: '沟通新季度合作意向，客户表示考虑扩品。', time: '2025-03-14 11:00', creator: '李客户', method: '电话' }
  );
  const c3 = ensureFollow('3');
  c3.visits.push({
    id: 'cv_m2',
    content: '现场对接系统对接与对账流程。',
    time: '2025-03-12 09:30',
    creator: '陈销售',
    method: '上门',
    address: '北京市海淀区中关村',
  });
}

initCustomerFollowMock();

/** 供列表页等需要响应式遍历的调用方使用 */
export function getFollowByCustomerIdMap(): Record<string, FollowByCustomer> {
  return followByCustomerId;
}

/** 单条记录（扁平，带 customerId 与 type） */
export interface CustomerFollowListItem {
  customerId: string;
  type: 'follow' | 'visit';
  id: string;
  content: string;
  time: string;
  creator?: string;
  method?: string;
  address?: string;
}

/** 返回所有客户的跟进/拜访记录（扁平、按 time 倒序）；在组件的 computed 中调用并传入 getFollowByCustomerIdMap() 以保证响应式 */
export function buildAllCustomerFollowRecords(
  map: Record<string, FollowByCustomer>
): CustomerFollowListItem[] {
  const list: CustomerFollowListItem[] = [];
  for (const [customerId, data] of Object.entries(map)) {
    for (const r of data.followUps) {
      list.push({
        customerId,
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
        customerId,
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

export function getCustomerFollowRecords(customerId: string): FollowByCustomer {
  return ensureFollow(customerId);
}

export function addCustomerFollowUp(customerId: string, record: CustomerFollowRecord): void {
  ensureFollow(customerId).followUps.push(record);
}

export function addCustomerVisit(customerId: string, record: CustomerVisitRecord): void {
  ensureFollow(customerId).visits.push(record);
}
