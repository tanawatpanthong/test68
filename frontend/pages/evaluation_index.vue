<template>
  <div class="min-h-screen bg-slate-50 pb-12 font-sans text-slate-700">
    
    <header class="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div class="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <div class="p-2.5 bg-indigo-600 rounded-xl shadow-indigo-200 shadow-lg">
            <v-icon icon="mdi-clipboard-account-outline" class="text-white" size="28"></v-icon>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 leading-tight">รายการประเมินบุคลากร</h1>
            <p class="text-xs text-slate-500 font-medium uppercase tracking-wider">Evaluation Assignments</p>
          </div>
        </div>

        <div class="hidden sm:flex items-center gap-3 bg-slate-50 p-1.5 pr-4 rounded-full border border-slate-200">
          <div class="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-sm text-indigo-600 font-bold">
            {{ authStore.user?.name_th?.charAt(0) || 'E' }}
          </div>
          <div class="text-left">
            <p class="text-xs font-bold text-slate-800 leading-none">{{ authStore.user?.name_th || 'ผู้ประเมิน' }}</p>
            <p class="text-[10px] text-slate-500 mt-1 uppercase">{{ authStore.user?.role || 'Evaluator' }}</p>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-6 mt-8">
      
      <div v-if="pending" class="flex flex-col items-center justify-center py-20">
        <div class="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
        <p class="text-slate-500 font-medium">กำลังโหลดรายการประเมิน...</p>
      </div>

      <div v-else-if="error" class="bg-white border border-red-200 rounded-2xl p-12 text-center shadow-sm max-w-2xl mx-auto mt-10">
        <div class="w-16 h-16 bg-red-50 rounded-full mx-auto flex items-center justify-center mb-4">
          <v-icon icon="mdi-alert-circle-outline" size="32" class="text-red-500"></v-icon>
        </div>
        <h2 class="text-lg font-bold text-slate-800 mb-2">ไม่สามารถโหลดข้อมูลได้</h2>
        <p class="text-slate-600 text-sm">{{ error.message }}</p>
      </div>

      <div v-else-if="items.length === 0" class="bg-white border border-slate-200 rounded-2xl p-16 text-center shadow-sm mt-10">
        <v-icon icon="mdi-account-group-outline" size="64" class="text-slate-300 mb-4"></v-icon>
        <h2 class="text-xl font-bold text-slate-800 mb-2">ยังไม่มีรายการประเมิน</h2>
        <p class="text-slate-500">ไม่มีบุคลากรที่ถูกมอบหมายให้คุณประเมินในรอบการประเมินนี้</p>
      </div>

      <div v-else>
        <div class="flex items-end justify-between mb-6 px-2">
          <div>
            <h2 class="text-lg font-bold text-slate-800">ผู้รับการประเมินทั้งหมด</h2>
            <p class="text-sm text-slate-500">คลิกที่รายชื่อเพื่อเริ่มต้นหรือดำเนินการประเมินต่อ</p>
          </div>
          <div class="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-sm font-bold border border-indigo-100">
            รวม {{ items.length }} รายการ
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div 
            v-for="item in items" 
            :key="item.id"
            @click="selectEvaluatee(item.id)"
            class="group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-indigo-300 transition-all duration-300 cursor-pointer flex flex-col overflow-hidden relative"
          >
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>

            <div class="bg-slate-50/50 border-b border-slate-100 px-5 py-3 flex justify-between items-center">
              <span :class="getStatusBadgeClass(item.status)" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border tracking-wide">
                <v-icon :icon="getStatusIcon(item.status)" size="14"></v-icon>
                {{ getStatusText(item.status) }}
              </span>
              <span class="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                รอบ: {{ item.period_name }}
              </span>
            </div>

            <div class="p-6 flex flex-col items-center text-center flex-grow">
              <div class="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 text-xl font-black mb-4 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors shadow-sm">
                {{ item.evaluatee_name?.charAt(0) || 'U' }}
              </div>
              
              <h3 class="text-lg font-bold text-slate-900 mb-1 group-hover:text-indigo-700 transition-colors">{{ item.evaluatee_name }}</h3>
              
              <div class="w-8 h-0.5 bg-slate-200 my-3 rounded-full"></div>

              <div class="space-y-1.5 w-full">
                <div class="flex items-center justify-center gap-2 text-xs text-slate-600">
                  <v-icon icon="mdi-briefcase-outline" size="14" class="text-slate-400"></v-icon>
                  <span class="truncate">{{ item.position || 'ไม่ระบุตำแหน่ง' }}</span>
                </div>
                <div class="flex items-center justify-center gap-2 text-xs text-slate-600">
                  <v-icon icon="mdi-office-building-outline" size="14" class="text-slate-400"></v-icon>
                  <span class="truncate">{{ item.department || 'ไม่ระบุแผนก' }}</span>
                </div>
              </div>
            </div>

            <div class="px-6 pb-6">
              <div class="w-full py-2.5 rounded-xl font-bold text-sm text-center transition-all duration-300"
                :class="item.status === 'completed' 
                  ? 'bg-slate-50 text-slate-500 border border-slate-200 group-hover:bg-slate-100' 
                  : 'bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white'">
                {{ item.status === 'completed' ? 'ดูผลการประเมิน' : 'เข้าสู่แบบประเมิน' }}
              </div>
            </div>

          </div>
        </div>
      </div>

    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRuntimeConfig } from '#app'
import { useAuthStore } from '~/stores/auth'

const router = useRouter()
const config = useRuntimeConfig()
const authStore = useAuthStore()

// ดึงข้อมูล
const { data: assignments, pending, error } = await useFetch(`${config.public.apiBase}/api/evaluator/assignments`, {
  headers: { Authorization: `Bearer ${authStore.token}` }
})

// แปลงเป็น Array กัน error
const items = computed(() => assignments.value || [])

// ไปหน้าประเมิน
const selectEvaluatee = (id) => {
  router.push(`/assess-hybrid?id=${id}`)
}

// Helper: สี Badge สถานะ (ใช้ Tailwind แบบมาตรฐาน)
const getStatusBadgeClass = (status) => {
  if(status === 'completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if(status === 'in_progress') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-slate-100 text-slate-600 border-slate-200'
}

const getStatusText = (status) => {
  if(status === 'completed') return 'ประเมินเสร็จสิ้น'
  if(status === 'in_progress') return 'กำลังประเมิน'
  return 'ยังไม่เริ่มประเมิน'
}

const getStatusIcon = (status) => {
  if(status === 'completed') return 'mdi-check-circle'
  if(status === 'in_progress') return 'mdi-progress-clock'
  return 'mdi-circle-outline'
}
</script>

<style scoped>
/* ไม่มี CSS พิเศษเพิ่มเติม ใช้ Tailwind ล้วนๆ เพื่อความคลีน */
</style>