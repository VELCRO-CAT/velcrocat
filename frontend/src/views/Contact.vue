<template>
  <div class="contact-page">
    <!-- 페이지 헤더 -->
    <div class="page-header reveal">
      <span class="page-label">CONTACT</span>
      <h1 class="page-title">{{ t('contact.title') }}</h1>
      <p class="page-desc" v-html="t('contact.desc')"></p>
    </div>

    <!-- 문의 폼 -->
    <div class="form-wrap">
      <div v-if="sent" class="success-box">
        <v-icon size="48" color="#111">mdi-check-circle-outline</v-icon>
        <h2>{{ t('contact.successTitle') }}</h2>
        <p>{{ t('contact.successDesc') }}</p>
        <button class="submit-btn" @click="sent = false">{{ t('contact.newInquiryBtn') }}</button>
      </div>

      <form v-else @submit.prevent="submit" class="contact-form">

        <!-- 문의 유형 -->
        <div class="field reveal">
          <label>{{ t('contact.typeLabel') }} <span class="required">*</span></label>
          <div class="type-grid">
            <button
              v-for="it in inquiryTypes"
              :key="it.value"
              type="button"
              class="type-btn hvr-bounce-to-top"
              :class="{ active: form.inquiryType === it.value }"
              @click="form.inquiryType = it.value"
            >{{ it.title }}</button>
          </div>
        </div>

        <!-- 이름 / 전화번호 -->
        <div class="field-group reveal">
          <div class="field">
            <label>{{ t('auth.nameLabel') }} <span class="required">*</span></label>
            <input v-model="form.name" type="text" :placeholder="t('contact.namePlaceholder')" required @input="filterName" />
          </div>
          <div class="field">
            <label>{{ t('checkout.phoneLabel') }} <span class="required">*</span></label>
            <input
              v-model="form.phone"
              type="tel"
              placeholder="010-0000-0000"
              required
              @input="formatPhone"
              maxlength="13"
            />
          </div>
        </div>

        <!-- 이메일 / 주문번호 -->
        <div class="field-group reveal">
          <div class="field">
            <label>{{ t('auth.emailLabel') }} <span class="required">*</span></label>
            <input v-model="form.email" type="email" :placeholder="t('contact.emailPlaceholder')" required />
          </div>
          <div class="field">
            <label>{{ t('contact.orderNumberLabel') }} <span class="optional">{{ t('checkout.memoOptional') }}</span></label>
            <input v-model="form.orderNumber" type="text" :placeholder="t('contact.orderNumberPlaceholder')" />
          </div>
        </div>

        <!-- 문의 내용 -->
        <div class="field reveal">
          <label>{{ t('contact.messageLabel') }} <span class="required">*</span></label>
          <textarea v-model="form.message" :placeholder="t('contact.messagePlaceholder')" rows="7" required></textarea>
        </div>

        <p v-if="error" class="error-msg">{{ error }}</p>
        <button type="submit" class="submit-btn hvr-sweep-to-right reveal" :disabled="loading">
          {{ loading ? t('contact.sendingBtn') : t('contact.sendBtn') }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import axios from 'axios';

const { t } = useI18n();

onMounted(() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.contact-page .reveal').forEach(el => observer.observe(el));
});

const inquiryTypes = computed(() => [
  { title: t('contact.type1'), value: '상품 문의' },
  { title: t('contact.type2'), value: '배송 문의' },
  { title: t('contact.type3'), value: '교환/반품' },
  { title: t('contact.type4'), value: '결제 문의' },
  { title: t('contact.type6'), value: '개인정보 삭제 요청' },
  { title: t('contact.type5'), value: '기타' }
]);

const form = ref({
  inquiryType: '기타',
  name: '',
  phone: '',
  email: '',
  orderNumber: '',
  message: ''
});
const loading = ref(false);
const sent = ref(false);
const error = ref('');

function filterName() {
  form.value.name = form.value.name.replace(/[^a-zA-Zㄱ-ㅎㅏ-ㅣ가-힣\s]/g, '');
}

function formatPhone() {
  let num = form.value.phone.replace(/[^0-9]/g, '');
  if (num.length > 11) num = num.slice(0, 11);
  if (num.length > 7) {
    form.value.phone = num.replace(/(\d{3})(\d{4})(\d{0,4})/, '$1-$2-$3');
  } else if (num.length > 3) {
    form.value.phone = num.replace(/(\d{3})(\d{0,4})/, '$1-$2');
  } else {
    form.value.phone = num;
  }
}

async function submit() {
  error.value = '';
  loading.value = true;
  try {
    await axios.post('/api/inquiries', form.value);
    sent.value = true;
    form.value = { inquiryType: '기타', name: '', phone: '', email: '', orderNumber: '', message: '' };
  } catch (e) {
    error.value = e.response?.data?.error || t('contact.submitFailed');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.contact-page {
  background: #fff;
  min-height: 80vh;
  --edge: 24px;
}

.page-header {
  padding: 24px max(var(--edge), calc((100% - 640px) / 2 + var(--edge)));
  border-bottom: 1px solid #e0e0e0;
}
.page-label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 4px;
  color: #767676;
  margin-bottom: 8px;
}
.page-title {
  font-size: 28px;
  font-weight: 900;
  color: #111;
  letter-spacing: -0.5px;
  margin-bottom: 16px;
}
.page-desc {
  font-size: 13px;
  color: #666;
  line-height: 1.8;
  margin: 0;
}

.form-wrap {
  max-width: 640px;
  margin: 0 auto;
  padding: 24px var(--edge);
}

.success-box {
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
}
.success-box h2 {
  font-size: 20px;
  font-weight: 800;
  color: #111;
  margin: 0;
}
.success-box p {
  font-size: 13px;
  color: #666;
  line-height: 1.7;
  margin: 0;
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.type-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.type-btn {
  border: 1px solid #ddd;
  background: #fff;
  padding: 0 16px;
  font-size: 12px;
  color: #555;
  cursor: pointer;
  letter-spacing: 0.3px;
  transition: all 0.15s;
  font-family: inherit;
  min-height: 48px;
}
.type-btn:hover { border-color: #111; color: #111; }
.type-btn.active { background: #111; color: #fff; border-color: #111; }

.field-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
@media (max-width: 640px) {
  .contact-page { --edge: 16px; }
}
@media (max-width: 480px) {
  .field-group { grid-template-columns: 1fr; gap: 24px; }
}
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  color: #555;
}
.required { color: #c00; margin-left: 0; }
.optional { color: #aaa; font-weight: 400; letter-spacing: 0; font-size: 10px; }

.field input,
.field textarea {
  border: 1px solid #ddd;
  padding: 16px;
  font-size: 13px;
  color: #111;
  outline: none;
  resize: vertical;
  font-family: inherit;
  transition: border-color 0.2s;
  background: #fff;
  min-height: 48px;
}
.field input:focus,
.field textarea:focus {
  border-color: #111;
}

.error-msg {
  font-size: 12px;
  color: #c00;
  margin: 0;
}
.submit-btn {
  background: #fff;
  color: #111;
  border: 1px solid #111;
  padding: 0 24px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 2px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  min-height: 48px;
}
.submit-btn:hover:not(:disabled) { background: #111; color: #fff; }
.submit-btn:disabled { background: #fff; color: #aaa; border-color: #ddd; cursor: not-allowed; }

/* 스크롤 등장 애니메이션 */
.reveal {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.5s ease, transform 0.5s ease;
}
.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}
</style>
