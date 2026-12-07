<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page a-page">
    <v-container class="a-wrap">
      <header class="a-head">
        <div>
          <p class="a-eyebrow">MEMBERS</p>
          <h1 class="a-title">회원 관리</h1>
          <p class="a-sub">가입 회원 {{ users.length }}명 · 이번 달 신규 {{ newThisMonth }}명</p>
        </div>
        <button class="a-btn a-btn-primary bulk-btn" :disabled="!noticeCount" @click="openMailDialog(null)">
          <v-icon size="16">mdi-email-multiple-outline</v-icon>전체 공지 메일
        </button>
      </header>

      <section class="a-stats">
        <button
          v-for="f in FILTERS"
          :key="f.key"
          class="a-stat"
          :class="[`tone-${f.tone}`, { on: typeFilter === f.key }]"
          @click="typeFilter = f.key"
        >
          <span class="a-stat-label">{{ f.label }}</span>
          <span class="a-stat-value">{{ f.key === 'all' ? users.length : typeCounts[f.key] }}<small>명</small></span>
        </button>
      </section>

      <div class="a-toolbar">
        <label class="a-search">
          <v-icon size="18">mdi-magnify</v-icon>
          <input v-model="searchQuery" placeholder="이름 또는 이메일로 검색" />
          <button v-if="searchQuery" class="a-icon-btn" style="width:24px;height:24px" @click="searchQuery = ''" aria-label="검색어 지우기"><v-icon size="16">mdi-close</v-icon></button>
        </label>
        <span class="a-count">{{ sortedUsers.length }}명<span v-if="totalPages > 1"> · {{ currentPage }}/{{ totalPages }}</span></span>
      </div>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />

      <div v-else-if="!sortedUsers.length" class="a-empty">
        <v-icon size="40">mdi-account-group-outline</v-icon>
        <p>{{ users.length ? '조건에 맞는 회원이 없습니다' : '가입된 회원이 없습니다' }}</p>
      </div>

      <div v-else class="a-card user-table">
        <div class="user-row user-row-head">
          <span>회원</span>
          <span>가입 방식</span>
          <span>가입일</span>
          <span></span>
        </div>
        <div
          v-for="(user, idx) in pagedUsers"
          :key="user.id"
          class="user-row a-rise"
          :style="{ '--i': idx }"
        >
          <div class="user-main">
            <span class="a-avatar" :class="`tone-${typeKey(user)}`">{{ initial(user.name) }}</span>
            <div class="user-info">
              <div class="user-name">
                {{ user.name }}
                <span v-if="user.role === 'admin'" class="a-badge admin-badge">관리자</span>
              </div>
              <div class="user-email">{{ user.email }}</div>
            </div>
          </div>
          <div><span class="a-badge" :class="`tone-${typeKey(user)}`">{{ signupType(user).label }}</span></div>
          <div class="user-date">{{ formatDate(user.created_at) }}</div>
          <div class="user-actions">
            <v-btn
              v-if="isSuperAdmin"
              size="small"
              variant="text"
              :color="user.role === 'admin' ? 'error' : 'grey-darken-2'"
              :loading="roleUpdating === user.id"
              @click="toggleAdminRole(user)"
            >{{ user.role === 'admin' ? '관리자 해제' : '관리자 지정' }}</v-btn>
            <button class="a-btn" @click="openMailDialog(user)">
              <v-icon size="15">mdi-email-outline</v-icon>메일
            </button>
          </div>
        </div>
      </div>

      <nav v-if="totalPages > 1" class="a-pager">
        <button :disabled="currentPage === 1" @click="goToPage(currentPage - 1)" aria-label="이전 페이지">
          <v-icon size="16">mdi-chevron-left</v-icon>
        </button>
        <template v-for="(p, i) in pageNumbers" :key="i">
          <span v-if="p === '...'">…</span>
          <button v-else :class="{ on: p === currentPage }" @click="goToPage(p)">{{ p }}</button>
        </template>
        <button :disabled="currentPage === totalPages" @click="goToPage(currentPage + 1)" aria-label="다음 페이지">
          <v-icon size="16">mdi-chevron-right</v-icon>
        </button>
      </nav>
    </v-container>
  </v-main>

  <!-- 개별 메일 발송 다이얼로그 -->
  <v-dialog v-model="mailDialog" max-width="640" persistent scrollable>
    <v-card>
      <v-card-title class="pa-5 pb-3 text-body-1 font-weight-bold">
        {{ mailTarget ? '메일 보내기' : '전체 회원 공지 메일' }}
        <p v-if="mailTarget" class="text-caption text-grey mt-1" style="font-weight:400">받는 사람: {{ mailTarget.name }} ({{ mailTarget.email }})</p>
        <template v-else>
          <p class="text-caption text-grey mt-1" style="font-weight:400">받는 사람: 전체 회원 {{ noticeCount }}명 (관리자 제외)</p>
          <p class="bulk-note">공지(약관 변경, 배송·운영 안내 등)만 보낼 수 있어요. 할인·신상품 같은 광고성 내용은 수신 동의를 받은 구독자에게만 보낼 수 있습니다.</p>
        </template>
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-5">
        <v-text-field
          v-model="mailForm.subject"
          label="제목 *"
          variant="outlined"
          density="compact"
          class="mb-4"
        />

        <p class="text-caption font-weight-bold text-grey mb-2" style="letter-spacing:1px">내용 * (텍스트/이미지 자유롭게 추가)</p>

        <!-- 블록 리스트 -->
        <div class="mail-editor">
          <div v-for="(block, i) in mailBlocks" :key="i" class="mail-block">
            <div class="mail-block-header">
              <span class="mail-block-type">
                <v-icon size="14">{{ block.type === 'text' ? 'mdi-text' : 'mdi-image' }}</v-icon>
                {{ block.type === 'text' ? '텍스트' : '이미지' }}
              </span>
              <div class="mail-block-actions">
                <button class="mail-action-btn" @click.prevent="moveBlock(i, -1)" :disabled="i === 0" title="위로">
                  <v-icon size="14">mdi-arrow-up</v-icon>
                </button>
                <button class="mail-action-btn" @click.prevent="moveBlock(i, 1)" :disabled="i === mailBlocks.length - 1" title="아래로">
                  <v-icon size="14">mdi-arrow-down</v-icon>
                </button>
                <button class="mail-action-btn mail-delete-btn" @click.prevent="removeBlock(i)" title="삭제">
                  <v-icon size="14">mdi-close</v-icon>
                </button>
              </div>
            </div>
            <!-- 텍스트 블록 -->
            <textarea
              v-if="block.type === 'text'"
              v-model="block.content"
              class="mail-textarea"
              placeholder="텍스트를 입력하세요..."
              rows="3"
            ></textarea>
            <!-- 이미지 블록 -->
            <div v-else class="mail-img-block">
              <div v-if="block.content" class="mail-img-has-image">
                <img :src="block.content" class="mail-img-preview" />
                <label class="mail-img-change-btn">
                  <v-icon size="14">mdi-pencil</v-icon>
                  <span>이미지 변경</span>
                  <input type="file" accept="image/*" style="display:none" @change="uploadBlockImage($event, i)" />
                </label>
              </div>
              <div v-else class="mail-img-placeholder">
                <label class="mail-img-upload-btn">
                  <v-icon size="20" color="grey">mdi-upload</v-icon>
                  <span>이미지 업로드</span>
                  <input type="file" accept="image/*" style="display:none" @change="uploadBlockImage($event, i)" />
                </label>
              </div>
            </div>
          </div>

          <!-- 블록 추가 버튼 -->
          <div class="mail-add-btns">
            <button class="mail-add-btn" @click.prevent="addBlock('text')">
              <v-icon size="16">mdi-text</v-icon>
              텍스트 추가
            </button>
            <button class="mail-add-btn" @click.prevent="addBlock('image')">
              <v-icon size="16">mdi-image-plus</v-icon>
              이미지 추가
            </button>
          </div>
        </div>

        <v-alert v-if="mailError" type="error" variant="tonal" density="compact" class="mt-2">{{ mailError }}</v-alert>
        <v-alert v-if="mailSuccess" type="success" variant="tonal" density="compact" class="mt-2">{{ mailSuccess }}</v-alert>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4">
        <v-btn
          v-if="!mailTarget && authStore.user?.email"
          variant="text"
          :disabled="mailSending || !mailForm.subject.trim() || !hasMailContent"
          @click="sendTestMail"
        >내 메일로 시험 발송</v-btn>
        <v-spacer />
        <v-btn variant="outlined" @click="closeMailDialog">닫기</v-btn>
        <v-btn
          color="grey-darken-4"
          :loading="mailSending"
          :disabled="!mailForm.subject.trim() || !hasMailContent"
          @click="sendMail"
        >발송</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar.vue';
import { useAuthStore } from '../../stores/auth';
import '../../assets/admin-ui.css';

const authStore = useAuthStore();
const isSuperAdmin = computed(() => authStore.user?.email === 'osakamarket0316@osakamarket.kr');
const roleUpdating = ref(null);

async function toggleAdminRole(user) {
  const nextRole = user.role === 'admin' ? 'user' : 'admin';
  const label = nextRole === 'admin' ? '관리자로 지정' : '관리자 권한 해제';
  if (!confirm(`${user.name}님을 ${label}하시겠습니까?`)) return;
  roleUpdating.value = user.id;
  try {
    await axios.patch(`/api/admin/users/${user.id}/role`, { role: nextRole });
    user.role = nextRole;
  } catch (e) {
    alert(e.response?.data?.error || '권한 변경에 실패했습니다');
  } finally {
    roleUpdating.value = null;
  }
}

const users = ref([]);
const loading = ref(true);

function typeKey(user) {
  if (user.kakao_id) return 'kakao';
  if (user.naver_id) return 'naver';
  return 'normal';
}
const TYPE_ORDER = { kakao: 0, naver: 1, normal: 2 };

const FILTERS = [
  { key: 'all', label: '전체', tone: 'gray' },
  { key: 'kakao', label: '카카오', tone: 'kakao' },
  { key: 'naver', label: '네이버', tone: 'naver' },
  { key: 'normal', label: '일반', tone: 'normal' }
];
const typeFilter = ref('all');
const searchQuery = ref('');
const initial = (name) => (name || '?').trim().charAt(0).toUpperCase();
const newThisMonth = computed(() => {
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit' });
  const ym = fmt.format(new Date());
  return users.value.filter(u => u.created_at && fmt.format(new Date(u.created_at)) === ym).length;
});

const PAGE_SIZE = 10;
const currentPage = ref(1);
// 가입 방식별로 묶어서 보여줌 (카카오 → 네이버 → 일반), 묶음 내 순서는 유지
const sortedUsers = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return users.value
    .filter(u => (typeFilter.value === 'all' || typeKey(u) === typeFilter.value) &&
      (!q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)))
    .sort((a, b) => TYPE_ORDER[typeKey(a)] - TYPE_ORDER[typeKey(b)]);
});
watch([typeFilter, searchQuery], () => { currentPage.value = 1; });
const typeCounts = computed(() => {
  const c = { kakao: 0, naver: 0, normal: 0 };
  users.value.forEach(u => { c[typeKey(u)]++; });
  return c;
});
const totalPages = computed(() => Math.max(1, Math.ceil(sortedUsers.value.length / PAGE_SIZE)));
const pagedUsers = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE;
  return sortedUsers.value.slice(start, start + PAGE_SIZE);
});
const pageNumbers = computed(() => {
  const total = totalPages.value;
  const cur = currentPage.value;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const keep = new Set([1, 2, total - 1, total, cur - 1, cur, cur + 1]);
  const sorted = [...keep].filter(p => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  let prev = 0;
  for (const p of sorted) {
    if (prev && p - prev > 1) result.push('...');
    result.push(p);
    prev = p;
  }
  return result;
});
watch(() => sortedUsers.value.length, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value;
});
function goToPage(p) {
  if (p < 1 || p > totalPages.value) return;
  currentPage.value = p;
}

onMounted(async () => {
  const res = await axios.get('/api/admin/users');
  users.value = res.data.filter(u => u.email !== 'osakamarket0316@osakamarket.kr');
  loading.value = false;
});

const TYPE_LABELS = {
  kakao: { label: '카카오', cls: 'badge-kakao' },
  naver: { label: '네이버', cls: 'badge-naver' },
  normal: { label: '일반', cls: 'badge-normal' }
};
function signupType(user) {
  return TYPE_LABELS[typeKey(user)];
}

function formatDate(str) {
  if (!str) return '-';
  return new Date(str).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

// 개별 메일 발송
const mailDialog = ref(false);
const mailTarget = ref(null);
const mailForm = ref({ subject: '' });
const mailBlocks = ref([{ type: 'text', content: '' }]);
const mailSending = ref(false);
const mailError = ref('');
const mailSuccess = ref('');

const hasMailContent = computed(() =>
  mailBlocks.value.some(b => (b.content || '').trim())
);

function openMailDialog(user) {
  mailTarget.value = user;
  mailForm.value = { subject: '' };
  mailBlocks.value = [{ type: 'text', content: '' }];
  mailError.value = '';
  mailSuccess.value = '';
  mailDialog.value = true;
}

function closeMailDialog() {
  mailDialog.value = false;
}

function addBlock(type) {
  mailBlocks.value.push({ type, content: '' });
}

function removeBlock(i) {
  mailBlocks.value.splice(i, 1);
}

function moveBlock(i, dir) {
  const j = i + dir;
  if (j < 0 || j >= mailBlocks.value.length) return;
  const temp = mailBlocks.value[i];
  mailBlocks.value[i] = mailBlocks.value[j];
  mailBlocks.value[j] = temp;
  mailBlocks.value = [...mailBlocks.value];
}

async function uploadBlockImage(event, blockIndex) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const fd = new FormData();
    fd.append('image', file);
    const res = await axios.post('/api/upload', fd);
    mailBlocks.value[blockIndex].content = res.data.url;
  } catch { /* skip */ }
  event.target.value = '';
}

// 블록을 이메일용 HTML로 변환 (이미지는 메일 클라이언트가 읽을 수 있도록 절대경로로 변환)
function blocksToHtml(blocks) {
  const origin = window.location.origin;
  return blocks
    .filter(b => (b.content || '').trim())
    .map(b => {
      if (b.type === 'image') {
        const src = b.content.startsWith('http') ? b.content : `${origin}${b.content}`;
        return `<img src="${src}" style="max-width:100%;display:block;margin:16px 0;border-radius:4px" />`;
      }
      const escaped = b.content
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\r?\n/g, '<br>');
      return `<p style="margin:0 0 16px 0">${escaped}</p>`;
    })
    .join('\n');
}

// 전체 공지 수신 대상 미리보기 (실제 대상은 서버가 다시 계산)
const NOTICE_INCLUDE_ADMINS = ['velcrocat7@naver.com'];
const noticeCount = computed(() => users.value.filter(u =>
  u.email && (u.role !== 'admin' || NOTICE_INCLUDE_ADMINS.includes(u.email.toLowerCase()))
).length);

async function sendBulk(testTo) {
  const payload = {
    subject: mailForm.value.subject.trim(),
    body: blocksToHtml(mailBlocks.value),
    audience: 'members',
    ...(testTo ? { testTo } : {})
  };
  const res = await axios.post('/api/newsletter/send', payload);
  if (testTo) {
    if (res.data.sent > 0) mailSuccess.value = `${testTo} 로 시험 메일을 보냈습니다. 받은 메일을 확인해 보세요.`;
    else mailError.value = res.data.failures?.[0]?.error || '시험 발송에 실패했습니다';
    return;
  }
  mailSuccess.value = `회원 ${res.data.total}명에게 발송을 시작했습니다. 인원이 많으면 모두 도착하는 데 몇 분 걸릴 수 있어요.`;
  mailForm.value = { subject: '' };
  mailBlocks.value = [{ type: 'text', content: '' }];
}

async function sendTestMail() {
  mailError.value = '';
  mailSuccess.value = '';
  mailSending.value = true;
  try {
    await sendBulk(authStore.user?.email);
  } catch (e) {
    mailError.value = e.response?.data?.error || '시험 발송에 실패했습니다';
  } finally {
    mailSending.value = false;
  }
}

async function sendMail() {
  mailError.value = '';
  mailSuccess.value = '';
  if (!mailTarget.value && !confirm(`전체 회원 ${noticeCount.value}명에게 공지 메일을 보낼까요? 보낸 뒤에는 취소할 수 없습니다.`)) return;
  mailSending.value = true;
  try {
    if (!mailTarget.value) { await sendBulk(); return; }
    const res = await axios.post('/api/newsletter/send', {
      subject: mailForm.value.subject.trim(),
      body: blocksToHtml(mailBlocks.value),
      recipients: [mailTarget.value.email]
    });
    if (res.data.sent > 0) {
      mailSuccess.value = `${mailTarget.value.email} 로 메일을 발송했습니다`;
      mailForm.value = { subject: '' };
      mailBlocks.value = [{ type: 'text', content: '' }];
    } else {
      mailError.value = res.data.failures?.[0]?.error || '발송에 실패했습니다';
    }
  } catch (e) {
    mailError.value = e.response?.data?.error || '발송에 실패했습니다';
  } finally {
    mailSending.value = false;
  }
}
</script>

<style scoped>
.bulk-btn { height: 38px; padding: 0 16px; font-size: 13px; flex-shrink: 0; }
.bulk-note {
  margin-top: 10px;
  padding: 10px 12px;
  background: #fff4dc;
  color: #8a5a00;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.6;
  white-space: normal;
}
.tone-kakao { --tone-bg: #fff6b8; --tone-fg: #6b5a00; }
.tone-naver { --tone-bg: #e3f7eb; --tone-fg: #03803c; }
.tone-normal { --tone-bg: #f2f2f2; --tone-fg: #555; }
.a-stat.tone-kakao .a-stat-label::before { background: #fee500; }
.a-stat.tone-naver .a-stat-label::before { background: #03c75a; }
.a-stat.tone-normal .a-stat-label::before { background: #bdbdbd; }

.user-table { overflow: hidden; }
.user-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 100px 110px 200px;
  align-items: center;
  gap: 16px;
  padding: 12px 20px;
  border-bottom: 1px solid #f2f2f2;
  transition: background 0.2s;
}
.user-row:last-child { border-bottom: none; }
.user-row:not(.user-row-head):hover { background: #fafafa; }
.user-row-head { padding-top: 12px; padding-bottom: 12px; font-size: 12px; font-weight: 500; color: #8a8a8a; background: #fcfcfc; }
.user-main { display: flex; align-items: center; gap: 12px; min-width: 0; }
.user-info { min-width: 0; }
.user-name { display: flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 700; color: #191919; }
.admin-badge { background: #111; color: #fff; }
.user-email { font-size: 12px; color: #8a8a8a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.user-date { font-size: 12.5px; color: #666; font-variant-numeric: tabular-nums; }
.user-actions { display: flex; align-items: center; justify-content: flex-end; gap: 6px; }

@media (max-width: 768px) {
  .user-row-head { display: none; }
  .user-row { grid-template-columns: minmax(0, 1fr) auto; gap: 8px 12px; padding: 14px 16px; }
  .user-main { grid-column: 1 / -1; }
  .user-row > div:nth-child(2) { padding-left: 48px; display: flex; align-items: center; gap: 8px; }
  .user-date { text-align: right; }
  .user-actions { grid-column: 1 / -1; padding-left: 48px; justify-content: flex-start; }
}

/* 메일 블록 에디터 (상품 상세설명 에디터와 동일 패턴) */
.mail-editor {
  margin-bottom: 8px;
}
.mail-block {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  margin-bottom: 10px;
  overflow: hidden;
}
.mail-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}
.mail-block-type {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #555;
}
.mail-block-actions { display: flex; gap: 2px; }
.mail-action-btn {
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: #777;
  transition: background 0.15s;
}
.mail-action-btn:hover { background: #e0e0e0; }
.mail-action-btn:disabled { opacity: 0.3; cursor: default; }
.mail-action-btn:disabled:hover { background: none; }
.mail-delete-btn:hover { background: #ffebee; color: #c62828; }
.mail-textarea {
  width: 100%;
  border: none;
  outline: none;
  padding: 12px 14px;
  font-size: 13px;
  font-family: inherit;
  resize: vertical;
  min-height: 60px;
  color: #111;
}
.mail-img-block { padding: 8px; }
.mail-img-has-image { position: relative; }
.mail-img-preview {
  width: 100%;
  max-height: 260px;
  object-fit: contain;
  display: block;
  background: #f9f9f9;
}
.mail-img-change-btn {
  position: absolute;
  bottom: 8px;
  right: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: rgba(0,0,0,0.7);
  color: #fff;
  font-size: 11px;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}
.mail-img-change-btn:hover { background: rgba(0,0,0,0.9); }
.mail-img-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80px;
  background: #fafafa;
  border: 1px dashed #ddd;
  border-radius: 4px;
}
.mail-img-upload-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #777;
  cursor: pointer;
}
.mail-img-upload-btn:hover { color: #111; }
.mail-add-btns {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.mail-add-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px;
  border: 1px dashed #ccc;
  background: #fafafa;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: #555;
  border-radius: 6px;
  transition: all 0.15s;
}
.mail-add-btn:hover { border-color: #111; color: #111; background: #f0f0f0; }
</style>
