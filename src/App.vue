<template>
  <div class="min-h-screen bg-[#0a0a0a] text-slate-200 font-sans pb-10" dir="rtl">

    <!-- 1. Header & Network Status Indicator -->
    <header class="bg-[#0f0f0f] border-b border-[#caa25c]/30 p-4 shadow-lg sticky top-0 z-50"
             style="padding-top: max(1rem, env(safe-area-inset-top));">
      <div class="max-w-md mx-auto flex justify-between items-center">
        <div>
          <h1 class="font-bold text-lg tracking-wide">
            <span class="text-white">AL-</span><span class="text-[#d9b46c]">MUTAWAKKIL</span>
          </h1>
          <p class="text-[10px] text-slate-400 tracking-widest uppercase">Digital Dental Technology</p>
        </div>

        <!-- حالة النت -->
        <div class="flex items-center gap-2 bg-black/40 px-2.5 py-1.5 rounded-full border border-white/5">
          <span
            class="inline-block w-2 h-2 rounded-full animate-pulse"
            :class="isOnline ? 'bg-emerald-400' : 'bg-rose-500'"
          ></span>
          <span class="text-[11px] font-semibold">
            {{ isOnline ? 'أونلاين' : 'أوفلاين' }}
          </span>
        </div>
      </div>
    </header>

    <main class="max-w-md mx-auto p-4 space-y-4">

      <!-- 2. تنبيه الـ Offline والـ Sync Queue -->
      <div v-if="pendingCount > 0" class="bg-[#1a1508] border border-[#caa25c]/40 p-3 rounded-xl shadow-sm text-sm">
        <div class="flex justify-between items-center">
          <div>
            <p class="font-bold text-[#e8c583]">⚠ يوجد بيانات غير مرفوعة</p>
            <p class="text-xs text-[#c9a865]/80">عدد العناصر المعلقة: {{ pendingCount }}</p>
          </div>
          <button
            v-if="isOnline"
            @click="handleSync"
            :disabled="isSyncing"
            class="bg-gradient-to-br from-[#e8c583] to-[#a87d3a] text-black text-xs px-3 py-2 rounded-lg font-bold transition disabled:opacity-50"
          >
            {{ isSyncing ? 'جارِ الرفع...' : 'رفع الآن 🚀' }}
          </button>
        </div>
      </div>

      <!-- 3. Navigation Tabs -->
      <div class="flex bg-[#141414] p-1 rounded-xl shadow-sm border border-white/5">
        <button
          @click="activeTab = 'visit'"
          :class="activeTab === 'visit'
            ? 'bg-gradient-to-br from-[#e8c583] to-[#a87d3a] text-black shadow-sm'
            : 'text-slate-400 hover:text-slate-200'"
          class="flex-1 py-2.5 text-sm font-bold rounded-lg transition"
        >
          📍 زيارة دكتور
        </button>
        <button
          @click="activeTab = 'order'"
          :class="activeTab === 'order'
            ? 'bg-gradient-to-br from-[#e8c583] to-[#a87d3a] text-black shadow-sm'
            : 'text-slate-400 hover:text-slate-200'"
          class="flex-1 py-2.5 text-sm font-bold rounded-lg transition"
        >
          📦 طلب شغل
        </button>
      </div>

      <!-- 4. Form 1: زيارة دكتور (Doctor Visit Form) -->
      <form v-if="activeTab === 'visit'" @submit.prevent="submitVisit"
            class="bg-[#141414] p-5 rounded-xl shadow-sm border border-white/5 space-y-4">
        <h2 class="font-bold text-[#d9b46c] border-b border-white/10 pb-2 text-base">تسجيل زيارة دعاية / عيادة</h2>

        <div>
          <label class="block text-xs font-semibold text-slate-400 mb-1">اسم الدكتور *</label>
          <input v-model="visitForm.doctorName" required type="text" placeholder="د. أحمد محمود"
                 class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none" />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-400 mb-1">عنوان العيادة / المنطقة</label>
          <input v-model="visitForm.clinicAddress" type="text" placeholder="مدينة نصر - مكرم عبيد"
                 class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-400 mb-1">التخصص</label>
            <select v-model="visitForm.specialty"
                    class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none">
              <option value="تركيبات">تركيبات</option>
              <option value="جراحة">جراحة</option>
              <option value="أسنان أطفال">أسنان أطفال</option>
              <option value="عام">عام</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-400 mb-1">الانطباع / الحالة</label>
            <select v-model="visitForm.status"
                    class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none">
              <option value="مهتم جداً">مهتم جداً</option>
              <option value="تم تسليم لستة الأسعار">تم تسليم الأسعار</option>
              <option value="بيتعامل مع معمل تاني">يتعامل مع آخر</option>
              <option value="غير مهتم">غير مهتم</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-400 mb-1">ملاحظات المندوب</label>
          <textarea v-model="visitForm.notes" rows="2" placeholder="طلب خصم 10% على أول حالة زركون..."
                    class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none"></textarea>
        </div>

        <button :disabled="loading" type="submit"
                class="w-full bg-gradient-to-br from-[#e8c583] to-[#a87d3a] text-black font-bold py-3 rounded-lg shadow-md transition text-sm flex justify-center items-center gap-2 disabled:opacity-60">
          <span v-if="loading">جارِ حفظ البيانات...</span>
          <span v-else>حفظ الزيارة 💾</span>
        </button>
      </form>

      <!-- 5. Form 2: استلام طلب شغل (Job Order Form) -->
      <form v-if="activeTab === 'order'" @submit.prevent="submitOrder"
            class="bg-[#141414] p-5 rounded-xl shadow-sm border border-white/5 space-y-4">
        <h2 class="font-bold text-[#d9b46c] border-b border-white/10 pb-2 text-base">استلام حالة / تركيبة جديد</h2>

        <div>
          <label class="block text-xs font-semibold text-slate-400 mb-1">اسم الدكتور *</label>
          <input v-model="orderForm.doctorName" required type="text" placeholder="د. مصطفى كريم"
                 class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none" />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-400 mb-1">اسم المريض</label>
          <input v-model="orderForm.patientName" type="text" placeholder="أحمد السيد"
                 class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none" />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-400 mb-1">نوع التركيبة</label>
            <select v-model="orderForm.workType"
                    class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none">
              <option value="Zirconia">زركون (Zirconia)</option>
              <option value="PFM">PFM (بورسلين)</option>
              <option value="E-Max">E-Max</option>
              <option value="Veneers">فينيرز (Veneers)</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-400 mb-1">الدرجة / Shade</label>
            <input v-model="orderForm.shade" type="text" placeholder="A1, A2..."
                   class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-400 mb-1">تاريخ التسليم المطلوب</label>
          <input v-model="orderForm.deliveryDate" type="date"
                 class="w-full p-2.5 bg-black/40 border border-white/10 rounded-lg text-sm text-slate-100 focus:ring-2 focus:ring-[#caa25c] focus:border-[#caa25c] outline-none" />
        </div>

        <button :disabled="loading" type="submit"
                class="w-full bg-gradient-to-br from-[#e8c583] to-[#a87d3a] text-black font-bold py-3 rounded-lg shadow-md transition text-sm flex justify-center items-center gap-2 disabled:opacity-60">
          <span v-if="loading">جارِ حفظ البيانات...</span>
          <span v-else>حفظ الأوردر 📦</span>
        </button>
      </form>

      <!-- 6. رسالة نتيجة الإرسال (Alert Message) -->
      <div v-if="alertMessage"
           :class="alertSuccess ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/10 text-amber-300 border-amber-500/30'"
           class="p-3 rounded-lg text-xs font-semibold text-center transition border">
        {{ alertMessage }}
      </div>

      <p class="text-center text-[10px] text-slate-600 pt-4">
        Precision · Aesthetics · Innovation
      </p>

    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { sendData, getOfflineQueue, syncOfflineData, checkConnectivity } from './services/api';

// reactive state
const isOnline = ref(navigator.onLine);
const activeTab = ref('visit');
const loading = ref(false);
const isSyncing = ref(false);
const pendingCount = ref(0);

const alertMessage = ref('');
const alertSuccess = ref(true);

// Visit Form Data
const visitForm = ref({
  doctorName: '',
  clinicAddress: '',
  specialty: 'تركيبات',
  status: 'مهتم جداً',
  notes: ''
});

// Job Order Form Data
const orderForm = ref({
  doctorName: '',
  patientName: '',
  workType: 'Zirconia',
  shade: '',
  deliveryDate: ''
});

// تحديث عدد العناصر المعلقة بالـ LocalStorage
const updatePendingCount = () => {
  pendingCount.value = getOfflineQueue().length;
};

/* ============================================================
   نظام مراقبة الاتصال الحقيقي (Heartbeat)
   ============================================================ */
let heartbeatInterval = null;
const HEARTBEAT_MS = 12000; // كل 12 ثانية

const runConnectivityCheck = async () => {
  const wasOnline = isOnline.value;
  const nowOnline = await checkConnectivity();
  isOnline.value = nowOnline;

  if (!wasOnline && nowOnline) {
    handleSync();
  }
};

const handleBrowserOnlineEvent = () => {
  runConnectivityCheck();
};
const handleBrowserOfflineEvent = () => {
  isOnline.value = false;
};

onMounted(() => {
  window.addEventListener('online', handleBrowserOnlineEvent);
  window.addEventListener('offline', handleBrowserOfflineEvent);

  updatePendingCount();
  runConnectivityCheck();
  heartbeatInterval = setInterval(runConnectivityCheck, HEARTBEAT_MS);
});

onUnmounted(() => {
  window.removeEventListener('online', handleBrowserOnlineEvent);
  window.removeEventListener('offline', handleBrowserOfflineEvent);
  if (heartbeatInterval) clearInterval(heartbeatInterval);
});

// إرسال زيارة الدكتور
const submitVisit = async () => {
  loading.value = true;
  alertMessage.value = '';

  const res = await sendData('ADD_VISIT', { ...visitForm.value });
  loading.value = false;

  if (res.status === 'success' || res.status === 'offline_saved') {
    alertSuccess.value = true;
    alertMessage.value = res.message || 'تم حفظ الزيارة بنجاح!';
    visitForm.value = { doctorName: '', clinicAddress: '', specialty: 'تركيبات', status: 'مهتم جداً', notes: '' };
    updatePendingCount();
  } else {
    alertSuccess.value = false;
    alertMessage.value = 'حدث خطأ أثناء الحفظ!';
  }
};

// إرسال طلب الشغل
const submitOrder = async () => {
  loading.value = true;
  alertMessage.value = '';

  const res = await sendData('ADD_JOB_ORDER', { ...orderForm.value });
  loading.value = false;

  if (res.status === 'success' || res.status === 'offline_saved') {
    alertSuccess.value = true;
    alertMessage.value = res.message || 'تم تسجيل الطلب بنجاح!';
    orderForm.value = { doctorName: '', patientName: '', workType: 'Zirconia', shade: '', deliveryDate: '' };
    updatePendingCount();
  } else {
    alertSuccess.value = false;
    alertMessage.value = 'حدث خطأ أثناء الحفظ!';
  }
};

// عملية المزامنة للـ Offline Queue
const handleSync = async () => {
  if (!isOnline.value || isSyncing.value) return;
  isSyncing.value = true;
  const result = await syncOfflineData(() => {
    updatePendingCount();
  });
  isSyncing.value = false;
  updatePendingCount();

  if (result.total > 0) {
    alertSuccess.value = result.successCount === result.total;
    alertMessage.value = alertSuccess.value
      ? 'تمت مزامنة جميع البيانات بنجاح مع Google Sheets! 🚀'
      : `تم رفع ${result.successCount} من ${result.total}، وباقي العناصر هتحاول تترفع تاني تلقائيًا.`;
  }
};
</script>
