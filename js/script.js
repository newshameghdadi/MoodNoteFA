
/* =================================
   انتخاب عناصر HTML
================================= */

const moodButtons = document.querySelectorAll(".mood-button");

const sentenceSection = document.getElementById("sentence-section");
const sentenceContainer = document.getElementById("sentence-container");

const moodSection = document.getElementById("mood-section");
const saveButton = document.querySelector(".save-button");


/* =================================
   انتخاب تاریخ ثبت احساس
================================= */

const entryDateInput = document.getElementById("entry-date");
const jalaliEntryDateInput = document.getElementById("jalali-entry-date");

const selectedDateText = document.getElementById("selected-date-text");
const changeDateButton = document.getElementById("change-date-button");

// دریافت تاریخ امروز
const todayDate = getLocalDateKey();

// تنظیم تاریخ پیش‌فرض
entryDateInput.value = todayDate;


/* =================================
   تنظیم کتابخانه تقویم شمسی
================================= */

jalaliDatepicker.startWatch({
    maxDate: "today",
    targetValueInput: "#entry-date",
    targetValueType: "gregorian",
    persianDigits: true,
    showEmptyBtn: false,
    showTodayBtn: false
});


/* =================================
   نمایش تاریخ انتخاب‌شده
================================= */

function showSelectedDate(date) {

    if (!date) return;

    const dateObject = new Date(date + "T12:00:00");

    const persianDate = new Intl.DateTimeFormat(
        "fa-IR-u-ca-persian",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    ).format(dateObject);

    if (date === todayDate) {

        selectedDateText.textContent = "امروز، " + persianDate;

    } else {

        selectedDateText.textContent = persianDate;

    }

}

// نمایش تاریخ اولیه
showSelectedDate(todayDate);


// باز کردن تقویم با دکمه تغییر تاریخ
changeDateButton.addEventListener("click", function () {

    jalaliDatepicker.show(jalaliEntryDateInput);

});


// دریافت تاریخ انتخاب‌شده از تقویم شمسی
jalaliEntryDateInput.addEventListener("jdp:change", function () {

    setTimeout(function () {

        showSelectedDate(entryDateInput.value);

    }, 0);

});


/* =================================
   انتخاب احساس و نمایش جمله‌ها
================================= */

moodButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        // حذف انتخاب قبلی
        moodButtons.forEach(function (item) {

            item.classList.remove("selected");

        });

        // انتخاب احساس فعلی
        button.classList.add("selected");

        // دریافت نوع احساس
        const selectedMood = button.dataset.mood;

        sentenceSection.dataset.mood = selectedMood;

        // تنظیم رنگ احساس انتخاب‌شده
        sentenceSection.style.setProperty(
            "--mood-color",
            MOODS[selectedMood].color
        );

        // نمایش بخش جمله‌ها و مخفی کردن بخش احساسات
        sentenceSection.style.display = "block";
        moodSection.style.display = "none";

        // پاک کردن جمله‌های قبلی
        sentenceContainer.innerHTML = "";

        // نمایش جمله‌های مربوط به احساس انتخاب‌شده
        MOODS[selectedMood].sentences.forEach(function (sentence) {

            const sentenceButton = document.createElement("button");

            sentenceButton.classList.add("sentence-button");
            sentenceButton.type = "button";
            sentenceButton.textContent = sentence;

            // انتخاب جمله
            sentenceButton.addEventListener("click", function () {

                document.querySelectorAll(".sentence-button").forEach(function (item) {

                    item.classList.remove("selected");

                });

                sentenceButton.classList.add("selected");

            });

            // اضافه کردن جمله به صفحه
            sentenceContainer.appendChild(sentenceButton);

        });

    });

});


/* =================================
   ثبت احساس برای تاریخ انتخاب‌شده
================================= */

saveButton.addEventListener("click", function () {

    // دریافت جمله انتخاب‌شده
    const selectedSentence = document.querySelector(
        ".sentence-button.selected"
    );

    // بررسی انتخاب جمله
    if (!selectedSentence) {

        alert("لطفاً ابتدا یک جمله انتخاب کن.");
        return;

    }

    // دریافت احساس و تاریخ انتخاب‌شده
    const selectedMood = sentenceSection.dataset.mood;
    const selectedDate = entryDateInput.value;

    // بررسی اعتبار تاریخ
    if (!selectedDate || selectedDate > todayDate) {

        alert("لطفاً یک تاریخ معتبر انتخاب کن.");
        return;

    }

    try {

        // دریافت اطلاعات ذخیره‌شده
        const entries = getMoodEntries();

        // بررسی ثبت قبلی احساس در این تاریخ
        if (entries[selectedDate]) {

            const confirmUpdate = confirm(
                "برای این تاریخ قبلاً احساسی ثبت کرده‌ای.\n" +
                "آیا می‌خواهی ثبت قبلی را با اطلاعات جدید جایگزین کنی؟"
            );

            // لغو جایگزینی
            if (!confirmUpdate) return;

            // جایگزینی احساس قبلی
            const result = updateMoodEntry(
                selectedDate,
                selectedMood,
                selectedSentence.textContent
            );

            if (!result) {

                alert("به‌روزرسانی احساس انجام نشد.");
                return;

            }

        } else {

            // ثبت احساس جدید
            const result = addMoodEntry(
                selectedDate,
                selectedMood,
                selectedSentence.textContent
            );

            if (!result) {

                alert("ثبت احساس انجام نشد.");
                return;

            }

        }

        // به‌روزرسانی گزارش هفتگی
        updateWeeklySummary();


        /* =================================
           بازگشت صفحه به انتخاب احساسات
        ================================= */

        // مخفی کردن بخش جمله‌ها
        sentenceSection.style.display = "none";

        // نمایش دوباره بخش احساسات
        moodSection.style.display = "block";

        // حذف انتخاب قبلی احساس
        moodButtons.forEach(function (button) {

            button.classList.remove("selected");

        });

        // پاک کردن جمله‌های قبلی
        sentenceContainer.innerHTML = "";

        // پاک کردن احساس انتخاب‌شده قبلی
        delete sentenceSection.dataset.mood;

        // نمایش پیام موفقیت
        alert("احساست برای تاریخ انتخاب‌شده با موفقیت ثبت شد. 🌱");

    } catch (error) {

        console.error("خطا در ثبت احساس:", error);

        alert("ذخیره احساس انجام نشد. لطفاً دوباره تلاش کن.");

    }

});


/* =================================
   دریافت روزهای هفته جاری از شنبه تا جمعه
================================= */

function getWeeklyDates() {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // محاسبه فاصله امروز تا شنبه
    const offset = (today.getDay() + 1) % 7;

    const saturday = new Date(today);
    saturday.setDate(today.getDate() - offset);

    // ساخت تاریخ‌های هفته
    const dates = [];

    for (let i = 0; i < 7; i++) {

        const date = new Date(saturday);
        date.setDate(saturday.getDate() + i);

        dates.push(date);

    }

    return dates;

}


/* =================================
   به‌روزرسانی نقطه‌های روزهای هفته
================================= */

function updateWeeklyDots() {

    const dates = getWeeklyDates();
    const entries = getMoodEntries();

    const dots = document.querySelectorAll(".day-dot");

    dots.forEach(function (dot, index) {

        // پاک کردن رنگ قبلی
        dot.className = "day-dot";

        // دریافت اطلاعات روز
        const dateKey = getLocalDateKey(dates[index]);
        const entry = entries[dateKey];

        // نمایش رنگ احساس ثبت‌شده
        if (entry && MOODS[entry.mood]) {

            dot.classList.add(entry.mood);
            dot.title = MOODS[entry.mood].name;

        } else {

            dot.title = "احساسی ثبت نشده";

        }

    });

}


/* =================================
   محاسبه و نمایش جمع‌بندی هفتگی
================================= */

function updateWeeklyReport() {

    const dates = getWeeklyDates();
    const entries = getMoodEntries();

    const moodCounts = {};

    // مقدار اولیه تعداد هر احساس
    Object.keys(MOODS).forEach(function (mood) {

        moodCounts[mood] = 0;

    });

    let registeredDays = 0;

    // بررسی روزهای هفته
    dates.forEach(function (date) {

        const dateKey = getLocalDateKey(date);
        const entry = entries[dateKey];

        if (entry && MOODS[entry.mood]) {

            moodCounts[entry.mood]++;
            registeredDays++;

        }

    });

    const reportElement = document.getElementById("weekly-report-text");

    // نمایش متن همراه با آیکون قلب
    function showReport(message) {

        reportElement.innerHTML = `
            <img src="../icons/heart.svg" alt="قلب">
            <span>${message}</span>
        `;

    }

    // هنوز هیچ احساسی ثبت نشده
    if (registeredDays === 0) {

        showReport(
            "هنوز این هفته احساسی ثبت نکرده‌ای. " +
            "با ثبت احساسات روزانه، اینجا خلاصه‌ای از هفته‌ات نمایش داده می‌شود."
        );

        return;

    }

    // فقط یک روز احساس ثبت شده
    if (registeredDays === 1) {

        const registeredMood = Object.keys(moodCounts).find(function (mood) {

            return moodCounts[mood] === 1;

        });

        showReport(
            `این هفته یک روز احساست رو ثبت کردی و احساست ${MOODS[registeredMood].name} بوده.`
        );

        return;

    }

    // پیدا کردن بیشترین تعداد تکرار
    const maxCount = Math.max(...Object.values(moodCounts));

    // پیدا کردن احساس‌های پرتکرار
    const mostFrequentMoods = Object.keys(moodCounts).filter(function (mood) {

        return moodCounts[mood] === maxCount;

    });

    // تبدیل شناسه احساس به نام فارسی
    const moodNames = mostFrequentMoods.map(function (mood) {

        return MOODS[mood].name;

    });

    // ساخت متن گزارش
    let moodText;

    if (moodNames.length === 1) {

        moodText = `احساس ${moodNames[0]} بیشترین تکرار رو داشته`;

    } else {

        moodText = `احساس‌های ${moodNames.join(" و ")} بیشترین تکرار رو داشتن`;

    }

    // نمایش گزارش هفتگی همراه با قلب
    showReport(
        `این هفته ${registeredDays} روز احساس ثبت کردی و ${moodText}.`
    );

}


/* =================================
   به‌روزرسانی کامل گزارش هفتگی
================================= */

function updateWeeklySummary() {

    updateWeeklyDots();
    updateWeeklyReport();

}


/* =================================
   اجرای گزارش هنگام ورود به صفحه
================================= */

updateWeeklySummary();
