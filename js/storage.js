// =================================
// سیستم ذخیره‌سازی MoodNoteFA
// =================================

// کلید اصلی ذخیره اطلاعات در localStorage
const STORAGE_KEY = "moodNoteEntries";


// =================================
// دریافت تمام احساسات ثبت‌شده
// =================================

function getMoodEntries() {

    const data = localStorage.getItem(STORAGE_KEY);

    // اگر اطلاعاتی ذخیره نشده باشد
    if (!data) {
        return {};
    }

    try {
        const entries = JSON.parse(data);

        // بررسی معتبر بودن ساختار اطلاعات
        if (typeof entries !== "object" || entries === null || Array.isArray(entries)) {
            return {};
        }

        return entries;
    }

    catch (error) {
        console.error("خطا در خواندن اطلاعات احساسات:", error);
        return {};
    }
}


// =================================
// ذخیره تمام اطلاعات
// =================================

function saveMoodEntries(entries) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(entries)
    );
}


// =================================
// ساخت تاریخ محلی با فرمت YYYY-MM-DD
// =================================

function getLocalDateKey(date = new Date()) {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// =================================
// تبدیل تاریخ میلادی به شمسی برای نمایش
// =================================

function formatPersianDate(dateKey) {

    // جدا کردن سال، ماه و روز
    const [year, month, day] = dateKey.split("-").map(Number);

    // ساخت تاریخ محلی بدون استفاده از UTC
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric"
    }).format(date);
}


// =================================
// ثبت احساس جدید
// =================================

function addMoodEntry(date, mood, sentence) {

    const entries = getMoodEntries();

    // جلوگیری از ثبت دوباره برای یک روز
    if (entries[date]) {
        return false;
    }

    // بررسی معتبر بودن احساس
    if (!MOODS[mood]) {
        return false;
    }

    entries[date] = {
        date: date,
        mood: mood,
        sentence: sentence,
        updatedAt: new Date().toISOString()
    };

    saveMoodEntries(entries);

    return true;
}


// =================================
// ویرایش احساس ثبت‌شده
// =================================

function updateMoodEntry(date, mood, sentence) {

    const entries = getMoodEntries();

    // فقط ثبت موجود قابل ویرایش است
    if (!entries[date]) {
        return false;
    }

    // بررسی معتبر بودن احساس
    if (!MOODS[mood]) {
        return false;
    }

    entries[date] = {
        date: date,
        mood: mood,
        sentence: sentence,
        updatedAt: new Date().toISOString()
    };

    saveMoodEntries(entries);

    return true;
}


// =================================
// حذف احساس ثبت‌شده
// =================================

function deleteMoodEntry(date) {

    const entries = getMoodEntries();

    // اگر ثبت وجود نداشته باشد
    if (!entries[date]) {
        return false;
    }

    // حذف اطلاعات روز موردنظر
    delete entries[date];

    saveMoodEntries(entries);

    return true;
}