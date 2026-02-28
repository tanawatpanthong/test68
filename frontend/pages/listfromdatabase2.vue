<template>
  <div class="min-h-screen bg-slate-50 pb-12 font-sans text-slate-700">
    <header class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="p-2.5 bg-indigo-600 rounded-xl shadow-indigo-200 shadow-lg animate-pulse-subtle">
            <v-icon icon="mdi-database" class="text-white" size="28"></v-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 leading-tight">คลังข้อมูลองค์กร</h1>
            <p class="text-xs text-slate-500 font-medium uppercase tracking-wider">Enterprise Data Repository</p>
          </div>
        </div>

        <div class="hidden md:flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-full border border-slate-100">
          <div class="w-9 h-9 rounded-full bg-white shadow-sm flex items-center justify-center">
            <v-icon icon="mdi-account-circle-outline" class="text-indigo-600" size="24"></v-icon>
          </div>
          <div class="text-left">
            <p class="text-xs font-bold text-slate-800 leading-none">{{ currentUser.name_th }}</p>
            <p class="text-[10px] text-slate-500 mt-1 uppercase">{{ currentUser.role }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-6 mt-10">
      
      <div v-if="loading" class="flex flex-col items-center justify-center p-24 text-center">
        <div class="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p class="text-slate-500 font-medium italic">กำลังเชื่อมต่อและดึงข้อมูล...</p>
      </div>

      <div v-else-if="error" class="bg-white border-2 border-red-50 rounded-3xl p-12 text-center shadow-xl">
        <v-icon icon="mdi-database-off-outline" class="text-red-400 mb-4" size="64"></v-icon>
        <h2 class="text-xl font-bold text-slate-800 mb-2">ไม่สามารถดึงข้อมูลได้</h2>
        <p class="text-red-500 mb-6">{{ error }}</p>
        <button @click="fetchAllData" class="px-6 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-black transition-all">ลองใหม่อีกครั้ง</button>
      </div>

      <div v-else class="grid grid-cols-1 gap-12">
        
        <section>
          <div class="flex items-end justify-between mb-6 px-2">
            <div>
              <h2 class="text-2xl font-black text-slate-900">แผนกงาน</h2>
              <p class="text-sm text-slate-500">ข้อมูลโครงสร้างแผนกทั้งหมดภายในระบบ</p>
            </div>
            <div class="bg-indigo-50 text-indigo-700 px-4 py-1.5 rounded-full text-sm font-bold border border-indigo-100 shadow-sm">
              {{ departments.length }} Departments
            </div>
          </div>

          <div class="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden shadow-indigo-900/5">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/80 border-b border-slate-100">
                    <th class="py-5 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest w-24">ID</th>
                    <th class="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-widest">ชื่อแผนก (ภาษาไทย)</th>
                    <th class="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Department Name (EN)</th>
                    <th class="py-5 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">วันที่ลงข้อมูล</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="dept in departments" :key="dept.id" class="group hover:bg-slate-50 transition-colors">
                    <td class="py-5 px-8">
                      <span class="text-sm font-mono font-bold text-slate-400">#{{ String(dept.id).padStart(3, '0') }}</span>
                    </td>
                    <td class="py-5 px-6">
                      <div class="flex items-center gap-3">
                        <div class="w-1.5 h-6 bg-indigo-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <span class="font-bold text-slate-800">{{ dept.name_th }}</span>
                      </div>
                    </td>
                    <td class="py-5 px-6">
                      <span class="text-sm text-slate-500 font-medium">{{ dept.name_en || '—' }}</span>
                    </td>
                    <td class="py-5 px-8 text-right">
                      <span class="text-xs text-slate-400 font-semibold">{{ formatDate(dept.created_at) }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section>
          <div class="flex items-end justify-between mb-6 px-2">
            <div>
              <h2 class="text-2xl font-black text-slate-900">กลุ่มพนักงาน</h2>
              <p class="text-sm text-slate-500">การจัดประเภทกลุ่มบุคลากรตามสายงาน</p>
            </div>
            <div class="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full text-sm font-bold border border-emerald-100 shadow-sm">
              {{ orgGroups.length }} Groups
            </div>
          </div>

          <div class="bg-white rounded-[2rem] shadow-sm border border-slate-200 overflow-hidden shadow-emerald-900/5">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-slate-50/80 border-b border-slate-100">
                    <th class="py-5 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest w-24">ID</th>
                    <th class="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-widest">ชื่อกลุ่มงาน</th>
                    <th class="py-5 px-6 text-xs font-bold text-slate-400 uppercase tracking-widest">Group Name (EN)</th>
                    <th class="py-5 px-8 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">บันทึกเมื่อ</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  <tr v-for="org in orgGroups" :key="org.id" class="group hover:bg-slate-50 transition-colors">
                    <td class="py-5 px-8 font-mono text-sm text-slate-400 italic">{{ org.id }}</td>
                    <td class="py-5 px-6 text-slate-800 font-bold tracking-tight">
                      {{ org.name_th }}
                    </td>
                    <td class="py-5 px-6 text-slate-500 text-sm italic">
                      {{ org.name_en || 'Not Defined' }}
                    </td>
                    <td class="py-5 px-8 text-right">
                      <div class="text-xs font-bold text-slate-700">{{ formatDate(org.created_at).split(' ')[0] }}</div>
                      <div class="text-[10px] text-slate-400">{{ formatDate(org.created_at).split(' ')[1] }}</div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const API_BASE = 'http://localhost:7000/api/users'

// States
const currentUser = ref({ name_th: 'User', role: 'user' })
const departments = ref([])
const orgGroups = ref([])
const loading = ref(false)
const error = ref('')

// Helpers
const formatDate = (dateString) => {
  if (!dateString) return '—'
  return new Date(dateString).toLocaleDateString('th-TH', {
    day: 'numeric', month: 'short', year: '2-digit', hour: '2-digit', minute: '2-digit'
  })
}

const initPage = async () => {
  const token = localStorage.getItem('token')
  if (!token) return router.push('/login')
  
  const user = localStorage.getItem('user_info')
  if (user) currentUser.value = JSON.parse(user)
  
  await fetchAllData()
}

const fetchAllData = async () => {
  loading.value = true
  error.value = ''
  try {
    const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
    const [resDept, resOrg] = await Promise.all([
      axios.get(`${API_BASE}/departments_show_all`, config),
      axios.get(`${API_BASE}/org_groups_show_all`, config)
    ])
    departments.value = resDept.data.data_departments || []
    orgGroups.value = resOrg.data.data_org_groups || []
  } catch (err) {
    error.value = "ไม่สามารถเชื่อมต่อฐานข้อมูลได้ในขณะนี้"
  } finally { loading.value = false }
}

onMounted(initPage)
</script>

<style scoped>
.animate-pulse-subtle {
  animation: pulse-subtle 3s infinite;
}

@keyframes pulse-subtle {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.9; transform: scale(1.02); }
}

/* Custom Scrollbar for better UX */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #e2e8f0;
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: #cbd5e1;
}
</style>