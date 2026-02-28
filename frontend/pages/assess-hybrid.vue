<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '~/stores/auth'

const route = useRoute()
const router = useRouter()
const config = useRuntimeConfig()
const authStore = useAuthStore()

const assignmentId = route.query.id 
const evidenceDialog = ref(false)
const currentIndicator = ref(null)
const currentFile = ref(null)
const openPanels = ref([]) 

// Fetch Data
const { data: apiResponse, pending, refresh } = await useFetch(
    `${config.public.apiBase}/api/evaluator/assessments/${assignmentId}`, 
    { headers: { Authorization: `Bearer ${authStore.token}` } }
)

const assignmentInfo = computed(() => apiResponse.value?.assignment_info || {})
const evaluationForm = computed(() => apiResponse.value?.form_data || [])

const progress = computed(() => {
    if (!evaluationForm.value.length) return 0
    let total = 0, filled = 0
    evaluationForm.value.forEach(t => t.indicators.forEach(i => {
        total++
        if ((i.type === 'score_1_4' && i.score) || (i.type === 'yes_no'&& i.yes_no_val !== null)) filled++
    }))
    return total === 0 ? 0 : Math.round((filled / total) * 100)
})

const getTopicProgress = (topic) => {
    if (!topic.indicators.length) return '0%'
    let total = 0, filled = 0
    topic.indicators.forEach(i => {
        total++
        if ((i.type === 'score_1_4' && i.score) || (i.type === 'yes_no'&& i.yes_no_val !== null)) filled++
    })
    return total === 0 ? '0%' : Math.round((filled / total) * 100) + '%'
}

const getProgressPercentage = (topic) => {
    if (!topic.indicators.length) return 0
    let total = 0, filled = 0
    topic.indicators.forEach(i => {
        total++
        if ((i.type === 'score_1_4' && i.score) || (i.type === 'yes_no'&& i.yes_no_val !== null)) filled++
    })
    return total === 0 ? 0 : Math.round((filled / total) * 100)
}

const openEvidence = (indicator) => {
  currentIndicator.value = indicator
  currentFile.value = indicator.files && indicator.files.length > 0 ? indicator.files[0] : null
  evidenceDialog.value = true
}

const submitEvaluation = async () => {
    try {
        const results = []
        evaluationForm.value.forEach(topic => {
            topic.indicators.forEach(item => {
                if (item.score || item.yes_no_val !== null || item.note) {
                    results.push({
                        indicator_id: item.id,
                        score: item.score,
                        value_yes_no: item.yes_no_val,
                        notes: item.note
                    })
                }
            })
        })

        const payload = {
            assignment_id: assignmentId,
            results: results,
            status: progress.value === 100 ? 'completed' : 'in_progress'
        }

        await $fetch(`${config.public.apiBase}/api/evaluator/submit`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${authStore.token}` },
            body: payload
        })

        alert('บันทึกผลการประเมินเรียบร้อย!')
        router.push('/evaluation_index') 
    } catch (err) {
        console.error(err)
        alert('เกิดข้อผิดพลาด: ' + (err.data?.message || err.message))
    }
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 pb-28 font-sans text-slate-800">

    <div v-if="pending" class="fixed inset-0 bg-slate-50/90 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="text-center flex flex-col items-center">
        <div class="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p class="text-slate-600 font-medium">กำลังโหลดแบบประเมิน...</p>
      </div>
    </div>

    <div v-else class="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
      
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8 flex flex-col md:flex-row justify-between gap-6">
        
        <div class="flex items-center gap-5">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center text-2xl font-black shadow-inner border border-slate-200">
            {{ assignmentInfo.evaluatee?.charAt(0) || 'U' }}
          </div>
          <div>
            <p class="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">ผู้รับการประเมิน</p>
            <h2 class="text-2xl font-bold text-slate-900 leading-none mb-2">{{ assignmentInfo.evaluatee }}</h2>
            <div class="flex items-center gap-3 text-sm text-slate-500">
              <span class="flex items-center gap-1"><v-icon icon="mdi-briefcase-outline" size="14"></v-icon> {{ assignmentInfo.position || 'ไม่ระบุ' }}</span>
              <span class="w-1 h-1 bg-slate-300 rounded-full"></span>
              <span class="flex items-center gap-1"><v-icon icon="mdi-domain" size="14"></v-icon> {{ assignmentInfo.department || 'ไม่ระบุ' }}</span>
            </div>
          </div>
        </div>

        <div class="md:text-right flex flex-col justify-center min-w-[200px]">
          <div class="flex justify-between items-end mb-2">
            <span class="text-sm font-semibold text-slate-500">ความคืบหน้าภาพรวม</span>
            <span class="text-2xl font-black" :class="progress === 100 ? 'text-emerald-500' : 'text-indigo-600'">{{ progress }}%</span>
          </div>
          <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div 
              class="h-full transition-all duration-500 ease-out rounded-full"
              :class="progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'"
              :style="{ width: progress + '%' }"
            ></div>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div 
          v-for="(topic, tIndex) in evaluationForm" 
          :key="topic.id"
          class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
        >
          <div class="bg-slate-50 border-b border-slate-200 p-5 flex items-center justify-between">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-slate-800 text-white rounded-xl flex items-center justify-center font-bold shadow-sm">
                {{ tIndex + 1 }}
              </div>
              <div>
                <h3 class="text-lg font-bold text-slate-800 leading-tight">{{ topic.code }}: {{ topic.title }}</h3>
                <p class="text-xs text-slate-500 mt-0.5">{{ topic.title_en || 'Evaluation Category' }}</p>
              </div>
            </div>
            
            <div class="hidden sm:flex items-center gap-3 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
              <span class="text-xs font-semibold text-slate-500">ประเมินแล้ว: {{ getTopicProgress(topic) }}</span>
              <v-icon :icon="getProgressPercentage(topic) === 100 ? 'mdi-check-circle' : 'mdi-progress-clock'" 
                      :class="getProgressPercentage(topic) === 100 ? 'text-emerald-500' : 'text-slate-300'" size="18"></v-icon>
            </div>
          </div>

          <div class="divide-y divide-slate-100">
            <div 
              v-for="(item, idx) in topic.indicators" 
              :key="item.id"
              class="p-6 transition-colors hover:bg-slate-50/30"
            >
              <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                <div class="lg:col-span-7 flex gap-4">
                  <div class="w-8 h-8 rounded bg-indigo-50 text-indigo-700 flex items-center justify-center text-xs font-bold shrink-0 mt-1">
                    {{ item.code }}
                  </div>
                  <div class="flex-1">
                    <h4 class="font-bold text-slate-800 mb-2 leading-snug">{{ item.name }}</h4>
                    <p class="text-sm text-slate-600 mb-4 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      {{ item.desc }}
                    </p>
                    
                    <div v-if="item.files && item.files.length > 0">
                      <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">เอกสารหลักฐานแนบ</p>
                      <div class="flex flex-wrap gap-2">
                        <button 
                          v-for="file in item.files" 
                          :key="file.id"
                          @click="openEvidence(item)"
                          class="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg px-3 py-1.5 hover:bg-blue-100 transition-colors text-sm font-medium"
                        >
                          <v-icon icon="mdi-paperclip" size="16"></v-icon>
                          <span class="truncate max-w-[150px]">{{ file.name }}</span>
                          <v-icon icon="mdi-magnify" size="14" class="opacity-50"></v-icon>
                        </button>
                      </div>
                    </div>
                    <div v-else class="inline-flex items-center gap-2 text-xs text-slate-400 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <v-icon icon="mdi-file-hidden" size="14"></v-icon> ผู้รับการประเมินไม่ได้แนบหลักฐาน
                    </div>
                  </div>
                </div>

                <div class="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm h-fit">
                  
                  <div v-if="item.type === 'score_1_4'" class="mb-5">
                    <div class="flex items-center justify-between mb-3">
                      <label class="text-xs font-bold text-slate-500 uppercase tracking-wider">ระดับคะแนน (1-4)</label>
                      <span v-if="item.score" class="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-sm font-bold">
                        {{ item.score }} คะแนน
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="1" max="4" step="1"
                      v-model="item.score"
                      class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer custom-slider"
                    >
                    <div class="flex justify-between text-[11px] font-medium text-slate-400 mt-2 px-1">
                      <span>1 (ปรับปรุง)</span>
                      <span>2 (พอใช้)</span>
                      <span>3 (ดี)</span>
                      <span>4 (ดีมาก)</span>
                    </div>
                  </div>

                  <div v-else-if="item.type === 'yes_no'" class="mb-5">
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">ผลการประเมิน</label>
                    <div class="grid grid-cols-2 gap-3">
                      <button 
                        @click="item.yes_no_val = 1"
                        class="py-2.5 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                        :class="item.yes_no_val === 1 ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-500 hover:border-emerald-200 hover:bg-slate-50'"
                      >
                        <v-icon icon="mdi-check-circle" size="18" :class="item.yes_no_val === 1 ? 'text-emerald-500' : 'opacity-50'"></v-icon> ผ่าน
                      </button>
                      <button 
                        @click="item.yes_no_val = 0"
                        class="py-2.5 rounded-xl border-2 font-bold text-sm flex items-center justify-center gap-2 transition-all"
                        :class="item.yes_no_val === 0 ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-200 text-slate-500 hover:border-rose-200 hover:bg-slate-50'"
                      >
                        <v-icon icon="mdi-close-circle" size="18" :class="item.yes_no_val === 0 ? 'text-rose-500' : 'opacity-50'"></v-icon> ไม่ผ่าน
                      </button>
                    </div>
                  </div>

                  <div>
                    <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">ความคิดเห็นเพิ่มเติม / ข้อเสนอแนะ</label>
                    <textarea 
                      v-model="item.note"
                      rows="2"
                      placeholder="ระบุข้อเสนอแนะที่นี่..."
                      class="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
                    ></textarea>
                  </div>
                </div>
                
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!pending" class="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 p-4 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-40">
      <div class="max-w-6xl mx-auto flex items-center justify-between px-2">
        <div class="hidden sm:block text-sm font-medium text-slate-500">
          กรุณาตรวจสอบความถูกต้องก่อนกดบันทึกผลการประเมิน
        </div>
        <button 
          @click="submitEvaluation"
          class="w-full sm:w-auto bg-indigo-600 text-white font-bold px-10 py-3.5 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-md shadow-indigo-200 flex items-center justify-center gap-2"
        >
          <v-icon icon="mdi-content-save-check-outline" size="20"></v-icon>
          บันทึกผลการประเมิน
          <span class="bg-white/20 px-2 py-0.5 rounded text-xs ml-2">{{ progress }}%</span>
        </button>
      </div>
    </div>

    <Transition name="fade-scale">
      <div v-if="evidenceDialog" class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden">
          
          <div class="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-bold text-slate-800">หลักฐาน: {{ currentIndicator?.name }}</h2>
              <p class="text-xs text-slate-500 mt-1">เกณฑ์ {{ currentIndicator?.code }}</p>
            </div>
            <button @click="evidenceDialog = false" class="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors">
              <v-icon icon="mdi-close" size="24"></v-icon>
            </button>
          </div>

          <div class="flex-1 flex flex-col md:flex-row overflow-hidden min-h-[500px]">
            
            <div class="w-full md:w-1/3 border-r border-slate-200 bg-slate-50 overflow-y-auto p-4 space-y-2">
              <h3 class="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">รายการไฟล์ทั้งหมด</h3>
              <div 
                v-for="(file, i) in currentIndicator?.files || []" 
                :key="i"
                @click="currentFile = file"
                class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border"
                :class="currentFile === file ? 'bg-indigo-50 border-indigo-200 shadow-sm' : 'bg-white border-transparent hover:border-slate-300'"
              >
                <div class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                     :class="file.type === 'pdf' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'">
                  <v-icon :icon="file.type === 'pdf' ? 'mdi-file-pdf-box' : 'mdi-image'" size="20"></v-icon>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-bold text-slate-800 truncate" :class="{'text-indigo-700': currentFile === file}">{{ file.name }}</p>
                  <p class="text-[10px] text-slate-400 uppercase">{{ file.type }}</p>
                </div>
              </div>
            </div>

            <div class="w-full md:w-2/3 bg-slate-200/50 p-6 flex flex-col items-center justify-center overflow-y-auto relative">
              <div v-if="!currentFile" class="text-center text-slate-400">
                <v-icon icon="mdi-eye-off-outline" size="48" class="mb-3"></v-icon>
                <p>เลือกไฟล์จากเมนูด้านซ้ายเพื่อดูตัวอย่าง</p>
              </div>
              
              <img v-else-if="currentFile.type === 'image'" :src="currentFile.url" class="max-w-full rounded-lg shadow-md border border-slate-200 bg-white">
              
              <iframe v-else-if="currentFile.type === 'pdf'" :src="currentFile.url" class="w-full h-full min-h-[600px] rounded-lg shadow-md border border-slate-200 bg-white"></iframe>
              
              <div v-else class="text-center text-slate-500 bg-white p-12 rounded-xl border border-slate-200 shadow-sm">
                <v-icon icon="mdi-file-download-outline" size="48" class="mb-3 text-indigo-300"></v-icon>
                <p class="font-medium mb-2">ไม่สามารถแสดงตัวอย่างไฟล์ประเภทนี้ได้</p>
                <a :href="currentFile.url" target="_blank" class="text-sm text-indigo-600 hover:underline font-bold">คลิกที่นี่เพื่อดาวน์โหลดไฟล์</a>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
/* Custom Style for the 1-4 Slider */
.custom-slider::-webkit-slider-thumb {
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4f46e5; /* Indigo-600 */
  cursor: pointer;
  border: 3px solid white;
  box-shadow: 0 1px 3px rgba(0,0,0,0.3);
  transition: transform 0.1s;
}

.custom-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.custom-slider::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #4f46e5;
  cursor: pointer;
  border: 3px solid white;
  box-shadow: 0 1px 3px rgba(0,0,0,0.3);
}

/* Modal Animations */
.fade-scale-enter-active, .fade-scale-leave-active { transition: opacity 0.3s ease, transform 0.3s ease; }
.fade-scale-enter-from, .fade-scale-leave-to { opacity: 0; transform: scale(0.95); }
</style>