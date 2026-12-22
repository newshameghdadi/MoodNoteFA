
// =================================
// تقویم دفترچه احساسات MoodNoteFA
// =================================


// =================================
// نام ماه‌های شمسی
// =================================

const monthNames = [
    "فروردین", "اردیبهشت", "خرداد",
    "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر",
    "دی", "بهمن", "اسفند"
];


// =================================
// متغیرهای اصلی تقویم
// =================================

// تاریخ فعلی تقویم
let currentDate = new Date();

// تاریخ روز انتخاب‌شده
let selectedDateKey = null;

// اطلاعات موقت ثبت و ویرایش
let editingMood = null;
let editingSentence = null;


// =================================
// انتخاب عناصر HTML
// =================================

const monthTitle = document.getElementById("month-title");

const prevButton = document.getElementById("prev-month");
const nextButton = document.getElementById("next-month");

const selectedDayText = document.getElementById("selected-day-text");
const selectedDayDetails = document.getElementById("selected-day-details");

const moodElement = document.getElementById("selected-day-mood");
const sentenceElement = document.getElementById("selected-day-sentence");

const addButton = document.getElementById("add-entry-button");
const editButton = document.getElementById("edit-entry-button");
const deleteButton = document.getElementById("delete-entry-button");

const calendarActions = document.getElementById("calendar-actions");

const editPanel = document.getElementById("edit-entry-panel");
const editPanelTitle = document.getElementById("edit-panel-title");

const moodOptions = document.getElementById("edit-mood-options");

const sentenceSection = document.getElementById("edit-sentence-section");
const sentenceOptions = document.getElementById("edit-sentence-options");

const saveEditButton = document.getElementById("save-edit-button");
const cancelEditButton = document.getElementById("cancel-edit-button");


// =================================
// دریافت تاریخ شمسی
// =================================

function getPersianDate(date) {

    const parts = new Intl.DateTimeFormat(
        "en-US-u-ca-persian",
        {
            year: "numeric",
            month: "numeric",
            day: "numeric"
        }
    ).formatToParts(date);

    return {
        year: Number(parts.find(p => p.type === "year").value),
        month: Number(parts.find(p => p.type === "month").value),
        day: Number(parts.find(p => p.type === "day").value)
    };

}


// =================================
// پیدا کردن اولین روز ماه شمسی
// =================================

function getFirstDayOfMonth(date) {

    const current = new Date(date);

    const { year, month } = getPersianDate(current);

    while (true) {

        const previous = new Date(current);

        previous.setDate(previous.getDate() - 1);

        const p = getPersianDate(previous);

        if (p.year !== year || p.month !== month) {
            break;
        }

        current.setDate(current.getDate() - 1);

    }

    return current;

}


// =================================
// نمایش جزئیات روز انتخاب‌شده
// =================================

function showDayDetails(dateKey) {

    const entries = getMoodEntries();

    const entry = entries[dateKey];

    // تبدیل تاریخ انتخاب‌شده به تاریخ میلادی
    const [year, month, day] = dateKey.split("-").map(Number);

    const localDate = new Date(year, month - 1, day);

    const persianDate = getPersianDate(localDate);

    // بررسی آینده بودن تاریخ انتخاب‌شده
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isFutureDate = localDate > today;

    // بستن پنل قبلی
    editPanel.style.display = "none";

    // بررسی روزهای آینده
    if (isFutureDate) {

        selectedDayText.textContent =
            "برای روزهای آینده امکان ثبت احساس وجود ندارد.";

        moodElement.style.display = "none";
        sentenceElement.style.display = "none";

        addButton.style.display = "none";
        editButton.style.display = "none";
        deleteButton.style.display = "none";

        selectedDayDetails.style.display = "block";
        calendarActions.style.display = "none";

        return;

    }

    // بررسی وجود ثبت معتبر
    if (!entry || !MOODS[entry.mood]) {

        selectedDayText.textContent =
            `${new Intl.NumberFormat("fa-IR").format(persianDate.day)} ` +
            `${monthNames[persianDate.month - 1]}: ` +
            "برای این روز احساسی ثبت نشده است.";

        // مخفی کردن اطلاعات احساس
        moodElement.style.display = "none";
        sentenceElement.style.display = "none";

        // نمایش دکمه ثبت
        addButton.style.display = "inline-block";

        // مخفی کردن دکمه‌های ویرایش و حذف
        editButton.style.display = "none";
        deleteButton.style.display = "none";

        // نمایش بخش جزئیات و دکمه‌ها
        selectedDayDetails.style.display = "block";
        calendarActions.style.display = "flex";

        return;

    }

    const mood = MOODS[entry.mood];

    // نمایش تاریخ
    selectedDayText.textContent =
        `احساس ثبت‌شده در ${new Intl.NumberFormat("fa-IR").format(persianDate.day)} ` +
        `${monthNames[persianDate.month - 1]}:`;

    // نمایش احساس
    moodElement.innerHTML = `
        <img
            src="${mood.icon}"
            class="mood-detail-icon"
            alt="${mood.name}"
        >
        <span>${mood.name}</span>
    `;

    moodElement.style.display = "";

    // نمایش جمله
    sentenceElement.textContent = entry.sentence;

    sentenceElement.style.setProperty(
        "--mood-color",
        mood.color
    );

    sentenceElement.style.display = "";

    // نمایش دکمه‌های ویرایش و حذف
    addButton.style.display = "none";
    editButton.style.display = "inline-block";
    deleteButton.style.display = "inline-block";

    // نمایش جزئیات
    selectedDayDetails.style.display = "block";
    calendarActions.style.display = "flex";

}


// =================================
// انتخاب روز در تقویم
// =================================

function selectCalendarDay(dateKey) {

    selectedDateKey = dateKey;

    editingMood = null;
    editingSentence = null;

    showDayDetails(dateKey);

}


// =================================
// نمایش تقویم
// =================================

function renderCalendar() {

    const { year, month } = getPersianDate(currentDate);

    monthTitle.textContent =
        `${monthNames[month - 1]} ` +
        year.toLocaleString("fa-IR", {
            useGrouping: false
        });

    const firstDay = getFirstDayOfMonth(currentDate);

    const weekDay = (firstDay.getDay() + 1) % 7;

    const calendarDays = document.querySelector(".calendar-days");

    calendarDays.innerHTML = "";

    // پاک کردن جزئیات قبلی
    selectedDayDetails.style.display = "none";

    selectedDayText.textContent =
        "برای دیدن احساس ثبت‌شده، روی یکی از روزهای تقویم بزن.";

    // خانه‌های خالی ابتدای ماه
    for (let i = 0; i < weekDay; i++) {

        const empty = document.createElement("span");

        empty.className = "calendar-empty";

        calendarDays.appendChild(empty);

    }

    // محاسبه تعداد روزهای ماه
    let daysInMonth = 0;

    const dayDate = new Date(firstDay);

    while (true) {

        const p = getPersianDate(dayDate);

        if (p.year !== year || p.month !== month) {
            break;
        }

        daysInMonth++;

        dayDate.setDate(dayDate.getDate() + 1);

    }

    const entries = getMoodEntries();

    // ساخت روزهای تقویم
    for (let day = 1; day <= daysInMonth; day++) {

        const button = document.createElement("button");

        button.className = "calendar-day";
        button.type = "button";

        button.textContent =
            new Intl.NumberFormat("fa-IR").format(day);

        const dateForDay = new Date(firstDay);

        dateForDay.setDate(firstDay.getDate() + day - 1);

        const dateKey = getLocalDateKey(dateForDay);

        const entry = entries[dateKey];

        // رنگ روز بر اساس احساس
        if (entry && MOODS[entry.mood]) {

            button.classList.add(entry.mood);

            button.title = MOODS[entry.mood].name;

        }

        // مشخص کردن روز انتخاب‌شده
        if (dateKey === selectedDateKey) {
            button.classList.add("selected-day");
        }

        // انتخاب روز
        button.addEventListener("click", function () {

            selectCalendarDay(dateKey);

            renderSelectedDay();

        });

        calendarDays.appendChild(button);

    }

}


// =================================
// به‌روزرسانی جزئیات روز انتخاب‌شده
// =================================

function renderSelectedDay() {

    if (!selectedDateKey) return;

    showDayDetails(selectedDateKey);

}


// =================================
// ساخت دکمه‌های انتخاب احساس
// =================================

function renderMoodOptions(originalMood) {

    moodOptions.innerHTML = "";

    Object.keys(MOODS).forEach(function (moodId) {

        const mood = MOODS[moodId];

        const button = document.createElement("button");

        button.type = "button";
        button.className = "edit-mood-button";
        button.dataset.mood = moodId;

        if (moodId === editingMood) {
            button.classList.add("selected");
        }

        button.innerHTML = `
            <img src="${mood.icon}" alt="${mood.name}">
            <span>${mood.name}</span>
        `;

        button.addEventListener("click", function () {

            editingMood = moodId;

            // حذف انتخاب قبلی
            moodOptions.querySelectorAll(".edit-mood-button").forEach(function (item) {

                item.classList.remove("selected");

            });

            // انتخاب احساس جدید
            button.classList.add("selected");

            // پاک کردن جمله در صورت تغییر احساس
            if (editingMood !== originalMood) {
                editingSentence = null;
            }

            renderEditSentences();

        });

        moodOptions.appendChild(button);

    });

}


// =================================
// باز کردن بخش ویرایش
// =================================

function openEditPanel() {

    if (!selectedDateKey) return;

    const entries = getMoodEntries();

    const entry = entries[selectedDateKey];

    if (!entry || !MOODS[entry.mood]) return;

    editingMood = entry.mood;
    editingSentence = entry.sentence;

    editPanelTitle.textContent = "ویرایش احساس این روز";
    saveEditButton.textContent = "ذخیره تغییرات";

    renderMoodOptions(entry.mood);

    renderEditSentences();

    editPanel.style.display = "block";

    editPanel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


// =================================
// باز کردن بخش ثبت احساس جدید
// =================================

function openAddPanel() {

    if (!selectedDateKey) return;

    const entries = getMoodEntries();

    // جلوگیری از ثبت دوباره برای روز دارای احساس
    if (entries[selectedDateKey]) return;

    editingMood = null;
    editingSentence = null;

    editPanelTitle.textContent = "ثبت احساس برای این روز";
    saveEditButton.textContent = "ثبت احساس";

    // ساخت دکمه‌های احساس بدون انتخاب اولیه
    renderMoodOptions(null);

    // مخفی ماندن جمله‌ها تا انتخاب احساس
    renderEditSentences();

    editPanel.style.display = "block";

    editPanel.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });

}


// =================================
// نمایش جمله‌های مربوط به احساس
// =================================

function renderEditSentences() {

    sentenceOptions.innerHTML = "";

    if (!editingMood || !MOODS[editingMood]) {

        sentenceSection.style.display = "none";

        return;

    }

    const sentences = MOODS[editingMood].sentences;

    sentenceSection.dataset.mood = editingMood;

    sentenceSection.style.setProperty(
        "--mood-color",
        MOODS[editingMood].color
    );

    sentences.forEach(function (sentence) {

        const button = document.createElement("button");

        button.type = "button";
        button.className = "edit-sentence-button";

        button.textContent = sentence;

        if (sentence === editingSentence) {
            button.classList.add("selected");
        }

        button.addEventListener("click", function () {

            editingSentence = sentence;

            sentenceOptions.querySelectorAll("button").forEach(function (item) {

                item.classList.remove("selected");

            });

            button.classList.add("selected");

        });

        sentenceOptions.appendChild(button);

    });

    sentenceSection.style.display = "block";

}


// =================================
// ذخیره ثبت جدید یا تغییرات
// =================================

function saveEditedEntry() {

    if (!selectedDateKey || !editingMood || !editingSentence) {

        alert("لطفاً احساس و جمله موردنظر را انتخاب کن.");

        return;

    }

    const entries = getMoodEntries();

    let result;

    // تشخیص ثبت جدید یا ویرایش
    const isNewEntry = !entries[selectedDateKey];

    if (isNewEntry) {

        result = addMoodEntry(
            selectedDateKey,
            editingMood,
            editingSentence
        );

    } else {

        result = updateMoodEntry(
            selectedDateKey,
            editingMood,
            editingSentence
        );

    }

    if (!result) {

        alert("ذخیره اطلاعات انجام نشد. لطفاً دوباره تلاش کن.");

        return;

    }

    // بستن ویرایشگر
    editPanel.style.display = "none";

    // به‌روزرسانی تقویم
    renderCalendar();

    // نمایش اطلاعات جدید همان روز
    showDayDetails(selectedDateKey);

    if (isNewEntry) {

        alert("احساس این روز با موفقیت ثبت شد. 🌱");

    } else {

        alert("احساس این روز با موفقیت ویرایش شد. 🌱");

    }

}


// =================================
// حذف ثبت احساس
// =================================

function removeSelectedEntry() {

    if (!selectedDateKey) return;

    const entries = getMoodEntries();

    if (!entries[selectedDateKey]) return;

    const confirmed = confirm(
        "آیا مطمئنی می‌خواهی احساس ثبت‌شده برای این روز را حذف کنی؟"
    );

    if (!confirmed) return;

    const result = deleteMoodEntry(selectedDateKey);

    if (!result) {

        alert("حذف ثبت انجام نشد. لطفاً دوباره تلاش کن.");

        return;

    }

    // بستن ویرایشگر
    editPanel.style.display = "none";

    // به‌روزرسانی تقویم
    renderCalendar();

    // نمایش وضعیت روز بدون ثبت
    showDayDetails(selectedDateKey);

    alert("ثبت احساس با موفقیت حذف شد.");

}


// =================================
// دکمه‌های ثبت، ویرایش و حذف
// =================================

addButton.addEventListener("click", function () {

    openAddPanel();

});

editButton.addEventListener("click", function () {

    openEditPanel();

});

deleteButton.addEventListener("click", function () {

    removeSelectedEntry();

});

saveEditButton.addEventListener("click", function () {

    saveEditedEntry();

});

cancelEditButton.addEventListener("click", function () {

    editPanel.style.display = "none";

});


// =================================
// رفتن به ماه قبل
// =================================

prevButton.addEventListener("click", function () {

    const firstDay = getFirstDayOfMonth(currentDate);

    firstDay.setDate(firstDay.getDate() - 1);

    currentDate = firstDay;

    selectedDateKey = null;

    renderCalendar();

});


// =================================
// رفتن به ماه بعد
// =================================

nextButton.addEventListener("click", function () {

    const firstDay = getFirstDayOfMonth(currentDate);

    firstDay.setDate(firstDay.getDate() + 32);

    currentDate = firstDay;

    selectedDateKey = null;

    renderCalendar();

});


// =================================
// نمایش اولیه تقویم
// =================================

renderCalendar();
