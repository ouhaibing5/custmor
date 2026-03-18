import { reactive } from 'vue';

/** 外勤状态：经纪人登记保存为未复核，复核后为已复核或无效 */
export type FieldworkStatus = '未复核' | '已复核' | '无效';

/** 外出类型 */
export type FieldworkOutType = '客户拜访' | '展会' | '出差' | '应酬' | '其他';

export interface FieldworkImage {
  name: string;
  dataUrl: string;
  type: string;
}

/** 操作记录单条 */
export interface FieldworkOperateLogEntry {
  operateType: string;
  operateTime: string;
  operator: string;
  content: string;
}

export interface FieldworkRecord {
  id: string;
  staffId: string;
  staffName: string;
  outType: FieldworkOutType;
  status: FieldworkStatus;
  customerId?: string;
  customerName?: string;
  content: string;
  images: FieldworkImage[];
  startTime: string;
  endTime?: string;
  checkInAddress?: string;
  /** 无效时的原因（复核选无效时必填） */
  invalidReason?: string;
  /** 操作记录（创建 + 复核等） */
  operationLog?: FieldworkOperateLogEntry[];
  createdAt: string;
  updatedAt: string;
}

const fieldworkList = reactive<FieldworkRecord[]>([]);

export const fieldworkStatusOptions: FieldworkStatus[] = ['未复核', '已复核', '无效'];
export const fieldworkOutTypeOptions: FieldworkOutType[] = ['客户拜访', '展会', '出差', '应酬', '其他'];

export function getFieldworkList(): FieldworkRecord[] {
  return fieldworkList;
}

export function addFieldwork(record: FieldworkRecord): void {
  fieldworkList.unshift(record);
}

export function getFieldworkById(id: string): FieldworkRecord | undefined {
  return fieldworkList.find((r) => r.id === id);
}

/** 追加一条操作记录（如复核） */
export function appendFieldworkOperateLog(
  id: string,
  entry: Omit<FieldworkOperateLogEntry, 'operateTime'>
): void {
  const idx = fieldworkList.findIndex((r) => r.id === id);
  if (idx < 0) return;
  const timeStr = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const list = fieldworkList[idx];
  if (!list.operationLog) list.operationLog = [];
  list.operationLog.push({ ...entry, operateTime: timeStr });
  list.updatedAt = timeStr;
}

export function updateFieldwork(id: string, updates: Partial<FieldworkRecord>): void {
  const idx = fieldworkList.findIndex((r) => r.id === id);
  if (idx >= 0) {
    const { operationLog: _omit, ...rest } = updates as Partial<FieldworkRecord> & { operationLog?: unknown };
    Object.assign(fieldworkList[idx], rest);
    fieldworkList[idx].updatedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
  }
}

/** 初始化 mock 数据 */
function initMock() {
  if (fieldworkList.length > 0) return;
  const mock: FieldworkRecord[] = [
    {
      id: 'fw1',
      staffId: 's1',
      staffName: '王销售',
      outType: '客户拜访',
      status: '已复核',
      customerId: '1',
      customerName: '深圳永利八达通物流有限公司',
      content: '沟通本月发货计划，客户确认增加中美线货量，后续需跟进合同续签。',
      images: [{ name: 'image1.jpg', dataUrl: 'https://example.com/image1.jpg', type: 'image/jpeg' }],
      startTime: '2025-03-17 09:00',
      endTime: '2025-03-17 11:30',
      checkInAddress: '深圳市宝安区福永街道XX路XX号',
      operationLog: [
        { operateType: '复核', operateTime: '2025-03-17 12:00', operator: '管理员', content: '有效，已复核' },
      ],
      createdAt: '2025-03-17 09:00',
      updatedAt: '2025-03-17 12:00',
    },
    {
      id: 'fw2',
      staffId: 's2',
      staffName: '李客户',
      outType: '展会',
      status: '未复核',
      customerId: '2',
      customerName: '华东国际物流有限公司',
      content: '展会现场接待意向客户，收集名片与需求。',
      images: [{ name: 'image1.jpg', dataUrl: 'https://imgcdn3.dingjianyun.com/images/dc_devinit/init_7a0d045d-59f6-409a-b3d3-969e6e65893f/interflow/wZymdAee47.png?x-oss-process=image/resize,w_450,h_300,m_fill/auto-orient,1', type: 'image/jpeg' }],
      startTime: '2025-03-17 08:00',
      checkInAddress: '上海国际会展中心',
      createdAt: '2025-03-17 08:00',
      updatedAt: '2025-03-17 08:00',
    },
    {
      id: 'fw3',
      staffId: 's1',
      staffName: '王销售',
      outType: '出差',
      status: '无效',
      customerName: '跨境优选供应链',
      content: '计划下周广州出差拜访客户。',
      images: [{ name: 'image1.jpg', dataUrl: 'https://example.com/image1.jpg', type: 'image/jpeg' }],
      startTime: '2025-03-20 09:00',
      endTime: '2025-03-21 18:00',
      checkInAddress: '广州市天河区',
      invalidReason: '重复登记',
      operationLog: [
        { operateType: '复核', operateTime: '2025-03-16 15:00', operator: '管理员', content: '无效；无效原因：重复登记' },
      ],
      createdAt: '2025-03-16 14:00',
      updatedAt: '2025-03-16 15:00',
    },
  ];
  mock.forEach((r) => fieldworkList.push(r));
}

initMock();
