import { createRouter, createWebHistory } from 'vue-router'
import Landing from '@/views/Landing.vue'
// ⬇️ Cambia esta línea
import WeekCalendar from '@/components/WeekCalendar.vue'

const routes = [
  { path: '/', name: 'landing', component: Landing },
  { path: '/calendar', name: 'calendar', component: WeekCalendar },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
