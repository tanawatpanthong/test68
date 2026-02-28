<template>
  <div class="min-h-screen bg-slate-50 pb-12 font-sans text-slate-700">
    <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="p-2.5 bg-indigo-600 rounded-xl shadow-indigo-200 shadow-lg">
            <v-icon icon="mdi-link-variant-plus" class="text-white" size="28"></v-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 leading-tight">จับคู่การประเมิน</h1>
            <p class="text-xs text-slate-500 font-medium uppercase tracking-wider">Evaluation Assignment</p>
          </div>
        </div>

        <div class="hidden md:flex items-center gap-3 bg-slate-100 p-1.5 pr-4 rounded-full border border-slate-200">
          <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
            <v-icon icon="mdi-account-cog-outline" class="text-indigo-600" size="20"></v-icon>
          </div>
          <div class="text-left">
            <p class="text-xs font-bold text-slate-800 leading-none">{{ currentUser.name_th }}</p>
            <p class="text-[10px] text-slate-500 mt-1 uppercase">{{ currentUser.role }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-6 mt-8">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div class="w-full md:w-80">
          <label class="block text-xs font-bold text-slate-500 uppercase mb-2 ml-1">เลือกรอบการประเมิน</label>
          <div class="relative">
            <select v-model="selectedPeriod" class="form-select pl-10">
              <option :value="null" disabled>โปรดเลือกปี/รอบประเมิน</option>
              <option v-for="period in periods" :key="period.id" :value="period.id">
                {{ period.name_th }}
              </option>
            </select>
            <v-icon icon="mdi-calendar-range" size="18" class="absolute left-3 top-3 text-slate-400"></v-icon>
          </div>
        </div>
        
        <div class="flex items-center gap-2 text-sm text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
          <v-icon icon="mdi-information-outline" size="16" class="text-indigo-500"></v-icon>
          <span>จำนวนการจับคู่ปัจจุบัน: <strong>{{ filteredAssignments.length }}</strong> คู่</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <div class="lg:col-span-4 sticky top-28">
          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="p-5 border-b border-slate-100 bg-slate-50/50">
              <h3 class="font-bold text-slate-800 flex items-center gap-2">
                <v-icon :icon="isEditing ? 'mdi-pencil-circle' : 'mdi-plus-circle'" :class="isEditing ? 'text-amber-500' : 'text-indigo-600'"></v-icon>
                {{ isEditing ? 'แก้ไขข้อมูลการจับคู่' : 'จับคู่ผู้ประเมินใหม่' }}
              </h3>
            </div>
            
            <div class="p-6 space-y-5">
              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-500 uppercase ml-1">1. ผู้ประเมิน (Evaluator)</label>
                <select v-model="form.evaluator_id" class="form-select border-l-4 border-l-indigo-500">
                  <option :value="null">เลือกผู้ประเมิน...</option>
                  <option v-for="ev in evaluators" :key="ev.id" :value="ev.id">{{ ev.name_th }}</option>
                </select>
              </div>

              <div class="flex justify-center -my-2">
                <div class="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                  <v-icon icon="mdi-arrow-down-bold" size="18" class="text-slate-300"></v-icon>
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="text-[11px] font-bold text-slate-500 uppercase ml-1">2. ผู้รับการประเมิน (Evaluatee)</label>
                <select v-model="form.evaluatee_id" class="form-select border-l-4 border-l-amber-500">
                  <option :value="null">เลือกผู้รับการประเมิน...</option>
                  <option v-for="ee in evaluatees" :key="ee.id" :value="ee.id">{{ ee.name_th }}</option>
                </select>
              </div>

              <div class="pt-4 flex flex-col gap-3">
                <button 
                  @click="saveAssignment" 
                  :disabled="!isValidForm || submitting"
                  class="w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                  :class="isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-indigo-600 hover:bg-indigo-700'"
                >
                  <v-icon v-if="submitting" icon="mdi-loading" class="animate-spin"></v-icon>
                  <v-icon v-else :icon="isEditing ? 'mdi-content-save-check' : 'mdi-link-plus'"></v-icon>
                  {{ isEditing ? 'อัปเดตข้อมูล' : 'ยืนยันจับคู่' }}
                </button>
                
                <button v-if="isEditing" @click="cancelEdit" class="w-full py-2.5 text-sm font-semibold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors">
                  ยกเลิกการแก้ไข
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="lg:col-span-8">
          <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div class="p-4 border-b border-slate-100 flex items-center justify-between gap-4">
              <div class="relative flex-1 max-w-xs">
                <v-icon icon="mdi-magnify" size="18" class="absolute left-3 top-2.5 text-slate-400"></v-icon>
                <input v-model="search" type="text" placeholder="ค้นหาชื่อพนักงาน..." class="w-full pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/10">
              </div>
            </div>

            <div v-if="loading" class="p-20 text-center">
              <div class="inline-block w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
              <p class="mt-4 text-sm text-slate-400">กำลังโหลดรายการจับคู่...</p>
            </div>

            <div v-else-if="filteredAssignments.length === 0" class="p-20 text-center">
              <v-icon icon="mdi-link-off" size="48" class="text-slate-200 mb-4"></v-icon>
              <p class="text-slate-400">ไม่พบรายการจับคู่ในรอบการประเมินนี้</p>
            </div>

            <table v-else class="w-full text-left">
              <thead>
                <tr class="bg-slate-50/50 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th class="py-4 px-6 w-5/12">ผู้ประเมิน</th>
                  <th class="py-4 text-center w-1/12"></th>
                  <th class="py-4 px-6 w-5/12">ผู้รับการประเมิน</th>
                  <th class="py-4 px-6 text-right w-1/12">จัดการ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr v-for="item in filteredAssignments" :key="item.id" class="group hover:bg-indigo-50/30 transition-colors">
                  <td class="py-4 px-6">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-xs font-bold">ER</div>
                      <div>
                        <div class="text-sm font-bold text-slate-800">{{ item.evaluator_name }}</div>
                        <div class="text-[10px] text-slate-400 font-medium uppercase">{{ item.evaluator_role }}</div>
                      </div>
                    </div>
                  </td>

                  <td class="py-4 text-center">
                    <v-icon icon="mdi-chevron-right" class="text-slate-200 group-hover:text-indigo-300" size="20"></v-icon>
                  </td>

                  <td class="py-4 px-6">
                    <div class="flex items-center gap-3">
                      <div class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-bold">EE</div>
                      <div>
                        <div class="text-sm font-bold text-slate-800">{{ item.evaluatee_name }}</div>
                        <div class="text-[10px] text-slate-400 truncate max-w-[120px]">{{ item.evaluatee_dept || '-' }}</div>
                      </div>
                    </div>
                  </td>

                  <td class="py-4 px-6 text-right">
                    <div class="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button @click="editAssignment(item)" class="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all shadow-sm">
                        <v-icon icon="mdi-pencil-outline" size="18"></v-icon>
                      </button>
                      <button @click="removeAssignment(item.id)" class="p-2 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg transition-all shadow-sm">
                        <v-icon icon="mdi-trash-can-outline" size="18"></v-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>

    <Transition name="slide-up">
      <div v-if="snackbar.show" class="fixed bottom-8 right-8 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border-l-4 bg-white" :class="snackbar.color === 'success' ? 'border-indigo-500' : 'border-red-500'">
        <v-icon :icon="snackbar.color === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'" :class="snackbar.color === 'success' ? 'text-indigo-500' : 'text-red-500'"></v-icon>
        <span class="text-sm font-bold text-slate-700">{{ snackbar.text }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const API_URL = 'http://localhost:7000/api/admin'

// State Management
const currentUser = ref({ name_th: 'Admin', role: 'admin' })
const periods = ref([]);
const evaluators = ref([]);
const evaluatees = ref([]);
const assignments = ref([]);

const selectedPeriod = ref(null);
const form = ref({ evaluator_id: null, evaluatee_id: null });
const search = ref('');
const loading = ref(false);
const submitting = ref(false);
const isEditing = ref(false);
const editingId = ref(null);

const snackbar = ref({ show: false, text: '', color: 'success' });

// Computed
const filteredAssignments = computed(() => {
  if (!selectedPeriod.value) return [];
  let list = assignments.value.filter(a => a.period_id === selectedPeriod.value);
  if (search.value) {
    const s = search.value.toLowerCase();
    list = list.filter(a => 
      a.evaluator_name?.toLowerCase().includes(s) || 
      a.evaluatee_name?.toLowerCase().includes(s)
    );
  }
  return list;
});

const isValidForm = computed(() => {
  return selectedPeriod.value && form.value.evaluator_id && form.value.evaluatee_id;
});

// Logic
const getAuthHeader = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } });

const fetchData = async () => {
  loading.value = true;
  try {
    const auth = getAuthHeader();
    const [resP, resEr, resEe, resA] = await Promise.all([
      axios.get(`${API_URL}/periods`, auth),
      axios.get(`${API_URL}/users/evaluators`, auth),
      axios.get(`${API_URL}/users/evaluatees`, auth),
      axios.get(`${API_URL}/assignments`, auth)
    ]);
    periods.value = resP.data;
    evaluators.value = resEr.data;
    evaluatees.value = resEe.data;
    assignments.value = resA.data;

    const active = periods.value.find(p => p.is_active === 1 || p.active === 1);
    if (active && !selectedPeriod.value) selectedPeriod.value = active.id;
  } catch (e) {
    showSnackbar('โหลดข้อมูลไม่สำเร็จ', 'error');
  } finally { loading.value = false; }
};

const saveAssignment = async () => {
  submitting.value = true;
  try {
    const payload = { period_id: selectedPeriod.value, ...form.value };
    if (isEditing.value) {
      await axios.put(`${API_URL}/assignments/${editingId.value}`, payload, getAuthHeader());
      showSnackbar('แก้ไขการจับคู่เรียบร้อย');
    } else {
      await axios.post(`${API_URL}/assignments`, payload, getAuthHeader());
      showSnackbar('จับคู่ผู้ประเมินสำเร็จ');
    }
    const res = await axios.get(`${API_URL}/assignments`, getAuthHeader());
    assignments.value = res.data;
    cancelEdit();
  } catch (e) {
    showSnackbar(e.response?.data?.message || 'เกิดข้อผิดพลาด', 'error');
  } finally { submitting.value = false; }
};

const editAssignment = (item) => {
  isEditing.value = true;
  editingId.value = item.id;
  form.value = { evaluator_id: item.evaluator_id, evaluatee_id: item.evaluatee_id };
  selectedPeriod.value = item.period_id;
};

const cancelEdit = () => {
  isEditing.value = false;
  editingId.value = null;
  form.value = { evaluator_id: null, evaluatee_id: null };
};

const removeAssignment = async (id) => {
  if (!confirm('ต้องการลบการจับคู่นี้หรือไม่?')) return;
  try {
    await axios.delete(`${API_URL}/assignments/${id}`, getAuthHeader());
    assignments.value = assignments.value.filter(a => a.id !== id);
    showSnackbar('ลบรายการเรียบร้อย');
  } catch (e) { showSnackbar('ลบไม่สำเร็จ', 'error'); }
};

const showSnackbar = (text, color = 'success') => {
  snackbar.value = { show: true, text, color };
  setTimeout(() => snackbar.value.show = false, 3000);
};

onMounted(() => {
  const token = localStorage.getItem('token');
  if (!token) return router.push('/login');
  fetchData();
});
</script>

<style scoped>
.form-select {
  @apply w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-sm font-medium;
}

.slide-up-enter-active, .slide-up-leave-active { transition: all 0.4s ease-out; }
.slide-up-enter-from { transform: translateY(100px); opacity: 0; }
.slide-up-leave-to { transform: translateY(20px); opacity: 0; }
</style>