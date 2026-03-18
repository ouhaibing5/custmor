import { reactive } from 'vue';
import {
  defaultCustomerDetailConfig,
  type CustomerDetailConfig,
  type DataGroup,
  type OperateRecordRow,
} from './customerDetailConfig';

type CustomerId = string;

interface CustomerState {
  config: CustomerDetailConfig;
  contacts: CustomerContactItem[];
  addresses: CustomerAddressItem[];
}

const customerStateMap = reactive<Record<CustomerId, CustomerState>>({});

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj)) as T;
}

function nowTime(): string {
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function ensureCustomer(id: CustomerId): CustomerState {
  if (!customerStateMap[id]) {
    const config = deepClone(defaultCustomerDetailConfig);
    customerStateMap[id] = {
      config,
      contacts: buildInitialContacts(config),
      addresses: buildInitialAddresses(config),
    };
  }
  return customerStateMap[id];
}

export function getCustomerDetailConfigById(id: string): CustomerDetailConfig {
  return ensureCustomer(id).config;
}

export function updateCustomerGroupsById(id: string, groups: DataGroup[]): void {
  const state = ensureCustomer(id);
  state.config.dataGroups = groups;
  // 保持页面配置不变，仅更新数据
}

export function appendCustomerOperateRecord(id: string, row: Omit<OperateRecordRow, 'operateTime'>): void {
  const state = ensureCustomer(id);
  const list = (state.config.operateRecord ??= []);
  list.unshift({ ...row, operateTime: nowTime() });
}

function toDisplayText(value: unknown): string {
  if (value == null) return '';
  if (typeof value !== 'string') return '';
  const text = value.trim();
  if (text === '--') return '';
  return text;
}

function buildInitialContacts(config: CustomerDetailConfig): CustomerContactItem[] {
  const group = config.dataGroups.find((g) => g.groupTitle === '客户联系人');
  if (!group) return [];
  const read = (key: string) => toDisplayText(group.fields.find((f) => f.key === key)?.value);
  const name = read('contactPerson');
  const role = read('contactPosition');
  const phone = read('contactPhone');
  const email = read('email');
  const wechat = read('wechat');
  const remark = read('contactRemark');
  if (!name && !phone && !email && !wechat) return [];
  return [
    {
      id: `contact_init_${Date.now()}`,
      name: name || '未命名联系人',
      role: role || undefined,
      phone: phone || undefined,
      email: email || undefined,
      wechat: wechat || undefined,
      isDecisionMaker: remark.includes('决策人'),
    },
  ];
}

function buildInitialAddresses(config: CustomerDetailConfig): CustomerAddressItem[] {
  const group = config.dataGroups.find((g) => g.groupTitle === '地址');
  if (!group) return [];
  const read = (key: string) => toDisplayText(group.fields.find((f) => f.key === key)?.value);
  const addressDetail = read('addressDetail');
  if (!addressDetail) return [];
  return [
    {
      id: `address_init_${Date.now()}`,
      addressType: read('addressType'),
      addressContact: read('addressContact'),
      addressPhone: read('addressPhone'),
      addressDetail,
    },
  ];
}

function syncLegacyContactFields(state: CustomerState): void {
  const group = state.config.dataGroups.find((g) => g.groupTitle === '客户联系人');
  if (!group) return;
  const first = state.contacts[0];
  const set = (key: string, value: string) => {
    const f = group.fields.find((x) => x.key === key);
    if (f) f.value = value || '--';
  };
  set('contactPerson', first?.name ?? '');
  set('contactPosition', first?.role ?? '');
  set('contactPhone', first?.phone ?? '');
  set('email', first?.email ?? '');
  set('wechat', first?.wechat ?? '');
  set('contactRemark', first?.isDecisionMaker ? '关键决策人' : '');
}

function syncLegacyAddressFields(state: CustomerState): void {
  const group = state.config.dataGroups.find((g) => g.groupTitle === '地址');
  if (!group) return;
  const first = state.addresses[0];
  const set = (key: string, value: string) => {
    const f = group.fields.find((x) => x.key === key);
    if (f) f.value = value || '--';
  };
  set('addressType', first?.addressType ?? '');
  set('addressContact', first?.addressContact ?? '');
  set('addressPhone', first?.addressPhone ?? '');
  set('addressDetail', first?.addressDetail ?? '');
}

/** 客户联系人表单数据（与 AddContact 一致） */
export interface CustomerContactForm {
  name: string;
  role?: string;
  phone?: string;
  email?: string;
  wechat?: string;
  isDecisionMaker?: boolean;
}

export interface CustomerContactItem extends CustomerContactForm {
  id: string;
}

/** 新增/更新客户联系人：更新「客户联系人」分组字段 */
export function addCustomerContact(customerId: string, data: CustomerContactForm): void {
  const state = ensureCustomer(customerId);
  state.contacts.push({
    id: `contact_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: data.name,
    role: data.role,
    phone: data.phone,
    email: data.email,
    wechat: data.wechat,
    isDecisionMaker: data.isDecisionMaker,
  });
  syncLegacyContactFields(state);
}

/** 新增地址表单数据 */
export interface CustomerAddressForm {
  addressType: string;
  addressContact: string;
  addressPhone: string;
  addressDetail: string;
}

export interface CustomerAddressItem extends CustomerAddressForm {
  id: string;
}

/** 新增/更新客户地址：更新「地址」分组字段 */
export function addCustomerAddress(customerId: string, data: CustomerAddressForm): void {
  const state = ensureCustomer(customerId);
  state.addresses.push({
    id: `address_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    addressType: data.addressType,
    addressContact: data.addressContact,
    addressPhone: data.addressPhone,
    addressDetail: data.addressDetail,
  });
  syncLegacyAddressFields(state);
}

export function getCustomerContacts(customerId: string): CustomerContactItem[] {
  return ensureCustomer(customerId).contacts;
}

export function getCustomerAddresses(customerId: string): CustomerAddressItem[] {
  return ensureCustomer(customerId).addresses;
}
