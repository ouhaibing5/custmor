/**
 * 根据 id 解析客户名称、线索公司名，供跟进记录列表等使用。
 * 数据来自统一 crmStore，确保与列表/看板同源。
 */
import { getCustomerById, getLeadById } from './crmStore';

export function getCustomerNameById(id: string): string {
  return getCustomerById(id)?.companyName ?? `客户 ${id}`;
}

export function getLeadCompanyById(id: string): string {
  return getLeadById(id)?.company ?? `线索 ${id}`;
}
