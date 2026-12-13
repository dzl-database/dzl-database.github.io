// グッズページ専用のJavaScript

let goodsData = [];

fetch(goodsURL)
.then(res=>res.text())
.then(text=>{

  goodsData = parseCSV(text);

  renderGoodsList(goodsData);

  const hash = location.hash.replace("#","");

  if(hash.startsWith("goods_")){

    showGoodsDetail(hash);

  }

});

function formatGoodsPeriod(
  startDate,
  startTime,
  endDate,
  endTime
){

  // 日付形式を統一
  startDate = normalizeEventDate(startDate);
  endDate = normalizeEventDate(endDate);

  const start =
    formatJapaneseDate(startDate);

  const end =
    formatJapaneseDate(endDate);

  startTime = startTime?.trim();
  endTime = endTime?.trim();

  // 終了日なし
  if(!endDate){

    if(startTime){

      return `${start} ${startTime}～`;

    }

    return `${start}～`;

  }

  // 同日
  if(startDate === endDate){

    if(startTime && endTime){

      return `${start} ${startTime}～${endTime}`;

    }

    if(startTime){

      return `${start} ${startTime}～`;

    }

    return start;

  }

  let s = start;
  let e = end;

  if(startTime){

    s += ` ${startTime}`;

  }

  if(endTime){

    e += ` ${endTime}`;

  }

  return `${s}～${e}`;

}

function renderGoodsList(goods){

  const now = [];
  const future = [];
  const past = [];

  const today = new Date();

  goods.forEach(item=>{

    // 一覧に表示しない
    if(item.status === "非表示"){

      return;

    }

    // 日付形式を統一
    const onsiteStart =
      item.onsite_start_date
        ? new Date(
            normalizeEventDate(item.onsite_start_date)
            + "T00:00:00+09:00"
          )
        : null;

    const onsiteEnd =
      item.onsite_end_date
        ? new Date(
            normalizeEventDate(item.onsite_end_date)
            + "T23:59:59+09:00"
          )
        : null;

    const onlineStart =
      item.online_start_date
        ? new Date(
            normalizeEventDate(item.online_start_date)
            + "T00:00:00+09:00"
          )
        : null;

    const onlineEnd =
      item.online_end_date
        ? new Date(
            normalizeEventDate(item.online_end_date)
            + "T23:59:59+09:00"
          )
        : null;


    // 強制的に販売終了へ
    if(item.status === "終了"){

      item.sortDate =
        [onsiteStart, onlineStart]
          .filter(Boolean)
          .sort((a,b)=>b-a)[0];

      past.push(item);

      return;

    }


    const latestStart =
      [onsiteStart, onlineStart]
        .filter(Boolean)
        .sort((a,b)=>b-a)[0];


    // 現地販売中
    const onsiteNow =
      onsiteStart &&
      onsiteStart <= today &&
      (!onsiteEnd || onsiteEnd >= today);


    // 通販販売中
    const onlineNow =
      onlineStart &&
      onlineStart <= today &&
      (!onlineEnd || onlineEnd >= today);


    // どちらか販売中
    if(onsiteNow || onlineNow){

      item.sortDate = latestStart;

      now.push(item);
      return;

    }


    // まだどちらも始まっていない
    item.sortDate = latestStart;

    if(latestStart && latestStart > today){

      future.push(item);

    }else{

      past.push(item);

    }

  });


  // 日付順に並び替え
  now.sort((a,b)=>b.sortDate-a.sortDate);
  future.sort((a,b)=>b.sortDate-a.sortDate);
  past.sort((a,b)=>b.sortDate-a.sortDate);


  document.getElementById("goodsNowList").innerHTML =
    now.length
      ? now.map(createGoodsCard).join("")
      : `<div class="no-event-message">
          該当するグッズがありません
        </div>`;

  document.getElementById("goodsFutureList").innerHTML =
    future.length
      ? future.map(createGoodsCard).join("")
      : `<div class="no-event-message">
          該当するグッズがありません
        </div>`;

  document.getElementById("goodsPastList").innerHTML =
    past.length
      ? past.map(createGoodsCard).join("")
      : `<div class="no-event-message">
          該当するグッズがありません
        </div>`;

}

function createGoodsCard(goods){

  return `

<div
  class="event-card"
  onclick="openGoodsDetail('${goods.id}')">

  <div class="event-tags">

    ${
      goods.series
      ? `<span class="event-tag">#${formatEventText(goods.series)}</span>`
      : ""
    }

    ${
      goods.category
      ? `<span class="event-tag">#${formatEventText(goods.category)}</span>`
      : ""
    }

  </div>

  <div class="event-title-row">

    <h3 class="event-title">

      ${formatEventText(goods.title)}

    </h3>

  </div>

  <div class="goods-card-info">

    ${
      goods.onsite_start_date
      ? `
      <div class="goods-row">

        <span class="goods-label">

          <strong>現地</strong>

        </span>

        <div>

          <div class="event-meta-row">

            <span class="material-symbols-outlined">
              calendar_month
            </span>

            ${formatGoodsPeriod(
              goods.onsite_start_date,
              goods.onsite_start_time,
              goods.onsite_end_date,
              goods.onsite_end_time
            )}

          </div>

          <div class="event-meta-row">

            <span class="material-symbols-outlined">
              store
            </span>

            ${formatEventText(goods.onsite_location)}

          </div>

        </div>

      </div>
      `
      : ""
    }

    ${
      goods.online_start_date
      ? `
      <div class="goods-row">

        <span class="goods-label">

          <strong>通販</strong>

        </span>

        <div>

          <div class="event-meta-row">

            <span class="material-symbols-outlined">
              calendar_month
            </span>

            ${formatGoodsPeriod(
              goods.online_start_date,
              goods.online_start_time,
              goods.online_end_date,
              goods.online_end_time
            )}

          </div>

          <div class="event-meta-row">

            <span class="material-symbols-outlined">
              shopping_cart
            </span>

            ${formatEventText(goods.online_name)}

          </div>

        </div>

      </div>
      `
      : ""
    }

  </div>

  <div class="event-detail-link">

    ▶ 詳細を見る

  </div>

</div>

`;

}

function showGoodsDetail(id){

  const goods =
    goodsData.find(g => g.id === id);

  if(!goods){
    return;
  }

  document.getElementById("goodsDetailContent").innerHTML = `

  <button class="back-btn"
    onclick="showSection('goods')">

    <span class="material-symbols-outlined">
      arrow_back
    </span>

    グッズ一覧へ戻る

  </button>

  <div class="event-detail-card">

    <div class="event-detail-header">

      <div class="event-detail-top">

        <div class="event-tags">

          ${goods.series
            ? `<span class="event-tag">#${formatEventText(goods.series)}</span>`
            : ""}

          ${goods.category
            ? `<span class="event-tag">#${formatEventText(goods.category)}</span>`
            : ""}

        </div>

        <div class="event-like-area">

          ${createLikeButton(goods.id)}
          
        </div>

      </div>

      <h1 class="event-detail-title">

        ${formatEventText(goods.title)}

      </h1>

      <div class="event-updated">

        更新日：
        ${formatJapaneseDate(goods.updated_at)}

      </div>

    </div>

    <div
      id="goodsIframely"
      class="event-iframely">
    </div>

    ${
      goods.iframely_embed
      ? `
      <button
        class="iframely-info-btn"
        onclick="openIframelyInfoModal()">

        <span class="material-symbols-outlined">
          info
        </span>

        この画像について

      </button>
      `
      : ""
    }

    <div class="event-detail-section">

      <h3>

        <span class="material-symbols-outlined">
          description
        </span>

        グッズ概要

      </h3>

      <p>${formatEventText(goods.description)}</p>

      ${
        goods.detail_link
        ? `
        <a
          class="goods-detail-link"
          href="${goods.detail_link}"
          target="_blank">

          <span class="material-symbols-outlined">
            open_in_new
          </span>

          <div>

            <div class="goods-detail-link-title">

              商品説明ページ

            </div>

            <div class="goods-detail-link-sub">

              公式サイトで詳しく見る

            </div>

          </div>

        </a>
        `
        : ""
      }

    </div>

    <div class="event-detail-section">

      <h3>

        <span class="material-symbols-outlined">
          store
        </span>

        販売情報

      </h3>

      <div class="goods-sale-list">

        ${
          goods.onsite_start_date
          ? `
          <div class="goods-sale-card">

            <div class="goods-sale-title">

              現地販売

            </div>

            <p>

              <span class="material-symbols-outlined">
                calendar_month
              </span>

              ${formatGoodsPeriod(
                goods.onsite_start_date,
                goods.onsite_start_time,
                goods.onsite_end_date,
                goods.onsite_end_time
              )}

            </p>

            <p>

              <span class="material-symbols-outlined">
                store
              </span>

              ${formatEventText(goods.onsite_location)}

            </p>

            ${goods.onsite_start_date ? `

            <button
              class="goods-action-btn"
              onclick="openCalendarModal(
                '${goods.title.replace(/'/g, "\\'").replace(/\r?\n/g, " ")}（現地販売）',
                '${goods.onsite_start_date}',
                '${goods.onsite_end_date}',
                '${formatEventText(goods.onsite_location)}',
                ''
              )">

              <span class="material-symbols-outlined">
                event_available
              </span>

              Google カレンダーに追加

            </button>

            ` : ""}

          </div>
          `
          : ""
        }

        ${
          goods.online_start_date
          ? `
          <div class="goods-sale-card">

            <div class="goods-sale-title">

              通販

              ${
                goods.sale_type
                ? `<span class="goods-badge">
                    ${formatEventText(goods.sale_type)}
                  </span>`
                : ""
              }

              ${
                goods.shipping
                ? `<span class="goods-badge">
                    ${formatEventText(goods.shipping)}
                  </span>`
                : ""
              }

            </div>

            <p>

              <span class="material-symbols-outlined">
                calendar_month
              </span>

              ${formatGoodsPeriod(
                goods.online_start_date,
                goods.online_start_time,
                goods.online_end_date,
                goods.online_end_time
              )}

            </p>

            <p>

              <span class="material-symbols-outlined">
                shopping_cart
              </span>

              ${formatEventText(goods.online_name)}

            </p>

            ${
              goods.online_url
              ? `
              <a
                class="goods-action-btn"
                href="${goods.online_url}"
                target="_blank">

                <span class="material-symbols-outlined">
                  open_in_new
                </span>

                サイトを見る

              </a>
              `
              : ""
            }

            ${goods.online_start_date ? `

            <button
              class="goods-action-btn"
              onclick="openCalendarModal(
                '${goods.title.replace(/'/g, "\\'").replace(/\r?\n/g, " ")}（通販）',
                '${goods.online_start_date}',
                '${goods.online_end_date}',
                '${formatEventText(goods.online_name)}',
                ''
              )">

              <span class="material-symbols-outlined">
                event_available
              </span>

              Google カレンダーに追加

            </button>

            ` : ""}

          </div>
          `
          : ""
        }

      </div>

    </div>

    <div class="event-detail-section">

      <h3>

        <span class="material-symbols-outlined">
          share
        </span>

        共有

      </h3>

      <div class="share-buttons">

        <button
          class="share-btn share-btn-x"
          onclick="shareGoodsToX('${goods.id}')">

          <img
            src="images/x-logo.png"
            class="share-logo-x">

          <span>

            Xで共有する

          </span>

        </button>

        <button
          class="share-btn share-btn-line"
          onclick="shareGoodsToLine('${goods.id}')">

          <img
            src="images/line-logo.png"
            class="share-logo-line">

          <span>

            LINEで共有する

          </span>

        </button>

      </div>

    </div>

    ${
      goods.x_embed_1
      ? `
      <div class="event-detail-section">

        <h3>

          <span class="material-symbols-outlined">
            forum
          </span>

          公式X

        </h3>

        <details
          class="event-x-area"
          ontoggle="toggleXButton(this)">

          <summary class="event-x-summary">

            <span
              class="material-symbols-outlined event-x-toggle-icon">

              expand_more

            </span>

            <span
              class="event-x-toggle-text">

              ポストを見る

            </span>

          </summary>

          <div class="event-x-grid">

            <div id="goodsX1" class="event-x"></div>

            <div id="goodsX2" class="event-x"></div>

            <div id="goodsX3" class="event-x"></div>

          </div>

        </details>

      </div>
      `
      : ""
    }

  </div>

  <div id="relatedEvents"></div>

  <div id="relatedGoods"></div>

  `;

  showSection("goodsDetail", false);

  renderEmbed(
    "goodsIframely",
    goods.iframely_embed
  );

  renderEmbed(
    "goodsX1",
    goods.x_embed_1
  );

  renderEmbed(
    "goodsX2",
    goods.x_embed_2
  );

  renderEmbed(
    "goodsX3",
    goods.x_embed_3
  );

  if(window.twttr?.widgets){

    window.twttr.widgets.load();

  }

  if(window.iframely){

    window.iframely.load();

  }

  loadAllLikes();

  renderRelatedEvents(goods);

  renderRelatedGoods(goods);

  const details =
    document.querySelector(".event-x-area");

  if(details){

    toggleXButton(details);

  }

}

function openGoodsDetail(id){

  history.pushState(
    null,
    "",
    "#" + id
  );

  showGoodsDetail(id);

}

function shareGoodsToX(id){

  const goods =
    goodsData.find(g => g.id === id);

  if(!goods) return;

  const url =
    location.origin +
    location.pathname +
    "#" +
    id;

  const text =
`${formatEventText(goods.title)}
▼非公式ファンサイトでグッズの詳細を見る
${url}
#ドズル社データベース`;

  window.open(
    "https://twitter.com/intent/tweet"
    + "?text=" + encodeURIComponent(text),
    "_blank"
  );

}

function shareGoodsToLine(id){

  const goods =
    goodsData.find(g => g.id === id);

  if(!goods) return;

  const url =
    location.origin +
    location.pathname +
    "#" +
    id;

  const text =
`${formatEventText(goods.title)}
${url}`;

  window.open(
    "https://line.me/R/msg/text/?"
    + encodeURIComponent(text),
    "_blank"
  );

}

