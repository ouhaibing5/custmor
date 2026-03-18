# 客户管理系统 PRD 需求文档

## 一、产品概述

### 1.1 产品名称与定位
- **产品名称**：客户管理系统（CRM）
- **产品定位**：面向销售与客服的移动端/Web 客户与线索管理应用，覆盖线索跟进、客户信息、签约流程、外勤记录等全流程。

### 1.2 技术栈
- **前端**：Vue 3 + TypeScript + Vue Router + Vite
- **UI**：Material Icons、自定义组件与样式
- **数据**：当前为前端 Mock 数据（`reactive` 内存存储），预留与后端 API 对接的配置化结构

### 1.3 文档说明
- 本文档基于当前已实现功能整理，作为产品需求与开发对齐的基准。
- 数据模型、页面配置（如客户详情 `customerDetailConfig.ts`）已按“与产品 JSON 结构一致”设计，便于后续接口替换。

---

## 二、用户角色与使用场景

| 角色       | 使用场景简述 |
|------------|--------------|
| 销售人员   | 录入/跟进线索，转签约，记录外勤拜访 |
| 客服/运营  | 查看客户详情、跟进记录、订单与合同信息 |
| 管理员     | （当前未单独实现）后续可扩展权限与操作记录 |

---

## 三、信息架构与路由

### 3.1 主导航（底部 Tab）
- **线索** `/leads` — 线索列表
- **客户** `/customers` — 客户列表
- **签约** `/contracts` — 签约列表
- **外勤** `/fieldwork` — 外勤列表
- **我的** `/me` — 个人中心（含「跟进记录」入口，其余占位）

### 3.2 路由一览

| 路径 | 名称 | 说明 |
|------|------|------|
| `/` | - | 重定向至 `/leads` |
| `/leads` | LeadList | 线索列表（Tab 内） |
| `/leads/new` | AddLead | 新增线索 |
| `/leads/:id` | LeadDetail | 线索详情 |
| `/leads/:id/follow` | LeadFollow | 线索-新建跟进 |
| `/leads/:id/contacts/new` | AddContact | 线索-新增联系人 |
| `/leads/:leadId/contract/new` | AddContractFromLead | 从线索发起签约 |
| `/customers` | CustomerList | 客户列表（Tab 内） |
| `/customers/:id` | CustomerDetail | 客户详情 |
| `/customers/:id/edit` | CustomerEdit | 客户编辑 |
| `/customers/:id/follow` | CustomerFollow | 客户-新增跟进 |
| `/customers/:id/contacts/new` | CustomerAddContact | 客户-新增联系人 |
| `/customers/:id/addresses/new` | CustomerAddAddress | 客户-新增地址 |
| `/contracts` | ContractList | 签约列表（Tab 内） |
| `/contracts/new` | AddContract | 新增签约（独立入口） |
| `/contracts/:id` | ContractDetail | 签约详情 |
| `/fieldwork` | FieldworkList | 外勤列表（Tab 内） |
| `/fieldwork/new` | AddFieldwork | 新增外勤 |
| `/fieldwork/:id` | FieldworkDetail | 外勤详情 |
| `/follows` | FollowRecordList | 跟进记录列表（客户/线索统一入口，支持 ?tab=customer \| lead） |
| `/me/dashboard` | SalesDashboard | 销售看板（线索转化、客户/签约、外勤统计） |
| `/me` | MePage | 我的（含销售看板、跟进记录入口） |

---

## 四、功能模块详述

### 4.1 线索模块（Leads）

#### 4.1.1 线索列表（LeadList）
- **能力**：列表展示、Tab 筛选、关键词搜索、更多筛选（抽屉）、空状态、右下角 FAB 新增。
- **Tab**：全部 / 新线索 / 跟进中 / 即将掉库 / 待分配 / 已成交 / 已流失。
- **列表项字段**：姓名、状态标签、主营渠道/平台/客户性质标签、手机号、公司、线索来源、负责人、更新时间。
- **筛选条件（抽屉）**：线索来源、销售员、跟进日期（今天/昨天/本周/本月）、主营渠道、主营平台。
- **搜索**：占位符「搜索姓名、公司或手机号」。

#### 4.1.2 新增线索（AddLead）
- **分组与字段**：
  - **线索分类**：类型（必填，终端客户/渠道客户）、级别（A/B/C）、来源（必填，官网注册/线下活动/渠道分配等）。
  - **公司信息**：公司名称、城市、区域、详细地址。
  - **联系人信息**：联系人（必填）、职务、关键决策人勾选、电话（必填）、邮箱、微信。
  - **业务需求**：客户行业、主营渠道、主营平台、客户性质、产品类型、预估货量+单位、货物标签、发货频率、主营类目、备注。
- **校验**：必填项校验（类型、来源、联系人、电话等），提交前统一提示。
- **提交**：提交后跳转回线索列表（当前为前端 Mock 写入）。

#### 4.1.3 线索详情（LeadDetail）
- **展示区块**：
  - 基本信息：分类、级别、公司名称、实名状态图标、客户地址、线索来源、负责人、更新时间。
  - 客户核心画像：客户行业、主营渠道、主营平台、产品类型、预估货量、货物标签、发货频率、客户性质等。
  - 附件：营业执照、身份证正/反面（网格式缩略图，已上传/未上传）。
  - 联系人：列表展示（姓名、职务、电话、邮箱、微信、是否决策人），可拨号。
  - 跟进与拜访记录：时间轴，合并「跟进」与「拜访」，展示内容、时间、方式、创建人、附件；提供「查看全部跟进」链接跳转 `/follows?tab=lead`。
- **操作按钮**：签约（跳转从该线索新建签约）、新建跟进、新增联系人、更多（如分配、转客户、掉库等，按实现为准）。

#### 4.1.4 新建跟进（LeadFollow）
- **记录类型**：跟进 / 拜访（切换）。
- **跟进方式**：电话 / 微信 / 短信 / 其他（选填）。
- **跟进内容**：多行文本（必填）。
- **拜访**：展示「拜访地点」输入。
- **附件**：图片、PDF、Word，最多 N 个。
- **提交**：写入线索维度跟进/拜访数据，返回线索详情。

#### 4.1.5 新增联系人（AddContact）
- **字段**：姓名（必填）、职务、手机、邮箱、微信、是否决策人（开关）。
- **归属**：绑定当前线索 `leadId`，提交后写入该线索的联系人列表并返回详情。

---

### 4.2 客户模块（Customers）

#### 4.2.1 客户列表（CustomerList）
- **能力**：列表、Tab、搜索、更多筛选、无 FAB（客户由签约/线索转化产生）。
- **Tab**：全部 / 合作中 / 未下单。
- **列表项**：公司名称、合作状态标签、客户类型标签、编号、客户级别、结算方式·信用额度、最新下单日期、负责人、时间信息。
- **筛选**：合作状态、客户类型、结算方式、最新下单日期（今天/昨天/本周/本月）。
- **搜索**：占位「搜索公司全称、编号」。

#### 4.2.2 客户详情（CustomerDetail）
- **配置驱动**：由 `customerDetailConfig.ts` 的 `PageConfig` + `dataGroups` 驱动，支持后续接口替换同一套结构。
- **页面配置**：标题、描述、布局（card）、是否显示返回/编辑/导出、操作按钮（编辑、跟进记录、订单数据、删除等，含权限 key 与二次确认）。
- **数据分组（dataGroups）**：
  - 基础信息：公司全称/简称、客户编码、签约状态、法人、身份证（脱敏）、社会信用代码、省份城市、注册地址、客户类型、开通日期、合同期限、网点、客户标签等。
  - 附件：营业执照、身份证正/反面、服务合同。
  - 客户画像：客户行业、主营渠道、主营平台、产品类型、预估货量、货物标签、发货频率、客户性质（可折叠）。
  - 服务人员：销售人员、港前客服、港航客服。
  - 客户联系人：主要联系人、职位、联系电话（可拨号）、微信号、邮箱、备注（可折叠）。
  - 银行账户：银行账号（脱敏）、账号名称、银行名称、开户行（可折叠）。
  - 地址：地址类型、联系人、电话、详细地址（可折叠）。
  - 物流产品：表格（产品编码、产品名称、状态、录入日期）（可折叠）。
  - 业务系统：表格（系统类型、编码、名称、结算方式、费用余额、状态）（可折叠）。
- **基础信息区**：签约状态与合同期限合并展示；客户标签下可展示近 30 天下单量、最近下单日期；工商信息可折叠。
- **锚点页签**：根据分组生成锚点，点击滚动到对应区块。
- **跟进与操作**：页签切换「跟进记录」/「操作记录」；跟进记录为时间轴展示（合并 Mock 与 `customerFollowAppends`）；提供「查看全部跟进」链接跳转 `/follows?tab=customer`。
- **操作**：导出、更多（编辑、跟进记录、订单数据、删除等），删除带二次确认。

#### 4.2.3 客户跟进（CustomerFollow）
- 与线索跟进形态一致：记录类型（跟进/拜访）、跟进方式、内容、拜访地点、附件。
- 数据写入客户维度（`customerFollowAppends.ts`），与线索跟进存储分离。

#### 4.2.4 客户编辑（CustomerEdit）
- **入口**：客户详情「编辑」进入。
- **能力**：按配置可编辑分组（基础信息、客户画像、客户联系人、地址等）字段，提交后更新 `customerAppends` 并写操作记录，返回客户详情。

#### 4.2.5 客户新增地址（AddAddress）
- **入口**：客户详情「地址」分组「新增」进入。
- **字段**：地址类型、联系人、电话、详细地址等；提交后写入客户地址数据并返回客户详情。

---

### 4.3 签约模块（Contracts）

#### 4.3.1 签约列表（ContractList）
- **能力**：列表、Tab、搜索、更多筛选、右下角 FAB 新增。
- **Tab**：全部 / 草稿中 / 待审批 / 审批驳回 / 待签署 / 签署中 / 已签署。
- **列表项**：公司全称、合同状态标签、客户类型/客户标签、客户编码、合同期限、结算·授信、联系人·电话、负责销售、更新时间。
- **筛选**：合同状态、结算方式、客户类型、负责销售、服务网点、合同期限（本月/本季/本年）。
- **搜索**：占位「搜索公司全称、客户编码、联系人」。

#### 4.3.2 新增签约（AddContract）
- **入口**：支持从线索详情「签约」进入（带 leadId）或从签约列表 FAB 进入。
- **分组与字段**：
  - **主体资质**：线索名称（下拉选线索）、公司全称、社会信用代码、法人姓名、法人身份证号、注册地址、实名资料（营业执照、身份证正/反面）上传位。
  - **联系人**：联系人名称、电话、邮箱、是否决策人。
  - **签约信息**：客户编码（只读/自动生成）、签约方式（电子签约/线下签约）、合同开始/结束日期、结算方式（现结/周结/半月结/月结/预存）、授信额度、负责销售、服务网点、客户类型、客户标签。
  - **业务需求**：客户行业、客户性质、主营线路、主营平台、货物类型、主要产品、产品类型、预估货量、发货频率等。
- **校验**：主体与签约信息必填项校验。
- **提交**：写入签约列表并跳转签约详情或列表。

#### 4.3.3 签约详情（ContractDetail）
- **区块**：主体资质（含实名资料缩略图）、联系人（含拨号）、签约信息（含当前状态标签）、业务需求。
- **操作记录**：时间轴展示（与线索跟进时间轴样式一致），展示操作类型、操作时间、操作内容、操作人；空态为「暂无操作记录」。
- **状态**：草稿中/待审批/审批驳回/待签署/签署中/已签署。
  - **草稿中**：内容区下方展示一行两列按钮「修改」「提交」（通用主按钮/描边按钮样式），修改跳转签约编辑或新建、提交为提交审核（当前为占位）。
  - **待签署**：底部固定栏展示「发起签署」主按钮。
- **操作**：返回、修改、提交、发起签署（按状态展示）。

---

### 4.4 外勤模块（Fieldwork）

#### 4.4.1 外勤列表（FieldworkList）
- **能力**：列表、Tab、搜索、更多筛选、右下角 FAB 新增。
- **Tab**：全部 / 未复核 / 已复核 / 无效。
- **列表项**：关联客户（或「未关联客户」）、状态标签、外出类型、人员、时间范围、打卡地址、沟通内容摘要、开始时间。
- **筛选**：状态、外出类型（客户拜访/展会/出差/应酬/其他）、人员、日期范围（今天/本周/本月）。
- **搜索**：占位「搜索客户、人员、沟通内容」。

#### 4.4.2 新增外勤（AddFieldwork）
- **字段**：人员（下拉）、外出类型（必填）、关联客户（可选）、开始时间（必填）、结束时间、打卡地址、沟通内容（必填）、图片（最多 9 张，支持图片）。
- **校验**：外出类型、开始时间、沟通内容必填。
- **提交**：写入 `fieldworkAppends.ts` 的列表并跳转外勤列表；状态由业务约定（如新建为未复核）。

#### 4.4.3 外勤详情（FieldworkDetail）
- **展示**：基本信息（人员、外出类型、状态）、关联客户（可跳客户详情）、时间与地点（开始/结束、打卡地址，可打开地图/图片弹层）、沟通内容、图片列表、操作记录。
- **操作**：状态为「未复核」时可复核（有效→已复核 / 无效，无效需填原因）；可查看打卡位置与图片弹层。

---

### 4.5 我的（Me）
- **当前能力**：页面标题「我的」；入口「销售看板」跳转 `/me/dashboard`；入口「跟进记录」跳转 `/follows`（图标+文案+右箭头）；其余为占位「个人中心，敬请期待」。
- **可规划**：登录/个人信息、设置、权限说明、关于等。

### 4.6 销售看板（SalesDashboard，面向销售管理层）

#### 4.6.1 销售看板页（/me/dashboard）
- **入口**：我的页「销售看板」。
- **能力**：汇总展示线索转化、客户/签约统计、外勤统计，供销售管理层一览。
- **线索转化**：线索总数、新线索/跟进中/即将掉公/待分配/已成交/已关闭数量、转化率（已成交/总数）。
- **客户与签约**：客户总数、合作中/未下单；签约总数、草稿中/待签署/已签署等。
- **外勤统计**：外勤总数；按状态（未复核/已复核/无效）、按类型（客户拜访/展会/出差/应酬/其他）。
- **数据来源**：外勤统计实时来自 `fieldworkAppends`；线索/客户/签约当前为 Mock 汇总（`salesDashboard.ts`），后续可改为列表 API 或统计 API。

### 4.7 跟进记录模块（FollowRecordList）

#### 4.7.1 跟进记录列表（/follows）
- **入口**：我的页「跟进记录」；客户详情/线索详情「查看全部跟进」（支持 query `?tab=customer` / `?tab=lead` 默认选中对应 Tab）。
- **能力**：Tab 切换「客户跟进」「线索跟进」、关键词搜索、卡片列表、空态提示。
- **列表项**：客户名称或线索公司（可点击跳转详情）、类型标签（跟进/拜访）、时间、方式、内容摘要、操作人；拜访展示地址。点击整卡进入客户详情或线索详情。
- **数据**：来自 `customerFollowAppends`、`leadDetailAppends` 的扁平聚合；客户/线索名称通过 `entityLookup.ts` 解析；支持初始化 Mock 静态数据。

---

## 五、数据模型与存储

### 5.1 线索（Lead）
- **列表项**：id, name, mobile, company, source, status, owner, updatedAt, followedAt, mainChannel, mainPlatform, customerType。
- **状态**：new / following / aboutToDrop / pendingAssign / won / lost。
- **详情扩展**：category, level, addressDisplay, verified, attachments{ businessLicense, idFront, idBack }, profile（画像）, contacts[], followUps[], visits[]。
- **存储**：列表在 LeadList.vue 内 `reactive`；详情 seed 在 LeadDetail.vue；跟进/拜访/联系人用 `leadDetailAppends.ts` 按 leadId 存储。

### 5.2 客户（Customer）
- **列表项**：id, companyName, code, cooperationStatus, customerType, customerLevel, owner, department, settlementMethod, creditLimit, lastOrderDate。
- **合作状态**：noOrder / cooperating。**客户类型**：peer / terminal。**结算方式**：prepay / weekly / monthly。
- **详情**：由 `customerDetailConfig.ts` 的 dataGroups 描述，字段类型含 text/link/phone/date/tag/table；操作记录 operateRecord 用于跟进记录页签等。

### 5.3 签约（Contract）
- **列表项**：id, customerCode, companyFullName, contractStatus, contractStart, contractEnd, settlement, creditLimit, salesOwner, branch, customerType, customerTag, contactName, contactPhone, leadName, updatedAt。
- **合同状态**：草稿中、待审批、审批驳回、待签署、签署中、已签署。
- **详情**：主体、联系人、签约信息、业务需求等与新增表单一致；实名资料为图片 URL 或占位。

### 5.4 外勤（Fieldwork）
- **字段**：id, staffId, staffName, outType, status, customerId, customerName, content, images[], startTime, endTime, checkInAddress, invalidReason, operationLog[], createdAt, updatedAt。
- **状态**：未复核、已复核、无效。**外出类型**：客户拜访、展会、出差、应酬、其他。
- **存储**：`fieldworkAppends.ts` 的 reactive 列表及 get/add/getById/update/appendOperateLog 方法；支持 Mock 初始化。

### 5.5 跟进与拜访
- **线索维度**（leadDetailAppends）：FollowUpRecord（id, content, time, creator, method, attachments[]）；VisitRecord 继承并增加 address；ContactRecord（name, role, phone, email, wechat, isDecisionMaker）。支持 `getAppendsByLeadIdMap`、`buildAllLeadFollowRecords` 做全局列表聚合；支持初始化 Mock 静态数据。
- **客户维度**（customerFollowAppends）：CustomerFollowRecord、CustomerVisitRecord，结构类似，按 customerId 存储。支持 `getFollowByCustomerIdMap`、`buildAllCustomerFollowRecords` 做全局列表聚合；支持初始化 Mock 静态数据。
- **实体名称解析**（entityLookup.ts）：`getCustomerNameById(id)`、`getLeadCompanyById(id)`，供跟进记录列表展示客户/线索名称，Mock 与列表页 id 一致，便于后续接 API 替换。

---

## 六、交互与业务规则

### 6.1 通用交互
- **列表**：卡片点击进入对应详情；空状态统一文案与插图。
- **详情**：顶部返回、标题、部分页面带导出/更多操作；客户详情支持锚点页签与分组折叠。
- **表单**：必填标识（*）、占位符、校验失败文案、提交中禁用按钮防重复提交。
- **筛选**：抽屉从右侧滑出， overlay 点击关闭；Tab 与抽屉内条件共同生效。
- **附件**：图片支持预览/上传占位；文件类型与数量限制见各页面说明。

### 6.2 业务规则（当前实现）
- 线索「签约」：跳转 `/leads/:leadId/contract/new`，可选带出线索与公司信息。
- 客户详情「跟进与操作」：跟进记录为时间轴（Mock + customerFollowAppends）；「查看全部跟进」跳转 `/follows?tab=customer`。操作记录为配置内 operateRecord。
- 线索详情「查看全部跟进」：跳转 `/follows?tab=lead`。
- 我的「跟进记录」：跳转 `/follows`。
- 签约详情「草稿中」：展示修改/提交按钮（一行两列）；操作记录以时间轴展示。
- 外勤「结束外勤」：仅当状态为「进行中」时展示，点击后更新状态并刷新详情；外勤状态为未复核/已复核/无效。
- 客户详情操作按钮：支持 permission、confirm、confirmText，便于与权限与二次确认联动。
- **通用样式**：`src/styles/common.css` 全局引入，包含页面骨架、头部/返回、卡片、表单、主按钮/描边按钮等，各页面可复用并仅保留页面专属样式。

### 6.3 权限（预留）
- 客户详情 `operateBtns` 中已包含 `permission`（如 customer:edit, customer:follow:view, order:view, customer:delete），前端可据此控制显示；具体鉴权依赖后端。

---

## 七、非功能需求

### 7.1 兼容与适配
- 底部导航预留 `env(safe-area-inset-bottom)`，适配带安全区的设备。
- 布局适配移动端为主；大屏可考虑列表宽度与栅格。

### 7.2 可维护与扩展
- 客户详情采用配置化（customerDetailConfig），新增/调整分组与字段可主要改配置与接口数据，减少改页面结构。
- 线索详情、签约/外勤表单与列表的数据结构清晰，便于替换为 API 请求。

### 7.3 性能与体验
- 列表使用前端过滤与排序；数据量增大后建议改为服务端分页与筛选。
- 图片上传当前为前端 Base64/dataUrl；正式环境建议上传至存储并仅存 URL。

---

## 八、后续扩展建议

1. **我的**：登录、个人信息、设置、消息中心、权限说明。
2. **数据持久化**：将各模块 Mock 改为 REST/GraphQL API，与现有数据结构对齐。
3. **权限与角色**：根据 permission 控制按钮与菜单；增加角色管理与数据权限（如仅看本人线索/客户）。
4. **客户详情**：「订单数据」从配置跳转改为真实列表/页签与接口对接；「跟进记录」已支持时间轴与「查看全部跟进」跳转跟进记录列表。
5. **签约流程**：草稿→提交审批→签署状态流转与审批流、电子签对接。
6. **外勤**：与地图/定位 SDK 集成，自动带出打卡坐标与地址；与考勤或审批流联动。
7. **线索分配与掉库**：待分配线索池、分配规则、掉库规则与回收。
8. **统计与报表**：销售看板已实现（我的 → 销售看板），含线索转化、客户/签约统计、外勤统计；后续可扩展导出与更多维度。

---

## 九、附录：关键文件索引

| 文件 | 说明 |
|------|------|
| `src/main.ts` | 应用入口，全局引入 `styles/common.css` |
| `src/router/index.ts` | 路由定义 |
| `src/components/LayoutWithNav.vue` | 主导航布局（底部 Tab） |
| `src/components/FollowRecordList.vue` | 跟进记录列表（客户/线索 Tab） |
| `src/components/SalesDashboard.vue` | 销售看板（线索转化、客户/签约、外勤统计） |
| `src/data/salesDashboard.ts` | 销售看板统计数据（外勤实时聚合，线索/客户/签约 Mock） |
| `src/components/CustomerEdit.vue` | 客户编辑页 |
| `src/components/AddAddress.vue` | 客户/线索新增地址（按路由区分） |
| `src/data/customerDetailConfig.ts` | 客户详情页配置与类型 |
| `src/data/customerAppends.ts` | 客户详情配置、联系人、地址等追加数据 |
| `src/data/leadDetailAppends.ts` | 线索跟进/拜访/联系人、全局列表聚合与 Mock |
| `src/data/customerFollowAppends.ts` | 客户跟进/拜访、全局列表聚合与 Mock |
| `src/data/entityLookup.ts` | 客户/线索名称解析（供跟进列表展示） |
| `src/data/fieldworkAppends.ts` | 外勤列表与状态/类型枚举 |

---

**文档版本**：v1.2  
**基于代码**：当前仓库实现（Vue 3 + TS + Mock 数据）  
**更新说明**：新增销售看板（我的 → 销售看板），含线索转化、客户/签约统计、外勤统计；路由 `/me/dashboard`；数据层 `salesDashboard.ts`。v1.1 起已补充跟进记录列表、客户编辑/新增地址、签约详情操作记录时间轴与草稿按钮等。
