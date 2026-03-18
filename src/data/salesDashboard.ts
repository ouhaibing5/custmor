/**
 * 销售看板统计数据
 * 线索/客户/签约统一来自 crmStore；外勤来自 fieldworkAppends。
 */
import { getFieldworkList } from './fieldworkAppends';
import type { FieldworkOutType, FieldworkStatus } from './fieldworkAppends';
import { getContractList, getCustomerList, getLeadList } from './crmStore';

export interface DashboardFilters {
  department?: string;
  person?: string;
}

export interface LeadStats {
  total: number;
  new: number;
  following: number;
  aboutToDrop: number;
  pendingAssign: number;
  won: number;
  lost: number;
  conversionRate: number;
}

export interface CustomerStats {
  total: number;
  cooperating: number;
  noOrder: number;
}

export interface ContractStats {
  total: number;
  draft: number;
  pendingApproval: number;
  rejected: number;
  pendingSign: number;
  signing: number;
  signed: number;
}

export interface FieldworkStats {
  total: number;
  byStatus: Record<FieldworkStatus, number>;
  byOutType: Record<FieldworkOutType, number>;
}

const defaultPersonToDepartment: Record<string, string> = {
  王销售: '华东区',
  李客户: '华东区',
  陈销售: '华北区',
  未分配: '华东区',
};

function buildPersonToDepartment(): Record<string, string> {
  const map: Record<string, string> = { ...defaultPersonToDepartment };
  getCustomerList().forEach((item) => {
    if (item.owner && item.department) {
      map[item.owner] = item.department;
    }
  });
  return map;
}

function buildPersonOptions(): string[] {
  const set = new Set<string>();
  getLeadList().forEach((item) => item.owner && set.add(item.owner));
  getCustomerList().forEach((item) => item.owner && set.add(item.owner));
  getContractList().forEach((item) => item.salesOwner && set.add(item.salesOwner));
  getFieldworkList().forEach((item) => item.staffName && set.add(item.staffName));
  return Array.from(set).sort();
}

function buildDepartmentOptions(): string[] {
  const set = new Set<string>();
  Object.values(buildPersonToDepartment()).forEach((d) => d && set.add(d));
  return Array.from(set).sort();
}

export function getDepartmentOptions(): string[] {
  const options = buildDepartmentOptions();
  return options.length ? options : ['华东区', '华北区', '华南区'];
}

export function getPersonOptions(): string[] {
  return buildPersonOptions();
}

function matches(filters: DashboardFilters | undefined, person?: string, department?: string): boolean {
  if (!filters || (!filters.department && !filters.person)) return true;
  const map = buildPersonToDepartment();
  const personDept = department ?? (person ? map[person] : undefined);
  if (filters.person && person !== filters.person) return false;
  if (filters.department && personDept !== filters.department) return false;
  return true;
}

export function getLeadStats(filters?: DashboardFilters): LeadStats {
  const list = getLeadList().filter((item) => matches(filters, item.owner));
  const total = list.length;
  const won = list.filter((item) => item.status === 'won').length;
  return {
    total,
    new: list.filter((item) => item.status === 'new').length,
    following: list.filter((item) => item.status === 'following').length,
    aboutToDrop: list.filter((item) => item.status === 'aboutToDrop').length,
    pendingAssign: list.filter((item) => item.status === 'pendingAssign').length,
    won,
    lost: list.filter((item) => item.status === 'lost').length,
    conversionRate: total > 0 ? Math.round((won / total) * 100) : 0,
  };
}

export function getCustomerStats(filters?: DashboardFilters): CustomerStats {
  const list = getCustomerList().filter((item) => matches(filters, item.owner, item.department));
  return {
    total: list.length,
    cooperating: list.filter((item) => item.cooperationStatus === 'cooperating').length,
    noOrder: list.filter((item) => item.cooperationStatus === 'noOrder').length,
  };
}

export function getContractStats(filters?: DashboardFilters): ContractStats {
  const list = getContractList().filter((item) => matches(filters, item.salesOwner));
  return {
    total: list.length,
    draft: list.filter((item) => item.contractStatus === '草稿中').length,
    pendingApproval: list.filter((item) => item.contractStatus === '待审批').length,
    rejected: list.filter((item) => item.contractStatus === '审批驳回').length,
    pendingSign: list.filter((item) => item.contractStatus === '待签署').length,
    signing: list.filter((item) => item.contractStatus === '签署中').length,
    signed: list.filter((item) => item.contractStatus === '已签署').length,
  };
}

export function getFieldworkStats(filters?: DashboardFilters): FieldworkStats {
  const personToDepartment = buildPersonToDepartment();
  let list = getFieldworkList();
  if (filters?.person) {
    list = list.filter((item) => item.staffName === filters.person);
  }
  if (filters?.department) {
    list = list.filter((item) => personToDepartment[item.staffName] === filters.department);
  }
  const byStatus: Record<FieldworkStatus, number> = {
    未复核: 0,
    已复核: 0,
    无效: 0,
  };
  const byOutType: Record<FieldworkOutType, number> = {
    客户拜访: 0,
    展会: 0,
    出差: 0,
    应酬: 0,
    其他: 0,
  };
  list.forEach((item) => {
    byStatus[item.status]++;
    byOutType[item.outType]++;
  });
  return {
    total: list.length,
    byStatus,
    byOutType,
  };
}
