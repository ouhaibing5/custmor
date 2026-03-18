# 客户管理系统

基于 Vue 3 的客户与线索管理前端应用，支持线索跟进、客户信息、签约管理、外勤记录等能力，面向移动端/Web 使用场景。

---

## 技术栈

| 类别     | 技术 |
|----------|------|
| 框架     | Vue 3 + Composition API |
| 语言     | TypeScript |
| 路由     | Vue Router 4 |
| 构建     | Vite 5 |
| 图标     | Material Icons（Google Fonts CDN） |

---

## 功能概览

- **线索**：线索列表、新增/详情、跟进记录、联系人管理，支持从线索发起签约
- **客户**：客户列表、配置化客户详情（基础信息、画像、附件、联系人、银行账户等）
- **签约**：签约列表、新增签约、签约详情（主体资质、联系人、签约信息、业务需求）
- **外勤**：外勤列表、新增外勤、外勤详情（打卡、沟通内容、结束外勤）
- **我的**：个人中心占位页

更完整的功能与需求说明见 [docs/PRD-客户管理系统需求文档.md](./docs/PRD-客户管理系统需求文档.md)。

---

## 工程结构

```
客户管理/
├── index.html              # 入口 HTML，引入 main.ts
├── package.json
├── vite.config.ts          # Vite 配置（端口 5173）
├── src/
│   ├── main.ts             # 应用入口，挂载 Vue + Router
│   ├── App.vue             # 根组件，仅 <router-view>
│   ├── router/
│   │   └── index.ts        # 路由定义
│   ├── components/         # 页面级组件
│   │   ├── LayoutWithNav.vue   # 底部 Tab 布局
│   │   ├── LeadList.vue / LeadDetail.vue / AddLead.vue / LeadFollow.vue / AddContact.vue
│   │   ├── CustomerList.vue / CustomerDetail.vue / CustomerFollow.vue
│   │   ├── ContractList.vue / ContractDetail.vue / AddContract.vue
│   │   ├── FieldworkList.vue / FieldworkDetail.vue / AddFieldwork.vue
│   │   └── MePage.vue
│   └── data/               # 前端数据与配置（可替换为 API）
│       ├── customerDetailConfig.ts   # 客户详情页配置
│       ├── leadDetailAppends.ts       # 线索跟进/拜访/联系人
│       ├── customerFollowAppends.ts  # 客户跟进/拜访
│       └── fieldworkAppends.ts        # 外勤列表与枚举
├── docs/
│   └── PRD-客户管理系统需求文档.md
└── README.md               # 本文件
```

---

## 环境要求

- **Node.js**：建议 18.x 或 20.x（需支持当前 Vite/Vue 版本）
- **包管理**：npm / pnpm / yarn 均可

---

## 启动方式

### 1. 安装依赖

在项目根目录执行：

```bash
npm install
```

使用 pnpm 或 yarn：

```bash
pnpm install
# 或
yarn install
```

### 2. 启动开发环境

```bash
npm run dev
```

启动成功后：

- 开发服务器默认运行在 **http://localhost:5173**
- 浏览器访问该地址即可使用应用
- 修改代码会热更新，无需手动刷新

### 3. 构建生产包

```bash
npm run build
```

构建产物在项目根目录的 `dist/` 下，可部署到任意静态资源服务器。

### 4. 本地预览构建结果

先执行构建，再预览：

```bash
npm run build
npm run preview
```

会启动一个本地服务预览 `dist/` 内容，默认端口可能为 4173（以终端输出为准）。

---

## 脚本说明

| 命令              | 说明 |
|-------------------|------|
| `npm run dev`     | 启动 Vite 开发服务器（默认端口 5173） |
| `npm run build`   | 使用 Vite 构建生产版本到 `dist/` |
| `npm run preview` | 预览构建后的 `dist/` 内容 |

---

## 数据说明

当前版本**未接入后端接口**，列表与详情数据来自前端 Mock（组件内 `reactive` 及 `src/data/` 下的模块）。  
客户详情等已采用配置化结构（如 `customerDetailConfig.ts`），便于后续替换为接口返回的 JSON。

---

## 文档

- [PRD 需求文档](./docs/PRD-客户管理系统需求文档.md)：功能、路由、数据模型、交互与扩展建议
