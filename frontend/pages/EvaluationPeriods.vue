<template>
  <div class="min-h-screen bg-slate-50 pb-12 font-sans text-slate-700">
    <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="p-2.5 bg-indigo-600 rounded-xl shadow-indigo-200 shadow-lg">
            <v-icon icon="mdi-calendar-clock" class="text-white" size="28"></v-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 leading-tight">ช่วงเวลาการประเมิน</h1>
            <p class="text-xs text-slate-500 font-medium uppercase tracking-wider">Evaluation Period Management</p>
          </div>
        </div>

        <div class="hidden sm:flex items-center gap-3 bg-slate-100 p-1.5 pr-4 rounded-full border border-slate-200">
          <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm">
            <v-icon icon="mdi-account-shield-outline" class="text-indigo-600" size="20"></v-icon>
          </div>
          <div class="text-left">
            <p class="text-xs font-bold text-slate-800 leading-none">{{ currentUser.name_th }}</p>
            <p class="text-[10px] text-slate-500 mt-1 uppercase">{{ currentUser.role }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-6 mt-8">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">รายการช่วงเวลาทั้งหมด</h2>
          <p class="text-sm text-slate-500">จัดการกำหนดการเปิด-ปิด ระบบการประเมินผล</p>
        </div>
        <button 
          @click="openCreateModal"
          class="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-sm active:scale-95"
        >
          <v-icon icon="mdi-plus" size="18"></v-icon>
          <span>เพิ่มช่วงเวลาใหม่</span>
        </button>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        <div v-if="loading" class="p-20 text-center">
          <div class="inline-block w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-600 rounded-full animate-spin"></div>
          <p class="mt-4 text-slate-500 font-medium">กำลังโหลดข้อมูลช่วงเวลา...</p>
        </div>

        <div v-else-if="error" class="p-12 text-center">
          <v-icon icon="mdi-alert-circle-outline" class="text-red-400 mb-2" size="48"></v-icon>
          <p class="text-red-600 font-medium">{{ error }}</p>
          <button @click="fetchPeriods" class="mt-4 text-indigo-600 font-semibold hover:underline">ลองใหม่อีกครั้ง</button>
        </div>

        <div v-else-if="periods.length === 0" class="p-20 text-center">
          <v-icon icon="mdi-calendar-blank" class="text-slate-200 mb-2" size="64"></v-icon>
          <p class="text-slate-400">ยังไม่มีการกำหนดช่วงเวลาการประเมิน</p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/50 border-b border-slate-100">
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase">รายละเอียดช่วงเวลา</th>
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase">ระยะเวลา (เริ่ม - สิ้นสุด)</th>
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase">สถานะระบบ</th>
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="period in periods" :key="period.id" class="hover:bg-slate-50/80 transition-colors group">
                <td class="py-4 px-6">
                  <div class="flex items-center gap-4">
                    <div :class="isCurrentActivePeriod(period) ? 'bg-indigo-600' : 'bg-slate-200'" class="w-2 h-10 rounded-full group-hover:scale-y-110 transition-transform"></div>
                    <div>
                      <div class="font-bold text-slate-900">{{ period.name_th }}</div>
                      <div class="text-xs text-slate-500 truncate max-w-[250px]">{{ period.description || '-' }}</div>
                    </div>
                  </div>
                </td>
                <td class="py-4 px-6">
                  <div class="flex items-center gap-2 text-sm">
                    <span class="font-medium text-slate-700">{{ formatDate(period.start_date) }}</span>
                    <v-icon icon="mdi-arrow-right" size="14" class="text-slate-300"></v-icon>
                    <span class="font-medium text-slate-700">{{ formatDate(period.end_date) }}</span>
                  </div>
                </td>
                <td class="py-4 px-6">
                  <span :class="getStatusStyles(period)" class="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide border">
                    <v-icon :icon="getStatusIcon(period)" size="14" class="mr-1.5"></v-icon>
                    {{ isCurrentActivePeriod(period) ? 'Active (Now)' : getStatusText(period.status) }}
                  </span>
                </td>
                <td class="py-4 px-6">
                  <div class="flex items-center justify-end gap-2">
                    <button @click="editPeriod(period)" class="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="แก้ไข">
                      <v-icon icon="mdi-pencil-outline" size="20"></v-icon>
                    </button>
                    <button @click="deletePeriod(period.id)" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="ลบ">
                      <v-icon icon="mdi-trash-can-outline" size="20"></v-icon>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          
          <div class="px-6 py-4 bg-slate-50/50 border-t border-slate-100 text-[11px] text-slate-400 font-medium">
            พบข้อมูลทั้งหมด {{ periods.length }} ช่วงเวลา
          </div>
        </div>
      </div>
    </main>

    <Transition name="fade">
      <div v-if="showCreateDialog" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100">
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 class="font-bold text-slate-900">{{ editingPeriod ? 'แก้ไขช่วงเวลาการประเมิน' : 'ตั้งค่าช่วงเวลาใหม่' }}</h3>
            <button @click="showCreateDialog = false" class="text-slate-400 hover:text-slate-600 transition-colors">
              <v-icon icon="mdi-close"></v-icon>
            </button>
          </div>

          <div class="p-6 space-y-5">
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-slate-600 uppercase">ชื่อช่วงเวลาประเมิน</label>
              <input v-model="formData.name_th" type="text" placeholder="ตัวอย่าง: รอบประเมินครึ่งปีแรก 2567" class="form-input">
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-bold text-slate-600 uppercase">รายละเอียดเพิ่มเติม</label>
              <textarea v-model="formData.description" rows="2" class="form-input" placeholder="คำอธิบายสั้นๆ..."></textarea>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-600 uppercase tracking-tighter">วันที่เริ่มต้นระบบ</label>
                <input v-model="formData.start_date" type="date" class="form-input">
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-600 uppercase tracking-tighter">วันที่สิ้นสุดระบบ</label>
                <input v-model="formData.end_date" type="date" class="form-input">
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-bold text-slate-600 uppercase">สถานะระบบเริ่มต้น</label>
              <select v-model="formData.status" class="form-input font-semibold text-indigo-600">
                <option value="active">เปิดใช้งาน (Active)</option>
                <option value="inactive">ปิดใช้งานชั่วคราว (Inactive)</option>
                <option value="completed">เสร็จสมบูรณ์ (Completed)</option>
              </select>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <button @click="showCreateDialog = false" class="px-4 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-200 rounded-lg transition-colors">ยกเลิก</button>
            <button @click="savePeriod" class="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md shadow-indigo-200 transition-all active:scale-95">
              {{ editingPeriod ? 'อัปเดตข้อมูล' : 'ยืนยันบันทึก' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="slide-up">
      <div v-if="snackbar.show" class="fixed bottom-6 right-6 z-[60] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border bg-white border-slate-100">
        <div :class="snackbar.color === 'success' ? 'bg-emerald-500' : 'bg-red-500'" class="w-8 h-8 rounded-full flex items-center justify-center">
          <v-icon :icon="snackbar.color === 'success' ? 'mdi-check' : 'mdi-alert'" class="text-white" size="18"></v-icon>
        </div>
        <span class="text-sm font-bold text-slate-700">{{ snackbar.text }}</span>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const API_BASE = 'http://localhost:7000/api'

// States
const currentUser = ref({ name_th: 'Admin', role: 'admin' })
const periods = ref([])
const loading = ref(false)
const error = ref('')
const showCreateDialog = ref(false)
const editingPeriod = ref(null)

const formData = ref({
  name_th: '',
  description: '',
  start_date: '',
  end_date: '',
  status: 'active'
})

const snackbar = ref({ show: false, text: '', color: 'success' })

// UI Logic
const getStatusStyles = (period) => {
  if (isCurrentActivePeriod(period)) return 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
  if (period.status === 'active') return 'bg-emerald-50 text-emerald-700 border-emerald-100'
  if (period.status === 'inactive') return 'bg-amber-50 text-amber-700 border-amber-100'
  if (period.status === 'completed') return 'bg-slate-50 text-slate-600 border-slate-200'
  return 'bg-slate-50 text-slate-500'
}

const getStatusIcon = (period) => {
  if (isCurrentActivePeriod(period)) return 'mdi-clock-fast'
  if (period.status === 'active') return 'mdi-check-circle'
  if (period.status === 'inactive') return 'mdi-pause-circle'
  return 'mdi-checkbox-marked-circle-outline'
}

const getStatusText = (status) => {
  const texts = { active: 'Active', inactive: 'Inactive', completed: 'Completed' }
  return texts[status] || status
}

const isCurrentActivePeriod = (period) => {
  const now = new Date()
  return period.status === 'active' && now >= new Date(period.start_date) && now <= new Date(period.end_date)
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('th-TH', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

// API Interactions
const fetchPeriods = async () => {
  loading.value = true
  try {
    const { data } = await axios.get(`${API_BASE}/admin/periods`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    periods.value = data
  } catch (err) {
    error.value = "ล้มเหลวในการดึงข้อมูลจากเซิร์ฟเวอร์"
  } finally { loading.value = false }
}

const openCreateModal = () => {
  editingPeriod.value = null
  formData.value = { name_th: '', description: '', start_date: '', end_date: '', status: 'active' }
  showCreateDialog.value = true
}

const editPeriod = (period) => {
  editingPeriod.value = period
  formData.value = { 
    ...period, 
    start_date: period.start_date.split('T')[0], 
    end_date: period.end_date.split('T')[0] 
  }
  showCreateDialog.value = true
}

const savePeriod = async () => {
  try {
    const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    if (editingPeriod.value) {
      await axios.put(`${API_BASE}/admin/periods/${editingPeriod.value.id}`, formData.value, config)
      showSnackbar('อัปเดตข้อมูลช่วงเวลาสำเร็จ')
    } else {
      await axios.post(`${API_BASE}/admin/periods`, formData.value, config)
      showSnackbar('สร้างช่วงเวลาประเมินใหม่สำเร็จ')
    }
    showCreateDialog.value = false
    fetchPeriods()
  } catch (err) {
    showSnackbar('ผิดพลาด: ' + (err.response?.data?.message || 'บันทึกไม่สำเร็จ'), 'error')
  }
}

const deletePeriod = async (id) => {
  if (!confirm('ยืนยันการลบข้อมูลนี้หรือไม่? การลบอาจส่งผลกระทบต่อข้อมูลการประเมิน')) return
  try {
    await axios.delete(`${API_BASE}/admin/periods/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    showSnackbar('ลบข้อมูลเรียบร้อยแล้ว')
    fetchPeriods()
  } catch (err) { showSnackbar('ไม่สามารถลบข้อมูลได้', 'error') }
}

const showSnackbar = (text, color = 'success') => {
  snackbar.value = { show: true, text, color }
  setTimeout(() => snackbar.value.show = false, 3000)
}

onMounted(() => {
  fetchPeriods()
  const user = localStorage.getItem('user_info')
  if (user) currentUser.value = JSON.parse(user)
})
</script>

<style scoped>
.form-input {
  @apply w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium;
}

/* Animations */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-up-enter-active, .slide-up-leave-active { transition: all 0.3s ease-out; }
.slide-up-enter-from { transform: translateY(20px); opacity: 0; }
.slide-up-leave-to { transform: translateY(10px); opacity: 0; }
</style>