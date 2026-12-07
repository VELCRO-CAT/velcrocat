<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page a-page">
    <v-container class="a-wrap">
      <header class="a-head">
        <div>
          <p class="a-eyebrow">INQUIRIES</p>
          <h1 class="a-title">문의 관리</h1>
          <p class="a-sub">고객이 남긴 문의를 확인하고 처리합니다</p>
        </div>
      </header>

      <section class="a-stats">
        <button
          v-for="f in FILTERS"
          :key="f.key"
          class="a-stat"
          :class="[`tone-${f.tone}`, { on: filter === f.key }]"
          @click="filter = f.key"
        >
          <span class="a-stat-label">{{ f.label }}</span>
          <span class="a-stat-value">{{ counts[f.key] }}<small>건</small></span>
        </button>
      </section>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />

      <div v-else-if="!filtered.length" class="a-empty">
        <v-icon size="40">mdi-email-outline</v-icon>
        <p>{{ inquiries.length ? '해당하는 문의가 없습니다' : '아직 접수된 문의가 없습니다' }}</p>
      </div>

      <div v-else class="a-list">
        <article
          v-for="(item, idx) in filtered"
          :key="item.id"
          class="a-card inq-card a-rise"
          :class="{ unread: item.status === 'unread' }"
          :style="{ '--i': Math.min(idx, 12) }"
        >
          <div class="inq-top">
            <span class="a-avatar" :class="item.status === 'unread' ? 'tone-violet' : 'tone-gray'">{{ initial(item.name) }}</span>
            <div class="inq-who">
              <div class="inq-name">
                {{ item.name }}
                <span class="a-badge" :class="item.status === 'unread' ? 'tone-violet' : 'tone-gray'">
                  {{ item.status === 'unread' ? '미확인' : '확인' }}
                </span>
                <span v-if="item.inquiry_type" class="a-badge tone-blue">{{ item.inquiry_type }}</span>
              </div>
              <div class="inq-contact">
                <span>{{ item.email }}</span>
                <span v-if="item.phone">{{ item.phone }}</span>
                <span v-if="item.order_number">주문 {{ item.order_number }}</span>
              </div>
            </div>
            <span class="inq-date">{{ formatDate(item.created_at) }}</span>
          </div>

          <p class="inq-message">{{ item.message }}</p>

          <div class="inq-actions">
            <a class="a-btn" :href="`mailto:${item.email}`"><v-icon size="15">mdi-reply-outline</v-icon>메일로 답장</a>
            <button v-if="item.status === 'unread'" class="a-btn a-btn-primary" @click="markRead(item)"><v-icon size="15">mdi-check</v-icon>확인 처리</button>
            <button class="a-icon-btn" @click="deleteInquiry(item)" aria-label="문의 삭제">
              <v-icon size="18">mdi-delete-outline</v-icon>
            </button>
          </div>
        </article>
      </div>
    </v-container>
  </v-main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar.vue';
import '../../assets/admin-ui.css';

const inquiries = ref([]);
const loading = ref(true);
const filter = ref('all');

const FILTERS = [
  { key: 'all', label: '전체', tone: 'gray' },
  { key: 'unread', label: '미확인', tone: 'violet' },
  { key: 'read', label: '확인 완료', tone: 'green' }
];
const counts = computed(() => {
  const unread = inquiries.value.filter(i => i.status === 'unread').length;
  return { all: inquiries.value.length, unread, read: inquiries.value.length - unread };
});
const filtered = computed(() => inquiries.value.filter(i =>
  filter.value === 'all' || (filter.value === 'unread') === (i.status === 'unread')
));

onMounted(async () => {
  const res = await axios.get('/api/admin/inquiries');
  inquiries.value = res.data;
  loading.value = false;
});

async function markRead(item) {
  await axios.patch(`/api/admin/inquiries/${item.id}/read`);
  item.status = 'read';
}

async function deleteInquiry(item) {
  if (!confirm(`"${item.name}"님의 문의를 삭제하시겠습니까?`)) return;
  await axios.delete(`/api/admin/inquiries/${item.id}`);
  inquiries.value = inquiries.value.filter(i => i.id !== item.id);
}

const initial = (name) => (name || '?').trim().charAt(0).toUpperCase();

function formatDate(d) {
  if (!d) return '';
  return new Date(d).toLocaleString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.inq-card { padding: 18px 20px; transition: border-color 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.inq-card:hover { border-color: #d6d6d6; box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04); }
.inq-card.unread { box-shadow: inset 3px 0 0 #6b3fc4; }
.inq-card.unread:hover { box-shadow: inset 3px 0 0 #6b3fc4, 0 4px 14px rgba(0, 0, 0, 0.04); }

.inq-top { display: flex; align-items: flex-start; gap: 12px; }
.inq-who { flex: 1; min-width: 0; }
.inq-name { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 14px; font-weight: 700; color: #191919; }
.inq-contact { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 3px; font-size: 12px; color: #8a8a8a; }
.inq-date { font-size: 12px; color: #8a8a8a; white-space: nowrap; font-variant-numeric: tabular-nums; }

.inq-message {
  margin: 14px 0 0 48px;
  padding: 14px 16px;
  background: #fafafa;
  border-radius: 10px;
  font-size: 13.5px;
  color: #333;
  white-space: pre-wrap;
  line-height: 1.7;
}
.inq-actions { display: flex; justify-content: flex-end; align-items: center; gap: 6px; margin-top: 12px; }
.inq-actions a { text-decoration: none; }

@media (max-width: 768px) {
  .inq-card { padding: 16px; }
  .inq-top { flex-wrap: wrap; }
  .inq-date { width: 100%; padding-left: 48px; }
  .inq-message { margin-left: 0; }
}
</style>
