# Uch dizayn varianti / Три варианта дизайна

Сайт эти файлы не использует. Здесь лежат исходники трёх вариантов, пока не выбран один.

| id | Название | Идея |
| --- | --- | --- |
| `yol` | Дорога | Яркий пейзаж, курс — дорога с остановками-уроками, крупные кнопки, нижнее меню на телефоне |
| `daftar` | Тетрадь | Бумага в клетку, синие чернила, красная ручка учителя, закладки вместо бокового меню |
| `natija` | Результат | Тёмно-зелёное меню, каждый урок — восьмиконечная звезда, крупный процент прогресса |

## Файлы

- `site.patch.gz` — сами варианты: `src/design/` (токены, шрифты, рисунки, навигация) и правки компонентов.
- `demo.patch.gz` — демо-страница с переключателем и выдуманными данными. Ставится поверх `site.patch.gz`, в сайт не нужна.

## Как поставить вариант на сайт

Патчи сделаны от коммита `351aa16`. Они сжаты, чтобы Tailwind не читал из них классы и CSS сайта не менялся.

```sh
gunzip -c design-variants/site.patch.gz | git apply
```

Вариант выбирается одной строкой в `src/main.tsx`: `setDesign('yol')`, `setDesign('daftar')` или `setDesign('natija')`.
После выбора стоит удалить CSS, шрифты и рисунки двух остальных вариантов.

## Как собрать демо

```sh
gunzip -c design-variants/site.patch.gz | git apply
gunzip -c design-variants/demo.patch.gz | patch -p1
npx vite build -c vite.demo.mjs   # результат в out/
```

Картинки для демо: скопировать `public/images` в `out/images`. Чтобы открыть `out/index.html` как артефакт,
в нём `type="module" crossorigin` у скрипта меняется на `defer`.

Шрифты (Google Fonts, лицензия OFL): Baloo 2, Nunito, Literata, Golos Text, Caveat, Geologica, Onest.
