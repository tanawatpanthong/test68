<template>
  <div class="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-slate-800">
    
    <div class="sm:mx-auto sm:w-full sm:max-w-md text-center">
      <div class="w-14 h-14 bg-indigo-600 rounded-xl mx-auto flex items-center justify-center shadow-md">
        <v-icon icon="mdi-shield-account" size="30" class="text-white"></v-icon>
      </div>
      <h2 class="mt-6 text-2xl font-bold tracking-tight text-slate-900">
        VEC Skills Management
      </h2>
      <p class="mt-2 text-sm text-slate-500">
        {{ isLogin ? 'กรุณาลงชื่อเข้าใช้เพื่อเริ่มต้นการทำงาน' : 'กรอกข้อมูลเพื่อลงทะเบียนบัญชีใหม่' }}
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div class="bg-white py-8 px-4 shadow-xl shadow-slate-200/40 sm:rounded-2xl sm:px-10 border border-slate-100">
        
        <div v-if="successMsg" class="mb-6 p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-lg text-sm text-center font-medium">
          {{ successMsg }}
        </div>
        <div v-if="errorMsg" class="mb-6 p-3 bg-rose-100 border border-rose-300 text-rose-800 rounded-lg text-sm text-center font-medium">
          {{ errorMsg }}
        </div>

        <div v-if="step === 1" class="space-y-6">
          
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">อีเมล</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <v-icon icon="mdi-email-outline" size="18" class="text-slate-400"></v-icon>
              </div>
              <input 
                v-model="loginData.email" 
                @input="clearAlerts"
                type="email" 
                placeholder="email@example.com"
                class="block w-full pl-10 pr-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none"
              >
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">รหัสผ่าน</label>
            <div class="relative">
              <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <v-icon icon="mdi-lock-outline" size="18" class="text-slate-400"></v-icon>
              </div>
              <input 
                v-model="loginData.password" 
                @input="clearAlerts"
                :type="showPass ? 'text' : 'password'"
                placeholder="••••••••"
                class="block w-full pl-10 pr-10 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none"
              >
              <button @click="showPass = !showPass" class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600">
                <v-icon :icon="showPass ? 'mdi-eye-off-outline' : 'mdi-eye-outline'" size="18"></v-icon>
              </button>
            </div>
          </div>

          <div>
            <button 
              @click="handleLogin" 
              :disabled="loading"
              class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-70"
            >
              <span v-if="loading">กำลังเข้าสู่ระบบ...</span>
              <span v-else>เข้าสู่ระบบ</span>
            </button>
          </div>

          <div class="relative">
            <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-slate-200"></div></div>
            <div class="relative flex justify-center text-sm">
              <span class="px-2 bg-white text-slate-500">หรือ</span>
            </div>
          </div>

          <div class="text-center">
            <button @click="switchStep(2)" class="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
              สร้างบัญชีผู้ใช้งานใหม่
            </button>
          </div>
        </div>

        <div v-else class="space-y-5">
          
          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">ชื่อ-สกุล (ภาษาไทย)</label>
            <input 
              v-model="regData.name_th" 
              @input="clearAlerts"
              type="text" 
              placeholder="ระบุชื่อและนามสกุล"
              class="block w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none"
            >
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">อีเมล</label>
            <input 
              v-model="regData.email" 
              @input="clearAlerts"
              type="email" 
              placeholder="email@example.com"
              class="block w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none"
            >
          </div>

          <div>
            <label class="block text-sm font-semibold text-slate-700 mb-1.5">รหัสผ่าน</label>
            <input 
              v-model="regData.password" 
              @input="clearAlerts"
              type="password" 
              placeholder="••••••••"
              class="block w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none"
            >
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-1.5">แผนก</label>
              <select v-model="regData.department_id" @change="clearAlerts" class="block w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none bg-white">
                <option value="" disabled>เลือกแผนก...</option>
                <option v-for="dept in data_departments" :key="dept.id" :value="dept.id">{{ dept.name_th }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-semibold text-slate-700 mb-1.5">กลุ่มงาน</label>
              <select v-model="regData.org_group_id" @change="clearAlerts" class="block w-full px-3.5 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 sm:text-sm transition-colors outline-none bg-white">
                <option value="" disabled>เลือกกลุ่มงาน...</option>
                <option v-for="org in org_groups" :key="org.id" :value="org.id">{{ org.name_th }}</option>
              </select>
            </div>
          </div>

          <div class="pt-2">
            <button 
              @click="handleRegister" 
              :disabled="loading"
              class="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 transition-all disabled:opacity-70"
            >
              <span v-if="loading">กำลังสร้างบัญชี...</span>
              <span v-else>ยืนยันการสมัครสมาชิก</span>
            </button>
          </div>

          <div class="text-center mt-4">
            <button @click="switchStep(1)" class="text-sm font-semibold text-slate-500 hover:text-slate-800">
              กลับไปหน้าเข้าสู่ระบบ
            </button>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
/* Customizing Select to look clean */
select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1em;
}
</style>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: false })

const step = ref(1)
const showPass = ref(false)
const loading = ref(false)
const loadingData = ref(false)
const isLogin = computed(() => step.value === 1)
const authStore = useAuthStore()
const router = useRouter()

const data_departments = ref([])
const org_groups = ref([])

const loginData = reactive({ email: '', password: '' })
const regData = reactive({ email: '', password: '', name_th: '', department_id: '', org_group_id: '' })

// ================= ใช้ตัวแปรธรรมดาสำหรับ Alert (ง่ายสุด) =================
const successMsg = ref('')
const errorMsg = ref('')

const clearAlerts = () => {
  successMsg.value = ''
  errorMsg.value = ''
}

const fetchDropdownData = async () => {
  loadingData.value = true
  try {
    const [deptRes, orgRes] = await Promise.all([
      axios.get('http://localhost:7000/api/users/departments_show_all'),
      axios.get('http://localhost:7000/api/users/org_groups_show_all')
    ])
    data_departments.value = deptRes.data.data_departments
    org_groups.value = orgRes.data.data_org_groups
  } catch (error) {
    errorMsg.value = 'ไม่สามารถเชื่อมต่อฐานข้อมูลแผนกได้'
  } finally {
    loadingData.value = false
  }
}

const handleLogin = async () => {
  clearAlerts()
  
  if (!loginData.email || !loginData.password) {
    errorMsg.value = 'กรุณากรอกอีเมลและรหัสผ่าน'
    return
  }

  loading.value = true
  
  try {
    const response = await axios.post('http://localhost:7000/api/auth/login', loginData)
    authStore.setAuth(response.data.token, response.data.user)
    
    successMsg.value = 'เข้าสู่ระบบสำเร็จ กำลังพาไปหน้าหลัก...'

    setTimeout(async () => {
      const role = authStore.user?.role
      if (role === 'admin') await router.push('/EvaluationPeriods')
      else if (role === 'evaluatee') await router.push('/EvidenceSubmission')
      else if (role === 'evaluator') await router.push('/evaluation_index')
      else await router.push('/')
    }, 1000)

  } catch (error) {
    errorMsg.value = error.response?.status === 401 
      ? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' 
      : 'ระบบขัดข้อง กรุณาลองใหม่อีกครั้ง'
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  clearAlerts()

  if (!regData.email || !regData.password || !regData.name_th || !regData.department_id || !regData.org_group_id) {
    errorMsg.value = 'กรุณากรอกข้อมูลให้ครบทุกช่อง'
    return
  }

  loading.value = true

  try {
    await axios.post('http://localhost:7000/api/users/create', regData)
    
    successMsg.value = 'สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ'
    
    setTimeout(() => { 
      switchStep(1) 
      loginData.email = regData.email // ใส่ email ให้เลย
    }, 2000)

  } catch (error) {
    errorMsg.value = error.response?.data?.message || 'สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่'
  } finally {
    loading.value = false
  }
}

const switchStep = (newStep) => {
  step.value = newStep
  clearAlerts()
  showPass.value = false
}

onMounted(() => { fetchDropdownData() })
</script>