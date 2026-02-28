<template>
  <div class="min-h-screen bg-slate-50 pb-12 font-sans text-slate-700">
    <header class="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="p-2.5 bg-indigo-50 rounded-xl">
            <v-icon icon="mdi-account-group" class="text-indigo-600" size="28"></v-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 leading-tight">จัดการผู้ใช้งาน</h1>
            <p class="text-xs text-slate-500 font-medium uppercase tracking-wider">User Management System</p>
          </div>
        </div>

        <div class="flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-full border border-slate-100">
          <div class="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold">
            {{ currentUser.name_th?.charAt(0) || 'U' }}
          </div>
          <div class="hidden sm:block">
            <p class="text-sm font-semibold text-slate-800 leading-none">{{ currentUser.name_th }}</p>
            <p class="text-[10px] text-slate-500 mt-1 uppercase">{{ currentUser.role }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-6 mt-8">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 class="text-lg font-semibold text-slate-800">รายชื่อพนักงานทั้งหมด</h2>
          <p class="text-sm text-slate-500">เรียกดูและจัดการข้อมูลสมาชิกในองค์กร</p>
        </div>
        <button 
          @click="openCreateModal"
          class="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-sm active:scale-95"
        >
          <v-icon icon="mdi-plus" size="18"></v-icon>
          <span>เพิ่มผู้ใช้งาน</span>
        </button>
      </div>

      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        <div v-if="loading" class="p-20 text-center">
          <v-icon icon="mdi-loading" class="animate-spin text-indigo-500 mb-4" size="48"></v-icon>
          <p class="text-slate-500">กำลังดึงข้อมูลจากเซิร์ฟเวอร์...</p>
        </div>

        <div v-else-if="error" class="p-12 text-center">
          <div class="inline-flex p-4 bg-red-50 rounded-full mb-4">
            <v-icon icon="mdi-alert-circle" class="text-red-500" size="32"></v-icon>
          </div>
          <p class="text-red-600 font-medium">{{ error }}</p>
          <button @click="fetchUsers" class="mt-4 text-indigo-600 text-sm font-semibold underline">ลองใหม่อีกครั้ง</button>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/50 border-b border-slate-100">
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">ข้อมูลพนักงาน</th>
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">แผนก / ตำแหน่ง</th>
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider">สิทธิ์การใช้งาน</th>
                <th class="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="user in users" :key="user.id" class="hover:bg-slate-50/80 transition-colors group">
                <td class="py-4 px-6">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                      {{ user.name_th?.charAt(0) || 'U' }}
                    </div>
                    <div>
                      <div class="font-bold text-slate-900">{{ user.name_th }}</div>
                      <div class="text-sm text-slate-500">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="py-4 px-6">
                  <div class="text-sm font-medium text-slate-800">{{ user.department_name || 'ไม่ระบุแผนก' }}</div>
                  <div class="text-xs text-slate-500">{{ user.position || '-' }}</div>
                </td>
                <td class="py-4 px-6">
                  <span :class="getRoleStyles(user.role)" class="px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide border">
                    {{ user.role }}
                  </span>
                </td>
                <td class="py-4 px-6">
                  <div class="flex items-center justify-end gap-2">
                    <button @click="editUser(user)" class="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="แก้ไข">
                      <v-icon icon="mdi-pencil-outline" size="20"></v-icon>
                    </button>
                    <button @click="deleteUser(user.id)" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="ลบ">
                      <v-icon icon="mdi-trash-can-outline" size="20"></v-icon>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          
          <div class="px-6 py-4 bg-slate-50/50 border-t border-slate-100 text-xs text-slate-500 font-medium">
            แสดงผู้ใช้งานทั้งหมด {{ users.length }} รายการ
          </div>
        </div>
      </div>
    </main>

    <Transition name="fade">
      <div v-if="showCreateDialog" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all">
          <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 class="font-bold text-slate-900">{{ editingUser ? 'แก้ไขข้อมูลพนักงาน' : 'เพิ่มพนักงานใหม่' }}</h3>
            <button @click="closeModal" class="text-slate-400 hover:text-slate-600"><v-icon icon="mdi-close"></v-icon></button>
          </div>

          <div class="p-6 space-y-5">
            <div class="grid grid-cols-1 gap-5">
              
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-600 uppercase">ชื่อ-นามสกุล <span class="text-red-500">*</span></label>
                <input v-model="formData.name_th" type="text" class="form-input" placeholder="ตัวอย่าง: สมชาย ใจดี">
              </div>
              
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-600 uppercase">อีเมลพนักงาน <span class="text-red-500">*</span></label>
                <input v-model="formData.email" type="email" class="form-input" placeholder="name@company.com">
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-600 uppercase">แผนก</label>
                  <select v-model="formData.department_id" class="form-input text-sm">
                    <option :value="null" disabled>เลือกแผนก...</option>
                    <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name_th || dept.name }}</option>
                  </select>
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-600 uppercase">สิทธิ์การใช้งาน</label>
                  <select v-model="formData.role" class="form-input text-indigo-600 font-semibold text-sm">
                    <option value="user">User</option>
                    <option value="evaluator">Evaluator</option>
                    <option value="evaluatee">Evaluatee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-600 uppercase">รหัสผ่าน <span v-if="!editingUser" class="text-red-500">*</span> <span v-else class="text-slate-400 font-normal">(เว้นว่างหากไม่เปลี่ยน)</span></label>
                <input v-model="formData.password" type="password" class="form-input" placeholder="••••••••">
              </div>
            </div>
          </div>

          <div class="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
            <button @click="closeModal" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">ยกเลิก</button>
            <button @click="saveUser" :disabled="isSaving" class="px-6 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-2 disabled:opacity-70">
              <v-icon v-if="isSaving" icon="mdi-loading" class="animate-spin" size="16"></v-icon>
              {{ editingUser ? 'ยืนยันการแก้ไข' : 'บันทึกข้อมูล' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <Transition name="slide-up">
      <div v-if="snackbar.show" class="fixed bottom-6 right-6 z-[60] flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border bg-white border-slate-100">
        <v-icon :icon="snackbar.color === 'success' ? 'mdi-check-circle' : 'mdi-alert-circle'" :class="snackbar.color === 'success' ? 'text-emerald-500' : 'text-red-500'"></v-icon>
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
const users = ref([])
const departments = ref([])
const loading = ref(false)
const isSaving = ref(false)
const error = ref('')
const showCreateDialog = ref(false)
const editingUser = ref(null)

const formData = ref({
  name_th: '',
  email: '',
  password: '',
  department_id: null,
  position: '',
  role: 'user'
})

const snackbar = ref({ show: false, text: '', color: 'success' })

// UI Helpers
const getRoleStyles = (role) => {
  const styles = {
    admin: 'bg-red-50 text-red-700 border-red-100',
    evaluator: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    evaluatee: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    user: 'bg-slate-50 text-slate-700 border-slate-200'
  }
  return styles[role] || styles.user
}

const showSnackbar = (text, color = 'success') => {
  snackbar.value = { show: true, text, color }
  setTimeout(() => snackbar.value.show = false, 3500)
}

// ================= API Actions =================

// ดึงข้อมูลผู้ใช้งาน
const fetchUsers = async () => {
  loading.value = true
  error.value = ''
  try {
    const { data } = await axios.get(`${API_BASE}/admin/users`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    users.value = data
  } catch (err) {
    error.value = "ไม่สามารถดึงข้อมูลได้ โปรดตรวจสอบการเชื่อมต่อ"
    console.error(err)
  } finally {
    loading.value = false
  }
}

// 📌 ฟังก์ชันดึงข้อมูลแผนก (ปรับปรุงใหม่ให้ยืดหยุ่น)
const fetchDepartments = async () => {
  try {
    const { data } = await axios.get(`${API_BASE}/users/departments_show_all`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    
    // ดึงค่าอาเรย์ออกมา รองรับหลายกรณี (กรณีของเก่าคุณส่งมาเป็น data_departments)
    const rawDepartments = data?.data_departments || data?.list || data || []
    departments.value = rawDepartments
    
    console.log("🔥 ข้อมูลแผนกที่โหลดมา:", departments.value)
    
  } catch (err) { 
    console.error("โหลดข้อมูลแผนกไม่สำเร็จ:", err) 
    showSnackbar('ไม่สามารถโหลดข้อมูลแผนกได้', 'error')
  }
}

// Modal Handlers
const openCreateModal = () => {
  editingUser.value = null
  formData.value = { name_th: '', email: '', password: '', department_id: null, position: '', role: 'user' }
  showCreateDialog.value = true
}

const editUser = (user) => {
  editingUser.value = user
  formData.value = { 
    name_th: user.name_th,
    email: user.email,
    password: '', // ไม่ดึงรหัสผ่านเดิมมาโชว์
    department_id: user.department_id || null, 
    position: user.position || '', 
    role: user.role 
  }
  showCreateDialog.value = true
}

const closeModal = () => {
  showCreateDialog.value = false
  editingUser.value = null
}

// บันทึก/แก้ไขข้อมูลพนักงาน (แบบกัน Error)
const saveUser = async () => {
  // ตรวจสอบก่อนส่ง
  if (!formData.value.name_th || !formData.value.email) {
    showSnackbar('กรุณากรอกชื่อและอีเมลให้ครบถ้วน', 'error')
    return
  }
  if (!editingUser.value && !formData.value.password) {
    showSnackbar('กรุณากำหนดรหัสผ่านเริ่มต้น', 'error')
    return
  }

  isSaving.value = true
  try {
    const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    
    if (editingUser.value) {
      await axios.put(`${API_BASE}/admin/users/${editingUser.value.id}`, formData.value, config)
      showSnackbar('อัปเดตข้อมูลสำเร็จ')
    } else {
      await axios.post(`${API_BASE}/admin/users`, formData.value, config)
      showSnackbar('เพิ่มพนักงานสำเร็จ')
    }
    
    closeModal()
    fetchUsers() // โหลดข้อมูลใหม่
    
  } catch (err) {
    console.error("Save User Error:", err)
    showSnackbar(err.response?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล', 'error')
  } finally {
    isSaving.value = false
  }
}

const deleteUser = async (id) => {
  if (!confirm('ยืนยันการลบข้อมูลพนักงานระบบจะลบข้อมูลออกอย่างถาวร?')) return
  try {
    await axios.delete(`${API_BASE}/admin/users/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    })
    showSnackbar('ลบข้อมูลสำเร็จ')
    fetchUsers()
  } catch (err) {
    showSnackbar('ไม่สามารถลบข้อมูลได้', 'error')
  }
}

// On Mount
onMounted(() => {
  const token = localStorage.getItem('token')
  if (!token) return router.push('/login')
  
  const userStr = localStorage.getItem('user_info')
  if (userStr) {
    try { currentUser.value = JSON.parse(userStr) } catch(e){}
  }
  
  fetchUsers()
  fetchDepartments() // เรียกใช้ฟังก์ชันดึงแผนกเมื่อเปิดหน้า
})
</script>

<style scoped>
.form-input {
  @apply w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm text-slate-700;
}
/* เปลี่ยนดีไซน์ของ Select (Dropdown Arrow) ให้ดูทันสมัยขึ้น */
select.form-input {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1.2em;
  padding-right: 2.5rem;
}

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.slide-up-enter-active, .slide-up-leave-active { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
.slide-up-enter-from { transform: translateY(20px); opacity: 0; }
.slide-up-leave-to { transform: translateY(10px); opacity: 0; }
</style>