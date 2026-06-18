# BITRIX INTEGRATION — AkvaLife Premium Homepage

## Рекомендуемая логика интеграции
Этот проект является frontend-заготовкой. Для внедрения в Bitrix не нужно вставлять всё одним HTML-куском. Это путь в ад.

Правильный подход:
1. Подключить CSS-файлы через шаблон или страницу.
2. Подключить JS-файлы отдельно.
3. Перенести изображения в `/upload/akvalife/homepage/` или в assets текущего шаблона.
4. Разбить секции на include-файлы.
5. Проверить конфликты с текущими стилями шаблона магазина.

## Рекомендуемая структура в Bitrix

```text
/local/templates/akvalife/
├── assets/
│   ├── css/
│   │   ├── variables.css
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── sections.css
│   │   └── animations.css
│   ├── js/
│   │   ├── main.js
│   │   ├── carousel.js
│   │   ├── reveal.js
│   │   ├── reviews.js
│   │   └── ecosystem.js
│   └── images/
│       └── products/
└── include/
    └── homepage/
        ├── hero.php
        ├── ecosystem.php
        ├── catalog.php
        ├── technology.php
        ├── advantages.php
        ├── reviews.php
        ├── cta.php
        └── footer-extra.php
```

## Подключение CSS в Bitrix
Примерно:

```php
<?php
use Bitrix\Main\Page\Asset;
Asset::getInstance()->addCss(SITE_TEMPLATE_PATH . '/assets/css/variables.css');
Asset::getInstance()->addCss(SITE_TEMPLATE_PATH . '/assets/css/base.css');
Asset::getInstance()->addCss(SITE_TEMPLATE_PATH . '/assets/css/components.css');
Asset::getInstance()->addCss(SITE_TEMPLATE_PATH . '/assets/css/sections.css');
Asset::getInstance()->addCss(SITE_TEMPLATE_PATH . '/assets/css/animations.css');
?>
```

## Подключение JS в Bitrix

```php
<?php
use Bitrix\Main\Page\Asset;
Asset::getInstance()->addJs(SITE_TEMPLATE_PATH . '/assets/js/reveal.js');
Asset::getInstance()->addJs(SITE_TEMPLATE_PATH . '/assets/js/carousel.js');
Asset::getInstance()->addJs(SITE_TEMPLATE_PATH . '/assets/js/reviews.js');
Asset::getInstance()->addJs(SITE_TEMPLATE_PATH . '/assets/js/ecosystem.js');
Asset::getInstance()->addJs(SITE_TEMPLATE_PATH . '/assets/js/main.js');
?>
```

## Важные замечания
- Основной namespace уже задан через `.akvalife-home`. При переносе в шаблон Bitrix рекомендуется сохранить этот wrapper вокруг всех секций лендинга и при необходимости усилить специфичность конфликтующих селекторов.
- Если текущий шаблон Bitrix агрессивно переопределяет `button`, `a`, `img`, нужно усилить селекторы внутри лендинга.
- Данные товаров можно оставить в JS на первом этапе, но для полноценной интеграции лучше позже подтягивать товары из инфоблока. Если данные приходят из админки, сохраняйте безопасный рендер через текстовые узлы, а не через прямую вставку HTML.
- Отзывы на первом этапе лучше хранить вручную в include/JS. Автоинтеграцию маркетплейсов делать отдельным модулем.

## Приоритет внедрения
1. Сначала статическая страница в отдельном тестовом разделе.
2. Потом проверка адаптива.
3. Потом перенос на главную.
4. Потом подключение реальных ссылок, отзывов, аналитики и целей.

## Как обновлять отзывы

Отзывы для блока доверия главной страницы лежат в `data/reviews.json`. Файл содержит массив объектов с единым набором полей: `id`, `source`, `category`, `rating`, `product`, `text`, `author`, `linkLabel`, `url`, `approved`.

Чтобы добавить отзыв, нужно добавить новый объект в массив `data/reviews.json` и указать одну из категорий: `marketplaces`, `yandex`, `clients`, `partners`. Категория `all` в файле не хранится — она используется только в интерфейсе вкладки «Все».

Поле `approved` управляет публикацией: `approved: true` выводит отзыв на сайт, а `approved: false` скрывает его без удаления из файла. Поле `url` сейчас может оставаться `#`, но при подключении реальных источников его можно заменить на ссылки Ozon, Wildberries, Яндекс Маркета или Яндекс Карт.

В будущем `js/reviews.js` можно заменить на загрузку из API Bitrix или сервиса отзывов, сохранив ту же структуру данных. Это позволит оставить текущий frontend-рендеринг, фильтры и accessibility-поведение без переработки HTML-разметки блока.

## Рекомендуемый перенос в Bitrix

### CSS-файлы
Подключайте стили в том же порядке, что и в `index.html`, чтобы переменные, базовые правила, компоненты, секции и motion-layer применялись предсказуемо:

1. `/assets/css/variables.css`
2. `/assets/css/base.css`
3. `/assets/css/components.css`
4. `/assets/css/sections.css`
5. `/assets/css/animations.css`

### JS-файлы
Подключайте скрипты перед закрывающим `</body>` и сохраняйте порядок зависимостей:

1. `/assets/landing/data/products.js` — данные каталога и категорий.
2. `/assets/js/reveal.js` — reveal-анимации.
3. `/assets/js/carousel.js` — каталог, autoplay, swipe и API `window.AKVA_CAROUSEL.selectCategory(...)`.
4. `/assets/js/reviews.js` — загрузка и фильтрация `data/reviews.json`.
5. `/assets/js/ecosystem.js` — карусель экосистемы, модальное окно «Принцип работы», переходы к каталогу.
6. `/assets/js/main.js` — header state и counters.

### Куда положить изображения
Папку `assets/images` перенесите в публичную директорию шаблона или загрузок, например:

```text
/local/templates/akvalife/assets/landing/assets/images/
```

После переноса проверьте все `src` в `index.html` и `data/products.js`. Если Bitrix отдаёт статику из другого пути, замените относительные пути `assets/images/...` на абсолютные пути шаблона.

### Куда положить отзывы
Файл `data/reviews.json` должен быть доступен по HTTP, например:

```text
/local/templates/akvalife/assets/landing/data/reviews.json
```

Если путь отличается, обновите URL в `js/reviews.js` в вызове `fetch(...)` или прокиньте данные через Bitrix API с сохранением текущей структуры объектов.

### Почему открывать через сервер, а не file://
Блок отзывов использует `fetch('data/reviews.json')`. Браузеры обычно блокируют или ограничивают `fetch` локальных файлов при открытии через `file://`, поэтому отзывы могут не загрузиться. Проверяйте страницу через локальный сервер, тестовый раздел Bitrix или любой HTTP/HTTPS-хост.

### Как менять товары
На текущем frontend-этапе товары и категории находятся в `data/products.js`. Для изменения каталога обновляйте массивы `window.AKVA_CATEGORIES` и `window.AKVA_PRODUCTS`, сохраняя поля `id`, `category`, `title`, `desc`, `img`. При дальнейшей интеграции эти данные можно заменить на инфоблок Bitrix, но frontend должен продолжать получать безопасные текстовые значения без прямого `innerHTML`.

### Как менять отзывы
Отзывы меняются в `data/reviews.json`. Добавляйте или редактируйте объекты с полями `id`, `source`, `category`, `rating`, `product`, `text`, `author`, `linkLabel`, `url`, `approved`. Для публикации ставьте `approved: true`; для скрытия без удаления — `approved: false`.

### Как вынести секции в include-файлы
Сохраните wrapper `.akvalife-home` на странице или в шаблоне. Секции можно разнести по включаемым областям и подключать в нужном порядке:

- `/include/home/hero.php`
- `/include/home/ecosystem.php`
- `/include/home/catalog.php`
- `/include/home/technology.php`
- `/include/home/advantages.php`
- `/include/home/reviews.php`
- `/include/home/cta.php`
- `/include/home/footer-extra.php`

Рекомендуемый порядок вывода: Hero, Экосистема AkvaLife, Каталог товаров, «Как ионизаторы AkvaLife меняют воду», «Почему AkvaLife», Отзывы, Финальный CTA, Footer. Модальное окно для «Принцип работы» можно держать рядом с include экосистемы или в общем include страницы, но его `data-*` атрибуты нужно сохранить.


## Финальный набор отзывов
- Источник данных для блока отзывов: `data/reviews.json` (финальный набор).
- Экспертные комментарии маркируются через `kind: "expert_comment"`.
- Для Bitrix и лендинга рекомендуется разделять пользовательские отзывы и экспертные комментарии в юридических материалах.
- Публикация персональных отзывов врачей допускается только при наличии подтверждённых данных и согласия.

## Адаптивная архитектура
- Desktop-стили остаются в основных CSS-слоях: `base.css`, `components.css`, `sections.css`, `animations.css`.
- Все новые mobile-правки вносятся только в `css/mobile.css` и подключаются после остальных CSS, чтобы изолировать мобильные override-правила.
- Тексты, товары, отзывы и ссылки остаются едиными для desktop и mobile; отдельная мобильная копия контента не создаётся.
- Utility-классы `.desktop-only` / `.mobile-only` используйте только точечно, когда без этого нельзя решить конкретный кейс.
