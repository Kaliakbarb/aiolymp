# Project: Process Integrity Monitor (V2)

## Что это
Веб-платформа для олимпиад. Детектирует подозрительное поведение во время решения
задачи (копи-паст из ChatGPT, переключения вкладок, резкая смена темпа). Анализ
пост-фактум.

## Что НЕ это
- Не realtime детектор (анализ после submit)
- Не AI-детектор кода (V1, в этом проекте только hook в схеме)
- Не замена живому судье

## Архитектура
- Next.js 15 App Router + TypeScript strict
- Supabase (Auth + Postgres + Realtime)
- Monaco Editor
- Все анализы на TypeScript внутри Next.js API routes
- НЕТ отдельного Python-сервиса

## Структура папок
- src/app/                — App Router pages
- src/components/         — React компоненты
- src/lib/intrinsic/      — PPM/NRC engine (Level 3) — порт intrinsic.py на TS
- src/lib/detectors/      — Level 1 и Level 2
- src/lib/supabase/       — Supabase clients
- src/lib/store/          — Zustand stores
- src/types/              — TypeScript types
- supabase/migrations/    — SQL миграции
- docs/reference/         — справочники (intrinsic.py)

## Роли
- student — пишет код, ВИДИТ ТОЛЬКО индикатор Recording
- judge — видит сессии, timeline, ставит verdict
- admin — создаёт контесты

## Принципы кода
- TypeScript strict, без any
- Все API routes валидируют через Zod
- shadcn/ui компоненты, не свои
- Никаких console.log в production
- Async с try/catch
- Supabase Realtime через каналы, НЕ polling
- Только App Router

## Приватность (критично)
- В таблице events поле key = null для обычных букв
- key заполняется только для спецклавиш (Backspace, Tab, Enter, Ctrl-комбинации)
- Финальный код хранится после submit
- Snapshots раз в 30 сек

## Терминология
- Session — попытка решения (START → SUBMIT)
- Event — keystroke событие
- Snapshot — состояние кода
- Anomaly — детектированный паттерн
- Level 1 — hard rules
- Level 2 — within-session drift
- Level 3 — NRC/PPM

## Что НЕ делать
- Не строй V1 — только hook в схеме
- Не делай realtime анализ
- Не пиши тесты (MVP)
- Не делай мобильную версию
- Не используй ML-библиотеки
