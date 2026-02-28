<template>
  <div class="min-h-screen bg-slate-50 pb-12 font-sans text-slate-700">
    
    <div v-if="loading" class="fixed inset-0 bg-slate-50/90 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="text-center flex flex-col items-center">
        <div class="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p class="text-slate-600 font-medium">กำลังเตรียมข้อมูลการประเมิน...</p>
      </div>
    </div>

    <header class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="p-2.5 bg-indigo-600 rounded-xl shadow-indigo-200 shadow-lg">
            <v-icon icon="mdi-cloud-upload-outline" class="text-white" size="28"></v-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 leading-tight">ส่งผลงานการประเมิน</h1>
            <p class="text-xs text-slate-500 font-medium uppercase tracking-wider">
              รอบการประเมิน: <span class="text-indigo-600 font-bold">{{ currentPeriodName || 'กำลังโหลด...' }}</span>
            </p>
          </div>
        </div>

        <div class="hidden sm:flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-full border border-slate-200">
          <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm text-indigo-600 font-bold">
            {{ userInitials }}
          </div>
          <div class="text-left">
            <p class="text-xs font-bold text-slate-800 leading-none">{{ currentUser.name_th }}</p>
            <p class="text-[10px] text-slate-500 mt-1 uppercase">แผนก: {{ currentUser.dept_id || 'ไม่ระบุ' }}</p>
          </div>
        </div>
      </div>
    </header>

    <main v-if="!loading" class="max-w-7xl mx-auto px-6 mt-8">
      
      <div v-if="evaluationData.length === 0" class="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm">
        <v-icon icon="mdi-file-document-remove-outline" size="48" class="text-slate-300 mb-4"></v-icon>
        <h2 class="text-lg font-bold text-slate-800 mb-2">ไม่พบรายการประเมิน</h2>
        <p class="text-slate-500">ยังไม่มีการกำหนดหัวข้อการประเมินสำหรับคุณในรอบนี้ หรืออยู่นอกช่วงเวลาดำเนินการ</p>
      </div>

      <div v-else class="space-y-8">
        <div 
          v-for="(topic, tIndex) in evaluationData" 
          :key="topic.id"
          class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
        >
          <div class="bg-slate-50/50 border-b border-slate-200 p-6">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div class="flex items-start gap-4">
                <div class="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-lg flex items-center justify-center font-black text-lg shrink-0">
                  {{ tIndex + 1 }}
                </div>
                <div>
                  <h3 class="text-lg font-bold text-slate-900">{{ topic.title_th }}</h3>
                  <p class="text-sm text-slate-500">{{ topic.title_en || 'Evaluation Topic' }}</p>
                </div>
              </div>
              
              <div class="flex items-center gap-4 bg-white px-4 py-2 rounded-xl border border-slate-200 shrink-0 shadow-sm">
                <div class="text-right">
                  <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ความคืบหน้า</p>
                  <p class="text-sm font-bold text-slate-800">{{ getTopicProgress(topic) }} <span class="text-slate-400 font-normal text-xs">ตัวชี้วัด</span></p>
                </div>
                <div class="w-24 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div 
                    class="h-full bg-emerald-500 transition-all duration-500 ease-out rounded-full"
                    :style="{ width: getProgressPercentage(topic) + '%' }"
                    :class="{'bg-indigo-500': getProgressPercentage(topic) < 100}"
                  ></div>
                </div>
                <span class="text-xs font-bold" :class="getProgressPercentage(topic) === 100 ? 'text-emerald-600' : 'text-indigo-600'">
                  {{ getProgressPercentage(topic) }}%
                </span>
              </div>
            </div>
          </div>

          <div class="divide-y divide-slate-100">
            <div 
              v-for="(indicator, iIndex) in topic.indicators" 
              :key="indicator.id"
              class="p-6 hover:bg-slate-50/50 transition-colors"
            >
              <div class="grid grid-cols-1 xl:grid-cols-12 gap-8">
                
                <div class="xl:col-span-7 flex gap-4">
                  <div class="w-8 h-8 rounded bg-slate-100 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    {{ indicator.code }}
                  </div>
                  <div class="flex-1">
                    <h4 class="font-bold text-slate-800 mb-2 leading-snug">{{ indicator.name_th }}</h4>
                    <p class="text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                      {{ indicator.description }}
                    </p>
                    
                    <div v-if="indicator.uploaded_files && indicator.uploaded_files.length > 0">
                      <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ไฟล์ที่แนบแล้ว</p>
                      <div class="flex flex-wrap gap-2">
                        <div 
                          v-for="file in indicator.uploaded_files" 
                          :key="file.id"
                          class="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg px-3 py-1.5 group"
                        >
                          <v-icon icon="mdi-check-circle" size="16" class="text-emerald-500"></v-icon>
                          <span class="text-xs font-semibold truncate max-w-[200px]" :title="file.file_name">{{ file.file_name }}</span>
                          <button 
                            @click="deleteFile(file.id, indicator)"
                            class="text-emerald-600 hover:text-red-500 hover:bg-red-50 p-1 rounded transition-colors"
                            title="ลบไฟล์นี้"
                          >
                            <v-icon icon="mdi-close" size="14"></v-icon>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                  <div class="space-y-4">
                    
                    <div v-if="indicator.allowed_evidence.length > 1">
                      <label class="block text-xs font-bold text-slate-600 mb-1.5 uppercase">1. เลือกประเภทหลักฐาน</label>
                      <select 
                        v-model="indicator.selectedEvidenceType"
                        class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                      >
                        <option value="" disabled>-- กรุณาเลือก --</option>
                        <option v-for="evidence in indicator.allowed_evidence" :key="evidence.id" :value="evidence.id">
                          {{ evidence.name_th }}
                        </option>
                      </select>
                    </div>
                    <div v-else>
                      <label class="block text-xs font-bold text-slate-600 mb-1.5 uppercase">ประเภทหลักฐานที่ต้องการ</label>
                      <div class="inline-block px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-sm text-slate-700 font-medium">
                        {{ indicator.allowed_evidence[0]?.name_th || 'เอกสารทั่วไป' }}
                      </div>
                    </div>

                    <div>
                      <label class="block text-xs font-bold text-slate-600 mb-1.5 uppercase">{{ indicator.allowed_evidence.length > 1 ? '2. อัปโหลดไฟล์' : 'อัปโหลดไฟล์' }}</label>
                      <div 
                        class="relative border-2 border-dashed rounded-xl p-6 text-center transition-all"
                        :class="[
                          uploadingId === indicator.id ? 'border-indigo-300 bg-indigo-50' : 
                          indicator.tempFile ? 'border-emerald-300 bg-emerald-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 bg-white'
                        ]"
                      >
                        <div v-if="uploadingId === indicator.id" class="flex flex-col items-center">
                          <div class="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-2"></div>
                          <p class="text-sm font-semibold text-indigo-700">กำลังอัปโหลด...</p>
                        </div>
                        
                        <div v-else>
                          <v-icon icon="mdi-cloud-upload" size="32" class="mb-2 text-slate-400"></v-icon>
                          <p class="text-sm font-medium text-slate-600 mb-1">ลากไฟล์วางที่นี่ หรือคลิกเพื่ออัปโหลด</p>
                          <p class="text-[10px] text-slate-400 mb-4">รองรับไฟล์ PDF, Word, Excel, รูปภาพ</p>
                          
                          <input 
                            type="file"
                            @change="handleFileSelect(indicator, $event)"
                            class="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            :id="'file-input-' + indicator.id"
                            :disabled="!indicator.selectedEvidenceType"
                            :title="!indicator.selectedEvidenceType ? 'กรุณาเลือกประเภทหลักฐานก่อน' : 'คลิกเพื่อเลือกไฟล์'"
                          >
                          
                          <span 
                            class="inline-flex px-4 py-2 rounded-lg text-sm font-bold text-white transition-colors"
                            :class="!indicator.selectedEvidenceType ? 'bg-slate-300' : 'bg-slate-800 hover:bg-indigo-600 shadow-md pointer-events-none'"
                          >
                            เลือกไฟล์จากเครื่อง
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>
                
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
// โค้ด Script Logic ของเดิมของคุณทำงานได้ดีแล้ว นำมาวางต่อที่นี่ได้เลยครับ
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()

// State Variables
const currentUser = ref({ name_th: 'User', role: '', dept_id: '', id: null })
const currentPeriodId = ref(null)
const currentPeriodName = ref('')
const token = ref('')
const loading = ref(true)
const uploadingId = ref(null)
const evaluationData = ref([])

// Computed Properties
const userInitials = computed(() => {
  return currentUser.value.name_th ? currentUser.value.name_th.charAt(0) : 'U'
})

const getTopicProgress = (topic) => {
  if (!topic.indicators) return '0/0'
  const completed = topic.indicators.filter(i => i.uploaded_files && i.uploaded_files.length > 0).length
  return `${completed}/${topic.indicators.length}`
}

const getProgressPercentage = (topic) => {
  if (!topic.indicators || topic.indicators.length === 0) return 0
  const completed = topic.indicators.filter(i => i.uploaded_files && i.uploaded_files.length > 0).length
  return Math.round((completed / topic.indicators.length) * 100)
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Methods
const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1]
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(''))
    return JSON.parse(jsonPayload)
  } catch (e) {
    return {}
  }
}

const initPage = async () => {
  const storedToken = localStorage.getItem('token')
  if (!storedToken) {
    alert('กรุณาเข้าสู่ระบบก่อน')
    router.push('/login')
    return
  }
  token.value = storedToken

  // จัดการ User Info
  const userStr = localStorage.getItem('user_info')
  if (userStr) {
    try { 
      currentUser.value = JSON.parse(userStr)
    } catch (e) { }
  }
  if (!currentUser.value.id) {
    const decoded = parseJwt(storedToken)
    currentUser.value = {
      id: decoded.id || decoded.sub,
      name_th: decoded.name || decoded.username || 'ผู้ใช้งาน',
      dept_id: decoded.dept_id || '-',
      role: decoded.role || 'user'
    }
  }

  // ดึงปีการศึกษา
  try {
    const periodRes = await axios.get('http://localhost:7000/api/evaluatee/current-period')
    currentPeriodId.value = periodRes.data.id
    currentPeriodName.value = periodRes.data.period_name

    await fetchEvaluationData()
  } catch (error) {
    alert("หมดเวลาส่งผลการประเมิน หรือ เกิดปัญหาทางเทคนิค โปรดติดต่อ แอดมิน")
    loading.value = false
  }
}

const fetchEvaluationData = async () => {
  try {
    const response = await axios.get('http://localhost:7000/api/evaluatee/form-data', {
      headers: { Authorization: `Bearer ${token.value}` },
      params: { period_id: currentPeriodId.value }
    })
    evaluationData.value = response.data
    processEvaluationData()
  } catch (error) {
    if (error.response && error.response.status === 401) {
      alert('Session หมดอายุ กรุณา Login ใหม่')
      router.push('/login')
    }
  } finally {
    loading.value = false
  }
}

const processEvaluationData = () => {
  evaluationData.value.forEach(topic => {
    topic.indicators.forEach(ind => {
      ind.tempFile = null
      if (ind.allowed_evidence && ind.allowed_evidence.length === 1) {
        ind.selectedEvidenceType = ind.allowed_evidence[0].id
      } else {
        ind.selectedEvidenceType = null
      }
    })
  })
}

const handleFileSelect = (indicator, event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!indicator.selectedEvidenceType) {
    alert('กรุณาเลือกประเภทเอกสารก่อน')
    return
  }

  indicator.tempFile = file
  handleFileUpload(indicator)
}

const handleFileUpload = async (indicator) => {
  const file = indicator.tempFile
  if (!file) return

  if (!indicator.selectedEvidenceType) {
    alert('กรุณาเลือกประเภทเอกสารก่อน')
    indicator.tempFile = null
    return
  }

  uploadingId.value = indicator.id

  const formData = new FormData()
  formData.append('file', file)
  formData.append('period_id', currentPeriodId.value)
  formData.append('evaluatee_id', currentUser.value.id)
  formData.append('indicator_id', indicator.id)
  formData.append('evidence_type_id', indicator.selectedEvidenceType)

  try {
    const res = await axios.post('http://localhost:7000/api/upload/file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': `Bearer ${token.value}`
      }
    })
    if (!indicator.uploaded_files) indicator.uploaded_files = []
    indicator.uploaded_files.push({
      id: res.data.attachment_id || res.data.id || res.data.insertId,
      file_name: file.name
    })
    indicator.tempFile = null
  } catch (error) {
    alert('อัปโหลดล้มเหลว: ' + (error.response?.data?.message || error.message))
    indicator.tempFile = null
  } finally {
    uploadingId.value = null
  }
}

const deleteFile = async (fileId, indicator) => {
  if (!confirm('ต้องการลบไฟล์นี้ใช่ไหม?')) return

  try {
    await axios.delete(`http://localhost:7000/api/upload/file/${fileId}`, {
      headers: { Authorization: `Bearer ${token.value}` }
    })
    indicator.uploaded_files = indicator.uploaded_files.filter(f => f.id !== fileId)
  } catch (error) {
    alert('ลบไฟล์ไม่สำเร็จ: ' + (error.response?.data?.message || error.message))
  }
}

onMounted(() => {
  initPage()
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
/* Custom Style สำหรับ Dropdown ให้ดูสะอาดตา */
select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;
}
</style>