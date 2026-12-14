# 00_COMMON: общий контекст для всех Zano-проектов

> Положи этот файл в `docs/` каждого проекта вместе с файлом спецификации.
> Первое сообщение ИИ-ассистенту в VSCode (Copilot Chat / Cursor / Claude Code / Continue):
> «Прочитай docs/00_COMMON.md и docs/SPEC.md. Работаем строго по шагам из SPEC.md. Не переходи к следующему шагу, пока я не подтвержу, что критерии готовности текущего шага выполнены.»

Источник фактов: https://docs.zano.org (RPC API Release 2.2.1.506) и https://github.com/hyle-team/zano_web3. Сверено 10.12.2026.

---

## 1. Правила для ИИ-ассистента (обязательны)

1. **Не выдумывай RPC-методы, поля и параметры.** Используй только то, что описано в разделе 3 этого файла. Если чего-то не хватает, скажи об этом и предложи probe-скрипт, а не угадывай.
2. **Сначала фикстуры, потом код.** Любой парсер ответа RPC пишется по реальному ответу, сохранённому в `fixtures/*.json` (шаг 0 каждой спецификации).
3. **Большие числа.** Значения `current_supply`, `total_max_supply`, `fee`, суммы в атомарных единицах могут быть больше `Number.MAX_SAFE_INTEGER` (2^53). Обычный `JSON.parse` их **молча портит**. Парси ответы RPC через `lossless-json` (или `json-bigint`) и храни такие числа как `bigint` / строки. Форматирование — только через BigInt-арифметику с учётом `decimal_point`.
4. **TypeScript strict**, ESLint + Prettier, валидация внешних данных через `zod`.
5. **Никаких секретов в репозитории.** Всё через `.env` + `.env.example`.
6. **Маленькие коммиты:** один шаг — один коммит с понятным сообщением.
7. Каждая функция, которая ходит в RPC, должна иметь таймаут (по умолчанию 10 с) и понятную ошибку.
8. Пиши README по ходу работы, а не в конце.

---

## 2. Сеть и узлы

| Назначение | URL |
|---|---|
| Публичный узел mainnet (daemon) | `http://37.27.100.59:10500/json_rpc` |
| Публичный узел testnet (daemon) | `http://37.27.100.59:10505/json_rpc` |

Важно:
- Публичные узлы — **инструмент разработки, не для продакшена**, стабильность не гарантируется. Для боевого запуска — свой узел (есть официальный Docker-гайд: https://docs.zano.org/docs/build/docker).
- Узел работает по **http**. Сайт на https не сможет обращаться к нему из браузера (mixed content), и CORS тоже не гарантирован. **Все запросы к узлу — только с сервера** (API-роут / прокси / cron-скрипт).
- Приватные (wallet) методы через публичный узел вызывать нельзя и не нужно. Wallet RPC — это локальный `simplewallet` пользователя.
- Маркетплейс-методы работают, только если daemon запущен с флагом `--enable-offers-service`.

Запуск своего узла и кошелька в RPC-режиме (из доков):
```bash
./zanod --rpc-bind-ip 127.0.0.1 --rpc-bind-port 11211 --enable-offers-service
./simplewallet --wallet-file example.wallet --password password \
  --rpc-bind-ip 127.0.0.1 --rpc-bind-port 11212 --daemon-address 127.0.0.1:11211
```

Формат вызова — JSON-RPC 2.0, `POST <url>`:
```json
{ "jsonrpc": "2.0", "id": 0, "method": "getinfo", "params": {} }
```

---

## 3. Проверенные методы API

### 3.1 Daemon (публичные, без кошелька)

**get_alias_details** — адрес и комментарий по алиасу
```json
// request params
{ "alias": "gigabyted" }
// result
{ "alias_details": { "address": "ZxC...", "comment": "текст", "tracking_key": "18bb..." }, "status": "OK" }
```
`tracking_key` — view-ключ, опционален. **Никогда не показывай его в UI и не логируй.**

**alias_lookup** — поиск алиасов по префиксу (максимум 10 результатов)
```json
{ "alias_first_leters": "al", "n_of_items_to_return": 10 }
// result.aliases[]: { address, alias, comment, tracking_key }
```
Внимание: в имени параметра опечатка `leters` — так и передавай.

**get_alias_by_address**, **get_aliases**, **get_all_alias_details**, **get_alias_reward** — существуют; форматы проверь по докам перед использованием.

**validate_signature** — проверка подписи Schnorr для произвольных данных
```json
{
  "buff": "<base64 исходного сообщения>",
  "alias": "sowle",          // либо alias, либо pkey
  "pkey": "",                // hex публичного ключа; если пусто — берётся по alias
  "sig": "<hex подписи>"
}
// result
{ "sig_format": "v2", "status": "OK" }   // sig_format пустой, если подпись невалидна
```

**get_assets_list** — список Confidential Assets с пагинацией
```json
{ "count": 100, "offset": 0 }
// result.assets[]:
{
  "asset_id": "f74b...", "ticker": "ZABC", "full_name": "Zano wrapped ABC",
  "decimal_point": 12,
  "current_supply": 500000000000000000,      // > 2^53 !
  "total_max_supply": 1000000000000000000,   // > 2^53 !
  "hidden_supply": false,
  "meta_info": "{ \"some_arbitrary_field_name\": \"some arbitrary value\"}",  // строка, обычно JSON
  "owner": "f74b...", "owner_eth_pub_key": ""
}
```

**get_asset_info** — один ассет по id
```json
{ "asset_id": "cc4e..." }
// result.asset_descriptor: те же поля, что выше, без asset_id
```

**marketplace_global_get_offers_ex** — поиск объявлений (нужен `--enable-offers-service`)
```json
{
  "filter": {
    "amount_low_limit": 0, "amount_up_limit": 0, "bonus": false, "category": "",
    "keyword": "", "limit": 100, "offset": 0, "location_city": "", "location_country": "",
    "offer_type_mask": 0, "order_by": 0, "primary": "",
    "rate_low_limit": "0", "rate_up_limit": "0", "reverse": false, "target": "",
    "timestamp_start": 0, "timestamp_stop": 0
  }
}
// result: { "offers": [ Offer ], "status": "OK", "total_offers": 1 }
```
`offer_type_mask` (битовая маска): PRIMARY_TO_TARGET 0x1, TARGET_TO_PRIMARY 0x2, GOODS_TO_PRIMARY 0x4, PRIMARY_TO_GOODS 0x8.
`order_by`: TIMESTAMP=0, AMOUNT_PRIMARY=1, AMOUNT_TARGET=2, AMOUNT_RATE=3, PAYMENT_TYPES=4, CONTACTS=5, LOCATION=6, NAME=7.
Пример в доках использует `rate_low_limit/rate_up_limit = "0.1"` — какие значения означают «без фильтра», надо проверить экспериментом (шаг 0 спецификации маркетплейса).

Структура **Offer**:
| поле | смысл |
|---|---|
| `ot` | тип: 0 = продажа (PRIMARY_TO_TARGET), 1 = покупка (TARGET_TO_PRIMARY), и т. д. |
| `ap` | количество валюты (строка) |
| `at` | количество другой валюты / товара (строка) |
| `p` | валюта (например `ZANO`) |
| `t` | цель: валюта или товар (например `USDT`) |
| `pt` | принимаемые способы оплаты |
| `do` | условия сделки (например «full amount, by parts») |
| `cat` | категория |
| `com` | комментарий / описание |
| `cnt` | контакты |
| `lco` / `lci` | страна / город |
| `url` | ссылка на превью |
| `b` | бонус |
| `et` | срок действия |
| `fee` | комиссия (атомарные единицы) |
| `security` | публичный ключ владельца |
| `timestamp` | время транзакции |
| `tx_hash` / `tx_original_hash` | хэш текущей / исходной транзакции (если объявление обновляли) |
| `index_in_tx` | индекс вложения в транзакции |

Объявления живут **2 недели**, потом их нужно публиковать заново. В поиске объявление появляется после **10 подтверждений**.

**getinfo**, **getheight**, **get_votes** — существуют.

### 3.2 Wallet RPC (только локальный кошелёк пользователя)

- `sign_message` — `{ "buff": "<base64>" }` → `{ "pkey": "<hex>", "sig": "<hex>" }`. Подписывает spend-ключом.
- `marketplace_push_offer` — `{ "od": Offer }` → `{ "tx_hash", "tx_blob_size" }`
- `marketplace_push_update_offer` — нужен хэш исходной / последней транзакции объявления.
- `marketplace_cancel_offer` — тоже по хэшу транзакции.
- `marketplace_get_offers_ex` — объявления текущего кошелька.
- `deploy_asset`, `emit_asset`, `burn_asset`, `transfer`, `register_alias` и др. — есть, форматы см. в доках.

### 3.3 Браузер: расширение Zano Companion + `zano_web3`

```bash
npm i zano_web3
```
```ts
import ZanoWallet from 'zano_web3/web';     // браузер (нужно расширение Companion)
import { ServerWallet } from 'zano_web3/server'; // сервер (RPC daemon/wallet)
```
Методы `ZanoWallet` (браузер), каждый возвращает `{ success: true, data } | { success: false, error }`:
- `requestPermissions(permissions)`
- `getWallet()` — данные кошелька (адрес, алиас и т. п., точную форму `data` смотри в `web/src/types`)
- `requestMessageSign(message: string)` — подпись сообщения. Форму `data` (ожидается что-то вроде `{ pkey, sig }`) **проверь по `web/src/types/responses/companion-methods/request-message-sign`**
- `getAddressByAlias(alias)`
- `transfer(params)` — перевод (сумма строкой)
- `addWhitelistAsset(assetId)` — добавить ассет в кошелёк пользователя
- `getWalletBalance()`, `createAlias(alias)`, `burnAsset(...)`, ионные свопы

Если расширения нет, `getZanoWallet()` бросает `ZanoWebError` с кодом `ZANO_WALLET_NOT_AVAILABLE` — это надо ловить и показывать «Установите Zano Companion».

`ServerWallet`: `getAssetsList()`, `getAssetInfo(id)`, `getAliasDetails(alias)`, `validateWallet(authData)`, `fetchDaemon(method, params)`. Удобно, но внутри axios + обычный JSON, то есть **с большими числами будет проблема**. Для ассетов используй свой RPC-клиент с `lossless-json`.

### 3.4 Deeplink для платежа
```
zano:action=send&address=<ADDR>&amount=0.1&comment=Some%20payment
```
Параметры: `address` (обязателен), `amount` (в целых единицах с точкой, например `10.0`), `asset_id` (опционально — перевод не-ZANO ассета), `comment` (опционально, URL-encode).
Обрати внимание: после `zano:` нет `//`. Подставлять алиас вместо адреса документация не обещает — **всегда резолви алиас в адрес на сервере**.

---

## 4. Что НЕ проверено и требует probe-скрипта

- Включён ли `--enable-offers-service` на публичном узле.
- Есть ли CORS у публичного узла (считай, что нет).
- Точная форма `data` у `getWallet()` и `requestMessageSign()` в `zano_web3`.
- Какой именно буфер подписывает Companion (UTF-8 строку сообщения?) и как превратить его в `buff` для `validate_signature` (ожидаемо `base64(utf8(message))`, но **проверь на живом примере**).
- Формат URL обозревателя для ассета / транзакции на https://explorer.zano.org (посмотри руками и захардкодь шаблон).
- Есть ли у тестнета кран: см. https://docs.zano.org/docs/build/testnet-resources/testnet-builds

---

## 5. Сдача в Zano Quest (https://quest.zano.org)

- Категория **Ecosystem Contributions** (tools, scripts, integrations) — 3 000–5 000 XP, оценка ручная.
- Отдельно засчитывается контент: тред / статья / видео о проекте.
- Что приложить: публичный репозиторий с лицензией MIT, живую ссылку на демо, короткое видео 1–2 мин, README с «как запустить» и скриншотами.
- Перед стартом спроси в Discord / форуме Zano, не делает ли кто-то то же самое: дубликаты отклоняют.
