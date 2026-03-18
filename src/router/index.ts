import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import LayoutWithNav from '../components/LayoutWithNav.vue';
import LeadList from '../components/LeadList.vue';
import AddLead from '../components/AddLead.vue';
import LeadDetail from '../components/LeadDetail.vue';
import LeadFollow from '../components/LeadFollow.vue';
import AddContact from '../components/AddContact.vue';
import AddAddress from '../components/AddAddress.vue';
import CustomerList from '../components/CustomerList.vue';
import CustomerDetail from '../components/CustomerDetail.vue';
import CustomerEdit from '../components/CustomerEdit.vue';
import CustomerFollow from '../components/CustomerFollow.vue';
import ContractList from '../components/ContractList.vue';
import AddContract from '../components/AddContract.vue';
import ContractDetail from '../components/ContractDetail.vue';
import FieldworkList from '../components/FieldworkList.vue';
import AddFieldwork from '../components/AddFieldwork.vue';
import FieldworkDetail from '../components/FieldworkDetail.vue';
import FollowRecordList from '../components/FollowRecordList.vue';
import SalesDashboard from '../components/SalesDashboard.vue';
import MePage from '../components/MePage.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/leads',
  },
  {
    path: '/',
    component: LayoutWithNav,
    children: [
      {
        path: 'leads',
        name: 'LeadList',
        component: LeadList,
      },
      {
        path: 'customers',
        name: 'CustomerList',
        component: CustomerList,
      },
      {
        path: 'contracts',
        name: 'ContractList',
        component: ContractList,
      },
      {
        path: 'fieldwork',
        name: 'FieldworkList',
        component: FieldworkList,
      },
      {
        path: 'me',
        name: 'MePage',
        component: MePage,
      },
    ],
  },
  {
    path: '/leads/new',
    name: 'AddLead',
    component: AddLead,
  },
  {
    path: '/leads/:id/edit',
    name: 'EditLead',
    component: AddLead,
  },
  {
    path: '/leads/:id/follow',
    name: 'LeadFollow',
    component: LeadFollow,
  },
  {
    path: '/leads/:id/contacts/new',
    name: 'AddContact',
    component: AddContact,
  },
  {
    path: '/leads/:id',
    name: 'LeadDetail',
    component: LeadDetail,
  },
  {
    path: '/leads/:leadId/contract/new',
    name: 'AddContractFromLead',
    component: AddContract,
  },
  {
    path: '/contracts/new',
    name: 'AddContract',
    component: AddContract,
  },
  {
    path: '/contracts/:id/edit',
    name: 'EditContract',
    component: AddContract,
  },
  {
    path: '/contracts/:id',
    name: 'ContractDetail',
    component: ContractDetail,
  },
  {
    path: '/fieldwork/new',
    name: 'AddFieldwork',
    component: AddFieldwork,
  },
  {
    path: '/fieldwork/:id',
    name: 'FieldworkDetail',
    component: FieldworkDetail,
  },
  {
    path: '/customers/:id',
    name: 'CustomerDetail',
    component: CustomerDetail,
  },
  {
    path: '/customers/:id/edit',
    name: 'CustomerEdit',
    component: CustomerEdit,
  },
  {
    path: '/customers/:id/contacts/new',
    name: 'CustomerAddContact',
    component: AddContact,
  },
  {
    path: '/customers/:id/addresses/new',
    name: 'CustomerAddAddress',
    component: AddAddress,
  },
  {
    path: '/customers/:id/follow',
    name: 'CustomerFollow',
    component: CustomerFollow,
  },
  {
    path: '/follows',
    name: 'FollowRecordList',
    component: FollowRecordList,
  },
  {
    path: '/me/dashboard',
    name: 'SalesDashboard',
    component: SalesDashboard,
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});
