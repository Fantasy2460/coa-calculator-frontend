import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import Home from '../views/Home.vue'
import Equipment from '../views/Equipment.vue'
import Circuit from '../views/Circuit.vue'
import ArmorBreak from '../views/ArmorBreak.vue'
import FullCalculator from '../views/FullCalculator.vue'
import AttributeAnalysis from '../views/AttributeAnalysis.vue'
import Admin from '../views/Admin.vue'
import { TokenStorage } from '../utils/security'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
  { path: '/home', name: 'Home', component: Home },
  { path: '/equipment', name: 'Equipment', component: Equipment },
  { path: '/circuit', name: 'Circuit', component: Circuit },
  { path: '/armor-break', name: 'ArmorBreak', component: ArmorBreak },
  { path: '/full-calculator', name: 'FullCalculator', component: FullCalculator },
  { path: '/analysis', name: 'AttributeAnalysis', component: AttributeAnalysis },
  { path: '/admin', name: 'Admin', component: Admin }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = TokenStorage.get()
  const protectedRoutes = ['/home', '/equipment', '/circuit', '/armor-break', '/full-calculator', '/admin', '/analysis']
  if (protectedRoutes.includes(to.path) && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
