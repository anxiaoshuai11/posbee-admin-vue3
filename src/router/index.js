import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '@/store'

// Routes
// import { canNavigate } from '@/libs/acl/routeProtection'
// import {
//   isUserLoggedIn,
//   getUserData,
//   getHomeRouteForLoggedInUser,
// } from '@/auth/utils'
import apps from './routes/apps'
import dashboard from './routes/dashboard'
import uiElements from './routes/ui-elements/index'
import pages from './routes/pages'
import chartsMaps from './routes/charts-maps'
import formsTable from './routes/forms-tables'
import others from './routes/others'
import waitPre from './routes/wait-pre'
import home from './routes/home'

Vue.use(VueRouter)

const noAuthRoute = ['auth-login', 'auth-register', 'auth-forgot-password']

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  scrollBehavior() {
    return { x: 0, y: 0 }
  },
  routes: [
    { path: '/', redirect: { name: 'apps-users-list' } },
    ...apps,
    ...dashboard,
    ...pages,
    // ...chartsMaps,
    ...formsTable,
    // ...uiElements,
    ...others,
    //主页
    ...home,
    //等位和预约
    ...waitPre,
    {
      path: '*',
      redirect: 'error-404',
    },
  ],
})

router.beforeEach((to, _, next) => {
  const {user} = store.state
  if (noAuthRoute.includes(to.name)) {
    next()
  }else if (user.userInfo) {
    //没有token，没有visitToken，并且不在登录页面，则回到登录页面
    if (!user.userInfo.token && !user.visitToken && to.name !== 'auth-login') {
      next({ name: 'auth-login' })
    }
    if (!user.userInfo.merchantId && to.name !== 'apps-merchant-add') {
      next({ name: 'apps-merchant-add' })
    } else {
      next()
    }
  } else {
    next({ name: 'auth-login' })
  }
})

// ? For splash screen
// Remove afterEach hook if you are not using splash screen
router.afterEach(() => {
  // Remove initial loading
  const appLoading = document.getElementById('loading-bg')
  if (appLoading) {
    appLoading.style.display = 'none'
  }
})

export default router
