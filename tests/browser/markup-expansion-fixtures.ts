// Each pair contains a distinct solution and a near miss with a specific defect.
export const markupExpansionFixtures: Readonly<Record<string, readonly [alternative: string, incorrect: string]>> = {
  'html-nav-current': [
    '<h2 id="menu">Личный кабинет</h2><nav aria-labelledby="menu"><a aria-current="page" href="/orders">Мои заказы</a><a href="/returns">Мои возвраты</a></nav>',
    '<nav aria-label="Меню"><a href="/orders">Заказы</a><a href="/returns" aria-current="page">Возвраты</a></nav>',
  ],
  'html-return-steps': [
    '<ol><li><p>Заполнить заявку</p></li><li><p>Упаковать заказ</p><ul><li>Номер заявки</li><li>Товар</li></ul></li><li><p>Передать посылку</p></li></ol>',
    '<ol><li>Заполнить заявку<ul><li>Товар</li><li>Номер заявки</li></ul></li><li>Упаковать заказ</li><li>Передать посылку</li></ol>',
  ],
  'html-order-glossary': [
    '<dl><div><dt>Принят</dt><dd>Заявка зарегистрирована</dd></div><div><dt>В пути</dt><dd>Посылка передана курьеру</dd></div></dl>',
    '<dl><dt>Принят</dt><dd>Посылка передана курьеру</dd><dt>В пути</dt><dd>Заявка зарегистрирована</dd></dl>',
  ],
  'html-responsive-product': [
    '<img width="800" alt="Керамическая чашка" sizes="(width <= 600px) 100vw, 50vw" src="cup-800.jpg" srcset="cup-800.jpg 800w, cup-400.jpg 400w">',
    '<img alt="Керамическая чашка" sizes="(max-width: 600px) 100vw, 50vw" src="cup-800.jpg" srcset="cup-800.jpg 400w, cup-400.jpg 800w">',
  ],
  'html-responsive-hero': [
    '<picture><source srcset="hero-close.jpg" media="(width <= 599px)"><img alt="Рюкзак на тропе" width="1000" height="600" src="hero-wide.jpg"></picture>',
    '<picture><source srcset="hero-close.jpg" media="(min-width: 599px)"><img alt="Рюкзак на тропе" src="hero-wide.jpg"></picture>',
  ],
  'html-controls-signin': [
    '<form><label for="mail">Почта</label><input id="mail" name="email" type="email"><label for="pin">Пароль</label><input id="pin" name="password" type="password" autocomplete="current-password"></form>',
    '<form><label>Почта <input type="email" name="email"></label><label>Пароль <input type="password" name="password" autocomplete="new-password"></label></form>',
  ],
  'html-controls-postcode': [
    '<form><label for="code">Индекс</label><input id="code" type="text" name="zip" value="001105" autocomplete="postal-code" inputmode="numeric"></form>',
    '<form><label>Индекс <input type="number" name="zip" value="001105" autocomplete="postal-code"></label></form>',
  ],
  'html-controls-order-payload': [
    '<form><label for="ref">Заказ</label><input id="ref" name="order" value="A-17" readonly><fieldset disabled><legend>Скидки</legend><label>Купон <input name="coupon"></label></fieldset><label>Подарок <input name="gift" type="checkbox" value="yes"></label></form>',
    '<form><label>Заказ <input name="order" value="A-17" disabled></label><label>Купон <input name="coupon" readonly></label><label>Подарок <input name="gift" type="checkbox" value="yes"></label></form>',
  ],
  'html-validation-quantity': [
    '<form><label for="qty">Количество</label><input type="number" id="qty" name="quantity" required max="6" min="2"></form>',
    '<form><label>Количество <input name="quantity" type="number" min="2" max="6" step="0.5" required></label></form>',
  ],
  'html-validation-invite': [
    '<form><label>Приглашение <input name="invite" pattern="[A-Z][A-Z][0-9][0-9][0-9][0-9]" required aria-describedby="hint"></label><p id="hint">Формат AA0000.</p></form>',
    '<form><label>Приглашение <input name="invite" pattern="[A-Z]{2}[0-9]{4}" aria-describedby="hint"></label><p id="hint">Формат AA0000.</p></form>',
  ],
  'html-focus-skip': [
    '<header><a href="#content">К содержанию</a><nav><ul><li><a href="/catalog">Каталог</a></li></ul></nav></header><main id="content"><h1>Товары</h1></main>',
    '<nav><a href="/catalog">Каталог</a></nav><a href="#content">К содержанию</a><main id="content"><h1>Товары</h1></main>',
  ],
  'html-focus-native-actions': [
    '<form><label for="q">Поиск</label><input type="search" id="q" name="query"><button type="submit">Найти</button></form><aside><a href="/help">Справка</a></aside>',
    '<form><label>Поиск <input name="query"></label><button tabindex="2">Найти</button></form><a href="/help">Справка</a>',
  ],
  'html-a11y-close': [
    '<button type="button" aria-labelledby="close-label"><span aria-hidden="true">×</span></button><span id="close-label">Закрыть сообщение</span>',
    '<div role="button" tabindex="0" aria-label="Закрыть сообщение">×</div>',
  ],
  'html-a11y-email-error': [
    '<label>Почта <input type="email" name="email" value="unchecked" aria-invalid="true" aria-describedby="reason"></label><div id="reason">Введите <strong>полный</strong> адрес почты</div>',
    '<label>Почта <input type="email" name="email" value="bad" aria-invalid="true" aria-describedby="wrong"></label><p id="reason">Введите полный адрес почты</p>',
  ],
  'html-meta-repair-dom': [
    '<header><a href="#order">К заказу</a></header><main id="order"><h1>Заказ № 17</h1><p>Статус <strong>подтверждён</strong></p><section>Доставка завтра</section></main>',
    '<a href="#order">К заказу</a><main id="order"><h1>Заказ № 17</h1><p>Статус подтверждён <div>Доставка завтра</div></p></main>',
  ],
  'css-layer-action': [
    '@layer low, high; @layer low { button { color:rgb(48 48 48) } } @layer high { button:first-child { color:rgb(19 89 173) } }',
    '@layer theme, base; @layer base { button { color:#303030 } } @layer theme { .action { color:#1359ad } }',
  ],
  'css-layer-notice': [
    '.status { color:rgb(48 48 48) } .panel > :is(.warning) { color:rgb(155 40 68) }',
    '.status { color:#303030 } .warning { color:#9b2844 }',
  ],
  'css-inherit-control': [
    '.profile { font:18px/27px sans-serif } button { font-family:inherit; font-size:inherit; line-height:inherit }',
    '.profile { font:18px/27px sans-serif } button { font-size:18px; line-height:normal }',
  ],
  'css-inherit-transparent-note': [
    'aside { background:rgb(221 234 255); color:rgb(35 65 104) } .message { color:inherit }',
    '.notice { color:#234168; background:#ddeaff } .message { color:inherit; background:inherit }',
  ],
  'css-inherit-reset-support': [
    'aside { padding:16px; color:rgb(35 65 104) } aside > p { padding:0; color:inherit }',
    '.help { padding:16px; color:#234168 } .note { padding:inherit; color:inherit }',
  ],
  'css-size-receipt': [
    '.receipt { box-sizing:border-box; inline-size:min(100%,480px); margin:auto; padding:16px }',
    '.receipt { width:100%; max-width:480px; margin:auto; padding:16px }',
  ],
  'css-size-video': [
    '.video { display:block; height:0; padding-block-start:56.25% }',
    '.video { width:100%; height:240px }',
  ],
  'css-size-review-height': [
    '.reviews article { min-block-size:90px; line-height:1.55 }',
    '.reviews article { height:90px; overflow:hidden }',
  ],
  'css-stack-card-badge': [
    '.tile { display:grid; grid-template:1fr / 1fr } .photo,.badge { grid-area:1/1 } .badge { justify-self:end; align-self:start }',
    '.tile { position:relative } .photo { position:absolute; inset:0; z-index:2 } .badge { position:absolute; top:0; right:0; z-index:1 }',
  ],
  'css-stack-modal-map': [
    '.stage { display:grid; grid-template:1fr / 1fr } .sidebar,.popup { grid-area:1/1; align-self:start } .popup { margin-left:65px }',
    '.stage { position:relative } .sidebar { position:absolute; left:0; z-index:3 } .popup { position:absolute; left:50px; z-index:2 }',
  ],
  'css-flex-search-actions': [
    '.searchbar { display:grid; grid-template-columns:minmax(0,1fr) 100px; column-gap:12px }',
    '.searchbar { display:flex; gap:12px } .query { flex:1 } .go { flex:0 0 90px }',
  ],
  'css-flex-wrap-cabinet': [
    '.quick { display:grid; grid-template-columns:repeat(auto-fit,140px); gap:8px }',
    '.quick { display:flex; gap:8px } .quick a { flex:0 0 140px }',
  ],
  'css-flex-long-header': [
    '.order-head { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:6px; align-items:start } .title { word-break:break-all }',
    '.order-head { display:flex } .title { min-width:0; white-space:nowrap; text-overflow:ellipsis; overflow:hidden }',
  ],
  'css-grid-places-dashboard': [
    '.dashboard { display:grid; grid-template-columns:120px 1fr; gap:12px; grid-template-areas:"head head" "menu content" "tail tail" } header { grid-area:head } nav { grid-area:menu } main { grid-area:content } footer { grid-area:tail }',
    '.dashboard { display:grid; grid-template-columns:120px 1fr; gap:12px } header { grid-column:1/-1 }',
  ],
  'css-grid-places-orders': [
    '.orders { display:flex; flex-wrap:wrap; gap:10px } .orders > article { flex:0 0 calc((100% - 20px)/3) }',
    '.orders { display:grid; grid-template-columns:repeat(2,1fr); gap:10px }',
  ],
  'css-grid-places-summary': [
    '.orders { display:grid; gap:10px; grid-template-columns:1fr 1fr 1fr } .summary { grid-column:1 / 3 }',
    '.orders { display:grid; gap:10px; grid-template-columns:repeat(3,1fr) } .summary { grid-column:1/-1 }',
  ],
  'css-responsive-settings': [
    '@media (width >= 700px) { .settings { display:flex; gap:1rem } .settings nav { flex-basis:180px } .settings main { flex:1 } }',
    '@media (min-width:701px) { .settings { display:grid; grid-template-columns:180px 1fr } }',
  ],
  'css-responsive-landing-strip': [
    '.offers { display:flex; flex-wrap:wrap; gap:10px } article { flex-basis:100% } @media (min-width:640px) { article { flex-basis:calc((100% - 10px) / 2) } } @media (min-width:900px) { article { flex-basis:calc((100% - 20px) / 3) } }',
    '.offers { display:grid; grid-template-columns:repeat(2,1fr) }',
  ],
  'css-container-product-tile': [
    '.slot { container:display-area / inline-size } .product > * { display:block } @container display-area (inline-size >= 440px) { .product { display:flex; gap:12px } }',
    '.product { display:grid } @media (min-width:440px) { .product { grid-template-columns:120px 1fr } }',
  ],
  'css-container-panel-padding': [
    '.slot { container:region / inline-size } .content { padding-inline:8px } @container region (width >= 480px) { .content { padding-inline:20px } }',
    '.slot { container-type:inline-size } .content { padding:8px } @container (min-width:640px) { .content { padding:20px } }',
  ],
  'css-container-nested-name': [
    '.region,.widget { container-type:inline-size } .region { container-name:outside } .stat { padding:8px } @container outside (width >= 560px) { .stat { padding:24px } }',
    '.region,.widget { container-type:inline-size } .stat { padding:8px } @container (min-width:560px) { .stat { padding:24px } }',
  ],
  'css-pseudo-checked-order': [
    'label:has(> input[type=checkbox]:checked) { background-color:rgb(219 234 254) }',
    '.order { background:#dbeafe }',
  ],
  'css-pseudo-order-list': [
    '.orders > li { background:rgb(255 255 255) } .orders li:nth-of-type(2n) { background:rgb(228 238 255) }',
    '.orders > li { background:#fff } .orders > li:nth-child(odd) { background:#e4eeff }',
  ],
  'css-vars-panel-accent': [
    '.card { --edge:rgb(19 89 173); border:2px solid var(--edge) } .card.promo { --edge:rgb(155 40 68) }',
    '.cabinet { --accent:#1359ad } .promo { --accent:#9b2844 } .card { color:var(--accent) }',
  ],
  'css-fluid-dialog-width': [
    '.confirm { inline-size:calc(100% - 32px); max-inline-size:480px; margin:0 auto }',
    '.confirm { inline-size:min(480px, 100%); margin:0 auto }',
  ],
  'css-fluid-title-scale': [
    '.dashboard-title { font-size:min(2.5rem, max(1.5rem, calc(1rem + 2cqi))) }',
    '.dashboard-title { font-size:clamp(1.5rem, 1rem + 1cqi, 2.5rem) }',
  ],
  'css-overflow-orders-table': [
    '.orders-scroll { overflow:auto; inline-size:100% } .orders-table { min-inline-size:35rem }',
    '.orders-scroll { overflow:hidden } .orders-table { min-width:560px }',
  ],
  'css-overflow-shipment-code': [
    '.details { display:flex; gap:8px } .shipment { flex:1; min-inline-size:0; word-break:break-all } button { flex:0 0 100px }',
    '.details { display:flex } .shipment { white-space:nowrap } button { flex:0 0 100px }',
  ],
}
