# Аудит и проект интерфейса

Предыдущая версия разрывала учебный путь. Ученик начинал в маршруте, но раздел игр отправлял его в архивное приложение с собственными уроками, валютами, справочником и переключателем преподавателя. Ученик мог решить похожую задачу дважды и получить прогресс в двух разных местах. На ширине 375 px часть точек на карте имела зоны по 20–25 px.

## Принятые решения

| Область | Как устроена новая версия | Как проверить |
| --- | --- | --- |
| Навигация | Один основной маршрут и один вход в кабинет. Навыки и статус на самом маршруте | Из первой темы, итога и публикации нет переходов в архив. Старые адреса разделов ведут к маршруту |
| Следующий шаг | Главная предлагает вернуться к последнему начатому уроку. Список уроков показывает статусы | Начните вторую тему, вернитесь на главную, затем обновите страницу |
| Иллюстрация | Разрез дома поддерживает тему курса и появляется в первом разборе. Управление находится в обычных кнопках | Задание читается и выполняется без изображения |
| Практика | Три ситуации внутри уроков с подсказкой и понятным исходом. Для заявки и договорённости есть выбор нескольких полей | Сначала выберите неподходящий вариант, затем верный. Проверьте объяснение и итог |
| Учитель | Создание, предпросмотр, публикация в один курс и локальный результат ученика | Сохраните черновик и убедитесь, что он закрыт ученику. Опубликуйте и пройдите урок |
| Телефон | Одна колонка, кнопки ответа доступны касанием, важное действие в первом экране | На 320 и 375 px проверьте маршрут, практику и редактор без горизонтальной прокрутки |

## Визуальный язык

В оформлении используется светлый фон `#f6f7fb`, чернильный текст `#172044` и индиго `#3449c6` для действий. Дом, службы и соседи различаются цветом карточек и простыми пиктограммами. На широкой странице курс и навыки стоят рядом. На телефоне сначала видны следующий шаг и темы, затем навыки.

Обложка создана встроенным ImageGen и оптимизирована для сайта с сохранением прозрачности. Файл — [apartment-cutaway.webp](../apps/web/assets/apartment-cutaway.webp).

<details>
<summary>Запрос для иллюстрации</summary>

Use case: scientific-educational editorial illustration. Asset for the Russian language teenage school course about apartment buildings and utilities, no words in the actual image. Create one transparent background isolated vector-like 2.5D illustration of a compact four-story apartment building in architectural cutaway, from an isometric three-quarter perspective. Show a staircase in central cutaway, several warm lit rooms, clean blue water pipe running into basement from the street, a small tree and sidewalk on the same ground plinth. Bold editorial graphic shapes, polished modern city infrastructure educational diagram, deep navy ink contours, vivid periwinkle/cobalt, pale off-white, apricot orange and soft blue-teal accents, subtle paper surface, crisp clean edges. Target ages 13–17, mature curious magazine tone. Entire compact silhouette stays within the canvas with minimal transparent padding, composition has a broad landscape bounding box close to 4:3 and should sit on light lavender UI background. Minimum extra objects. Avoid text, labels, icon pins, arrows, UI, borders, photographic look, pixels or textural noise, people, drop shadow outside the illustration. Output genuine alpha transparency.
</details>

## Как развивать игры

В «Диспетчерской» выбранные пункты собирают бланк на экране, а правильная отправка меняет статус заявки. Следующее расширение — ответы диспетчера на конкретное пропущенное поле и разные виды неисправностей. «Разговор во дворе» может поддержать несколько разумных реплик и разные пути к рабочей договорённости. Правило для каждой новой механики одно: действие проверяет учебную цель и даёт понятное последствие. Иллюстрации отдельных сцен полезны, если показывают исходные условия и эффект решения.
