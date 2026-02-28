<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useMenu } from '~/composables/useMenu'
import { useAuthStore } from '~/stores/auth'

const router = useRouter()
const drawer = ref(false)
const authStore = useAuthStore()

// State สำหรับ Logout Modal
const showLogoutModal = ref(false)
const isLogoutSuccess = ref(false)

// ดึง Role จาก Store
const role = computed(() => authStore.user?.role || '')
const { menu } = useMenu(role)

// ข้อมูลโปรไฟล์
const userProfile = computed(() => ({
  name: authStore.user?.name_th || 'Guest',
  role: authStore.user?.role?.toUpperCase() || 'USER',
  initials: (authStore.user?.name_th || 'G').charAt(0)
}))

onMounted(() => {
  authStore.hydrateFromStorage()
})

// เปิดหน้าต่างยืนยัน Logout
const confirmLogout = () => {
  showLogoutModal.value = true
}

// ฟังก์ชันยืนยันและดำเนินการ Logout จริงๆ
const executeLogout = () => {
  isLogoutSuccess.value = true // เปลี่ยนสถานะเป็นสำเร็จเพื่อโชว์ UI สีเขียว
  
  // หน่วงเวลา 1 วินาทีให้ผู้ใช้เห็นข้อความ "ออกจากระบบสำเร็จ"
  setTimeout(() => {
    authStore.logout()
    router.push('/login')
    
    // คืนค่า State กลับเผื่อมีการกด Back กลับมา
    showLogoutModal.value = false
    isLogoutSuccess.value = false
  }, 1000)
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 font-sans text-slate-700">
    
    <v-navigation-drawer v-model="drawer" temporary width="280" class="border-none shadow-2xl">
      <div class="flex flex-col h-full bg-white">
        <div class="p-6 border-b border-slate-50">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <span class="text-white font-black text-xl">V</span>
            </div>
            <div>
              <h2 class="text-lg font-bold text-slate-900 leading-tight">VEC Eval</h2>
              <p class="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Management System</p>
            </div>
          </div>
        </div>

        <div class="flex-1 overflow-y-auto p-4 space-y-6">
          <div v-for="section in menu" :key="section.label">
            <p class="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-3">
              {{ section.label }}
            </p>
            <div class="space-y-1">
              <router-link
                v-for="item in section.items"
                :key="item.label"
                :to="item.to"
                class="flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group hover:bg-slate-50"
                active-class="bg-indigo-50 text-indigo-600 font-semibold"
              >
                <v-icon :icon="item.icon" size="20" class="text-slate-400 group-hover:text-indigo-500"></v-icon>
                <span class="text-sm">{{ item.label }}</span>
              </router-link>
            </div>
          </div>
        </div>

        <div class="p-4 border-t border-slate-50">
          <button @click="confirmLogout" class="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors">
            <v-icon icon="mdi-logout" size="20"></v-icon>
            <span class="text-sm font-bold">ออกจากระบบ</span>
          </button>
        </div>
      </div>
    </v-navigation-drawer>

    <div class="flex min-h-screen">
      
      <aside class="hidden lg:flex w-72 flex-col bg-white border-r border-slate-100 sticky top-0 h-screen">
        <div class="p-8">
          <div class="flex items-center space-x-4">
            <div class="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
              <span class="text-white font-bold">V</span>
            </div>
            <span class="font-black text-xl tracking-tight text-slate-900">VEC Evaluation</span>
          </div>
        </div>

        <div class="mx-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm font-bold text-indigo-600">
              {{ userProfile.initials }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-bold text-slate-900 truncate">{{ userProfile.name }}</p>
              <span class="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-md font-bold uppercase">
                {{ userProfile.role }}
              </span>
            </div>
          </div>
        </div>

        <nav class="flex-1 px-4 space-y-8 overflow-y-auto pb-8">
          <div v-for="section in menu" :key="section.label">
            <h3 class="px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
              {{ section.label }}
            </h3>
            <div class="space-y-1">
              <router-link
                v-for="item in section.items"
                :key="item.label"
                :to="item.to"
                class="flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all duration-200 group text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/50"
                active-class="bg-indigo-50 !text-indigo-600 shadow-sm shadow-indigo-100/50"
              >
                <v-icon :icon="item.icon" size="18" class="opacity-70 group-hover:opacity-100"></v-icon>
                <span class="text-[13px] font-semibold">{{ item.label }}</span>
              </router-link>
            </div>
          </div>
        </nav>

        <div class="p-6">
          <button @click="confirmLogout" class="w-full py-3 rounded-xl border border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all text-sm font-bold flex items-center justify-center space-x-2">
            <v-icon icon="mdi-logout" size="18"></v-icon>
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div class="flex-1 flex flex-col min-w-0">
        <header class="h-16 bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-20 px-4 lg:px-8">
          <div class="h-full flex items-center justify-between">
            <button @click="drawer = true" class="lg:hidden p-2 text-slate-500 bg-slate-50 rounded-lg">
              <v-icon icon="mdi-menu"></v-icon>
            </button>
            
            <div class="flex items-center space-x-4">
              <div class="hidden sm:block text-right">
                <p class="text-[10px] text-slate-400 font-bold uppercase">System Status</p>
                <div class="flex items-center justify-end space-x-1.5">
                  <span class="text-xs font-semibold text-emerald-500">Online</span>
                  <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main class="p-4 lg:p-8">
          <div class="max-w-6xl mx-auto">
            <slot />
          </div>
        </main>

        <footer class="mt-auto py-8 px-8 border-t border-slate-100">
          <div class="flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-xs font-medium">
            <p>© 2025 VEC Skills Management System</p>
            <div class="flex space-x-6">
              <a href="#" class="hover:text-indigo-600">Documentation</a>
              <a href="#" class="hover:text-indigo-600">Support</a>
            </div>
          </div>
        </footer>
      </div>
    </div>

    <Transition name="fade-scale">
      <div v-if="showLogoutModal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
        
        <div class="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden p-8 text-center relative border border-slate-100">
          
          <div v-if="!isLogoutSuccess">
            <div class="w-16 h-16 bg-red-50 rounded-full mx-auto flex items-center justify-center mb-5 border border-red-100">
              <v-icon icon="mdi-logout-variant" class="text-red-500" size="32"></v-icon>
            </div>
            
            <h3 class="text-xl font-bold text-slate-900 mb-2">ยืนยันการออกจากระบบ?</h3>
            <p class="text-slate-500 text-sm mb-8">คุณต้องการออกจากระบบ VEC Eval ใช่หรือไม่ หากต้องการใช้งานต่อคุณจะต้องเข้าสู่ระบบใหม่</p>

            <div class="flex gap-3">
              <button 
                @click="showLogoutModal = false" 
                class="flex-1 py-3 rounded-xl font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                ยกเลิก
              </button>
              <button 
                @click="executeLogout" 
                class="flex-1 py-3 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 shadow-md shadow-red-200 transition-all active:scale-[0.98]"
              >
                ออกจากระบบ
              </button>
            </div>
          </div>

          <div v-else class="py-4">
            <div class="w-16 h-16 bg-emerald-50 rounded-full mx-auto flex items-center justify-center mb-5 border border-emerald-100">
              <v-icon icon="mdi-check" class="text-emerald-500" size="32"></v-icon>
            </div>
            <h3 class="text-xl font-bold text-emerald-600 mb-2">ออกจากระบบสำเร็จ</h3>
            <p class="text-slate-500 text-sm">กำลังพาคุณไปยังหน้าเข้าสู่ระบบ...</p>
          </div>

        </div>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
aside nav::-webkit-scrollbar {
  width: 4px;
}
aside nav::-webkit-scrollbar-thumb {
  background: #f1f5f9;
  border-radius: 10px;
}
aside nav:hover::-webkit-scrollbar-thumb {
  background: #e2e8f0;
}

/* Modal Animation (นุ่มนวลและเป็นธรรมชาติ) */
.fade-scale-enter-active, .fade-scale-leave-active { 
  transition: opacity 0.3s ease, transform 0.3s ease; 
}
.fade-scale-enter-from, .fade-scale-leave-to { 
  opacity: 0; 
  transform: scale(0.95); 
}
</style>