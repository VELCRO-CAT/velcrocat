<template>
  <AdminSidebar />

  <v-main class="bg-grey-lighten-4 admin-page">
    <v-container class="admin-container" style="max-width:1100px">
      <div class="page-header">
        <div>
          <h1 class="page-title">상품 관리</h1>
          <p class="page-sub">총 {{ products.length }}개 상품</p>
        </div>
        <v-btn color="grey-darken-4" prepend-icon="mdi-plus" size="small" @click="openAdd">상품 추가</v-btn>
      </div>

      <v-progress-circular v-if="loading" indeterminate color="grey-darken-3" class="d-block mx-auto my-12" />

      <!-- 상품 카드 그리드 -->
      <v-row v-else>
        <v-col v-for="p in products" :key="p.id" cols="12" sm="6" md="4">
          <v-card variant="outlined" class="product-card">
            <div class="product-img-area">
              <img :src="p.image || 'https://placehold.co/400x400/f5f5f5/999?text=NO+IMAGE'" class="product-img" />
              <div class="product-actions-overlay">
                <v-btn size="small" variant="elevated" color="white" class="mr-1" @click="openEdit(p)">
                  <v-icon size="16">mdi-pencil</v-icon> 수정
                </v-btn>
                <v-btn size="small" variant="elevated" color="red" @click="confirmDelete(p)">
                  <v-icon size="16">mdi-delete</v-icon> 삭제
                </v-btn>
              </div>
            </div>
            <v-card-text class="pb-3">
              <v-chip size="x-small" color="grey" variant="tonal" class="mb-2">{{ categoryLabel(p.category) }}</v-chip>
              <p class="font-weight-bold text-body-2 mb-1" style="line-height:1.4">{{ p.name }}</p>
              <p class="text-caption text-grey mb-2" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">{{ p.description }}</p>
              <div class="d-flex justify-space-between align-center">
                <span class="font-weight-bold text-body-2"><SalePrice :price="p.price" :original="p.original_price" /></span>
                <span class="text-caption text-grey">재고 {{ p.stock }}개</span>
              </div>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-main>

  <!-- 상품 추가/수정 다이얼로그 -->
  <v-dialog v-model="showDialog" max-width="640" persistent scrollable>
    <v-card>
      <v-card-title class="pa-5 pb-3 text-body-1 font-weight-bold">
        {{ editingProduct ? '상품 수정' : '상품 추가' }}
      </v-card-title>
      <v-divider />
      <v-card-text class="pa-5">
        <v-form @submit.prevent="saveProduct" ref="formRef">

          <!-- 이미지 섹션 (최대 10장) -->
          <p class="text-caption font-weight-bold text-grey mb-2" style="letter-spacing:1px">상품 이미지 (최대 10장)</p>
          <TransitionGroup tag="div" name="thumb" class="images-grid mb-2" @dragover.prevent @drop.prevent="onImgDrop">
            <div
              v-for="(img, i) in imageList"
              :key="img"
              class="img-thumb"
              :class="{ 'is-dragging': dragIndex === i }"
              draggable="true"
              @dragstart="onImgDragStart(i)"
              @dragover.prevent="onImgDragOver(i)"
              @dragend="onImgDragEnd"
            >
              <img :src="img" class="img-thumb-pic" draggable="false" />
              <button class="img-thumb-remove" @click.prevent="removeImage(i)">&times;</button>
              <span v-if="i === 0" class="img-thumb-main">대표</span>
              <button v-else class="img-thumb-setmain" @click.prevent="setMainImage(i)">대표로 설정</button>
            </div>
            <label v-if="imageList.length < 10" key="add" class="img-thumb img-thumb-add">
              <v-icon size="28" color="grey-lighten-1">mdi-plus</v-icon>
              <span class="text-caption text-grey">추가</span>
              <input type="file" accept="image/*" multiple style="display:none" @change="handleMultiUpload" />
            </label>
          </TransitionGroup>
          <p class="text-caption text-grey mb-3">이미지를 드래그해서 순서를 바꾸거나, "대표로 설정"으로 대표 이미지를 바로 지정할 수 있어요.</p>
          <div class="mb-4">
            <v-text-field
              v-model="urlInput"
              label="이미지 URL 직접 입력"
              variant="outlined"
              density="compact"
              hide-details
              placeholder="https://..."
              append-inner-icon="mdi-plus-circle"
              @click:append-inner="addUrlImage"
              @keyup.enter="addUrlImage"
            />
            <p class="text-caption text-grey mt-1">JPG, PNG (최대 5MB / 장) — 파일 선택 창에서 Ctrl(Shift)로 여러 장을 한 번에 선택하면 순서대로 자동 업로드됩니다. URL 직접 입력도 가능</p>
          </div>

          <v-divider class="mb-4" />

          <!-- 기본 정보 -->
          <p class="text-caption font-weight-bold text-grey mb-3" style="letter-spacing:1px">상품 정보</p>
          <v-text-field
            v-model="form.name"
            label="상품명 *"
            variant="outlined"
            density="compact"
            class="mb-3"
            :rules="[v => !!v || '상품명을 입력해주세요']"
          />
          <v-textarea
            v-model="form.description"
            label="상품 상세설명"
            variant="outlined"
            density="compact"
            rows="3"
            class="mb-3"
            placeholder="소재, 사이즈, 특징 등을 입력해주세요"
          />

          <!-- 다국어 번역 (선택) -->
          <p class="text-caption font-weight-bold text-grey mb-2" style="letter-spacing:1px">다국어 번역 (선택 — 비워두면 한국어로 표시)</p>
          <v-btn-toggle v-model="langTab" mandatory density="compact" color="grey-darken-4" class="mb-3" variant="outlined">
            <v-btn value="en" size="small">EN</v-btn>
            <v-btn value="zh" size="small">中文</v-btn>
            <v-btn value="ja" size="small">日本語</v-btn>
          </v-btn-toggle>
          <template v-for="lang in ['en', 'zh', 'ja']" :key="lang">
            <div v-show="langTab === lang">
              <v-text-field
                v-model="form[`name_${lang}`]"
                :label="`상품명 (${langLabel(lang)})`"
                variant="outlined"
                density="compact"
                class="mb-3"
              />
              <v-textarea
                v-model="form[`description_${lang}`]"
                :label="`상세설명 (${langLabel(lang)})`"
                variant="outlined"
                density="compact"
                rows="3"
                class="mb-3"
              />
            </div>
          </template>

          <v-select
            v-model="form.category"
            :items="categoryItems"
            label="카테고리 *"
            variant="outlined"
            density="compact"
            class="mb-3"
          />

          <p class="text-caption font-weight-bold text-grey mb-2" style="letter-spacing:1px">세탁 방법 (상세페이지 CARE GUIDE)</p>
          <v-btn-toggle v-model="form.care_type" mandatory density="compact" color="grey-darken-4" class="mb-3" variant="outlined">
            <v-btn value="hand" size="small">손세탁</v-btn>
            <v-btn value="wool" size="small">울세탁</v-btn>
            <v-btn value="general" size="small">일반세탁 (반팔·후드집업 등)</v-btn>
          </v-btn-toggle>
          <v-row dense>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.price"
                label="판매가 (₩) *"
                type="number"
                variant="outlined"
                density="compact"
                prefix="₩"
                :rules="[v => v > 0 || '가격을 입력해주세요']"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.original_price"
                label="기존가 (할인 전 가격)"
                type="number"
                variant="outlined"
                density="compact"
                prefix="₩"
                persistent-hint
                :hint="formDiscount ? `${formDiscount}% 할인 표시` : '비워두면 할인 표시 없음'"
                :rules="[v => !v || v > form.price || '판매가보다 커야 합니다']"
              />
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model.number="form.stock"
                label="재고 수량 *"
                type="number"
                variant="outlined"
                density="compact"
                suffix="개"
                :rules="[v => v >= 0 || '재고를 입력해주세요']"
              />
            </v-col>
          </v-row>

          <!-- 컬러 / 사이즈 선택 -->
          <p class="text-caption font-weight-bold text-grey mb-2 mt-2" style="letter-spacing:1px">선택 가능 컬러</p>
          <div class="opt-grid mb-3">
            <button
              v-for="c in COLOR_OPTIONS"
              :key="c.name"
              type="button"
              class="opt-chip opt-color"
              :class="{ selected: selectedColors.includes(c.name) }"
              @click="toggleColor(c.name)"
            >
              <span class="opt-swatch" :style="{ background: c.hex, border: c.border ? '1px solid #ccc' : 'none' }"></span>
              {{ c.name }}
            </button>
          </div>

          <p class="text-caption font-weight-bold text-grey mb-2" style="letter-spacing:1px">선택 가능 사이즈</p>
          <div class="opt-grid mb-3">
            <button
              v-for="s in SIZE_OPTIONS"
              :key="s"
              type="button"
              class="opt-chip opt-size"
              :class="{ selected: selectedSizes.includes(s) }"
              @click="toggleSize(s)"
            >{{ s }}</button>
          </div>

          <v-divider class="mb-4" />

          <!-- 블로그식 상세 설명 에디터 -->
          <p class="text-caption font-weight-bold text-grey mb-2" style="letter-spacing:1px">상세 설명 (블로그 에디터)</p>
          <p class="text-caption text-grey mb-3">텍스트와 이미지를 자유롭게 추가하세요. 순서를 바꿀 수 있습니다.</p>

          <!-- 블록 리스트 -->
          <div class="blog-editor">
            <div v-for="(block, i) in detailBlocks" :key="i" class="blog-block">
              <div class="blog-block-header">
                <span class="blog-block-type">
                  <v-icon size="14">{{ block.type === 'text' ? 'mdi-text' : 'mdi-image' }}</v-icon>
                  {{ block.type === 'text' ? '텍스트' : '이미지' }}
                </span>
                <div class="blog-block-actions">
                  <button class="blog-action-btn" @click.prevent="moveBlock(i, -1)" :disabled="i === 0" title="위로">
                    <v-icon size="14">mdi-arrow-up</v-icon>
                  </button>
                  <button class="blog-action-btn" @click.prevent="moveBlock(i, 1)" :disabled="i === detailBlocks.length - 1" title="아래로">
                    <v-icon size="14">mdi-arrow-down</v-icon>
                  </button>
                  <button class="blog-action-btn blog-delete-btn" @click.prevent="removeBlock(i)" title="삭제">
                    <v-icon size="14">mdi-close</v-icon>
                  </button>
                </div>
              </div>
              <!-- 텍스트 블록 -->
              <textarea
                v-if="block.type === 'text'"
                v-model="block.content"
                class="blog-textarea"
                placeholder="텍스트를 입력하세요..."
                rows="3"
              ></textarea>
              <!-- 이미지 블록 -->
              <div v-else class="blog-img-block">
                <div v-if="block.content" class="blog-img-has-image">
                  <img :src="block.content" class="blog-img-preview" />
                  <label class="blog-img-change-btn">
                    <v-icon size="14">mdi-pencil</v-icon>
                    <span>이미지 변경</span>
                    <input type="file" accept="image/*" style="display:none" @change="uploadBlockImage($event, i)" />
                  </label>
                </div>
                <div v-else class="blog-img-placeholder">
                  <label class="blog-img-upload-btn">
                    <v-icon size="20" color="grey">mdi-upload</v-icon>
                    <span>이미지 업로드</span>
                    <input type="file" accept="image/*" style="display:none" @change="uploadBlockImage($event, i)" />
                  </label>
                </div>
              </div>
            </div>

            <!-- 블록 추가 버튼 -->
            <div class="blog-add-btns">
              <button class="blog-add-btn" @click.prevent="addBlock('text')">
                <v-icon size="16">mdi-text</v-icon>
                텍스트 추가
              </button>
              <label class="blog-add-btn">
                <v-icon size="16">mdi-image-plus</v-icon>
                이미지 추가
                <input type="file" accept="image/*" multiple style="display:none" @change="addMultipleImageBlocks" />
              </label>
            </div>
          </div>

          <v-alert v-if="formError" type="error" variant="tonal" density="compact" class="mt-2">{{ formError }}</v-alert>
        </v-form>
      </v-card-text>
      <v-divider />
      <v-card-actions class="pa-4">
        <v-spacer />
        <v-btn variant="outlined" @click="closeDialog">취소</v-btn>
        <v-btn color="grey-darken-4" :loading="saving" @click="saveProduct">
          {{ editingProduct ? '수정 완료' : '상품 추가' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import AdminSidebar from '../../components/AdminSidebar.vue';
import SalePrice from '../../components/SalePrice.vue';
import { discountPercent } from '../../utils/discount';

const products = ref([]);
const loading = ref(true);
const showDialog = ref(false);
const editingProduct = ref(null);
const saving = ref(false);
const formError = ref('');
const imageList = ref([]);
const urlInput = ref('');
const detailBlocks = ref([]);
const selectedColors = ref([]);
const selectedSizes = ref([]);
const langTab = ref('en');

function langLabel(lang) {
  return { en: '영어', zh: '중국어', ja: '일본어' }[lang] || lang;
}

const COLOR_OPTIONS = [
  { name: '블랙',     hex: '#1a1a1a' },
  { name: '화이트',   hex: '#ffffff', border: true },
  { name: '아이보리', hex: '#f5f0e1', border: true },
  { name: '네이비',   hex: '#1b2845' },
  { name: '그레이',   hex: '#a8a8a8' },
  { name: '차콜그레이', hex: '#36454f' },
  { name: '베이지',   hex: '#d2b48c' }
];
const SIZE_OPTIONS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

function toggleColor(name) {
  const i = selectedColors.value.indexOf(name);
  if (i >= 0) selectedColors.value.splice(i, 1);
  else selectedColors.value.push(name);
}
function toggleSize(s) {
  const i = selectedSizes.value.indexOf(s);
  if (i >= 0) selectedSizes.value.splice(i, 1);
  else selectedSizes.value.push(s);
}

const categoryItems = ref([]);

async function loadCategories() {
  try {
    const res = await axios.get('/api/categories');
    categoryItems.value = res.data.map(c => ({
      title: `[${c.gender === 'women' ? 'W' : c.gender === 'unisex' ? 'U' : 'M'}] ${c.name}`,
      value: c.slug
    }));
  } catch { /* ignore */ }
}

function categoryLabel(slug) {
  const found = categoryItems.value.find(c => c.value === slug);
  return found ? found.title : slug;
}

const defaultForm = () => ({
  name: '', price: 0, original_price: null, stock: 0, category: 'tops', description: '', image: '', seller: '벨크로캣', care_type: 'wool',
  name_en: '', description_en: '', name_zh: '', description_zh: '', name_ja: '', description_ja: ''
});
const form = ref(defaultForm());
const formDiscount = computed(() => discountPercent(form.value.original_price, form.value.price));

async function fetchProducts() {
  const res = await axios.get('/api/admin/products');
  products.value = res.data;
  loading.value = false;
}

onMounted(() => {
  loadCategories();
  fetchProducts();
});

function parseImages(p) {
  if (p.images) {
    try { return JSON.parse(p.images); } catch { /* ignore */ }
  }
  return p.image ? [p.image] : [];
}

function parseDetailBlocks(p) {
  if (p.detail_blocks) {
    try { return JSON.parse(p.detail_blocks); } catch { /* ignore */ }
  }
  // 이전 detail_images 호환
  if (p.detail_images) {
    try {
      const imgs = JSON.parse(p.detail_images);
      return imgs.map(url => ({ type: 'image', content: url }));
    } catch { /* ignore */ }
  }
  return [];
}

function parseJsonArray(s) {
  try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a : []; }
  catch { return []; }
}

function openAdd() {
  editingProduct.value = null;
  form.value = defaultForm();
  imageList.value = [];
  detailBlocks.value = [];
  selectedColors.value = [];
  selectedSizes.value = [];
  urlInput.value = '';
  formError.value = '';
  showDialog.value = true;
}

function openEdit(p) {
  editingProduct.value = p;
  form.value = { ...p };
  imageList.value = [...parseImages(p)];
  detailBlocks.value = [...parseDetailBlocks(p)];
  selectedColors.value = parseJsonArray(p.colors);
  selectedSizes.value = parseJsonArray(p.sizes);
  urlInput.value = '';
  formError.value = '';
  showDialog.value = true;
}

function closeDialog() {
  showDialog.value = false;
  imageList.value = [];
  detailBlocks.value = [];
  selectedColors.value = [];
  selectedSizes.value = [];
}

function addBlock(type) {
  detailBlocks.value.push({ type, content: '' });
}

function removeBlock(i) {
  detailBlocks.value.splice(i, 1);
}

async function addMultipleImageBlocks(event) {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  const startIndex = detailBlocks.value.length;
  files.forEach(() => detailBlocks.value.push({ type: 'image', content: '' }));
  for (let i = 0; i < files.length; i++) {
    try {
      const fd = new FormData();
      fd.append('image', files[i]);
      const res = await axios.post('/api/upload', fd);
      detailBlocks.value[startIndex + i].content = res.data.url;
    } catch { /* skip failed */ }
  }
  event.target.value = '';
}

function moveBlock(i, dir) {
  const j = i + dir;
  if (j < 0 || j >= detailBlocks.value.length) return;
  const temp = detailBlocks.value[i];
  detailBlocks.value[i] = detailBlocks.value[j];
  detailBlocks.value[j] = temp;
  detailBlocks.value = [...detailBlocks.value];
}

async function uploadBlockImage(event, blockIndex) {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const fd = new FormData();
    fd.append('image', file);
    const res = await axios.post('/api/upload', fd);
    detailBlocks.value[blockIndex].content = res.data.url;
  } catch { /* skip */ }
  event.target.value = '';
}

function removeImage(i) {
  imageList.value.splice(i, 1);
}

function setMainImage(i) {
  const [img] = imageList.value.splice(i, 1);
  imageList.value.unshift(img);
}

// 이미지 순서 드래그 변경
const dragIndex = ref(null);
let dragBefore = null;
let dragMovedAt = 0;
function onImgDragStart(i) {
  dragIndex.value = i;
  dragBefore = [...imageList.value];
}
// 끄는 동안 다른 사진이 미리 비켜준다. 비켜주는 중(0.2초)에는 지나가는 사진에 다시 반응하지 않게 쉰다
function onImgDragOver(i) {
  if (dragIndex.value === null || dragIndex.value === i || Date.now() - dragMovedAt < 220) return;
  const [moved] = imageList.value.splice(dragIndex.value, 1);
  imageList.value.splice(i, 0, moved);
  dragIndex.value = i;
  dragMovedAt = Date.now();
}
function onImgDrop() {
  dragBefore = null;
}
function onImgDragEnd() {
  if (dragBefore) imageList.value = dragBefore; // 밖에 놓거나 취소하면 원래 순서로
  dragBefore = null;
  dragIndex.value = null;
}

function addUrlImage() {
  const url = urlInput.value.trim();
  if (!url) return;
  if (imageList.value.length >= 10) return;
  imageList.value.push(url);
  urlInput.value = '';
}

async function handleMultiUpload(event) {
  const files = Array.from(event.target.files);
  if (!files.length) return;
  const remaining = 10 - imageList.value.length;
  const toUpload = files.slice(0, remaining);
  for (const file of toUpload) {
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await axios.post('/api/upload', fd);
      imageList.value.push(res.data.url);
    } catch { /* skip failed */ }
  }
  event.target.value = '';
}

async function saveProduct() {
  saving.value = true;
  formError.value = '';
  try {
    const data = { ...form.value };
    data.image = imageList.value[0] || '';
    data.images = JSON.stringify(imageList.value);
    data.detail_blocks = JSON.stringify(detailBlocks.value.filter(b => b.content.trim()));
    data.colors = JSON.stringify(selectedColors.value);
    data.sizes = JSON.stringify(selectedSizes.value);
    if (editingProduct.value) {
      await axios.put(`/api/admin/products/${editingProduct.value.id}`, data);
    } else {
      await axios.post('/api/admin/products', data);
    }
    await fetchProducts();
    showDialog.value = false;
  } catch (e) {
    formError.value = e.response?.data?.error || '저장에 실패했습니다';
  } finally {
    saving.value = false;
  }
}

async function confirmDelete(p) {
  if (confirm(`"${p.name}"을(를) 삭제하시겠습니까?`)) {
    await axios.delete(`/api/admin/products/${p.id}`);
    await fetchProducts();
  }
}
</script>

<style scoped>
.product-card { overflow: hidden; transition: box-shadow 0.2s; height: 100%; display: flex; flex-direction: column; }
.product-card:hover { box-shadow: 0 4px 20px rgba(0,0,0,0.1) !important; }
.product-card .v-card-text { flex: 1; display: flex; flex-direction: column; }
.product-card .v-card-text .d-flex { margin-top: auto; }
.product-img-area {
  position: relative;
  aspect-ratio: 1/1;
  overflow: hidden;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12%;
}
.product-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform 0.3s;
}
.product-card:hover .product-img { transform: scale(1.03); }
.product-actions-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}
.product-card:hover .product-actions-overlay { opacity: 1; }

/* 이미지 업로드 섹션 */
.image-section {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.image-preview {
  width: 140px;
  height: 140px;
  flex-shrink: 0;
  border: 1px solid #e0e0e0;
  background: #f9f9f9;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.image-inputs { flex: 1; }
.upload-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  padding: 8px 12px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  cursor: pointer;
  color: #333;
  transition: background 0.2s;
  width: 100%;
}
.upload-btn:hover { background: #f5f5f5; }

/* 다중 이미지 그리드 */
.images-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.img-thumb {
  width: 80px;
  height: 80px;
  position: relative;
  border: 1px solid #e0e0e0;
  background: #f9f9f9;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: grab;
  transition: box-shadow 0.15s, opacity 0.15s;
}
.img-thumb.is-dragging { opacity: 0.35; cursor: grabbing; }
.thumb-move { transition: transform 0.2s ease; }
@media (prefers-reduced-motion: reduce) {
  .thumb-move { transition: none; }
}
.img-thumb-pic {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.img-thumb-remove {
  position: absolute;
  top: 2px;
  right: 2px;
  width: 18px;
  height: 18px;
  background: rgba(0,0,0,0.6);
  color: #fff;
  border: none;
  font-size: 12px;
  line-height: 18px;
  text-align: center;
  cursor: pointer;
  border-radius: 50%;
}
.img-thumb-main {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.6);
  color: #fff;
  font-size: 9px;
  text-align: center;
  padding: 1px 0;
  letter-spacing: 1px;
}
.img-thumb-setmain {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.6);
  color: #fff;
  border: none;
  font-size: 8.5px;
  letter-spacing: 0.3px;
  text-align: center;
  padding: 3px 0;
  cursor: pointer;
  opacity: 0;
  transition: opacity 0.15s;
}
.img-thumb:hover .img-thumb-setmain { opacity: 1; }
/* 블로그 에디터 */
.blog-editor {
  margin-bottom: 16px;
}
.blog-block {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  margin-bottom: 10px;
  overflow: hidden;
}
.blog-block-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px;
  background: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}
.blog-block-type {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #555;
}
.blog-block-actions {
  display: flex;
  gap: 2px;
}
.blog-action-btn {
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
.blog-action-btn:hover { background: #e0e0e0; }
.blog-action-btn:disabled { opacity: 0.3; cursor: default; }
.blog-action-btn:disabled:hover { background: none; }
.blog-delete-btn:hover { background: #ffebee; color: #c62828; }
.blog-textarea {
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
.blog-img-block {
  padding: 8px;
}
.blog-img-has-image {
  position: relative;
}
.blog-img-preview {
  width: 100%;
  max-height: 300px;
  object-fit: contain;
  display: block;
  background: #f9f9f9;
}
.blog-img-change-btn {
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
.blog-img-change-btn:hover {
  background: rgba(0,0,0,0.9);
}
.blog-img-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 80px;
  background: #fafafa;
  border: 1px dashed #ddd;
  border-radius: 4px;
}
.blog-img-upload-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #777;
  cursor: pointer;
}
.blog-img-upload-btn:hover { color: #111; }
.blog-add-btns {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
.blog-add-btn {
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
.blog-add-btn:hover { border-color: #111; color: #111; background: #f0f0f0; }

.img-thumb-order {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.5);
  color: #fff;
  font-size: 9px;
  text-align: center;
  padding: 1px 0;
  letter-spacing: 1px;
}
.img-thumb-add {
  cursor: pointer;
  border: 1px dashed #ccc;
  background: #fafafa;
}
.img-thumb-add:hover { background: #f0f0f0; }

/* 공통 관리자 모바일 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}
.page-title { font-size: 20px; font-weight: 800; color: #111; }
.page-sub { font-size: 12px; color: #999; margin-top: 2px; }

@media (max-width: 768px) {
  .admin-page { padding-top: 52px !important; }
  .admin-container { padding: 16px !important; }
  .page-title { font-size: 17px; }
  .image-section { flex-direction: column; }
  .image-preview { width: 100%; height: 160px; }
}

/* 컬러/사이즈 옵션 칩 */
.opt-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.opt-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #fff;
  border: 1.5px solid #e0e0e0;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  color: #555;
  cursor: pointer;
  transition: all 0.15s;
}
.opt-chip:hover { border-color: #999; }
.opt-chip.selected {
  border-color: #111;
  background: #111;
  color: #fff;
}
.opt-swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  flex-shrink: 0;
}
.opt-size { min-width: 44px; justify-content: center; }
</style>
