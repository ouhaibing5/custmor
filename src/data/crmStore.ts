import { reactive } from 'vue';

export type LeadStatus = 'new' | 'following' | 'aboutToDrop' | 'pendingAssign' | 'won' | 'lost';
export type CooperationStatus = 'noOrder' | 'cooperating';
export type CustomerType = 'peer' | 'terminal';
export type CustomerLevel = 'V1' | 'V2' | 'V3' | 'V4';
export type SettlementMethod = 'prepay' | 'weekly' | 'monthly';
export type ContractStatusType = '草稿中' | '待审批' | '审批驳回' | '待签署' | '签署中' | '已签署';

export interface LeadProfile {
  mainChannel?: string;
  mainPlatform?: string;
  customerType?: string;
  volumeLevel?: string;
  mainCategory?: string;
  industry?: string;
  productType?: string;
  estimatedVolume?: string;
  volumeUnit?: string;
  cargoTags?: string;
  shippingFrequency?: string;
}

export interface LeadContact {
  name: string;
  role?: string;
  phone?: string;
  email?: string;
  wechat?: string;
  isDecisionMaker?: boolean;
}

export interface LeadTimelineBaseItem {
  id: string;
  content: string;
  time: string;
  creator?: string;
  method?: string;
  attachments?: { name: string; dataUrl: string; type: string }[];
  address?: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  mobile: string;
  company: string;
  source: string;
  status: LeadStatus;
  owner: string;
  updatedAt: string;
  followedAt: string;
  category?: string;
  level?: string;
  addressDisplay?: string;
  verified?: boolean;
  attachments?: {
    businessLicense?: string;
    idFront?: string;
    idBack?: string;
  };
  profile?: LeadProfile;
  contacts: LeadContact[];
  followUps: LeadTimelineBaseItem[];
  visits: LeadTimelineBaseItem[];
}

export interface CustomerRecord {
  id: string;
  companyName: string;
  code: string;
  cooperationStatus: CooperationStatus;
  customerType: CustomerType;
  customerLevel: CustomerLevel;
  owner: string;
  department?: string;
  settlementMethod: SettlementMethod;
  creditLimit?: string | number;
  lastOrderDate: string;
}

export interface ContractOperateRecord {
  operateType: string;
  operateTime: string;
  operator: string;
  content: string;
}

export interface ContractRecord {
  id: string;
  contractStatus: ContractStatusType;
  leadName?: string;
  customerCode: string;
  companyFullName: string;
  creditCode: string;
  legalPerson: string;
  legalPersonIdCard: string;
  registerAddress: string;
  businessLicense?: string;
  idFront?: string;
  idBack?: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  contactIsDecisionMaker: boolean;
  signStatus: string;
  contractStart: string;
  contractEnd: string;
  settlement: string;
  creditLimit?: string;
  salesOwner: string;
  branch?: string;
  customerType?: string;
  customerTag?: string;
  industry?: string;
  customerNature?: string;
  mainRoute?: string;
  mainPlatform?: string;
  cargoType?: string;
  mainProduct?: string;
  productType?: string;
  estimatedVolume?: string;
  volumeUnit?: string;
  shippingFrequency?: string;
  bankAccount: string;
  accountName: string;
  bankName?: string;
  bankBranch?: string;
  updatedAt: string;
  operateRecord: ContractOperateRecord[];
}

interface CreateLeadInput {
  category: string;
  level?: string;
  source: string;
  company: string;
  city?: string;
  area?: string;
  address?: string;
  name: string;
  position?: string;
  isDecisionMaker?: boolean;
  mobile: string;
  email?: string;
  wechat?: string;
  industry?: string;
  mainChannel?: string;
  mainPlatform?: string;
  productType?: string;
  estimatedVolume?: string;
  volumeUnit?: string;
  cargoTags?: string;
  shippingFrequency?: string;
  customerType?: string;
}

export interface CreateOrUpdateContractInput {
  selectedLeadId?: string;
  companyFullName: string;
  creditCode: string;
  legalPerson: string;
  legalPersonIdCard: string;
  registerAddress: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  contactIsDecisionMaker: boolean;
  customerCode?: string;
  signStatus: string;
  contractStart: string;
  contractEnd: string;
  settlement: string;
  creditLimit?: string;
  salesOwner: string;
  branch?: string;
  customerType?: string;
  customerTag?: string;
  industry?: string;
  customerNature?: string;
  mainRoute?: string;
  mainPlatform?: string;
  cargoType?: string;
  mainProduct?: string;
  productType?: string;
  estimatedVolume?: string;
  volumeUnit?: string;
  shippingFrequency?: string;
  bankAccount: string;
  accountName: string;
  bankName?: string;
  bankBranch?: string;
}

function formatDateTimeLocal(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function formatDateLocal(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function randomId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const leadList = reactive<LeadRecord[]>([
  {
    id: '1',
    name: '张三',
    mobile: '138****1234',
    company: '杭州星云科技有限公司',
    source: '官网注册',
    status: 'new',
    owner: '王销售',
    updatedAt: '今天 10:23',
    followedAt: '2025-03-16',
    category: '终端客户',
    level: 'A',
    addressDisplay: '杭州 滨江区 网商路xxx号',
    verified: true,
    attachments: { businessLicense: '1', idFront: '1', idBack: '1' },
    profile: {
      industry: '工贸一体',
      mainChannel: '中美线',
      mainPlatform: 'TK、亚马逊',
      customerType: '工贸一体',
      productType: 'FBA头程',
      estimatedVolume: '500',
      volumeUnit: '票',
      volumeLevel: '月均 500 票',
      cargoTags: '普货、家居',
      shippingFrequency: '周发',
      mainCategory: '家居、小家电',
    },
    contacts: [
      { name: '张三', role: '销售经理', phone: '13800131234', email: 'zhangsan@example.com', wechat: 'zhangsan_xx', isDecisionMaker: true },
      { name: '李助理', role: '运营', phone: '13900139999', email: '' },
    ],
    followUps: [
      { id: 'f1', content: '客户咨询美西海运时效与报价，已发送报价单。', time: '2025-03-18 10:23', creator: '王销售' },
      { id: 'f2', content: '首次电话沟通，需求为 FBA 头程+海外仓一件代发。', time: '2025-03-17 15:00', creator: '王销售' },
    ],
    visits: [
      { id: 'v1', content: '上门拜访，了解仓库与发货流程。', time: '2025-03-15 14:00', address: '杭州滨江区', creator: '王销售' },
    ],
  },
  {
    id: '2',
    name: '李四',
    mobile: '186****5678',
    company: '上海蓝图信息',
    source: '线下活动',
    status: 'following',
    owner: '李客户',
    updatedAt: '昨天 18:01',
    followedAt: '2025-03-15',
    level: 'B',
    addressDisplay: '上海 浦东新区 张江xxx路',
    verified: false,
    attachments: {},
    profile: {
      industry: '传统外贸',
      mainChannel: '中美线、中欧线',
      mainPlatform: '亚马逊',
      customerType: '外贸',
      productType: '国际快递',
      estimatedVolume: '200',
      volumeUnit: '票',
      volumeLevel: '月均 200 票',
      shippingFrequency: '月发',
      mainCategory: '服装',
    },
    contacts: [
      { name: '李四', role: '负责人', phone: '18600135678', email: 'lisi@blueprint.com' },
    ],
    followUps: [{ id: 'f3', content: '确认本周走货计划，已安排订舱。', time: '2025-03-17 18:01', creator: '李客户' }],
    visits: [],
  },
  {
    id: '3',
    name: '王五',
    mobile: '139****9999',
    company: '北京云程科技',
    source: '渠道分配',
    status: 'aboutToDrop',
    owner: '陈销售',
    updatedAt: '3 天前',
    followedAt: '2025-03-13',
    category: '终端客户',
    level: 'A',
    addressDisplay: '北京 朝阳区 望京xxx',
    verified: true,
    attachments: { businessLicense: '1', idFront: '1' },
    profile: {
      industry: '电商',
      mainChannel: '中美线',
      mainPlatform: 'TK、亚马逊、速卖通',
      customerType: '工贸一体',
      productType: '海外仓',
      estimatedVolume: '1000',
      volumeUnit: '票',
      volumeLevel: '月均 1000+ 票',
      cargoTags: '数码、普货',
      shippingFrequency: '日发',
      mainCategory: '数码、配件',
    },
    contacts: [
      { name: '王五', role: '总经理', phone: '13900139999', email: 'wangwu@yuncheng.com' },
      { name: '赵经理', role: '物流主管', phone: '13700137777', email: '' },
    ],
    followUps: [{ id: 'f4', content: '合同已签，首单已发货。', time: '2025-03-15 11:30', creator: '陈销售' }],
    visits: [{ id: 'v2', content: '签约拜访，现场对接系统与对账方式。', time: '2025-03-13 10:00', address: '北京朝阳区', creator: '陈销售' }],
  },
  {
    id: '4',
    name: '赵六',
    mobile: '137****0000',
    company: '广州跨境贸易公司',
    source: '官网注册',
    status: 'pendingAssign',
    owner: '未分配',
    updatedAt: '今天 09:00',
    followedAt: '2025-03-17',
    verified: false,
    attachments: {},
    profile: {
      industry: '传统外贸',
      mainChannel: '中欧线',
      mainPlatform: '亚马逊',
      customerType: '外贸',
    },
    contacts: [{ name: '赵六', role: '负责人', phone: '13700130000', email: 'zhaoliu@example.com' }],
    followUps: [],
    visits: [],
  },
]);

const customerList = reactive<CustomerRecord[]>([
  {
    id: '1',
    companyName: '杭州星云科技有限公司',
    code: 'C202503001',
    cooperationStatus: 'cooperating',
    customerType: 'terminal',
    customerLevel: 'V1',
    owner: '王销售',
    department: '华东区',
    settlementMethod: 'monthly',
    creditLimit: '50万',
    lastOrderDate: '2025-03-15',
  },
  {
    id: '2',
    companyName: '上海蓝图信息技术有限公司',
    code: 'C202503002',
    cooperationStatus: 'cooperating',
    customerType: 'peer',
    customerLevel: 'V2',
    owner: '李客户',
    department: '华东区',
    settlementMethod: 'prepay',
    creditLimit: '20万',
    lastOrderDate: '2025-03-14',
  },
  {
    id: '3',
    companyName: '北京云程科技有限公司',
    code: 'C202503003',
    cooperationStatus: 'noOrder',
    customerType: 'terminal',
    customerLevel: 'V2',
    owner: '陈销售',
    department: '华北区',
    settlementMethod: 'weekly',
    creditLimit: '10万',
    lastOrderDate: '2025-03-10',
  },
  {
    id: '4',
    companyName: '广州跨境贸易有限公司',
    code: 'C202502004',
    cooperationStatus: 'noOrder',
    customerType: 'peer',
    customerLevel: 'V3',
    owner: '王销售',
    department: '华南区',
    settlementMethod: 'monthly',
    lastOrderDate: '2025-02-28',
  },
  {
    id: '5',
    companyName: '深圳智联供应链有限公司',
    code: 'C202503005',
    cooperationStatus: 'cooperating',
    customerType: 'terminal',
    customerLevel: 'V4',
    owner: '李客户',
    department: '华南区',
    settlementMethod: 'monthly',
    creditLimit: '100万',
    lastOrderDate: '2025-03-16',
  },
]);

const contractList = reactive<ContractRecord[]>([
  {
    id: '1',
    contractStatus: '已签署',
    leadName: '永利八达通-张三三',
    customerCode: 'C2025031001',
    companyFullName: '深圳永利八达通物流有限公司',
    creditCode: '91440300MA5DXXXX01',
    legalPerson: '张三',
    legalPersonIdCard: '440301199001011234',
    registerAddress: '深圳市宝安区福永街道XX路XX号',
    contactName: '张三三',
    contactPhone: '138****1234',
    contactEmail: 'zhangsan@example.com',
    contactIsDecisionMaker: true,
    signStatus: '电子签约',
    contractStart: '2025-01-01',
    contractEnd: '2025-12-31',
    settlement: '月结',
    creditLimit: '50万',
    salesOwner: '王销售',
    branch: '深圳网点',
    customerType: '直客',
    customerTag: 'VIP',
    industry: '储能产品',
    customerNature: '工贸一体',
    mainRoute: '中美',
    mainPlatform: '亚马逊',
    cargoType: '普货',
    mainProduct: '3C、家居',
    productType: 'FBA头程',
    estimatedVolume: '500',
    volumeUnit: '票/月',
    shippingFrequency: '周发',
    bankAccount: '6222021234567890123',
    accountName: '深圳永利八达通物流有限公司',
    bankName: '中国工商银行深圳分行',
    bankBranch: '福永支行',
    updatedAt: '2025-03-15',
    operateRecord: [
      { operateType: '创建签约', operateTime: '2025-03-15 10:30', operator: '王销售', content: '新建签约，客户编码 C2025031001' },
      { operateType: '提交审核', operateTime: '2025-03-15 12:00', operator: '王销售', content: '提交合同审核' },
      { operateType: '审核通过', operateTime: '2025-03-16 09:00', operator: '管理员', content: '合同审核通过，已生效' },
    ],
  },
  {
    id: '2',
    contractStatus: '待签署',
    leadName: '华东物流-李四',
    customerCode: 'C2025031002',
    companyFullName: '华东国际物流有限公司',
    creditCode: '91310000MA5EXXXX02',
    legalPerson: '李四',
    legalPersonIdCard: '310101198505052345',
    registerAddress: '上海市浦东新区XX路XX号',
    contactName: '李四',
    contactPhone: '186****5678',
    contactIsDecisionMaker: false,
    signStatus: '线下签约',
    contractStart: '2025-03-01',
    contractEnd: '2026-02-28',
    settlement: '周结',
    salesOwner: '李客户',
    branch: '上海网点',
    customerType: '同行',
    bankAccount: '6228481234567890123',
    accountName: '华东国际物流有限公司',
    bankName: '中国农业银行上海分行',
    bankBranch: '浦东支行',
    updatedAt: '2025-03-16',
    operateRecord: [{ operateType: '创建签约', operateTime: '2025-03-16 08:40', operator: '李客户', content: '新建签约，待发起签署' }],
  },
  {
    id: '3',
    contractStatus: '草稿中',
    leadName: '跨境优选-王五',
    customerCode: 'C2025031003',
    companyFullName: '跨境优选供应链管理有限公司',
    creditCode: '91440100MA5FXXXX03',
    legalPerson: '王五',
    legalPersonIdCard: '440106199208083456',
    registerAddress: '广州市天河区XX大道XX号',
    contactName: '王五',
    contactPhone: '139****9999',
    contactEmail: 'wangwu@example.com',
    contactIsDecisionMaker: true,
    signStatus: '电子签约',
    contractStart: '2024-06-01',
    contractEnd: '2025-05-31',
    settlement: '半月结',
    creditLimit: '30万',
    salesOwner: '陈销售',
    branch: '广州网点',
    customerType: '电商平台',
    customerTag: '普通',
    industry: '3C产品',
    customerNature: '外贸',
    mainRoute: '欧美',
    mainPlatform: 'TikTok、亚马逊',
    cargoType: '带电',
    mainProduct: '3C',
    productType: '海外仓补货',
    estimatedVolume: '200',
    volumeUnit: 'KG/月',
    shippingFrequency: '日发',
    bankAccount: '6225881234567890456',
    accountName: '跨境优选供应链管理有限公司',
    bankName: '中国建设银行广州分行',
    bankBranch: '天河支行',
    updatedAt: '2025-03-10',
    operateRecord: [{ operateType: '创建草稿', operateTime: '2025-03-10 09:10', operator: '陈销售', content: '新建签约草稿' }],
  },
]);

export function getLeadList(): LeadRecord[] {
  return leadList;
}

export function getCustomerList(): CustomerRecord[] {
  return customerList;
}

export function getContractList(): ContractRecord[] {
  return contractList;
}

export function getLeadById(id: string): LeadRecord | undefined {
  return leadList.find((item) => item.id === String(id));
}

export function getCustomerById(id: string): CustomerRecord | undefined {
  return customerList.find((item) => item.id === String(id));
}

export function deleteCustomerById(id: string): boolean {
  const idx = customerList.findIndex((item) => item.id === String(id));
  if (idx < 0) return false;
  customerList.splice(idx, 1);
  return true;
}

export function getContractById(id: string): ContractRecord | undefined {
  return contractList.find((item) => item.id === String(id));
}

export function createLead(input: CreateLeadInput): LeadRecord {
  const now = formatDateTimeLocal();
  const newLead: LeadRecord = {
    id: randomId('lead'),
    name: input.name,
    mobile: input.mobile,
    company: input.company || `${input.name}的公司`,
    source: input.source,
    status: 'new',
    owner: '未分配',
    updatedAt: now,
    followedAt: formatDateLocal(),
    category: input.category,
    level: input.level,
    addressDisplay: [input.city, input.area, input.address].filter(Boolean).join(' '),
    verified: false,
    attachments: {},
    profile: {
      industry: input.industry,
      mainChannel: input.mainChannel,
      mainPlatform: input.mainPlatform,
      customerType: input.customerType,
      productType: input.productType,
      estimatedVolume: input.estimatedVolume,
      volumeUnit: input.volumeUnit,
      cargoTags: input.cargoTags,
      shippingFrequency: input.shippingFrequency,
    },
    contacts: [
      {
        name: input.name,
        role: input.position,
        phone: input.mobile,
        email: input.email,
        wechat: input.wechat,
        isDecisionMaker: input.isDecisionMaker,
      },
    ],
    followUps: [],
    visits: [],
  };
  leadList.unshift(newLead);
  return newLead;
}

export function updateLead(id: string, updates: Partial<LeadRecord>): LeadRecord | undefined {
  const target = getLeadById(id);
  if (!target) return undefined;
  Object.assign(target, updates);
  target.updatedAt = formatDateTimeLocal();
  return target;
}

export function updateLeadStatus(id: string, status: LeadStatus): LeadRecord | undefined {
  return updateLead(id, { status });
}

export function updateLeadIdentity(
  id: string,
  payload: { verified: boolean; attachments: LeadRecord['attachments'] }
): LeadRecord | undefined {
  return updateLead(id, {
    verified: payload.verified,
    attachments: {
      ...(getLeadById(id)?.attachments ?? {}),
      ...(payload.attachments ?? {}),
    },
  });
}

export function createContract(input: CreateOrUpdateContractInput): ContractRecord {
  const now = formatDateTimeLocal();
  const lead = input.selectedLeadId ? getLeadById(input.selectedLeadId) : undefined;
  const record: ContractRecord = {
    id: randomId('contract'),
    contractStatus: '草稿中',
    leadName: lead ? `${lead.company}-${lead.name}` : undefined,
    customerCode: input.customerCode?.trim() || `C${formatDateLocal().replace(/-/g, '')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    companyFullName: input.companyFullName,
    creditCode: input.creditCode,
    legalPerson: input.legalPerson,
    legalPersonIdCard: input.legalPersonIdCard,
    registerAddress: input.registerAddress,
    contactName: input.contactName,
    contactPhone: input.contactPhone,
    contactEmail: input.contactEmail,
    contactIsDecisionMaker: input.contactIsDecisionMaker,
    signStatus: input.signStatus,
    contractStart: input.contractStart,
    contractEnd: input.contractEnd,
    settlement: input.settlement,
    creditLimit: input.creditLimit,
    salesOwner: input.salesOwner,
    branch: input.branch,
    customerType: input.customerType,
    customerTag: input.customerTag,
    industry: input.industry,
    customerNature: input.customerNature,
    mainRoute: input.mainRoute,
    mainPlatform: input.mainPlatform,
    cargoType: input.cargoType,
    mainProduct: input.mainProduct,
    productType: input.productType,
    estimatedVolume: input.estimatedVolume,
    volumeUnit: input.volumeUnit,
    shippingFrequency: input.shippingFrequency,
    bankAccount: input.bankAccount,
    accountName: input.accountName,
    bankName: input.bankName,
    bankBranch: input.bankBranch,
    updatedAt: formatDateLocal(),
    operateRecord: [
      {
        operateType: '创建草稿',
        operateTime: now,
        operator: input.salesOwner || '当前用户',
        content: '新建签约草稿',
      },
    ],
  };
  contractList.unshift(record);
  return record;
}

export function updateContract(id: string, updates: Partial<ContractRecord>): ContractRecord | undefined {
  const target = getContractById(id);
  if (!target) return undefined;
  Object.assign(target, updates);
  target.updatedAt = formatDateLocal();
  return target;
}

export function appendContractOperateRecord(
  id: string,
  row: Omit<ContractOperateRecord, 'operateTime'>
): void {
  const target = getContractById(id);
  if (!target) return;
  target.operateRecord.unshift({ ...row, operateTime: formatDateTimeLocal() });
}

export function updateContractStatus(
  id: string,
  status: ContractStatusType,
  row?: Omit<ContractOperateRecord, 'operateTime'>
): ContractRecord | undefined {
  const target = updateContract(id, { contractStatus: status });
  if (!target) return undefined;
  if (row) appendContractOperateRecord(id, row);
  return target;
}
