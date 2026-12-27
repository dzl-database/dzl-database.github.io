
/* ========================================
   ドズル社推し活ビンゴ
======================================== */


/* ========================================
   ① 基本設定
======================================== */

const BINGO_CONFIG = {

  // ======================================
  // CSV設定
  // ======================================

  // ★ここにGoogleスプレッドシートのCSV URLを入力
  csvURL: "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ7E34mSgZSspxL0vrWlAXO83MngYUCNnb4GIqoSEq9zgavqnmO8zScgGJZg7T944afw2BIviB07PwT/pub?gid=0&single=true&output=csv",


  // ======================================
  // 背景画像
  // ======================================

  backgroundImage: "images/bingo-bg.png",

  canvasWidth: 1080,
  canvasHeight: 1440,


  // ======================================
  // 抽選設定
  // ======================================

  totalQuestions: 24,

  // ピックアップ対象のお題の割合
  pickupRate: 0.70,


  // 難易度の目標数
  difficultyTargets: {
    "かんたん": 8,
    "ふつう": 8,
    "むずかしい": 8
  },


  // 対象メンバー
  members: [
    "ドズル",
    "ぼんじゅうる",
    "おんりー",
    "おらふくん",
    "おおはらMEN",
    "ネコおじ"
  ],


  // ======================================
  // 画像内テキスト配置設定
  //
  // x,y,w,h はピクセル単位
  // ======================================

  positions: {

    // 生成者名
    name: {
      x: 150,
      y: 175,
      w: 405,
      h: 78,

      fontSize: 34,
      minFontSize: 20,

      color: "#111111"
    },


    // ピックアップ名
    pickup: {
      x: 270,
      y: 1330,
      w: 270,
      h: 60,

      fontSize: 25,
      minFontSize: 17,

      color: "#111111"
    },


    // お題のマス
    cells: {

      // 左上のマスの位置
      startX: 70,
      startY: 320,

      // 1マスの大きさ
      width: 182,
      height: 182,

      // マス同士の間隔
      gapX: 8,
      gapY: 8,

      // 文字の余白
      padding: 13,

      // 文字サイズ
      fontSize: 25,
      minFontSize: 15,

      // 行間
      lineHeight: 1.35,

      color: "#111111"
    }

  },


  // ======================================
  // 選択済みマスの画像設定
  // ======================================

  selectedStyle: {

    // 背景色
    background: "rgba(217, 0, 0, 0.23)",

    // チェックマーク
    checkColor: "#d90000",

    checkSize: 30,

    // 右上からの距離
    checkMargin: 12

  }

};



/* ========================================
   ② 内部データ
======================================== */

let bingoQuestions = [];

let bingoSelected = [];

let bingoImage = null;

let bingoGenerated = false;

let bingoGenerating = false;


/* ========================================
   ②-2 ローカルストレージ
======================================== */

// 保存に使用するキー
const BINGO_STORAGE_KEY = "dozleBingoHistory";


// ======================================
// 履歴を保存
// ======================================

function saveBingoHistory() {

  const name =
    document.getElementById("bingoUserName").value;

  const pickupInput =
    document.querySelector(
      'input[name="bingoPickup"]:checked'
    );

  const pickup = pickupInput
    ? pickupInput.value
    : "なし";


  const history = {

    // 保存日時
    savedAt: new Date().toISOString(),

    // 生成者名
    name,

    // ピックアップ選択
    pickup,

    // ビンゴ生成済みかどうか
    generated: bingoGenerated,

    // 抽選されたお題
    questions: bingoQuestions,

    // 各マスの選択状態
    selected: bingoSelected

  };


  try {

    localStorage.setItem(
      BINGO_STORAGE_KEY,
      JSON.stringify(history)
    );

  } catch (error) {

    console.error(
      "ビンゴ履歴の保存に失敗しました。",
      error
    );

  }

}



// ======================================
// 履歴を読み込む
// ======================================

async function restoreBingoHistory() {

  let history;


  try {

    const saved =
      localStorage.getItem(BINGO_STORAGE_KEY);

    if (!saved) return;

    history = JSON.parse(saved);

  } catch (error) {

    console.error(
      "ビンゴ履歴の読み込みに失敗しました。",
      error
    );

    return;

  }


  // ======================================
  // 入力内容を復元
  // ======================================

  document.getElementById(
    "bingoUserName"
  ).value = history.name || "";


  const pickupInput =
    document.querySelector(
      `input[name="bingoPickup"][value="${CSS.escape(history.pickup || "なし")}"]`
    );

  if (pickupInput) {
    pickupInput.checked = true;
  }


  // ======================================
  // 生成前の状態ならここで終了
  // ======================================

  if (!history.generated) {

    bingoGenerated = false;

    bingoQuestions = [];

    bingoSelected = [];

    return;

  }


  // ======================================
  // 保存データの確認
  // ======================================

  if (
    !Array.isArray(history.questions) ||
    history.questions.length !== 24 ||
    !Array.isArray(history.selected) ||
    history.selected.length !== 25
  ) {

    console.warn(
      "保存されたビンゴデータが正しくありません。"
    );

    return;

  }


  // ======================================
  // ビンゴデータを復元
  // ======================================

  bingoQuestions = history.questions;

  bingoSelected = history.selected;

  bingoGenerated = true;


  try {

    // 背景画像
    await loadBingoBackground();

    // フォント
    await document.fonts.ready;

    // カード描画
    renderBingoCard();

    // クリック用グリッド
    createBingoClickGrid();

    // ビンゴ数更新
    updateBingoCount();


    // ビンゴ結果を表示
    document
      .getElementById("bingoResult")
      .classList.add("is-visible");


    // 生成ボタンの表示を変更
    document.getElementById(
      "bingoGenerateBtn"
    ).innerHTML =
      '<span class="material-symbols-outlined">casino</span>もう一度生成';


    // 状態表示
    document.getElementById(
      "bingoStatus"
    ).textContent =
      "前回のビンゴカードを復元しました！";


  } catch (error) {

    console.error(
      "ビンゴカードの復元に失敗しました。",
      error
    );

    document.getElementById(
      "bingoStatus"
    ).textContent =
      "前回のビンゴカードを復元できませんでした。";

  }

}


/* ========================================
   ③ CSV読み込み
======================================== */

async function loadBingoCSV() {

  const url = BINGO_CONFIG.csvURL;

  if (
    !url ||
    url.includes("ここにCSVのURL")
  ) {
    throw new Error(
      "CSVのURLが設定されていません。"
    );
  }


  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      "CSVの読み込みに失敗しました。"
    );
  }


  const text = await response.text();

  const rows = parseBingoCSV(text);


  if (rows.length < 2) {
    throw new Error(
      "CSVにお題が登録されていません。"
    );
  }


  const headers = rows[0].map(header =>
    header.trim().replace(/^\uFEFF/, "")
  );


  const indexes = {

    question: headers.indexOf("お題"),

    pickup: headers.indexOf("対象ピックアップ"),

    member: headers.indexOf("メンバー"),

    difficulty: headers.indexOf("難易度"),

    duplicate: headers.indexOf("重複回避")

  };


  if (indexes.question === -1) {
    throw new Error(
      "CSVに「お題」列がありません。"
    );
  }


  const questions = [];


  rows.slice(1).forEach((row, index) => {

    const question = (row[indexes.question] || "").trim();

    if (!question) return;


    const pickup =
      indexes.pickup >= 0
        ? (row[indexes.pickup] || "").trim()
        : "";


    const member =
      indexes.member >= 0
        ? (row[indexes.member] || "").trim()
        : "";


    const difficulty =
      indexes.difficulty >= 0
        ? (row[indexes.difficulty] || "").trim()
        : "";


    const duplicate =
      indexes.duplicate >= 0
        ? (row[indexes.duplicate] || "").trim()
        : "";


    questions.push({

      id: index,

      question,

      // 複数カテゴリに対応
      pickup: pickup
        ? pickup.split(/[｜|]/).map(v => v.trim()).filter(Boolean)
        : [],

      member,

      difficulty,

      duplicate

    });

  });


  return questions;

}



/* ========================================
   ④ CSVパーサー
======================================== */

function parseBingoCSV(text) {

  const rows = [];

  let row = [];

  let value = "";

  let inQuotes = false;


  for (let i = 0; i < text.length; i++) {

    const char = text[i];

    const next = text[i + 1];


    if (char === '"') {

      if (inQuotes && next === '"') {

        value += '"';
        i++;

      } else {

        inQuotes = !inQuotes;

      }

    }

    else if (char === "," && !inQuotes) {

      row.push(value);
      value = "";

    }

    else if (
      (char === "\n" || char === "\r") &&
      !inQuotes
    ) {

      if (char === "\r" && next === "\n") {
        i++;
      }

      row.push(value);

      if (row.some(v => v.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      value = "";

    }

    else {

      value += char;

    }

  }


  row.push(value);

  if (row.some(v => v.trim() !== "")) {
    rows.push(row);
  }


  return rows;

}



/* ========================================
   ⑤ 抽選処理
======================================== */

function generateBingoQuestions(allQuestions, pickup) {

  const TOTAL = BINGO_CONFIG.totalQuestions;


  // 抽選済みお題
  const selected = [];


  // 使用済み重複番号
  const usedDuplicate = new Set();


  // 難易度別の抽選数
  const difficultyCount = {

    "かんたん": 0,
    "ふつう": 0,
    "むずかしい": 0

  };


  // メンバー別の抽選数
  const memberCount = {};

  BINGO_CONFIG.members.forEach(member => {
    memberCount[member] = 0;
  });


  // ピックアップ対象とその他に分類
  const isPickupQuestion = question => {

    return question.pickup.includes(pickup);

  };


  let pickupPool = [];

  let otherPool = [];


  allQuestions.forEach(question => {

    if (
      pickup !== "なし" &&
      isPickupQuestion(question)
    ) {

      pickupPool.push(question);

    } else {

      otherPool.push(question);

    }

  });


  // なしの場合は完全ランダム
  if (pickup === "なし") {

    pickupPool = allQuestions.slice();
    otherPool = [];

  }


  // ======================================
  // 重複回避チェック
  // ======================================

  function canSelect(question) {

    if (selected.some(q => q.id === question.id)) {
      return false;
    }


    if (
      question.duplicate &&
      usedDuplicate.has(question.duplicate)
    ) {
      return false;
    }


    return true;

  }



  // ======================================
  // お題を1つ選択
  // ======================================

  function selectOne(pool) {

    const candidates = pool.filter(canSelect);

    if (!candidates.length) return false;


    // 難易度・メンバーの偏りを抑える
    const weightedCandidates = candidates.map(question => {

      let weight = 1;


      // ----------------------------------
      // 難易度バランス
      // ----------------------------------

      const difficulty = question.difficulty;

      const target =
        BINGO_CONFIG.difficultyTargets[difficulty] || 0;

      const current =
        difficultyCount[difficulty] || 0;


      if (target > 0) {

        weight *= Math.max(
          0.15,
          (target - current + 1) / target
        );

      }


      // ----------------------------------
      // メンバーバランス
      // ----------------------------------

      if (
        question.member &&
        BINGO_CONFIG.members.includes(question.member)
      ) {

        const count = memberCount[question.member] || 0;

        weight *= 1 / (1 + count * 1.5);

      }


      return {

        question,

        weight

      };

    });


    // 重み付き抽選
    const totalWeight = weightedCandidates.reduce(
      (sum, item) => sum + item.weight,
      0
    );


    let random = Math.random() * totalWeight;

    let chosen = weightedCandidates[0].question;


    for (const item of weightedCandidates) {

      random -= item.weight;

      if (random <= 0) {

        chosen = item.question;
        break;

      }

    }


    // 抽選確定
    selected.push(chosen);


    if (chosen.duplicate) {
      usedDuplicate.add(chosen.duplicate);
    }


    if (chosen.difficulty in difficultyCount) {
      difficultyCount[chosen.difficulty]++;
    }


    if (chosen.member in memberCount) {
      memberCount[chosen.member]++;
    }


    return true;

  }



  // ======================================
  // ピックアップの割合を調整
  // ======================================

  let pickupTarget = 0;


  if (pickup === "なし") {

    pickupTarget = TOTAL;

  } else {

    pickupTarget = Math.round(
      TOTAL * BINGO_CONFIG.pickupRate
    );

  }


  // ピックアップ対象を優先的に抽選
  while (
    selected.length < pickupTarget &&
    selectOne(pickupPool)
  ) {}


  // その他のお題を抽選
  while (
    selected.length < TOTAL &&
    selectOne(otherPool)
  ) {}


  // 片方の候補が不足した場合は全体から補充
  while (
    selected.length < TOTAL &&
    selectOne(allQuestions)
  ) {}


  // 24個集まらなかった場合
  if (selected.length < TOTAL) {

    throw new Error(
      "お題が24個ありません。CSVのお題を増やしてください。"
    );

  }


  // 配置順もランダムにする
  return shuffleArray(selected);

}



/* ========================================
   ⑥ 配列シャッフル
======================================== */

function shuffleArray(array) {

  const result = array.slice();


  for (let i = result.length - 1; i > 0; i--) {

    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];

  }


  return result;

}



/* ========================================
   ⑦ ビンゴ生成
======================================== */

async function createBingo() {

  if (bingoGenerating) return;

  bingoGenerating = true;


  const generateBtn =
    document.getElementById("bingoGenerateBtn");

  const status =
    document.getElementById("bingoStatus");


  generateBtn.disabled = true;

  status.textContent = "お題を読み込んでいます...";


  try {

    // CSV読み込み
    const allQuestions = await loadBingoCSV();


    // 選択ピックアップ
    const pickup =
      document.querySelector(
        'input[name="bingoPickup"]:checked'
      ).value;


    // 抽選
    bingoQuestions = generateBingoQuestions(
      allQuestions,
      pickup
    );


    // 初期状態
    bingoSelected = new Array(25).fill(false);


    // 中央はFREE扱い
    bingoSelected[12] = true;


    // 背景画像読み込み
    await loadBingoBackground();


    // フォント読み込み
    await document.fonts.ready;


    // カード描画
    renderBingoCard();


    // クリックボタン生成
    createBingoClickGrid();


    // ビンゴ数更新
    updateBingoCount();


    // ビンゴ結果を表示
    document
      .getElementById("bingoResult")
      .classList.add("is-visible");


    // ボタン表示変更
    generateBtn.innerHTML =
      '<span class="material-symbols-outlined">casino</span>もう一度生成';


    status.textContent = "ビンゴカードを生成しました！";


    bingoGenerated = true;

    // 履歴を保存
    saveBingoHistory();


  } catch (error) {

    console.error(error);

    status.textContent = error.message || "エラーが発生しました。";

  } finally {

    generateBtn.disabled = false;

    bingoGenerating = false;

  }

}



/* ========================================
   ⑧ 背景画像読み込み
======================================== */

function loadBingoBackground() {

  return new Promise((resolve, reject) => {

    const img = new Image();


    img.onload = () => {

      bingoImage = img;

      resolve();

    };


    img.onerror = () => {

      reject(
        new Error(
          "背景画像が読み込めません。images/bingo-bg.png を確認してください。"
        )
      );

    };


    img.src = BINGO_CONFIG.backgroundImage;

  });

}



/* ========================================
   ⑨ Canvas描画
======================================== */

function renderBingoCard() {

  const canvasIds = [
    "bingoCanvas",
    "bingoModalCanvas"
  ];


  canvasIds.forEach(canvasId => {

    const canvas =
      document.getElementById(canvasId);

    if (!canvas) return;


    const ctx = canvas.getContext("2d");


    const width = BINGO_CONFIG.canvasWidth;

    const height = BINGO_CONFIG.canvasHeight;


    canvas.width = width;

    canvas.height = height;


    // 背景画像
    ctx.drawImage(
      bingoImage,
      0,
      0,
      width,
      height
    );


    // フォント
    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillStyle = "#111";

    ctx.font = "bold 30px 'LINE Seed JP', sans-serif";


    // ======================================
    // 生成者名
    // ======================================

    const name =
      document.getElementById("bingoUserName").value.trim();


    if (name) {

      drawBingoText(
        ctx,
        name,
        BINGO_CONFIG.positions.name
      );

    }


    // ======================================
    // ピックアップ名
    // ======================================

    const pickup =
      document.querySelector(
        'input[name="bingoPickup"]:checked'
      ).value;


    const pickupText =
      pickup === "なし"
        ? "完全ランダム"
        : pickup;


    drawBingoText(
      ctx,
      pickupText,
      BINGO_CONFIG.positions.pickup
    );


    // ======================================
    // お題
    // ======================================

    let questionIndex = 0;


    for (let i = 0; i < 25; i++) {

      // 中央は固定
      if (i === 12) continue;


      const question = bingoQuestions[questionIndex];

      questionIndex++;


      const row = Math.floor(i / 5);

      const col = i % 5;


      const config = BINGO_CONFIG.positions.cells;


      const x =
        config.startX +
        col * (config.width + config.gapX);


      const y =
        config.startY +
        row * (config.height + config.gapY);


      // 選択済み背景
      if (bingoSelected[i]) {

        ctx.fillStyle =
          BINGO_CONFIG.selectedStyle.background;

        ctx.fillRect(
          x,
          y,
          config.width,
          config.height
        );

      }


      // お題文字
      drawBingoText(
        ctx,
        question.question,
        {

          x: x + config.padding,

          y: y + config.padding,

          w: config.width - config.padding * 2,

          h: config.height - config.padding * 2,

          fontSize: config.fontSize,

          minFontSize: config.minFontSize,

          color: config.color,

          lineHeight: config.lineHeight

        }

      );


      // チェックマーク
      if (bingoSelected[i]) {

        drawBingoCheck(ctx, x, y, config);

      }

    }

  });

}



/* ========================================
   ⑩ テキスト描画
======================================== */

function drawBingoText(ctx, text, config) {

  const x = config.x;
  const y = config.y;
  const w = config.w;
  const h = config.h;

  let fontSize = config.fontSize || 25;

  const minFontSize = config.minFontSize || 14;

  const fontFamily =
    "'LINE Seed JP', sans-serif";


  // ======================================
  // 文字列を折り返す
  // ======================================

  function wrapText(size) {

    ctx.font = `bold ${size}px ${fontFamily}`;

    const result = [];


    // 明示的な改行にも対応
    const paragraphs = String(text ?? "")
      .split(/\r\n|\r|\n/);


    paragraphs.forEach(paragraph => {

      // 英数字の連続はまとめて扱い、
      // 日本語は1文字ずつ扱う
      const tokens = paragraph.match(
        /[A-Za-z0-9]+(?:[._-][A-Za-z0-9]+)*|[\s\S]/gu
      ) || [];


      let line = "";


      tokens.forEach(token => {

        // 空白だけの行頭は避ける
        if (!line && /^\s+$/.test(token)) {
          return;
        }


        // 単語が幅を超える場合は文字単位に分割
        const pieces =
          ctx.measureText(token).width > w
            ? Array.from(token)
            : [token];


        pieces.forEach(piece => {

          const testLine = line + piece;


          // そのまま追加できる場合
          if (
            !line ||
            ctx.measureText(testLine).width <= w
          ) {

            line = testLine;

          }

          // 収まらない場合は次の行へ
          else {

            result.push(line.trimEnd());

            line = piece.trimStart();

          }

        });

      });


      if (line) {
        result.push(line.trimEnd());
      }

    });


    // ======================================
    // 短すぎる行を調整
    // ======================================

    for (let i = 1; i < result.length; i++) {

      let currentChars =
        Array.from(result[i]);


      // 1〜2文字だけの行を調整
      while (
        currentChars.length <= 2 &&
        Array.from(result[i - 1]).length >= 4 &&
        !/^[A-Za-z0-9]/.test(result[i])
      ) {

        const previousChars =
          Array.from(result[i - 1]);


        const movedChar = previousChars.pop();

        const newLine =
          movedChar + result[i];


        // 幅に収まる場合だけ移動
        if (
          ctx.measureText(newLine).width <= w
        ) {

          result[i - 1] = previousChars.join("");

          result[i] = newLine;

          currentChars = Array.from(result[i]);

        } else {

          break;

        }

      }

    }


    // ======================================
    // 行頭に句読点が来ないように調整
    // ======================================

    const forbiddenStart =
      /^[、。，．！？：；）」』】〕〉》]/u;


    for (let i = 1; i < result.length; i++) {

      if (forbiddenStart.test(result[i])) {

        const firstChar =
          Array.from(result[i])[0];

        const newPreviousLine =
          result[i - 1] + firstChar;


        if (
          ctx.measureText(newPreviousLine).width <= w
        ) {

          result[i - 1] = newPreviousLine;

          result[i] =
            Array.from(result[i]).slice(1).join("");

        }

      }

    }


    return result;

  }



  // ======================================
  // 文字サイズを自動調整
  // ======================================

  let lines = [];

  while (fontSize >= minFontSize) {

    lines = wrapText(fontSize);


    const lineHeight =
      fontSize * (config.lineHeight || 1.35);


    if (lines.length * lineHeight <= h) {
      break;
    }


    fontSize--;

  }



  // ======================================
  // 描画
  // ======================================

  ctx.font = `bold ${fontSize}px ${fontFamily}`;

  ctx.fillStyle = config.color || "#111";

  ctx.textAlign = "center";

  ctx.textBaseline = "middle";


  const lineHeight = Math.min(
    fontSize * (config.lineHeight || 1.35),
    h / Math.max(lines.length, 1)
  );


  const totalHeight =
    lines.length * lineHeight;


  const startY =
    y + (h - totalHeight) / 2 + lineHeight / 2;


  lines.forEach((line, index) => {

    ctx.fillText(
      line,
      x + w / 2,
      startY + index * lineHeight,
      w
    );

  });

}



/* ========================================
   ⑪ チェックマーク描画
======================================== */

function drawBingoCheck(ctx, x, y, config) {

  const style = BINGO_CONFIG.selectedStyle;


  const size = style.checkSize;

  const margin = style.checkMargin;


  const centerX =
    x + config.width - margin - size / 2;


  const centerY =
    y + margin + size / 2;


  ctx.beginPath();

  ctx.arc(
    centerX,
    centerY,
    size / 2,
    0,
    Math.PI * 2
  );


  ctx.fillStyle = style.checkColor;

  ctx.fill();


  ctx.fillStyle = "#fff";

  ctx.font = `bold ${size * 0.65}px Arial`;

  ctx.textAlign = "center";

  ctx.textBaseline = "middle";


  ctx.fillText(
    "✓",
    centerX,
    centerY
  );

}



/* ========================================
   ⑫ クリック用グリッド生成
======================================== */

function createBingoClickGrid() {

  const grid =
    document.getElementById("bingoClickGrid");


  grid.innerHTML = "";


  for (let i = 0; i < 25; i++) {

    const button = document.createElement("button");

    button.type = "button";

    button.className = "bingo-cell-button";


    // 中央のFREEマス
    if (i === 12) {

      button.classList.add("free-cell");

      button.setAttribute(
        "aria-label",
        "ドズル社を推している！"
      );

      grid.appendChild(button);

      continue;

    }


    const questionIndex =
      i < 12 ? i : i - 1;


    const question =
      bingoQuestions[questionIndex];


    button.setAttribute(
      "aria-label",
      question.question
    );


    button.addEventListener("click", () => {

      toggleBingoCell(i);

    });


    grid.appendChild(button);

  }


  updateBingoGrid();

}



/* ========================================
   ⑬ マス選択切り替え
======================================== */

function toggleBingoCell(index) {

  if (!bingoGenerated) return;

  if (index === 12) return;


  // 変更前のビンゴ数
  const previousCount =
    calculateBingoCount();


  // 選択状態を切り替え
  bingoSelected[index] = !bingoSelected[index];


  // 履歴を保存
  saveBingoHistory();


  // 表示更新
  updateBingoGrid();

  updateBingoCount();

  renderBingoCard();


  // 変更後のビンゴ数
  const newCount =
    calculateBingoCount();


  // ビンゴ数が増えた場合
  if (newCount > previousCount) {

    showBingoAchievement(newCount);

  }

}



/* ========================================
   ⑭ グリッド表示更新
======================================== */

function updateBingoGrid() {

  const buttons =
    document.querySelectorAll(
      "#bingoClickGrid .bingo-cell-button"
    );


  buttons.forEach((button, index) => {

    if (bingoSelected[index]) {

      button.classList.add("selected");

    } else {

      button.classList.remove("selected");

    }

  });

}



/* ========================================
   ⑮ ビンゴ判定
======================================== */

function calculateBingoCount() {

  const lines = [];


  // 横5列
  for (let row = 0; row < 5; row++) {

    const line = [];

    for (let col = 0; col < 5; col++) {

      line.push(row * 5 + col);

    }

    lines.push(line);

  }


  // 縦5列
  for (let col = 0; col < 5; col++) {

    const line = [];

    for (let row = 0; row < 5; row++) {

      line.push(row * 5 + col);

    }

    lines.push(line);

  }


  // 斜め2列
  lines.push([
    0, 6, 12, 18, 24
  ]);


  lines.push([
    4, 8, 12, 16, 20
  ]);


  // 達成ライン数
  let count = 0;


  lines.forEach(line => {

    if (
      line.every(index => bingoSelected[index])
    ) {

      count++;

    }

  });


  return count;

}



/* ========================================
   ⑯ ビンゴ数表示更新
======================================== */

function updateBingoCount() {

  const count = calculateBingoCount();


  // モーダル内の数字
  document.getElementById(
    "bingoCount"
  ).textContent = count;


  // メイン画面の簡易表示
  document.getElementById(
    "bingoCountCompact"
  ).textContent = count;


  const message =
    document.getElementById("bingoCountMessage");


  if (count === 0) {

    message.textContent =
      "当てはまるお題を選んでみよう！";

  }

  else if (count < 3) {

    message.textContent =
      "ビンゴ達成！他のマスもチェックしてみよう！";

  }

  else if (count < 6) {

    message.textContent =
      "どんどん埋まってきた！埋め終わったら画像を保存しよう！";

  }

  else if (count < 12) {

    message.textContent =
      "かなりのビンゴ数！Xで結果をシェアしてみよう！";

  }

  else {

    message.textContent =
      "PERFECT！全ライン達成！！";

  }


  // ダウンロードボタンの切り替え
  const downloadText =
    document.getElementById("bingoDownloadText");


  const hasSelection =
    bingoSelected.some(
      (value, index) => index !== 12 && value
    );


  if (hasSelection) {

    downloadText.textContent =
      "印をつけたカードをダウンロード";

  } else {

    downloadText.textContent =
      "ビンゴカードをダウンロード";

  }

}


/* ========================================
   ⑯-2 ビンゴ達成演出
======================================== */

let bingoAchievementTimer = null;


function showBingoAchievement(count) {

  const achievement =
    document.getElementById("bingoAchievement");


  // 前回のタイマーを解除
  clearTimeout(bingoAchievementTimer);


  // 最大ビンゴ数
  const isPerfect = count === 12;


  // 表示内容
  if (isPerfect) {

    achievement.innerHTML = `
      <div class="bingo-achievement-inner perfect">

        <div class="bingo-achievement-sub">
          ✦ PERFECT ✦
        </div>

        <div class="bingo-achievement-main">
          12ビンゴ達成！
        </div>

        <div class="bingo-achievement-message">
          全ラインコンプリート！！
        </div>

      </div>
    `;

  } else {

    achievement.innerHTML = `
      <div class="bingo-achievement-inner">

        <div class="bingo-achievement-sub">
          ✦ CONGRATULATIONS ✦
        </div>

        <div class="bingo-achievement-main">
          ${count}ビンゴ達成！
        </div>

      </div>
    `;

  }


  // アニメーションをリセット
  achievement.classList.remove("show");

  achievement.classList.toggle(
    "perfect",
    isPerfect
  );


  // 再描画してアニメーションを再実行
  void achievement.offsetWidth;


  achievement.classList.add("show");


  // 一定時間後に消す
  bingoAchievementTimer = setTimeout(() => {

    achievement.classList.remove("show");

  }, isPerfect ? 2600 : 1900);

}



/* ========================================
   ⑰ 画像ダウンロード
======================================== */

function downloadBingoCard() {

  const canvas =
    document.getElementById("bingoCanvas");


  const link = document.createElement("a");


  // ファイル名を固定
  link.download = "ドズル社データベース.png";


  link.href = canvas.toDataURL("image/png");

  link.click();

}



/* ========================================
⑱ X投稿
======================================== */

function postBingoToX() {

// ビンゴ達成数
const count = calculateBingoCount();

// 中央のFREEマス以外に選択済みのお題があるか
const hasSelection =
bingoSelected.some(
(value, index) => index !== 12 && value
);

// 投稿文
let text = "";

// ======================================
// ① お題を一つも選択していない場合
// ======================================

if (!hasSelection) {

text =
  "#ドズル社推し活ビンゴ を生成しました！\n" +
  "このお題に一緒に挑戦してみませんか？\n\n" +
  "https://dzl-database.github.io/#bingo-maker\n" +
  "#ドズル社データベース";

}

// ======================================
// ② お題を選択したがビンゴしていない場合
// ======================================

else if (count === 0) {

text =
  "#ドズル社推し活ビンゴ に挑戦しました！\n" +
  "あなたもぜひ挑戦してみてください！\n\n" +
  "https://dzl-database.github.io/#bingo-maker\n" +
  "#ドズル社データベース";

}

// ======================================
// ③ 1ライン以上達成した場合
// ======================================

else {

text =
  "#ドズル社推し活ビンゴ に挑戦しました！\n" +
  count + "ラインのビンゴを達成！\n\n" +
  "https://dzl-database.github.io/#bingo-maker\n" +
  "#ドズル社データベース";

}

// ======================================
// X投稿画面を開く
// ======================================

const url =
"https://twitter.com/intent/tweet?text=" +
encodeURIComponent(text);

window.open(
url,
"_blank",
"noopener,noreferrer"
);

}


/* ========================================
   ⑲ モーダル操作
======================================== */

// モーダルを開く
function openBingoModal() {

  if (!bingoGenerated) return;


  const modal =
    document.getElementById("bingoModal");


  modal.classList.add("is-open");

  modal.setAttribute("aria-hidden", "false");


  document.body.classList.add("bingo-modal-open");

}


// モーダルを閉じる
function closeBingoModal() {

  const modal =
    document.getElementById("bingoModal");


  modal.classList.remove("is-open");

  modal.setAttribute("aria-hidden", "true");


  document.body.classList.remove("bingo-modal-open");

}



/* ========================================
   ⑳ イベント登録
======================================== */

document.addEventListener("DOMContentLoaded", () => {


  // ビンゴ生成
  document
    .getElementById("bingoGenerateBtn")
    .addEventListener("click", createBingo);


  // 画像ダウンロード
  document
    .getElementById("bingoDownloadBtn")
    .addEventListener("click", downloadBingoCard);


  // X投稿
  document
    .getElementById("bingoXBtn")
    .addEventListener("click", postBingoToX);

  // プレビュークリックでモーダルを開く
  document
    .getElementById("bingoPreviewOpen")
    .addEventListener("click", openBingoModal);


  // 閉じるボタン
  document
    .getElementById("bingoModalClose")
    .addEventListener("click", closeBingoModal);


  // 背景部分をクリックして閉じる
  document
    .getElementById("bingoModal")
    .addEventListener("click", event => {

      if (event.target.id === "bingoModal") {

        closeBingoModal();

      }

    });


  // Escapeキーで閉じる
  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

      closeBingoModal();

    }

  });

  // ======================================
  // 入力内容の変更を保存
  // ======================================

  // 生成者名
  document
    .getElementById("bingoUserName")
    .addEventListener("input", saveBingoHistory);


  // ピックアップ選択
  document
    .querySelectorAll('input[name="bingoPickup"]')
    .forEach(input => {

      input.addEventListener(
        "change",
        saveBingoHistory
      );

    });


  // ======================================
  // 前回の履歴を復元
  // ======================================

  restoreBingoHistory();


});

