// ====================================================================
// เฉลยตัวเต็ม: Workshop TCAS Study Planner (ฉบับกระชับสำหรับมือใหม่)
// รวมครบทุกบทที่เรียน: DOM & Events + Math + If-Else + Array + LocalStorage
// ====================================================================
console.log("TCAS Study Planner พร้อมใช้งานแล้ว!");

// ชื่อ Key สำหรับเก็บข้อมูลใน LocalStorage
const STORAGE_KEY = "tcas_planner_lite";

// --------------------------------------------------------------------
// 1. จับคู่ Element จากหน้า HTML ด้วย querySelector
// --------------------------------------------------------------------
const themeBtn = document.querySelector("#themeBtn");

const summaryCard = document.querySelector("#summaryCard");
const statusBadge = document.querySelector("#statusBadge");
const progressFill = document.querySelector("#progressFill");
const doneCountEl = document.querySelector("#doneCount");
const totalCountEl = document.querySelector("#totalCount");
const progressPercentEl = document.querySelector("#progressPercent");
const statusMsg = document.querySelector("#statusMsg");

const planForm = document.querySelector("#planForm");
const planInput = document.querySelector("#planInput");
const errorMsg = document.querySelector("#errorMsg");

const clearAllBtn = document.querySelector("#clearAllBtn");
const planList = document.querySelector("#planList");

// --------------------------------------------------------------------
// 2. โหลดข้อมูลเก่าจาก LocalStorage (ถ้ายังไม่เคยมี ให้เริ่มด้วยตัวอย่าง 2 บท)
// --------------------------------------------------------------------
const savedRaw = localStorage.getItem(STORAGE_KEY);

let plans = savedRaw
  ? JSON.parse(savedRaw)
  : [
      { title: "ทบทวน TGAT ภาษาอังกฤษ", done: true },
      { title: "ฝึกทำโจทย์ A-Level คณิต บทที่ 1", done: false }
    ];



function savePlans() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

// --------------------------------------------------------------------
// 3. ด่าน 1: ปุ่มสลับโหมดสี (Dark Mode)
// --------------------------------------------------------------------
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");

  const isDark = document.body.classList.contains("dark-mode");
  themeBtn.textContent = isDark ? "☀️ โหมดสว่าง" : "🌙 โหมดมืด";
});

// --------------------------------------------------------------------
// 4. ด่าน 2 & 3: วาดรายการ + คำนวณ % ความคืบหน้า + เปลี่ยนสีการ์ด
// --------------------------------------------------------------------
function renderList() {
  planList.innerHTML = "";
  let doneCount = 0;

  if (plans.length === 0) {
    planList.innerHTML = `<li class="empty-state">ยังไม่มีแผนอ่านหนังสือ — ลองเพิ่มหัวข้อแรกด้านบนได้เลย!</li>`;
  }

  // วนลูปวาดทีละรายการ + นับจำนวนบทที่อ่านจบแล้ว
  plans.forEach((item, index) => {
    if (item.done) {
      doneCount = doneCount + 1;
    }

    const li = document.createElement("li");
    li.className = item.done ? "plan-item is-done" : "plan-item";
    li.innerHTML = `
      <label class="plan-left">
        <input type="checkbox" ${item.done ? "checked" : ""} />
        <span class="plan-title"></span>
      </label>
      <button type="button" class="btn-brutal danger small">ลบ</button>
    `;

    li.querySelector(".plan-title").textContent = item.title;
    li.querySelector('input[type="checkbox"]').addEventListener("change", () => {
      togglePlan(index);
    });
    li.querySelector("button").addEventListener("click", () => {
      deletePlan(index);
    });

    planList.appendChild(li);
  });

  // คำนวณเปอร์เซ็นต์ และอัปเดตตัวเลข + หลอด Progress Bar
  const total = plans.length;
  let percent = 0;
  if (total > 0) {
    percent = Math.round((doneCount / total) * 100);
  }

  doneCountEl.textContent = doneCount;
  totalCountEl.textContent = total;
  progressPercentEl.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;

  // เช็กเงื่อนไข if / else if / else เปลี่ยนสีการ์ดตามเปอร์เซ็นต์
  if (total === 0) {
    summaryCard.className = "card summary-card status-start";
    statusBadge.textContent = "📚 เริ่มวางแผนเลย!";
    statusMsg.textContent = "เพิ่มหัวข้อแรกที่ต้องอ่านด้านบนได้เลย";
  } else if (percent === 100) {
    summaryCard.className = "card summary-card status-done";
    statusBadge.textContent = "🏆 อ่านครบ 100% แล้ว!";
    statusMsg.textContent = "สุดยอดมาก! พร้อมลุยสนามสอบ TCAS แล้ว!";
  } else if (percent >= 50) {
    summaryCard.className = "card summary-card status-mid";
    statusBadge.textContent = "🔥 เกินครึ่งทางแล้ว!";
    statusMsg.textContent = `เหลืออีกแค่ ${total - doneCount} บท สู้ต่ออีกนิดเดียว!`;
  } else {
    summaryCard.className = "card summary-card status-start";
    statusBadge.textContent = "💪 กำลังสะสมพลัง";
    statusMsg.textContent = `ยังเหลืออีก ${total - doneCount} บท ค่อยๆ เก็บทีละบทนะ!`;
  }
}

// --------------------------------------------------------------------
// 5. ด่าน 4 & 5: เพิ่มแผน (ดักช่องว่าง) / ติ๊กจบ / ลบ / ล้างทั้งหมด
// --------------------------------------------------------------------
planForm.addEventListener("submit", (e) => {
  e.preventDefault();
  errorMsg.textContent = "";

  const title = planInput.value.trim();
  if (title === "") {
    errorMsg.textContent = "⚠️ กรุณาพิมพ์หัวข้อที่ต้องอ่านก่อนกดเพิ่มแผนนะ!";
    return;
  }

  // เพิ่มเข้า Array -> เซฟลง LocalStorage -> วาดหน้าจอใหม่
  plans.push({ title: title, done: false });
  savePlans();
  renderList();

  planInput.value = "";
  planInput.focus();
});

function togglePlan(index) {
  plans[index].done = !plans[index].done;
  savePlans();
  renderList();
}

function deletePlan(index) {
  plans.splice(index, 1);
  savePlans();
  renderList();
}

clearAllBtn.addEventListener("click", () => {
  plans = [];
  savePlans();
  renderList();
});

// วาดหน้าจอครั้งแรกตอนเปิดเว็บ
renderList();
