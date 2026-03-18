/**
 * 客户详情页配置（与产品 JSON 结构一致，便于后续接口替换）
 */
export type FieldType = 'text' | 'link' | 'phone' | 'date' | 'tag' | 'table';

export interface DataField {
  label: string;
  key: string;
  value: string | string[] | Record<string, unknown>[];
  type: FieldType;
  tagType?: string | string[];
  tableColumns?: { label: string; key: string }[];
  remark?: string;
}

export interface DataGroup {
  groupTitle: string;
  groupIcon?: string;
  collapsible?: boolean;
  fields: DataField[];
}

export interface OperateBtn {
  label: string;
  type: 'primary' | 'default' | 'danger';
  icon: string;
  action: string;
  permission?: string;
  confirm?: boolean;
  confirmText?: string;
}

export interface PageConfig {
  pageTitle: string;
  pageDesc?: string;
  layout: 'card' | 'list' | 'table';
  showBackBtn?: boolean;
  showEditBtn?: boolean;
  showExportBtn?: boolean;
  operateBtns?: OperateBtn[];
}

/** 操作记录（用于 跟进记录 区域的 操作记录 页签） */
export interface OperateRecordRow {
  operateType: string;
  operateTime: string;
  operator: string;
  content: string;
}

export interface CustomerDetailConfig {
  pageConfig: PageConfig;
  dataGroups: DataGroup[];
  operateRecord?: OperateRecordRow[];
}

export const defaultCustomerDetailConfig: CustomerDetailConfig = {
  pageConfig: {
    pageTitle: '客户信息详情',
    pageDesc: '深圳永利八达通物流有限公司全维度信息',
    layout: 'card',
    showBackBtn: true,
    showEditBtn: true,
    showExportBtn: true,
    operateBtns: [
      { label: '编辑', type: 'primary', icon: 'edit', action: 'editCustomer', permission: 'customer:edit' },
      { label: '跟进记录', type: 'default', icon: 'history', action: 'viewFollowRecord', permission: 'customer:follow:view' },
      { label: '订单数据', type: 'default', icon: 'order', action: 'viewOrderData', permission: 'order:view' },
      {
        label: '删除',
        type: 'danger',
        icon: 'delete',
        action: 'deleteCustomer',
        permission: 'customer:delete',
        confirm: true,
        confirmText: '确认删除该客户信息吗？删除后不可恢复！',
      },
    ],
  },
  dataGroups: [
    {
      groupTitle: '基础信息',
      groupIcon: 'info',
      collapsible: false,
      fields: [
        { label: '公司全称', key: 'companyFullName', value: '深圳永利八达通物流有限公司', type: 'text', remark: '' },
        { label: '公司简称', key: 'companyShortName', value: '永利八达通', type: 'text', remark: '' },
        { label: '客户编码', key: 'customerCode', value: 'TADO', type: 'text', remark: '唯一标识编码' },
        { label: '签约状态', key: 'signStatus', value: '已签约', type: 'tag', tagType: 'success', remark: '' },
        { label: '法人代表', key: 'legalPerson', value: '陶大大', type: 'text', remark: '' },
        { label: '法人身份证', key: 'legalPersonIdCard', value: '43101237****2121', type: 'text', remark: '已脱敏处理' },
        { label: '社会信用代码', key: 'creditCode', value: '91440300080784879C', type: 'text', remark: '' },
        { label: '省份城市', key: 'provinceCity', value: '广东省 深圳市', type: 'text', remark: '' },
        { label: '注册地址', key: 'registerAddress', value: '深圳市宝安区福永街道福围社区第一工业区101广厦路', type: 'text', remark: '' },
        { label: '客户类型', key: 'customerCoopType', value: '直客', type: 'text', remark: '' },
        { label: '开通日期', key: 'openDate', value: '2025-01-12', type: 'date', remark: '' },
        { label: '合同期限', key: 'contractPeriod', value: '2025-01-12 至 2026-01-13', type: 'text', remark: '' },
        { label: '网点', key: 'branch', value: '上海网点', type: 'text', remark: '' },
        { label: '客户标签', key: 'customerTag', value: ['V1客户', '老客户', '新开客户'], type: 'tag', tagType:['info', 'info', 'info'], remark: '' },
      ],
    },
    {
      groupTitle: '附件',
      groupIcon: 'attach_file',
      collapsible: false,
      fields: [
        { label: '营业执照', key: 'businessLicense', value: '', type: 'text', remark: '' },
        { label: '身份证正面', key: 'idFront', value: '', type: 'text', remark: '' },
        { label: '身份证反面', key: 'idBack', value: '', type: 'text', remark: '' },
        { label: '服务合同', key: 'serviceContract', value: '', type: 'text', remark: '' },
      ],
    },
    {
      groupTitle: '客户画像',
      groupIcon: 'person',
      collapsible: true,
      fields: [
        { label: '客户行业', key: 'customerIndustry', value: '电商', type: 'text', remark: '' },
        { label: '主营渠道', key: 'mainChannel', value: '中美线', type: 'text', remark: '' },
        { label: '主营平台', key: 'mainPlatform', value: ['TK', '亚马逊', '速卖通'], type: 'tag', tagType: ['info', 'info', 'info'], remark: '' },
        { label: '产品类型', key: 'productType', value: '海外仓', type: 'text', remark: '' },
        { label: '预估货量', key: 'estimatedCargoVolume', value: '1000票/月', type: 'text', remark: '月度预估' },
        { label: '货物标签', key: 'cargoTag', value: ['数码', '普货'], type: 'tag', tagType: ['info', 'success'], remark: '' },
        { label: '发货频率', key: 'deliveryFrequency', value: '日发', type: 'text', remark: '' },
        { label: '客户性质', key: 'customerNature', value: '工贸一体', type: 'text', remark: '' },
      ],
    },
    {
      groupTitle: '服务人员',
      groupIcon: 'people',
      collapsible: false,
      fields: [
        { label: '销售人员', key: 'salesPerson', value: '张三三', type: 'text', remark: '' },
        { label: '港前客服', key: 'portService', value: '李服务', type: 'text', remark: '' },
        { label: '港航客服', key: 'customerService', value: '张三丰', type: 'text', remark: '' },
      ],
    },
    {
      groupTitle: '客户联系人',
      groupIcon: 'contacts',
      collapsible: true,
      fields: [
        { label: '主要联系人', key: 'contactPerson', value: '张三三', type: 'text', remark: '' },
        { label: '职位', key: 'contactPosition', value: '负责人', type: 'text', remark: '' },
        { label: '联系电话', key: 'contactPhone', value: '1344433222', type: 'phone', remark: '优先联系方式' },
        { label: '微信号', key: 'wechat', value: '--', type: 'text', remark: '无' },
        { label: '邮箱', key: 'email', value: '--', type: 'text', remark: '无' },
        { label: '备注', key: 'contactRemark', value: '--', type: 'text', remark: '' },
      ],
    },
    {
      groupTitle: '银行账户',
      groupIcon: 'account_balance',
      collapsible: true,
      fields: [
        { label: '银行账号', key: 'bankAccount', value: '4534503435****34534', type: 'text', remark: '已脱敏处理' },
        { label: '账号名称', key: 'accountName', value: '华为技术有限公司', type: 'text', remark: '' },
        { label: '银行名称', key: 'bankName', value: '工商银行', type: 'text', remark: '' },
        { label: '开户行名称', key: 'bankBranch', value: '中国工商银行深圳分行', type: 'text', remark: '' },
      ],
    },
    {
      groupTitle: '地址',
      groupIcon: 'place',
      collapsible: true,
      fields: [
        { label: '地址类型', key: 'addressType', value: '提货地址', type: 'text', remark: '' },
        { label: '地址联系人', key: 'addressContact', value: '张三三', type: 'text', remark: '' },
        { label: '地址联系电话', key: 'addressPhone', value: '1344433222', type: 'phone', remark: '' },
        { label: '详细地址', key: 'addressDetail', value: '深圳市宝安区福永街道福围社区第一工业区101广厦路', type: 'text', remark: '' },
      ],
    },
    {
      groupTitle: '物流产品',
      groupIcon: 'local_shipping',
      collapsible: true,
      fields: [
        {
          label: '物流产品',
          key: 'logisticsProducts',
          value: [
            { productCode: 'QRST', productName: '大陆UPS红单', status: '通用', createDate: '2026-03-23' },
            { productCode: 'MNOP', productName: '中美海运专线', status: '个性', createDate: '2026-02-16' },
          ],
          type: 'table',
          tableColumns: [
            { label: '产品编码', key: 'productCode' },
            { label: '产品名称', key: 'productName' },
            { label: '状态', key: 'status' },
            { label: '录入日期', key: 'createDate' },
          ],
          remark: '',
        },
      ],
    },
    {
      groupTitle: '业务系统',
      groupIcon: 'computer',
      collapsible: true,
      fields: [
        {
          label: '系统账号',
          key: 'systemAccounts',
          value: [
            { sysType: 'K9', sysCode: 'QRST', sysName: '小米科技', settlementType: '月结', balance: '704元', status: '已签约' },
            { sysType: 'T6', sysCode: 'MNOP', sysName: '小米米家', settlementType: '预存', balance: '182元', status: '已签约' },
          ],
          type: 'table',
          tableColumns: [
            { label: '系统类型', key: 'sysType' },
            { label: '系统编码', key: 'sysCode' },
            { label: '系统名称', key: 'sysName' },
            { label: '结算方式', key: 'settlementType' },
            { label: '费用余额', key: 'balance' },
            { label: '状态', key: 'status' },
          ],
          remark: '',
        },
      ],
    },
  ],
  operateRecord: [
    { operateType: '修改', operateTime: '2026-07-17', operator: '李怡悦', content: '修改客户联系电话' },
    { operateType: '上传附件', operateTime: '2026-07-16', operator: '潘夏彤', content: '上传营业执照附件' },
  ],
};
