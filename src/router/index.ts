import { createRouter, createWebHistory } from 'vue-router'
import JobsView from '../views/JobsView.vue'
import ScheduleView from '../views/ScheduleView.vue'
import PeopleView from '../views/PeopleView.vue'
import InventoryView from '../views/InventoryView.vue'
import CallbacksView from '../views/CallbacksView.vue'
import QuotesView from '../views/QuotesView.vue'

export const navItems = [
  { path: '/', title: 'Today' },
  { path: '/schedule', title: 'Schedule' },
  { path: '/jobs', title: 'All jobs' },
  { path: '/people', title: 'People' },
  { path: '/inventory', title: 'Film inventory' },
  { path: '/callbacks', title: 'Callbacks' },
  { path: '/quotes', title: 'Quotes' },
]

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'today',
      component: () => import('../views/TodayView.vue'),
    },
    { path: '/jobs', name: 'Jobs', component: JobsView },
    { path: '/schedule', name: 'Schedule', component: ScheduleView },
    { path: '/people', name: 'People', component: PeopleView },
    { path: '/inventory', name: 'Film inventory', component: InventoryView },
    { path: '/callbacks', name: 'Callbacks', component: CallbacksView },
    { path: '/quotes', name: 'Quotes', component: QuotesView },
  ],
})
