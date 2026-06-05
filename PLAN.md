# 🗺️ План разработки ESLint плагина: `eslint-plugin-vue-arch`

**Цель**: Создать production-ready, масштабируемый ESLint-плагин для Vue 3 / TypeScript проектов. Архитектура должна позволять легко добавлять новые правила в будущем.
**Текущая задача**: Реализация первого правила `no-watch-entire-props`.
**Описание правила**: Запрещает передачу всего объекта `props` (или переменной, содержащей пропсы) в качестве первого аргумента в `watch` или `watchEffect`, требуя использования геттера (например, `watch(() => props.id, ...)`).

---

## Этап 1: Инициализация и настройка окружения (Modern Stack)
- [ ] 1.1. Инициализировать проект: `npm init -y`.
- [ ] 1.2. Настроить `package.json`: 
  - `"name": "eslint-plugin-vue-arch"`
  - `"version": "0.1.0"`
  - `"type": "module"` (ESM)
  - `"main": "dist/index.js"`, `"types": "dist/index.d.ts"`
  - `"scripts": { "build": "tsup", "test": "vitest", "lint": "eslint ." }`
- [ ] 1.3. Установить dev-зависимости: 
  `npm i -D typescript tsup vitest eslint @typescript-eslint/utils vue-eslint-parser`
- [ ] 1.4. Создать `tsconfig.json` со строгим режимом (`"strict": true`, `"module": "NodeNext"`, `"moduleResolution": "NodeNext"`, `"target": "ES2022"`, `"outDir": "dist"`).
- [ ] 1.5. Создать `tsup.config.ts` для быстрой сборки (ESM + генерация d.ts + очистка dist).

## Этап 2: Масштабируемая архитектура директорий
- [ ] 2.1. Создать структуру папок, готовую к добавлению десятков правил:
  ```text
  src/
    ├── rules/
    │   ├── index.ts                   # Агрегатор всех правил (ключ-значение)
    │   └── no-watch-entire-props.ts   # Логика первого правила
    ├── utils/                         # Для будущих вспомогательных функций
    ├── configs/
    │   └── recommended.ts             # Базовая конфигурация плагина
    └── index.ts                       # Точка входа плагина (экспорт rules и configs)
  tests/
    └── rules/
        └── no-watch-entire-props.test.ts
  docs/
    └── rules/
        └── no-watch-entire-props.md
2.2. Настроить vitest.config.ts для запуска тестов.
Этап 3: Реализация правила no-watch-entire-props
3.1. Создать src/rules/no-watch-entire-props.ts.
3.2. Определить мета-данные: meta.type = 'problem', meta.docs.description, meta.messages (с ID ошибки, например, noEntireProps).
3.3. Реализовать логику AST-обхода (используя @typescript-eslint/utils и vue-eslint-parser):
Искать CallExpression, где callee.name (или callee.property.name) равно 'watch' или 'watchEffect'.
Проверять первый аргумент вызова:
Если это Identifier с именем props.
(Опционально для MVP): Если это Identifier, который был объявлен через деструктуризацию defineProps() (например, const p = defineProps(); watch(p, ...)).
3.4. Вызывать context.report() с понятным сообщением и suggest (автоисправлением), если это возможно, или просто с указанием на необходимость использования геттера () => props.specificProp.
Этап 4: Покрытие тестами (Vitest + RuleTester)
4.1. Настроить RuleTester из @typescript-eslint/utils в файле теста. Указать parser: 'vue-eslint-parser' и parserOptions: { ecmaVersion: 2022, sourceType: 'module', parser: '@typescript-eslint/parser' }.
4.2. Написать Valid кейсы (НЕ должны вызывать ошибку):
watch(() => props.id, (newVal) => { ... })
watchEffect(() => { console.log(props.id) })
watch(someRef, () => { ... }) (слежение за ref, а не за props)
4.3. Написать Invalid кейсы (ДОЛЖНЫ вызывать ошибку):
watch(props, (newProps) => { ... })
watchEffect(() => { doSomething(props) }) (если решим ловить и watchEffect, иначе только watch)
const p = defineProps(); watch(p, ...)
4.4. Запустить npm test и убедиться, что все тесты проходят (зеленые).
Этап 5: Интеграция и конфигурация плагина
5.1. Экспортировать новое правило в src/rules/index.ts как объект { 'no-watch-entire-props': rule }.
5.2. Создать src/configs/recommended.ts с предустановкой правила в режим 'error' или 'warn'.
5.3. Собрать всё в src/index.ts, экспортируя rules и configs (с поддержкой формата ESLint v9 Flat Config).
Этап 6: Документация
6.1. Создать docs/rules/no-watch-entire-props.md по стандарту ESLint:
Заголовок и описание.
Rule Details (почему это плохо).
Examples of incorrect code.
Examples of correct code.
Version (0.1.0).
6.2. Обновить корневой README.md: описание плагина, инструкция по установке (npm i -D eslint-plugin-vue-arch), пример конфигурации для eslint.config.js, таблица с реализованными правилами.
Этап 7: Локальная проверка (E2E)
7.1. Создать рядом с плагином папку test-app и инициализировать в ней реальный Vue 3 + Vite + TS проект (npm create vite@latest test-app -- --template vue-ts).
7.2. В test-app/package.json добавить зависимость: "eslint-plugin-vue-arch": "file:../".
7.3. Выполнить npm install в test-app.
7.4. Добавить плагин и правило в test-app/eslint.config.js.
7.5. Намеренно написать watch(props, ...) в test-app/src/App.vue и запустить npm run lint, чтобы убедиться, что плагин корректно подсвечивает ошибку.
Этап 8: Подготовка к публикации
8.1. Создать файл .npmignore (исключить: src/, tests/, *.ts, кроме dist/, docs/, README.md, LICENSE).
8.2. Добавить файл LICENSE (например, MIT).
8.3. Собрать проект (npm run build) и протестировать локальную упаковку командой npm pack. Проверить содержимое полученного .tgz архива.