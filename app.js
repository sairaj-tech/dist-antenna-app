import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  update,
  onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyBwxl9UoBZaknkRKyZ9Z7cXMOv_T3WC3Kg",
  authDomain: "iot--antenna-positioning.firebaseapp.com",
  databaseURL: "https://iot--antenna-positioning-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "iot--antenna-positioning",
  storageBucket: "iot--antenna-positioning.firebasestorage.app",
  messagingSenderId: "486712059368",
  appId: "1:486712059368:web:c956fdc086cb279153305d"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const antennaRef = ref(db, "antenna");
const wifiScanRef = ref(db, "wifiScan");

const angleSlider = document.getElementById("angleSlider");
const angleInput = document.getElementById("angleInput");
const setAngleBtn = document.getElementById("setAngleBtn");
const autoModeBtn = document.getElementById("autoModeBtn");
const manualModeBtn = document.getElementById("manualModeBtn");
const cwBtn = document.getElementById("cwBtn");
const ccwBtn = document.getElementById("ccwBtn");
const stopBtn = document.getElementById("stopBtn");
const scanWifiBtn = document.getElementById("scanWifiBtn");

const currentAngleVal = document.getElementById("currentAngleVal");
const targetAngleVal = document.getElementById("targetAngleVal");
const modeStatusVal = document.getElementById("modeStatusVal");
const selectedWifiText = document.getElementById("selectedWifiText");

function clampAngle(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(360, Math.round(num)));
}

angleSlider.addEventListener("input", () => {
  angleInput.value = angleSlider.value;
});

angleInput.addEventListener("input", () => {
  const clean = clampAngle(angleInput.value);
  angleSlider.value = clean;
});

setAngleBtn.addEventListener("click", async () => {
  const angle = clampAngle(angleInput.value);
  angleInput.value = angle;
  angleSlider.value = angle;
  await update(antennaRef, {
    targetAngle: angle,
    mode: "AUTO",
    manualDir: "STOP",
    status: "MOVING"
  });
});

autoModeBtn.addEventListener("click", async () => {
  await update(antennaRef, { mode: "AUTO", manualDir: "STOP" });
});

manualModeBtn.addEventListener("click", async () => {
  await update(antennaRef, { mode: "MANUAL", manualDir: "STOP", status: "READY" });
});

cwBtn.addEventListener("click", async () => {
  await update(antennaRef, { mode: "MANUAL", manualDir: "CW", status: "MOVING_CW" });
});

ccwBtn.addEventListener("click", async () => {
  await update(antennaRef, { mode: "MANUAL", manualDir: "CCW", status: "MOVING_CCW" });
});

stopBtn.addEventListener("click", async () => {
  await update(antennaRef, { manualDir: "STOP", status: "STOPPED" });
});

scanWifiBtn.addEventListener("click", async () => {
  await update(wifiScanRef, { scanRequested: true });
});

onValue(antennaRef, (snapshot) => {
  const data = snapshot.val();
  if (!data) {
    set(antennaRef, {
      targetAngle: 0,
      currentAngle: 0,
      mode: "MANUAL",
      manualDir: "STOP",
      status: "READY"
    });
    return;
  }
  currentAngleVal.textContent = `${data.currentAngle ?? 0}°`;
  targetAngleVal.textContent = `${data.targetAngle ?? 0}°`;
  modeStatusVal.textContent = `${data.mode ?? "MANUAL"} / ${data.status ?? "READY"}`;
});

onValue(wifiScanRef, (snapshot) => {
  const data = snapshot.val();
  if (data && data.selectedSSID) {
    selectedWifiText.textContent = `Selected Wi-Fi: ${data.selectedSSID}`;
  }
});