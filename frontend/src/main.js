import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';

import './assets/hover-light.css'; /* 필요한 6개 애니메이션만 (95KB → 3KB) */
import App from './App.vue';
import router from './router';
import i18n from './i18n';
import { installPressEffect } from './utils/motion';

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#111111',
          secondary: '#555555',
          accent: '#111111',
          background: '#FFFFFF',
          surface: '#FFFFFF'
        }
      }
    }
  }
});

const pinia = createPinia();
const app = createApp(App);
app.use(pinia);
app.use(router);
app.use(vuetify);
app.use(i18n);
installPressEffect();
document.documentElement.setAttribute('lang', i18n.global.locale.value);

import { useAuthStore } from './stores/auth';
useAuthStore(pinia).initAuth();

// 방문 기록: 탭당 한 번만 보냄 (하루 1명 집계는 서버가 다시 거름). 관리자 페이지·관리자 계정은 제외.
if (!location.pathname.startsWith('/admin') && !useAuthStore(pinia).isAdmin && !sessionStorage.getItem('vcat_visit')) {
  sessionStorage.setItem('vcat_visit', '1');
  const q = new URLSearchParams(location.search);
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({ path: location.pathname, referrer: document.referrer, from: q.get('from') || q.get('utm_source') || '' })
  }).catch(() => {});
}

// 관리자 페이지 접근: 브라우저 콘솔에서 velcrocat() 입력
window.velcrocat = function () {
  sessionStorage.setItem('__osaka_admin_access', '1');
  router.push('/admin-login');
};

app.mount('#app');

// build trigger: 애드센스 index.html 배포 반영용 (무해)
