const searchForm = document.getElementById("search-form");
const guestsSelect = document.getElementById("guests-select");
const searchBtn = document.getElementById("search-btn");
const statusMessage = document.getElementById("status-message");
const roomList = document.getElementById("room-list");

function setStatus(text, variant) {
  statusMessage.className = `alert alert-${variant} mb-3`;
  statusMessage.textContent = text;
}

function filterAvailableRooms(rooms, guests) {
  return rooms.filter((room) => {
    const capacity = Number(room.capacity);
    const available = Number(room.available);
    return (
      typeof room.name === "string" &&
      room.name.trim() !== "" &&
      Number.isFinite(capacity) &&
      Number.isFinite(available) &&
      capacity >= guests &&
      available > 0
    );
  });
}

function renderResults(rooms, guests) {
  roomList.innerHTML = "";

  if (rooms.length === 0) {
    setStatus("目前沒有符合條件的可訂房型", "warning");
    return;
  }

  setStatus(`符合 ${guests} 人入住且有空房的房型（共 ${rooms.length} 種）：`, "success");

  for (const room of rooms) {
    const item = document.createElement("li");
    item.className = "list-group-item d-flex justify-content-between align-items-center py-3";

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "fw-semibold";
    title.textContent = room.name;

    const meta = document.createElement("small");
    meta.className = "text-secondary";
    meta.textContent = `可住 ${room.capacity} 人`;

    info.appendChild(title);
    info.appendChild(meta);

    const badge = document.createElement("span");
    badge.className = "badge text-bg-success rounded-pill fs-6";
    badge.textContent = `剩 ${room.available} 間`;

    item.appendChild(info);
    item.appendChild(badge);
    roomList.appendChild(item);
  }
}

async function fetchAndParseRooms() {
  const response = await fetch("/api/rooms.csv", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`無法取得房型資料（HTTP ${response.status}）`);
  }

  const csvText = await response.text();
  if (typeof window.Papa === "undefined") {
    throw new Error("Papa Parse 尚未正確載入");
  }

  const parsed = window.Papa.parse(csvText, {
    header: true,
    dynamicTyping: true,
    skipEmptyLines: true
  });

  if (parsed.errors && parsed.errors.length > 0) {
    throw new Error(`CSV 解析失敗：${parsed.errors[0].message}`);
  }

  return parsed.data;
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const guests = Number(guestsSelect.value);

  searchBtn.disabled = true;
  roomList.innerHTML = "";
  setStatus("查詢空房中，請稍候...", "info");

  try {
    const allRooms = await fetchAndParseRooms();
    const availableRooms = filterAvailableRooms(allRooms, guests);
    renderResults(availableRooms, guests);
  } catch (error) {
    setStatus(error.message || "查詢過程發生錯誤，請稍後再試。", "danger");
  } finally {
    searchBtn.disabled = false;
  }
});
