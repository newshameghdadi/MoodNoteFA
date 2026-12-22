
/* =================================
   نمودارهای واقعی احساسات MoodNoteFA
================================= */


/* =================================
   ترتیب نمایش احساسات
================================= */

const moodOrder = [
    "happy",
    "calm",
    "neutral",
    "sad",
    "nervous",
    "angry"
];

// دریافت نام و رنگ احساسات
const moodNames = moodOrder.map(id => MOODS[id].name);
const moodColors = moodOrder.map(id => MOODS[id].color);


/* =================================
   انتخاب عناصر HTML
================================= */

const pieCanvas = document.getElementById("moodPieChart");
const lineCanvas = document.getElementById("moodLineChart");

const startDateInput = document.getElementById("start-date");
const endDateInput = document.getElementById("end-date");

const startJalaliInput = document.getElementById("start-jalali-date");
const endJalaliInput = document.getElementById("end-jalali-date");

const pieEmptyMessage = document.getElementById("pie-empty-message");
const lineEmptyMessage = document.getElementById("line-empty-message");

const pieChartContainer = document.querySelector(".pie-chart");
const pieLegend = document.querySelector(".pie-legend");


/* =================================
   راه‌اندازی تقویم شمسی
================================= */

jalaliDatepicker.startWatch({
    persianDigits: true,
    maxDate: "attr",
    targetValueInput: "attr",
    targetValueType: "attr",
    showEmptyBtn: false,
    showTodayBtn: false
});


/* =================================
   تبدیل تاریخ میلادی به Date
================================= */

function parseGregorianDate(dateString) {

    if (!dateString) {
        return null;
    }

    const parts = dateString.split("-").map(Number);

    if (parts.length !== 3 || parts.some(Number.isNaN)) {
        return null;
    }

    const [year, month, day] = parts;

    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);

    // بررسی اعتبار تاریخ
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
}


/* =================================
   تبدیل تاریخ به کلید ذخیره‌سازی
================================= */

function getDateKey(date) {

    return getLocalDateKey(date);

}


/* =================================
   عنوان روز برای نمودار
================================= */

function getDayLabel(date) {

    return new Intl.DateTimeFormat(
        "fa-IR",
        {
            day: "numeric",
            month: "short"
        }
    ).format(date);

}


/* =================================
   ساخت روزهای بین تاریخ شروع و پایان
================================= */

function getDatesBetween(startDate, endDate) {

    const dates = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {

        dates.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);

    }

    return dates;

}


/* =================================
   دریافت اطلاعات بازه انتخاب‌شده
================================= */

function getPeriodData(startDate, endDate) {

    const dates = getDatesBetween(startDate, endDate);
    const entries = getMoodEntries();

    const labels = [];
    const moods = [];
    const colors = [];

    dates.forEach(date => {

        const dateKey = getDateKey(date);
        const entry = entries[dateKey];

        labels.push(getDayLabel(date));

        if (entry && MOODS[entry.mood]) {

            moods.push(MOODS[entry.mood].name);
            colors.push(MOODS[entry.mood].color);

        } else {

            moods.push(null);
            colors.push("#eeeeee");

        }

    });

    return {
        dates,
        labels,
        moods,
        colors
    };

}


/* =================================
   محاسبه تعداد احساسات
================================= */

function getMoodCounts(dates) {

    const entries = getMoodEntries();
    const counts = {};

    // مقدار اولیه تعداد هر احساس
    moodOrder.forEach(mood => {

        counts[mood] = 0;

    });

    dates.forEach(date => {

        const dateKey = getDateKey(date);
        const entry = entries[dateKey];

        if (entry && counts[entry.mood] !== undefined) {

            counts[entry.mood]++;

        }

    });

    return counts;

}


/* =================================
   بررسی وجود احساس ثبت‌شده
================================= */

function hasMoodEntries(moods) {

    return moods.some(mood => mood !== null);

}


/* =================================
   ساخت نمودار دایره‌ای
================================= */

const pieChart = new Chart(pieCanvas, {

    type: "doughnut",

    data: {

        labels: moodNames,

        datasets: [{

            data: moodOrder.map(() => 0),
            backgroundColor: moodColors,
            borderWidth: 2,
            borderColor: "#FFFFFF"

        }]

    },

    options: {

        responsive: true,
        maintainAspectRatio: false,

        plugins: {

            legend: {
                display: false
            },

            tooltip: {

                callbacks: {

                    label: function (context) {

                        const count = context.raw;

                        const total = context.dataset.data.reduce(
                            (sum, value) => sum + value,
                            0
                        );

                        const percentage = total > 0
                            ? Math.round(count / total * 100)
                            : 0;

                        return `${context.label}: ${count} روز (${percentage}٪)`;

                    }

                }

            }

        },

        cutout: "60%"

    }

});


/* =================================
   اطلاعات بازه فعلی برای Tooltip
================================= */

let currentPeriodData = {
    labels: [],
    moods: [],
    colors: []
};


/* =================================
   ساخت نمودار نقاط رنگی روی خط زمان
================================= */

const lineChart = new Chart(lineCanvas, {

    type: "line",

    data: {

        labels: [],

        datasets: [{

            label: "احساس روزانه",

            // تمام نقاط در یک ارتفاع قرار می‌گیرند
            // تا احساسات رتبه‌بندی نشوند
            data: [],

            // هیچ خطی بین نقاط رسم نمی‌شود
            showLine: false,

            // اندازه نقاط
            pointRadius: context => {

                return context.raw === null ? 0 : 7;

            },

            pointHoverRadius: context => {

                return context.raw === null ? 0 : 10;

            },

            // رنگ هر نقطه متناسب با احساس همان روز
            pointBackgroundColor: [],

            pointBorderColor: "#FFFFFF",
            pointBorderWidth: 2,

            clip: false

        }]

    },

    options: {

        responsive: true,
        maintainAspectRatio: false,

        interaction: {
            mode: "nearest",
            intersect: true
        },

        plugins: {

            legend: {
                display: false
            },

            tooltip: {

                filter: function (context) {

                    return context.raw !== null;

                },

                callbacks: {

                    title: function (items) {

                        if (!items.length) {
                            return "";
                        }

                        return "تاریخ: " + items[0].label;

                    },

                    label: function (context) {

                        const mood = currentPeriodData.moods[context.dataIndex];

                        return "احساس: " + mood;

                    }

                }

            }

        },

        scales: {

            // محور عمودی فقط برای قرارگیری نقاط است
            // و نمایش داده نمی‌شود
            y: {

                display: false,
                min: 0,
                max: 2

            },

            // محور افقی نمایش روزها
            x: {

                grid: {
                    display: false
                },

                border: {
                    display: false
                },

                ticks: {

                    font: {
                        size: 11
                    },

                    autoSkip: true,
                    maxTicksLimit: 12,
                    maxRotation: 0,
                    minRotation: 0

                }

            }

        }

    }

});


/* =================================
   نمایش پیام نبود اطلاعات
================================= */

function showEmptyMessages(message) {

    pieEmptyMessage.textContent = message;
    lineEmptyMessage.textContent = message;

    pieEmptyMessage.style.display = "flex";
    lineEmptyMessage.style.display = "flex";

    pieChartContainer.style.display = "none";
    pieLegend.style.display = "none";

    lineCanvas.style.display = "none";

}


/* =================================
   نمایش نمودارها
================================= */

function showCharts() {

    pieEmptyMessage.style.display = "none";
    lineEmptyMessage.style.display = "none";

    pieChartContainer.style.display = "block";
    pieLegend.style.display = "grid";

    lineCanvas.style.display = "block";

}


/* =================================
   به‌روزرسانی نمودار دایره‌ای
================================= */

function updatePieChart(periodData) {

    const counts = getMoodCounts(periodData.dates);

    pieChart.data.datasets[0].data =
        moodOrder.map(mood => counts[mood]);

    pieChart.resize();
    pieChart.update();

}


/* =================================
   به‌روزرسانی نمودار نقاط رنگی
================================= */

function updateLineChart(periodData) {

    // ذخیره اطلاعات برای Tooltip
    currentPeriodData = periodData;

    // نمایش تاریخ‌ها در محور افقی
    lineChart.data.labels = periodData.labels;

    // همه نقاط دارای احساس در یک ارتفاع قرار می‌گیرند
    // روزهای بدون احساس نقطه ندارند
    lineChart.data.datasets[0].data =
        periodData.moods.map(mood => mood ? 1 : null);

    // تعیین رنگ نقاط
    lineChart.data.datasets[0].pointBackgroundColor =
        periodData.colors;

    lineChart.resize();
    lineChart.update();

}


/* =================================
   به‌روزرسانی هر دو نمودار
================================= */

function updateCharts() {

    const startDate = parseGregorianDate(startDateInput.value);
    const endDate = parseGregorianDate(endDateInput.value);

    // بررسی انتخاب هر دو تاریخ
    if (!startDate || !endDate) {

        showEmptyMessages(
            "لطفاً تاریخ شروع و پایان را انتخاب کنید."
        );

        return;

    }

    // بررسی ترتیب تاریخ‌ها
    if (startDate > endDate) {

        showEmptyMessages(
            "تاریخ شروع نمی‌تواند بعد از تاریخ پایان باشد."
        );

        return;

    }

    // دریافت اطلاعات بازه
    const periodData = getPeriodData(startDate, endDate);

    // بررسی وجود اطلاعات
    if (!hasMoodEntries(periodData.moods)) {

        showEmptyMessages(
            "در این بازه احساسی ثبت نشده است."
        );

        return;

    }

    // نمایش نمودارها
    showCharts();

    // به‌روزرسانی نمودارها
    updatePieChart(periodData);
    updateLineChart(periodData);

}


/* =================================
   به‌روزرسانی نمودار بعد از انتخاب تاریخ
================================= */

function handleDateChange() {

    // کمی صبر می‌کنیم تا مقدار فیلد مخفی هم به‌روز شود
    setTimeout(function () {

        updateCharts();

    }, 0);

}


/* =================================
   رویداد تغییر تاریخ شروع و پایان
================================= */

startJalaliInput.addEventListener("jdp:change", handleDateChange);
endJalaliInput.addEventListener("jdp:change", handleDateChange);


/* =================================
   نمایش اولیه صفحه
================================= */

showEmptyMessages(
    "لطفاً تاریخ شروع و پایان را انتخاب کنید."
);
