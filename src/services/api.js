const API_URL = "https://script.google.com/macros/s/AKfycbytx-VmRQ-t_g8szMM8fa-_4T3mzeA0ggHqX9S0hRg2CeyMsE3xlI5wPPwbsb8UeiHFfQ/exec";
const QUEUE_KEY = "matwakal_offline_queue";

// 1. قراءة قائمة الانتظار بأمان مع الحماية من الأخطاء
export function getOfflineQueue() {
  try {
    const queue = localStorage.getItem(QUEUE_KEY);
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error("خطأ في قراءة الـ Offline Queue:", error);
    return [];
  }
}

// 2. توليد Unique ID آمن لحل مشكلة تكرار الأي دي في نفس الملي ثانية
function generateUniqueId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

// 3. حفظ عنصر جديد في قائمة الانتظار
export function saveToOfflineQueue(data) {
  const queue = getOfflineQueue();
  const newItem = {
    id: generateUniqueId(),
    data: data,
    createdAt: new Date().toISOString()
  };
  queue.push(newItem);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  return newItem;
}

// 4. مسح عنصر محدد من القائمة
export function clearFromQueue(id) {
  let queue = getOfflineQueue();
  queue = queue.filter(item => item.id !== id);
  localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

// 5. فحص اتصال حقيقي بالسيرفر (مش معتمدين على navigator.onLine لوحدها لأنه غير موثوق)
// navigator.onLine بيقول بس "هل الجهاز متصل بشبكة؟" مش "هل فيه إنترنت فعلي؟"
// فبنبعت طلب خفيف فعلي للسيرفر ونشوف هل بيوصل ولا لأ، مع timeout عشان مايعلقش
export async function checkConnectivity(timeoutMs = 6000) {
  if (!navigator.onLine) return false; // لو الجهاز مقفول شبكة أصلاً، مفيش داعي نحاول

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    // no-cors: مش محتاجين نقرا الرد، بس عايزين نعرف هل الطلب "وصل" للسيرفر فعلاً
    await fetch(API_URL, {
      method: "POST",
      mode: "no-cors",
      body: JSON.stringify({ action: "PING" }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);
    return true;
  } catch (error) {
    return false;
  }
}

// 6. دالة الإرسال الرئيسية (Online / Offline Handler)
export async function sendData(action, payload) {
  const requestData = { action, payload };

  // فحص مباشر لحالة الاتصال
  if (!navigator.onLine) {
    saveToOfflineQueue(requestData);
    return {
      status: "offline_saved",
      message: "تم حفظ البيانات أوفلاين، وسوف تتزامن تلقائياً فور توفر الإنترنت."
    };
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(requestData)
    });

    const result = await response.json();

    if (result.status === "success") {
      return result;
    } else {
      // لو السيرفر رد بـ Error متوقع
      throw new Error(result.message || "خطأ في الاستجابة من السيرفر");
    }
  } catch (error) {
    // التعامل مع انقطاع الشبكة أثناء الإرسال (Network Error)
    console.warn("تعذر الاتصال بالسيرفر، يتم الحفظ أوفلاين...", error);
    saveToOfflineQueue(requestData);
    return {
      status: "offline_saved",
      message: "تعذر الاتصال بالسيرفر حالياً. تم الحفظ على الجهاز مؤقتاً."
    };
  }
}

// 7. دالة المزامنة الأوتوماتيكية مع التقرير
export async function syncOfflineData(onProgress) {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { successCount: 0, total: 0 };

  console.log(`🚀 بدء مزامنة ${queue.length} عناصر معلقة...`);
  let successCount = 0;

  for (const item of queue) {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: JSON.stringify(item.data)
      });

      const res = await response.json();

      if (res.status === "success") {
        clearFromQueue(item.id);
        successCount++;
        if (onProgress) onProgress(item.id, successCount, queue.length);
      }
    } catch (err) {
      console.error(`فشل مزامنة العنصر ${item.id}:`, err);
      // بنسيب العنصر في الـ Queue عشان يحاول يترفع المرة الجاية
    }
  }

  return {
    successCount,
    total: queue.length
  };
}
