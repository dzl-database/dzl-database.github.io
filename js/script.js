history.scrollRestoration = "manual";
 
function showSection(sectionId, updateHash = true){

  document.querySelectorAll('.section').forEach(section=>{
    section.classList.remove('active');
  });

  document.getElementById(sectionId)
    .classList.add('active');

  document.querySelectorAll(
    '.sidebar button, .quick-menu button'
  ).forEach(btn=>{
    btn.classList.remove('active-tab');
  });

  const activeBtns = document.querySelectorAll(
    `[data-section="${sectionId}"]`
  );

  activeBtns.forEach(btn=>{
    btn.classList.add('active-tab');
  });

  // URL変更
  if(updateHash){

    // homeだけはハッシュなし
    if(sectionId === "home"){

      history.replaceState(
        null,
        "",
        location.pathname
      );

    }else{

      history.pushState(
        null,
        "",
        `#${sectionId}`
      );

    }

  }

  if(sectionId==="news"){
    loadNewsPage();
  }

  if (sectionId === "free-store") {
    loadFreeStore();
  }

  requestAnimationFrame(() => {

    window.scrollTo(0, 0);

    togglePageTopButton();

  });

}

function openMenuModal(){
  document.getElementById("menuModal")
    .classList.add("active");
}

function closeMenuModal(){
  document.getElementById("menuModal")
    .classList.remove("active");
}

/* 背景クリックで閉じる */
document.getElementById("menuModal")
  .addEventListener("click", function(e){

    if(e.target === this){
      closeMenuModal();
    }

});
  
const eventsURL="https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=0&single=true&output=csv";
const goodsURL="https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=1794976478&single=true&output=csv";
const videosURL="https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=594878538&single=true&output=csv";
const wordsURL="https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=1791332374&single=true&output=csv";
const charactersURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=219033798&single=true&output=csv";
const seriesURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=1118324026&single=true&output=csv";
const plannedURL="https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=1152267879&single=true&output=csv";
const newsURL="https://docs.google.com/spreadsheets/d/e/2PACX-1vQeScX6j_3nRvOlYuVa0P4wGG6piBpQ2ZwXzZxEPscII79uBByy9Z8_MDND2wouDZboQQon7XVVN4Gp/pub?gid=99757782&single=true&output=csv";

const GAS_URL = "https://script.google.com/macros/s/AKfycbwtbohoKr3svQsqGLq1Ces4OjERJbFJlOlg0NEFBcybJD8yWSfLz33yftJE7U-EEoYTgg/exec";

function parseCSV(text){

  const rows = [];
  let row = [];
  let value = "";
  let inQuotes = false;

  for(let i = 0; i < text.length; i++){

    const c = text[i];
    const next = text[i + 1];

    if(c === '"'){

      // "" → "
      if(inQuotes && next === '"'){
        value += '"';
        i++;
      }else{
        inQuotes = !inQuotes;
      }

    }else if(c === "," && !inQuotes){

      row.push(value);
      value = "";

    }else if((c === "\n" || c === "\r") && !inQuotes){

      if(c === "\r" && next === "\n"){
        i++;
      }

      row.push(value);
      rows.push(row);

      row = [];
      value = "";

    }else{

      value += c;

    }

  }

  if(value !== "" || row.length){

    row.push(value);
    rows.push(row);

  }

  const headers = rows.shift();

  return rows.map(values=>{

    const obj = {};

    headers.forEach((header,i)=>{

      obj[header.trim()] = values[i] || "";

    });

    return obj;

  });

}

function formatDate(dateStr){
const d=new Date(dateStr);
return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;
}

function formatEventPeriod(start, end){

  if(!end || end.trim() === ""){
    // 終了日なし
    return `${formatDate(start)}〜`;
  }

  if(start === end){
    // 同日
    return formatDate(start);
  }

  // 通常
  return `${formatDate(start)}〜${formatDate(end)}`;
}
  
function getGoodsStatus(start, end){

  if(!start || !end) return "販売終了";

  const now = new Date();
  const startTime = new Date(start);
  const endTime = new Date(end);

  if(now < startTime){
    return "販売前";
  }

  if(now >= startTime && now <= endTime){
    return "販売中";
  }

  return "販売終了";
}

function formatGoodsDateTime(startStr, endStr){

  if(!startStr) return "";

  function formatOne(dateStr){

    const date = new Date(dateStr);
    if(isNaN(date)) return dateStr; // 不正データ対策

    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const day = ["日","月","火","水","木","金","土"][date.getDay()];

    const hh = String(date.getHours()).padStart(2,"0");
    const mm = String(date.getMinutes()).padStart(2,"0");

    return `${y}年${m}月${d}日(${day})${hh}:${mm}`;
  }

  const startText = formatOne(startStr);

  if(!endStr || endStr.trim()===""){
    return `${startText}～`;
  }

  const endText = formatOne(endStr);

  return `${startText}～${endText}`;
}
  
function loadTodayContent(){

  const categories = ["video","word","character","series"];
  const category = categories[Math.floor(Math.random()*categories.length)];

  if(category === "video"){

    fetch(videosURL).then(r=>r.text()).then(text=>{

      const data = parseCSV(text);
      if(!data.length) return;

      const random = data[Math.floor(Math.random()*data.length)];
      const embed = getYouTubeEmbed(random.embed_url);

      todayBox.innerHTML = `

        <div class="random-section-title">
          <span class="material-symbols-outlined">
            bar_chart_4_bars
          </span>
          ランダムドズル社データ【動画】
        </div>

        <div class="random-card ${embed ? "" : "no-image"}">

          ${embed ? `
            <div class="random-thumb-box">
              ${embed}
            </div>
          ` : ""}

          <div class="random-content">
            <p class="random-title">${random.title}</p>

            ${random.embed_url && random.embed_url.trim() !== "" ?
              `<a href="${random.embed_url}" target="_blank" class="random-link">
                <span class="material-symbols-outlined link-icon">
                  open_in_new
                </span>
                動画を見る
              </a>`
            : ""}
          </div>

          ${createLikeButton(random.id)}

          <button class="random-reload-btn" onclick="loadTodayContent()">
            <span class="material-symbols-outlined">refresh</span>
            もう一回ランダム
          </button>

        </div>
      `;

      loadAllLikes();

    });

  }else if(category === "word"){

    fetch(wordsURL).then(r=>r.text()).then(text=>{

      const data = parseCSV(text);
      if(!data.length) return;

      const random = data[Math.floor(Math.random()*data.length)];

      const embed = getYouTubeEmbed(random.embed_url);

      todayBox.innerHTML = `

        <div class="random-section-title">
          <span class="material-symbols-outlined">
            bar_chart_4_bars
          </span>
          ランダムドズル社データ【用語】
        </div>

        <div class="random-card ${embed ? "" : "no-image"}">

          ${embed ? `
            <div class="random-thumb-box">
              ${embed}
            </div>
          ` : ""}

          <div class="random-content">

            <p class="random-title">${random.word}</p>

            ${random.description ? `
              <p class="random-description">
                ${random.description}
              </p>
            ` : ""}

            ${random.embed_url && random.embed_url.trim() !== "" ? `
              <a href="${random.embed_url}" target="_blank" class="random-link">
                <span class="material-symbols-outlined link-icon">
                  open_in_new
                </span>
                関連動画を見る
              </a>
            ` : ""}

          </div>

          ${createLikeButton(random.id)}

          <button class="random-reload-btn" onclick="loadTodayContent()">
            <span class="material-symbols-outlined">refresh</span>
            もう一回ランダム
          </button>

        </div>
      `;

      loadAllLikes();

    });

  }else if(category === "character"){

    fetch(charactersURL).then(r=>r.text()).then(text=>{

      const data = parseCSV(text);
      if(!data.length) return;

      const random = data[Math.floor(Math.random()*data.length)];

      const embed = getYouTubeEmbed(random.embed_url);

      todayBox.innerHTML = `

        <div class="random-section-title">
          <span class="material-symbols-outlined">
            bar_chart_4_bars
          </span>
          ランダムドズル社データ【キャラ】
        </div>

        <div class="random-card ${embed ? "" : "no-image"}">

          ${embed ? `
            <div class="random-thumb-box">
              ${embed}
            </div>
          ` : ""}

          <div class="random-content">

            <p class="random-title">${random.name}</p>

            <p class="random-meta">
            演者：${random.actor}
            </p>

            ${random.description ? `
              <p class="random-description">
                ${random.description}
              </p>
            ` : ""}

            ${random.embed_url && random.embed_url.trim() !== "" ? `
              <a href="${random.embed_url}" target="_blank" class="random-link">
                <span class="material-symbols-outlined link-icon">
                  open_in_new
                </span>
                出演動画を見る
              </a>
            ` : ""}

          </div>

          ${createLikeButton(random.id)}

          <button class="random-reload-btn" onclick="loadTodayContent()">
            <span class="material-symbols-outlined">refresh</span>
            もう一回ランダム
          </button>

        </div>
      `;

      loadAllLikes();

    });

  }else if(category === "series"){

    fetch(seriesURL).then(r=>r.text()).then(text=>{

      const data = parseCSV(text);
      if(!data.length) return;

      const random = data[Math.floor(Math.random()*data.length)];

      const embed =
        getYouTubeEmbed(random.embed_url);

      todayBox.innerHTML = `

        <div class="random-section-title">
          <span class="material-symbols-outlined">
            bar_chart_4_bars
          </span>
          ランダムドズル社データ【シリーズ】
        </div>

        <div class="random-card ${embed ? "" : "no-image"}">

          ${embed ? `
          <div class="random-thumb-box">
            ${embed}
          </div>
          ` : ""}

          <div class="random-content">

            <p class="random-title">${random.name}</p>

            ${random.description ? `
              <p class="random-description">
                ${random.description}
              </p>
            ` : ""}

            ${random.playlist_url && random.playlist_url.trim() !== "" ? `
              <a href="${random.playlist_url}" target="_blank" class="random-link">
                <span class="material-symbols-outlined link-icon">
                  open_in_new
                </span>
                再生リストを見る
              </a>
            ` : ""}

          </div>

          ${createLikeButton(random.id)}

          <button class="random-reload-btn" onclick="loadTodayContent()">
            <span class="material-symbols-outlined">refresh</span>
            もう一回ランダム
          </button>

        </div>
      `;

      loadAllLikes();

    });
  }
}
  
const todayBox=document.getElementById("todayBox");

function getYouTubeEmbed(url){

  if(!url) return "";

  let videoId = null;

  // watch?v=
  if(url.includes("watch?v=")){
    videoId = url.split("watch?v=")[1].split("&")[0];
  }

  // youtu.be
  else if(url.includes("youtu.be/")){
    videoId = url.split("youtu.be/")[1].split("?")[0];
  }

  // embed
  else if(url.includes("/embed/")){
    videoId = url.split("/embed/")[1].split("?")[0];
  }

  if(!videoId){
    return "";
  }

  return `
    <iframe
      class="random-video"
      src="https://www.youtube.com/embed/${videoId}"
      title="YouTube video player"
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen>
    </iframe>
  `;

}


function getGoodsSaleStatus(start, end){

  const now = new Date();

  const startDate = new Date(start);
  const endDate = new Date(end);

  if(now < startDate) return "販売前";
  if(now > endDate) return "販売終了";
  return "販売中";
}

let calendarData = {};

function formatJP(dateStr){

  if(!dateStr || dateStr.trim() === "") return "";

  const clean = normalizeEventDate(
    dateStr.trim().split("T")[0]
  );

  const parts = clean.split("-");

  if(parts.length !== 3) return "";

  const y = parts[0];
  const m = Number(parts[1]);
  const d = Number(parts[2]);

  if(!y || !m || !d) return "";

  return `${y}/${m}/${d}`;

}

function openCalendarModal(title,start,end,location,details){

  // 日付形式を統一
  start = normalizeEventDate(start);
  end = normalizeEventDate(end);

  calendarData = { title, start, end, location, details };

  document.getElementById("calendarTitle").innerText = title;

  const startText = start ? `(${formatJP(start)})` : "";
  const endText   = end ? `(${formatJP(end)})` : "";

  const periodText = (start && end)
    ? `(${formatJP(start)}〜${formatJP(end)})`
    : startText;

  document.getElementById("startDateText").innerText = startText;
  document.getElementById("endDateText").innerText = endText;
  document.getElementById("periodText").innerText = periodText;

  document.getElementById("calendarModal").classList.add("active");

}

function closeCalendarModal(){
  document.getElementById("calendarModal").classList.remove("active");
}

function formatAllDay(dateStr, addDay=false){
  if(!dateStr || dateStr.trim()==="") return "";

  // YYYY-MM-DD のみ取得
  const clean = dateStr.trim().split("T")[0];

  let [y,m,d] = clean.split("-").map(Number);

  if(addDay){
    const date = new Date(y, m-1, d);
    date.setDate(date.getDate() + 1);
    y = date.getFullYear();
    m = date.getMonth() + 1;
    d = date.getDate();
  }

  const mm = String(m).padStart(2,"0");
  const dd = String(d).padStart(2,"0");

  return `${y}${mm}${dd}`;
}

function addToGoogleCalendar(){

  const type = document.querySelector('input[name="calType"]:checked').value;

  const start = calendarData.start;
  const end   = calendarData.end;

  let dates = "";

  if(type === "start"){
    const s = formatAllDay(start);
    const next = formatAllDay(start,true);
    dates = `${s}/${next}`;
  }
  else if(type === "end" && end){
    const e = formatAllDay(end);
    const next = formatAllDay(end,true);
    dates = `${e}/${next}`;
  }
  else if(type === "period" && end){
    const s = formatAllDay(start);
    const e = formatAllDay(end,true);
    dates = `${s}/${e}`;
  }
  else{
    const s = formatAllDay(start);
    const next = formatAllDay(start,true);
    dates = `${s}/${next}`;
  }

  const url =
    "https://www.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(calendarData.title) +
    "&dates=" + dates +
    "&details=" + encodeURIComponent(calendarData.details || "") +
    "&location=" + encodeURIComponent(calendarData.location || "");

  window.open(url,"_blank");

  closeCalendarModal();
}

async function loadAllLikes(){

  const res = await fetch(GAS_URL);
  const data = await res.json();

  Object.keys(data).forEach(id=>{

    if(!id) return;

    document.querySelectorAll(`#like-count-${id}`)
      .forEach(el => {
        el.innerText = data[id];
      });

  });

}
  
function sendLike(id){

  const el = document.getElementById("like-count-"+id);

  // ★① 先に増やす（これがポイント）
  if(el){
    el.innerText = parseInt(el.innerText) + 1;
  }

  const btn = document.querySelector(`[data-like="${id}"]`);

  if(btn){
    btn.classList.remove("liked");
    void btn.offsetWidth;
    btn.classList.add("liked");
  }

  // ★② 後から送信（awaitなし）
  fetch(GAS_URL,{
    method:"POST",
    body:new URLSearchParams({id:id})
  });

}

function createLikeButton(id){

  return `
    <button class="like-btn" data-like="${id}" onclick="sendLike('${id}')">

      <span class="material-symbols-outlined">
        thumb_up
      </span>

      <span id="like-count-${id}">-</span>

    </button>
  `;
}

// HTML表示用のエスケープ
function escapeNewsHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return map[char];
  });
}


// <br> とセル内改行に対応したテキスト整形
function formatNewsText(value) {
  return escapeNewsHTML(value)
    // <br>、<br/>、<br /> に対応
    .replace(/&lt;br\s*\/?&gt;/gi, "<br>")
    // セル内改行に対応
    .replace(/\r\n|\r|\n/g, "<br>");
}


// YYYY-MM-DD と YYYY/MM/DD の両方に対応した日付変換
function parseNewsDate(value) {

  if (!value) return null;

  const match = String(value).trim().match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/
  );

  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  // 存在しない日付を除外
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}


// 日付表示を YYYY-MM-DD に統一
function formatNewsDate(value) {

  const date = parseNewsDate(value);

  if (!date) return escapeNewsHTML(value || "");

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function renderNews(newsData, showAll = false, prefix = ""){

  const now = new Date();

  let html = "";
  let count = 0; // ←追加
  
  newsData.forEach(item => {

    let isExpired = false;

    if(item.end_date){
      const end = parseNewsDate(item.end_date);

      if(end && end < now){
        isExpired = true;
      }
    }

    if(isExpired && !showAll) return;

    count++; // ←追加

    // ===== NEW判定 =====
    let isNew = false;

    if(item.start_date){

      const start = parseNewsDate(item.start_date);

      if(start){
        const diff = (now - start) / (1000 * 60 * 60 * 24);

        if(diff <= 3) isNew = true;
      }
    }
    
    html += `
      <div class="news-card ${isExpired && showAll ? "expired" : ""}">

        <div class="news-header">
          <span class="material-symbols-outlined news-icon">feed</span>
          <span class="news-date">${formatNewsDate(item.start_date)}</span>
          ${isNew ? `<span class="news-badge">NEW</span>` : ""}
        </div>

        <div class="news-title">${formatNewsText(item.title)}</div>

        <div class="news-content">
          ${formatNewsText(item.content)}
        </div>

        ${item.link ? `
          <a href="${item.link}" target="_blank" class="news-link">
            <span class="material-symbols-outlined link-icon">open_in_new</span>
            詳しく見る
          </a>
        ` : ""}

        ${showAll ? createLikeButton(item.id) : ""}

      </div>
    `;
  });

  // ★ここ追加（超重要）
  if(count === 0 && !showAll){
    return `<div class="no-event-message">表示するニュースがありません</div>`;
  }

  return html;
}

function loadNews(){

  fetch(newsURL).then(r=>r.text()).then(text=>{

    const data = parseCSV(text);
    if(!data.length) return;
    
    // 日付ソート
    data.sort((a, b) => {

      const dateA = parseNewsDate(a.start_date);
      const dateB = parseNewsDate(b.start_date);

      return (dateB?.getTime() || 0) - (dateA?.getTime() || 0);

    });

    // ★ここを丸ごと置き換え
    document.getElementById("newsBox").innerHTML = `
      <div class="news-section-title">

        <div class="news-title-left">

          <span class="material-symbols-outlined">
            campaign
          </span>

          <span>
            ドズル社の最新ニュース
          </span>

        </div>

        <button
          class="news-archive-btn"
          onclick="showSection('news')">

          <span class="archive-text">
            ニュースアーカイブを開く
          </span>

          <span class="material-symbols-outlined">
            chevron_right
          </span>

        </button>

      </div>

      <div class="news-scroll-box">
        ${renderNews(data, false, "home_")}
      </div>
    `;

  });
}
  
function loadNewsPage(){

  fetch(newsURL)
    .then(r => r.text())
    .then(text => {

      const data = parseCSV(text);

      // 日付降順
      data.sort((a, b) => {

        const dateA = parseNewsDate(a.start_date);
        const dateB = parseNewsDate(b.start_date);

        return (dateB?.getTime() || 0) - (dateA?.getTime() || 0);

      });

      // ★全表示（期間制限なし）
      document.getElementById("newsPageList").innerHTML =
        renderNews(data, true, "newsPage_");

      loadAllLikes();

    });
}

async function loadYouTubeStats(){

  const res = await fetch("https://script.google.com/macros/s/AKfycbz9CeRlFJEi66SLpncw2L5u93cMXKVnLf2q7cMf_d-jUyOqiRZbbMObuqSWN7d2kBbykA/exec");
  const data = await res.json();

  // ドズル社
  document.getElementById("subCount").innerText = formatNumber(data.subscriber);
  document.getElementById("videoCount").innerText = formatNumber(data.video);
  document.getElementById("viewCount").innerText = formatNumber(data.view);

  // メンバー合計
  document.getElementById("memberSub").innerText = formatNumber(data.member_subscriber);
  document.getElementById("memberVideo").innerText = formatNumber(data.member_video);
  document.getElementById("memberView").innerText = formatNumber(data.member_view);
}

function formatNumber(num){
  return Number(num).toLocaleString();
}

function switchAboutTab(tabId, updateHash = true) {

  // タブとハッシュの対応
  const tabMap = {
    aboutTab: "about",
    portalTab: "portal",
    visualTab: "visual",
    channelTab: "channel",
    historyTab: "history"
  };

  // 存在しないタブIDは処理しない
  if (!tabMap[tabId]) {
    return;
  }

  // 全タブ非表示
  document.querySelectorAll(".tab-content")
    .forEach(el => {
      el.classList.remove("active");
    });

  // 全ボタン非active
  document.querySelectorAll(".tab-btn")
    .forEach(btn => {
      btn.classList.remove("active");
    });

  // タブ表示
  const targetTab = document.getElementById(tabId);

  if (!targetTab) {
    return;
  }

  targetTab.classList.add("active");

  // ボタンactive
  const btn = document.querySelector(
    `[data-tab="${tabId}"]`
  );

  if (btn) {
    btn.classList.add("active");
  }

  // ドズル社情報ページを表示
  showSection("about", false);

  // URL変更
  if (updateHash) {
    history.pushState(
      null,
      "",
      `#${tabMap[tabId]}`
    );
  }

}

// =========================
// ツールページ切り替え
// =========================

function switchToolPage(pageName, updateHash = true) {

  const pageMap = {
    "list": "tool-list-page",
    "profile-maker": "profile-maker-page",
    "bingo-maker": "bingo-maker-page",
    "icon-frame": "icon-frame-page"
  };

  const targetId = pageMap[pageName];

  if (!targetId) return;


  // すべてのツールページを非表示
  Object.values(pageMap).forEach(id => {

    const page = document.getElementById(id);

    if (page) {
      page.style.display = "none";
    }

  });


  // 選択したページを表示
  const target = document.getElementById(targetId);

  if (target) {
    target.style.display = "block";
  }


  // 自己紹介カードページ
  if (pageName === "profile-maker") {

    const area = document.getElementById("cardToolArea");

    if (area && area.innerHTML.trim() === "") {
      openCardTool();
    }

  }


  // アイコンフレームツール
  if (pageName === "icon-frame") {
    initializeIconFrameTool();
  }


  // ツールページを表示
  showSection("tool", false);


  // URLハッシュを更新
  if (updateHash) {

    const hashMap = {
      "list": "tool",
      "profile-maker": "profile-maker",
      "bingo-maker": "bingo-maker",
      "icon-frame": "icon-frame"
    };

    history.pushState(
      null,
      "",
      `#${hashMap[pageName]}`
    );

  }

}

const cardState = {
  bg: 1,
  creator: "",
  oshi: "",
  history: "",
  pair: "",
  reason: "",
  video: "",
  videoUrl: "",
  character: "",
  series: ""
};
  
function openCardTool(){
  const area = document.getElementById("cardToolArea");

  area.innerHTML = `

    <div class="card-tool-wrap">

      <!-- 左 -->
      <div class="card-left">

        <!-- 背景選択 -->
        <div class="form-group">
          <h3>背景を選択</h3>

          <select onchange="selectBg(this.value)" id="bgSelect">
            <option value="1">ドズルカラー</option>
            <option value="2">ぼんじゅうるカラー</option>
            <option value="3">おんりーカラー</option>
            <option value="4">おらふくんカラー</option>
            <option value="5">MENカラー</option>
            <option value="6">集合①（黒）</option>
            <option value="7">集合②（カラフル）</option>
          </select>

        </div>

        <!-- 入力フォーム -->
        <h3>情報を入力</h3>
        
        <div class="form-group">
          <label>作成者</label>
          <small>SNSの名前やIDなどを入力</small>
          <input type="text" id="creator" oninput="updateState()">
        </div>

        <div class="form-group">
          <label>推し</label>
          <small>自由入力</small>
          <input type="text" id="oshi" oninput="updateState()">
        </div>

        <div class="form-group">
          <label>推し歴</label>
          <small>例）3年/2年半</small>
          <input type="text" id="history" oninput="updateState()">
        </div>

        <div class="form-group">
          <label>好きなペア</label>
          <small>箱推し/2人ペア/3人ペア/暴れ部 の中から選択</small>
          <select id="pair" onchange="updateState()">
            <option value="">選択してください</option>
            <option>箱推し🦍🍆🍌☃️🐷</option>
            <option>ドズ🦍ぼん🍆</option>
            <option>ドズ🦍おん🍌</option>
            <option>ドズ🦍おら☃️</option>
            <option>ドズ🦍MEN🐷</option>
            <option>ぼん🍆おん🍌</option>
            <option>ぼん🍆おら☃️</option>
            <option>ぼん🍆MEN🐷</option>
            <option>おん🍌おら☃️</option>
            <option>おん🍌MEN🐷</option>
            <option>おら☃️MEN🐷</option>
            <option>ドズ🦍ぼん🍆おん🍌</option>
            <option>ドズ🦍ぼん🍆おら☃️</option>
            <option>ドズ🦍ぼん🍆MEN🐷</option>
            <option>ドズ🦍おん🍌おら☃️</option>
            <option>ドズ🦍おん🍌MEN🐷</option>
            <option>ドズ🦍おら☃️MEN🐷</option>
            <option>ぼん🍆おん🍌おら☃️</option>
            <option>ぼん🍆おん🍌MEN🐷</option>
            <option>ぼん🍆おら☃️MEN🐷</option>
            <option>おん🍌おら☃️MEN🐷</option>
            <option>ぼん🍆おら☃️ネコ😼</option>
          </select>
        </div>

        <div class="form-group">
          <label>好きなところ・きっかけ</label>
          <small>長文・改行OK（文字サイズが自動で調整されます）</small>
          <textarea id="reason" oninput="updateState()"></textarea>
        </div>

        <div class="form-group">

          <label>好きな動画</label>

          <small>
            YouTubeの動画URLを入力すると、タイトルを自動取得します。動画は1本のみです。
          </small>

          <input
            type="url"
            id="videoUrl"
            placeholder="https://www.youtube.com/watch?v=..."
            oninput="handleVideoUrlInput()"
          >

          <p
            id="videoStatus"
            style="
              font-size:12px;
              color:#666;
              margin-top:5px;
            "
          >
            YouTubeの動画URLを入力してください。
          </p>

        </div>

        <div class="form-group">
          <label>好きなキャラ</label>
          <small>例）ワオキツネザルぼんちゃん</small>
          <input type="text" id="character" oninput="updateState()">
        </div>

        <div class="form-group">
          <label>好きなシリーズ</label>
          <small>例）大富豪おじいちゃんシリーズ</small>
          <input type="text" id="series" oninput="updateState()">
        </div>

      </div>

      <!-- 右 -->
      <div class="card-right">

        <h3>プレビュー</h3>

        <canvas id="cardCanvas" width="2000" height="1126"></canvas>

        <div class="card-actions">

          <button onclick="downloadCard()" class="card-btn">
            画像を保存する
          </button>
          <p class="card-note">
            作成したカードの画像のダウンロードが始まります
          </p>

          <button onclick="shareCardToX()" class="card-btn x-btn">
            Xに投稿する
          </button>
          <p class="card-note">
            <strong>画像を保存してから</strong>開き、手動で添付してください
          </p>

        </div>

      </div>

    </div>

  `;

  // 🔥 ここから追加
  const saved = localStorage.getItem("cardData");

  if(saved){
    const data = JSON.parse(saved);

    Object.assign(cardState, data);
  }

  // 🔥 ここが超重要（外に出す）
  document.getElementById("bgSelect").value = cardState.bg;

  // 入力欄に反映
  document.getElementById("creator").value = cardState.creator || "";
  document.getElementById("oshi").value = cardState.oshi || "";
  document.getElementById("history").value = cardState.history || "";
  document.getElementById("pair").value = cardState.pair || "";
  document.getElementById("reason").value = cardState.reason || "";

  document.getElementById("videoUrl").value =
    cardState.videoUrl || "";

  const videoStatus =
    document.getElementById("videoStatus");

  if(cardState.videoUrl){

    videoStatus.textContent =
      cardState.video
        ? "取得済み：" + cardState.video
        : "動画タイトルを取得できます。";

  }

  document.getElementById("character").value = cardState.character || "";
  document.getElementById("series").value = cardState.series || "";

  drawCanvas();
}

/* ================================================
   自己紹介カード描画
================================================ */

async function drawCanvas(){

  const canvas =
    document.getElementById("cardCanvas");

  if(!canvas) return;

  const ctx = canvas.getContext("2d");

  // フォント読み込み
  await document.fonts.load(
    "bold 65px 'M PLUS Rounded 1c'"
  );

  await document.fonts.load(
    "bold 45px 'M PLUS Rounded 1c'"
  );


  // 背景画像
  const img = new Image();

  img.src = `images/profile-bg${cardState.bg}.jpg`;

  await new Promise((resolve, reject) => {

    img.onload = resolve;

    img.onerror = reject;

  });


  // 背景描画
  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  ctx.drawImage(
    img,
    0,
    0,
    2000,
    1126
  );


  // 白レイヤー
  ctx.fillStyle =
    "rgba(255,255,255,0.08)";

  ctx.fillRect(
    0,
    0,
    2000,
    1126
  );


  ctx.fillStyle = "#000";

  ctx.textAlign = "left";


  /* ================================================
     ① 作成者
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.creator,
    {
      x: 1280,
      y: 30,
      width: 680,
      height: 90,
      fontSize: 65,
      minFontSize: 28,
      align: "left"
    }
  );


  /* ================================================
     ② 推し
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.oshi,
    {
      x: 675,
      y: 137,
      width: 1120,
      height: 120,
      fontSize: 65,
      minFontSize: 28,
      align: "center"
    }
  );


  /* ================================================
     ③ 推し歴
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.history,
    {
      x: 420,
      y: 290,
      width: 350,
      height: 120,
      fontSize: 60,
      minFontSize: 24,
      align: "center"
    }
  );


  /* ================================================
     ④ 好きなペア
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.pair,
    {
      x: 1238,
      y: 290,
      width: 710,
      height: 120,
      fontSize: 60,
      minFontSize: 24,
      align: "center"
    }
  );


  /* ================================================
     ⑤ 好きなところ・きっかけ
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.reason,
    {
      x: 88,
      y: 494,
      width: 650,
      height: 380,
      fontSize: 45,
      minFontSize: 20,
      align: "left"
    }
  );


  /* ================================================
     ⑥ 好きな動画
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.video,
    {
      x: 890,
      y: 494,
      width: 1000,
      height: 165,
      fontSize: 45,
      minFontSize: 18,
      align: "left"
    }
  );


  /* ================================================
     ⑦ 好きなキャラ
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.character,
    {
      x: 890,
      y: 750,
      width: 1000,
      height: 123,
      fontSize: 50,
      minFontSize: 24,
      align: "left"
    }
  );


  /* ================================================
     ⑧ 好きなシリーズ
  ================================================ */

  drawAutoFitText(
    ctx,
    cardState.series,
    {
      x: 890,
      y: 963,
      width: 1000,
      height: 123,
      fontSize: 50,
      minFontSize: 24,
      align: "left"
    }
  );

}

  
function updateState(){

  cardState.creator =
    document.getElementById("creator").value;

  cardState.oshi =
    document.getElementById("oshi").value;

  cardState.history =
    document.getElementById("history").value;

  cardState.pair =
    document.getElementById("pair").value;

  cardState.reason =
    document.getElementById("reason").value;

  cardState.character =
    document.getElementById("character").value;

  cardState.series =
    document.getElementById("series").value;


  localStorage.setItem(
    "cardData",
    JSON.stringify(cardState)
  );


  drawCanvas();

}

function selectBg(num){
  cardState.bg = Number(num);

  // 🔥 追加（保存）
  localStorage.setItem("cardData", JSON.stringify(cardState));

  drawCanvas();
}

/* ================================================
   YouTube動画タイトル取得
================================================ */

let videoFetchToken = 0;
let videoFetchTimer = null;


function handleVideoUrlInput(){

  const input =
    document.getElementById("videoUrl");

  const status =
    document.getElementById("videoStatus");

  const url = input.value.trim();

  cardState.videoUrl = url;

  clearTimeout(videoFetchTimer);

  localStorage.setItem(
    "cardData",
    JSON.stringify(cardState)
  );

  if(!url){

    cardState.video = "";

    status.textContent =
      "YouTubeの動画URLを入力してください。";

    drawCanvas();

    return;
  }

  if(!isYouTubeUrl(url)){

    status.textContent =
      "YouTubeの動画URLを入力してください。";

    return;
  }

  status.textContent =
    "動画タイトルを取得しています...";

  const token = ++videoFetchToken;

  videoFetchTimer = setTimeout(() => {

    fetchYouTubeTitle(url, token);

  }, 500);

}


/* YouTube URL判定 */

function isYouTubeUrl(url){

  try{

    const parsed = new URL(url);

    const host = parsed.hostname.replace(/^www\./, "");

    return (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be"
    );

  }catch{

    return false;

  }

}


/* 動画タイトル取得 */

async function fetchYouTubeTitle(url, token){

  const status =
    document.getElementById("videoStatus");

  try{

    let data;

    // YouTube公式oEmbed API
    try{

      const response = await fetch(
        "https://www.youtube.com/oembed?url=" +
        encodeURIComponent(url) +
        "&format=json"
      );

      if(!response.ok){

        throw new Error("YouTube API error");

      }

      data = await response.json();

    }catch{

      // 取得できない場合の代替手段
      const response = await fetch(
        "https://noembed.com/embed?url=" +
        encodeURIComponent(url)
      );

      if(!response.ok){

        throw new Error("Title fetch error");

      }

      data = await response.json();

    }

    // 古いリクエストの結果なら無視
    if(token !== videoFetchToken) return;

    if(!data.title){

      throw new Error("Title not found");

    }

    cardState.video = data.title;

    cardState.videoUrl = url;

    localStorage.setItem(
      "cardData",
      JSON.stringify(cardState)
    );

    status.textContent =
      "取得完了：" + data.title;

    status.style.color = "#16803C";

    await drawCanvas();

  }catch(error){

    if(token !== videoFetchToken) return;

    status.textContent =
      "タイトルを取得できませんでした。URLを確認してください。";

    status.style.color = "#D00000";

  }

}

/* ================================================
   自動文字サイズ調整・改行対応
================================================ */

function drawAutoFitText(ctx, text, options){

  if(!text) return;

  const {
    x,
    y,
    width,
    height,
    fontSize = 45,
    minFontSize = 20,
    align = "left"
  } = options;


  // 文字単位で分割
  const segmenter =
    typeof Intl.Segmenter !== "undefined"
      ? new Intl.Segmenter("ja", {
          granularity: "grapheme"
        })
      : null;


  function splitChars(value){

    return segmenter
      ? Array.from(segmenter.segment(value), item => item.segment)
      : Array.from(value);

  }


  // 指定サイズで改行位置を計算
  function createLines(size){

    ctx.font =
      `bold ${size}px 'M PLUS Rounded 1c'`;

    const paragraphs = text.split(/\r\n|\r|\n/);

    const lines = [];


    paragraphs.forEach(paragraph => {

      let line = "";

      const chars = splitChars(paragraph);

      chars.forEach(char => {

        const testLine = line + char;

        const lineWidth =
          ctx.measureText(testLine).width;

        if(lineWidth > width && line){

          lines.push(line);

          line = char;

        }else{

          line = testLine;

        }

      });

      lines.push(line);

    });


    return lines;

  }


  // 文字サイズを調整
  let currentSize = fontSize;

  let lines = [];

  let lineHeight = 0;


  while(currentSize >= minFontSize){

    lines = createLines(currentSize);

    lineHeight = currentSize * 1.35;

    const totalHeight =
      lines.length * lineHeight;

    const maxLineWidth = Math.max(
      0,
      ...lines.map(line =>
        ctx.measureText(line).width
      )
    );


    if(
      totalHeight <= height &&
      maxLineWidth <= width
    ){

      break;

    }

    currentSize -= 1;

  }


  // 最小サイズでも収まらない場合は描画しない
  // （枠外へのはみ出しを防止）
  if(currentSize < minFontSize){

    currentSize = minFontSize;

    lines = createLines(currentSize);

    lineHeight = currentSize * 1.35;

  }


  ctx.font =
    `bold ${currentSize}px 'M PLUS Rounded 1c'`;

  ctx.textAlign = align;

  ctx.textBaseline = "middle";


  // 左寄せ・中央寄せ
  let drawX = x;

  if(align === "center"){

    drawX = x + width / 2;

  }else if(align === "right"){

    drawX = x + width;

  }


  // 上下中央配置
  const totalHeight =
    lines.length * lineHeight;

  const startY =
    y + (height - totalHeight) / 2;


  // 描画
  lines.forEach((line, index) => {

    const drawY =
      startY + index * lineHeight + lineHeight / 2;

    ctx.fillText(
      line,
      drawX,
      drawY
    );

  });


  // 元に戻す
  ctx.textBaseline = "alphabetic";

  ctx.textAlign = "left";

}

async function downloadCard(){

  // 🔥 描画完了を保証
  await drawCanvas();

  const canvas = document.getElementById("cardCanvas");

  canvas.toBlob(function(blob){

    // ❗ 失敗時の保険
    if(!blob){
      alert("保存に失敗しました");
      return;
    }

    const link = document.createElement("a");
    link.download = "ドズル社自己紹介カード.jpg"; // ← JPEGに変更

    const url = URL.createObjectURL(blob);
    link.href = url;

    link.click();

    // メモリ解放（地味に重要）
    URL.revokeObjectURL(url);

  }, "image/jpeg", 0.8); // ← JPEG＋画質指定
}

function shareCardToX(){

  const text =
    "#ドズル社自己紹介カード を作成しました！\n\n" +
    "https://dzl-database.github.io/#profile-maker\n" +
    "#ドズル社データベース";

  const url = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(text);

  window.open(url, "_blank");
}


/* =========================
   ドズル社 年表
========================= */

const HISTORY_CSV =
"https://docs.google.com/spreadsheets/d/e/2PACX-1vQxedYEVWEoSt0nOsPLScn4qxcYh9eWu2EVRVVBXRfhHzgeGpyoP2SZ0PmMuOJQGytZ623VH25rmlQ9/pub?gid=0&single=true&output=csv";

/* 色 */

const historyColors = {
  "ドズル社":"#222",
  "ドズル":"#C80000",
  "ぼんじゅうる":"#733C93",
  "おんりー":"#FCC700",
  "おらふくん":"#54C3F1",
  "おおはらMEN":"#EB6D9A"
};

/* 読み込み */

async function loadHistoryTimeline(){

  const container =
    document.getElementById("historyTimeline");

  try{

    const res = await fetch(HISTORY_CSV);
    const text = await res.text();

    const rows = text.trim().split("\n");

    /* ヘッダー除外 */
    rows.shift();

    let html = "";

    let currentYear = "";

    let yearButtons = "";

    rows.forEach(row=>{

      const cols = row.split(",");

      const date = cols[0] || "";
      const title = cols[1] || "";
      const first = cols[2] || "";
      const colorName = cols[3] || "";
      const category = cols[4] || "";
      const link = cols[5] || "";
      const linkTitle = cols[6] || "";

      const color =
        historyColors[colorName] || "#999";

      /* 年取得 */
      const year =
        date.split("/")[0];

      /* 年切り替え */
      if(year !== currentYear){

        currentYear = year;

        html += `
          <div
            class="history-year-heading"
            id="history-year-${year}">
            ${year}年
          </div>
        `;

        yearButtons += `
          <button class="history-year-btn"
            onclick="scrollToHistoryYear('${year}')">
            ${year}
          </button>
        `;
      }

      html += `

      <div class="history-item">

        <div class="history-dot"
          style="border-color:${color}">
        </div>

        <div class="history-card"
          style="border-left-color:${color}">

          <div class="history-meta-row">

            <div class="history-date">
              ${date}
            </div>

            ${
              category
              ? `
              <div class="history-category">
                <span class="material-symbols-outlined history-category-icon">
                  sell
                </span>

                ${category}
              </div>
              `
              : ``
            }

          </div>

          <div class="history-title-row">

            ${
              first === "初"
              ? `<div class="history-first">初</div>`
              : ``
            }

            <div class="history-title">
              ${title}
            </div>

          </div>

          ${
            link
            ? `
            <div class="history-link">
              <a href="${link}"
                 target="_blank">

                <span class="material-symbols-outlined history-link-icon">
                  open_in_new
                </span>

                ${linkTitle || "リンクを開く"}

              </a>
            </div>
            `
            : ``
          }

        </div>

      </div>

      `;

    });

    container.innerHTML = html;

    document.getElementById(
      "historyYearNav"
    ).innerHTML = yearButtons;

    setupHistoryFade();

  }catch(err){

    console.error(err);

    container.innerHTML = `
      <div class="no-event-message">
        年表を読み込めませんでした。
      </div>
    `;
  }

}

/* フェード表示 */

function setupHistoryFade(){

  const items =
    document.querySelectorAll(".history-item");

  const observer = new IntersectionObserver(entries=>{

    entries.forEach(entry=>{

      if(entry.isIntersecting){

        entry.target.classList.add("show");

      }

    });

  },{
    threshold:0.12
  });

  items.forEach(item=>{
    observer.observe(item);
  });

}

/* =========================
   年へスクロール
========================= */

function scrollToHistoryYear(year){

  const target =
    document.getElementById(
      `history-year-${year}`
    );

  if(target){

    /* ヘッダー分の余白 */
    const offset = 150;

    /* 要素位置取得 */
    const top =
      target.getBoundingClientRect().top
      + window.pageYOffset
      - offset;

    window.scrollTo({
      top: top,
      behavior:"smooth"
    });

  }

}

/* =========================
   一番上へスクロール
========================= */

function scrollHistoryTop(){

  const tab =
    document.getElementById("historyTab");

  if(tab){

    const top =
      tab.getBoundingClientRect().top
      + window.pageYOffset
      - 300;

    window.scrollTo({
      top: top,
      behavior:"smooth"
    });

  }

}

/* =========================
   ボタン表示制御
========================= */

window.addEventListener("scroll", ()=>{

  const btn =
    document.getElementById("historyTopBtn");

  const historyTab =
    document.getElementById("historyTab");

  if(!btn || !historyTab) return;

  /* Historyタブ開いてる？ */
  const isActive =
    historyTab.classList.contains("active");

  /* スクロール量 */
  const show =
    window.scrollY > 500;

  if(isActive && show){

    btn.classList.add("show");

  }else{

    btn.classList.remove("show");

  }

});
 
/* 起動 */
loadHistoryTimeline();

// ========================================
// ハッシュに応じたページ表示
// ========================================

function handleLocationHash() {

  const hash = location.hash.replace(/^#/, "");

  // ハッシュなし
  if (!hash) {
    showSection("home", false);
    return;
  }

  // イベント詳細
  if (hash.startsWith("event_")) {
    showEventDetail(hash);
    return;
  }

  // グッズ詳細
  if (hash.startsWith("goods_")) {
    showGoodsDetail(hash);
    return;
  }

  // ドズル社情報ページのタブ
  const aboutTabMap = {
    about: "aboutTab",
    portal: "portalTab",
    visual: "visualTab",
    channel: "channelTab",
    history: "historyTab"
  };

  const tabId = aboutTabMap[hash];

  if (tabId) {
    switchAboutTab(tabId, false);
    return;
  }

  // ツール固有ページ
  if (hash === "profile-maker") {
    switchToolPage("profile-maker", false);
    return;
  }

  // アイコンフレーム合成ツール
  if (hash === "icon-frame") {
    switchToolPage("icon-frame", false);
    return;
  }

  if (hash === "bingo-maker") {
    switchToolPage("bingo-maker", false);
    return;
  }

  // ツール一覧
  if (hash === "tool") {
    switchToolPage("list", false);
    return;
  }

  // 素材配布
  if (hash === "free-store") {
    showSection("free-store", false);
    return;
  }

  // それ以外は通常ページ
  showSection(hash, false);

}


// ========================================
// 初期表示
// ========================================

window.addEventListener("DOMContentLoaded", () => {
  handleLocationHash();
});


// ========================================
// ブラウザの戻る・進む
// ========================================

window.addEventListener("hashchange", () => {
  handleLocationHash();
});

// =========================
// テキストの改行処理
// =========================

function formatEventText(text){

  if(!text) return "";

  return String(text)

    // HTMLとして解釈される文字をエスケープ
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")

    // <br> を改行に変換
    .replace(/&lt;br\s*\/?&gt;/gi, "<br>")

    // セル内改行を <br> に変換
    .replace(/\r\n|\r|\n/g, "<br>");

}


// =========================
// 日付の正規化
// =========================

function normalizeEventDate(dateStr){

  if(!dateStr) return "";

  return String(dateStr)
    .trim()
    .replace(/\//g, "-");

}


// =========================
// 日本時間の日付フォーマット
// =========================

function formatJapaneseDate(dateStr){

  if(!dateStr) return "";

  const normalized =
    normalizeEventDate(dateStr);

  const date =
    new Date(normalized + "T00:00:00+09:00");

  if(isNaN(date.getTime())) return "";

  const week = [
    "日",
    "月",
    "火",
    "水",
    "木",
    "金",
    "土"
  ];

  return `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日(${week[date.getDay()]})`;

}

// =========================
// イベント期間表示
// =========================

function formatEventPeriod(event){

  const startDateRaw =
    normalizeEventDate(event.start_date);

  const endDateRaw =
    normalizeEventDate(event.end_date);

  const startDate =
    formatJapaneseDate(startDateRaw);

  const endDate =
    formatJapaneseDate(endDateRaw);

  const startTime = event.start_time?.trim();
  const endTime   = event.end_time?.trim();

  // 終了日なし（終了日未定・常設）
  if(!endDateRaw){

    if(startTime){

      return `${startDate} ${startTime}～`;

    }

    return `${startDate}～`;

  }

  // 同じ日
  if(startDateRaw === endDateRaw){

    if(startTime && endTime){

      return `${startDate} ${startTime}～${endTime}`;

    }

    if(startTime){

      return `${startDate} ${startTime}～`;

    }

    return startDate;

  }

  // 日付が違う

  let startText = startDate;
  let endText = endDate;

  if(startTime){

    startText += ` ${startTime}`;

  }

  if(endTime){

    endText += ` ${endTime}`;

  }

  return `${startText}～${endText}`;

}


// ========================================
// アイコンフレーム合成ツール
// ========================================

const iconFrameState = {
  frameImage: null,
  baseImage: null,

  frameSize: 100,
  baseSize: 100,
  baseRadius: 100,

  backgroundColor: "#FFFFFF"
};


// ========================================
// Canvas取得
// ========================================

function getIconFrameCanvas() {
  return document.getElementById("iconFrameCanvas");
}


// ========================================
// プレビュー描画
// ========================================

function drawIconFrame() {

  const canvas = getIconFrameCanvas();

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  const width = canvas.width;
  const height = canvas.height;

  ctx.clearRect(0, 0, width, height);


  // 背景色
  ctx.fillStyle = iconFrameState.backgroundColor;

  ctx.fillRect(0, 0, width, height);


  // アイコン画像
  if (iconFrameState.baseImage) {

    const size = width * iconFrameState.baseSize / 100;

    const x = (width - size) / 2;
    const y = (height - size) / 2;

    const radius = size * iconFrameState.baseRadius / 100 / 2;

    ctx.save();

    ctx.beginPath();

    ctx.roundRect(
      x,
      y,
      size,
      size,
      radius
    );

    ctx.clip();

    ctx.drawImage(
      iconFrameState.baseImage,
      x,
      y,
      size,
      size
    );

    ctx.restore();

  }


  // フレーム画像（必ず上に重ねる）
  if (iconFrameState.frameImage) {

    const size = width * iconFrameState.frameSize / 100;

    const x = (width - size) / 2;
    const y = (height - size) / 2;

    ctx.drawImage(
      iconFrameState.frameImage,
      x,
      y,
      size,
      size
    );

  }

}


// ========================================
// 画像読み込み
// ========================================

function loadIconFrameImage(file, type) {

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("画像ファイルを選択してください。");
    return;
  }

  const reader = new FileReader();

  reader.onload = function(event) {

    const image = new Image();

    image.onload = function() {

      if (type === "frame") {

        iconFrameState.frameImage = image;

        document.getElementById("iconFrameFileName").textContent =
          file.name;

      } else {

        iconFrameState.baseImage = image;

        document.getElementById("iconBaseFileName").textContent =
          file.name;

      }

      drawIconFrame();

    };

    image.onerror = function() {
      alert("画像を読み込めませんでした。");
    };

    image.src = event.target.result;

  };

  reader.onerror = function() {
    alert("画像ファイルを読み込めませんでした。");
  };

  reader.readAsDataURL(file);

}


// ========================================
// 初期化
// ========================================

function initializeIconFrameTool() {

  const frameInput =
    document.getElementById("iconFrameImageInput");

  const baseInput =
    document.getElementById("iconBaseImageInput");

  const frameSize =
    document.getElementById("iconFrameSize");

  const baseSize =
    document.getElementById("iconBaseSize");

  const frameSizeReset =
    document.getElementById("iconFrameSizeReset");


  if (!frameInput || frameInput.dataset.initialized) return;

  frameInput.dataset.initialized = "true";


  // ① フレーム画像
  frameInput.addEventListener("change", function() {

    loadIconFrameImage(this.files[0], "frame");

  });


  // ② アイコン画像
  baseInput.addEventListener("change", function() {

    loadIconFrameImage(this.files[0], "base");

  });


  // ③ フレームサイズ
  frameSize.addEventListener("input", function() {

    iconFrameState.frameSize = Number(this.value);

    document.getElementById("iconFrameSizeValue").textContent =
      this.value + "%";

    drawIconFrame();

  });


  // フレームサイズを100%に戻す
  frameSizeReset.addEventListener("click", function() {

    frameSize.value = 100;

    iconFrameState.frameSize = 100;

    document.getElementById("iconFrameSizeValue").textContent =
      "100%";

    drawIconFrame();

  });


  // ④ アイコンサイズ
  baseSize.addEventListener("input", function() {

    iconFrameState.baseSize = Number(this.value);

    document.getElementById("iconBaseSizeValue").textContent =
      this.value + "%";

    drawIconFrame();

  });


  // ⑤ 角丸
  document.querySelectorAll(
    'input[name="iconBaseRadius"]'
  ).forEach(radio => {

    radio.addEventListener("change", function() {

      iconFrameState.baseRadius = Number(this.value);

      drawIconFrame();

    });

  });


  // ⑥ 背景色
  document.querySelectorAll(".icon-frame-color").forEach(button => {

    button.addEventListener("click", function() {

      document.querySelectorAll(".icon-frame-color").forEach(btn => {
        btn.classList.remove("active");
      });

      this.classList.add("active");

      iconFrameState.backgroundColor =
        this.dataset.color;

      drawIconFrame();

    });

  });


  // ⑦ ダウンロード
  document.getElementById("iconFrameDownloadBtn")
    .addEventListener("click", downloadIconFrameImage);


  // ⑧ X投稿
  document.getElementById("iconFrameXButton")
    .addEventListener("click", postIconFrameToX);


  drawIconFrame();

}


// ========================================
// 合成画像ダウンロード
// ========================================

function downloadIconFrameImage() {

  if (!iconFrameState.frameImage || !iconFrameState.baseImage) {

    alert("フレーム画像とアイコン画像の両方を選択してください。");

    return;

  }

  const canvas = getIconFrameCanvas();

  canvas.toBlob(function(blob) {

    if (!blob) {
      alert("画像を作成できませんでした。");
      return;
    }

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "icon-frame.png";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

  }, "image/png");

}


// ========================================
// Xにポスト
// ========================================

function postIconFrameToX() {

  const text =
    "#ドズル社データベース でアイコンを合成しました！\n" +
    "https://dzl-database.github.io/#icon-frame";

  const url =
    "https://twitter.com/intent/tweet?text=" +
    encodeURIComponent(text);

  window.open(
    url,
    "_blank",
    "noopener,noreferrer"
  );

}


// ========================================
// ツールページを開いたときに初期化
// ========================================

document.addEventListener("DOMContentLoaded", function() {

  initializeIconFrameTool();

});

/* ================================================
   使い方ガイド：ページ内スクロール
================================================ */

function scrollGuideTo(targetId){

  const target =
    document.getElementById(targetId);

  if(!target){
    return;
  }

  const header =
    document.querySelector("header");

  const headerHeight =
    header
      ? header.offsetHeight
      : 0;

  const y =
    target.getBoundingClientRect().top +
    window.pageYOffset -
    headerHeight -
    90;

  window.scrollTo({

    top:y,
    behavior:"smooth"

  });

}

 
loadNews();
loadTodayContent();
loadAllLikes();
loadYouTubeStats();

