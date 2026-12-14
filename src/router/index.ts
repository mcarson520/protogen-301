import { createRouter, createWebHistory } from 'vue-router'
import JobsView from '../views/JobsView.vue'
import JobDetailView from '../views/JobDetailView.vue'
import ScheduleView from '../views/ScheduleView.vue'
import InventoryView from '../views/InventoryView.vue'

export const navItems = [
  { path: '/', title: 'Today' },
  { path: '/schedule', title: 'Schedule' },
  { path: '/jobs', title: 'All jobs' },
  { path: '/inventory', title: 'Film inventory' },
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
    { path: '/jobs/:key', name: 'Job', component: JobDetailView },
    { path: '/schedule', name: 'Schedule', component: ScheduleView },
    { path: '/inventory', name: 'Film inventory', component: InventoryView },
    { path: '/people', redirect: { path: '/jobs' } },
    { path: '/quotes', redirect: { path: '/jobs', query: { view: 'quotes' } } },
    { path: '/callbacks', redirect: { path: '/jobs', query: { view: 'callbacks' } } },
  ],
})
