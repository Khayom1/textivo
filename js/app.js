/*! Textivo Text Studio | Author: Khayom Abdurahmonov | GitHub: https://github.com/Khayom1 | https://github.com/Khayom1/textivo */
(() => {
"use strict";
const $ = id => document.getElementById(id);
const editor = $("editor");
const animationScreen = $("animationScreen");
let savedRange = null, undoStack = [], redoStack = [], animationToken = 0;
window.TEXTIVO_BUILD = "v21";

const dict = {
en: {
 workspaceTitle:"Text workspace",writeLabel:"Add your lines in order",addLine:"＋ Add line",transparentBgLabel:"No background (transparent)",
 lineHint:"Each box is one text line. Press Enter to add the next line.",
 selectHint:"Select a word or letter, then apply styles only to that selection.",
 selectionTitle:"Selection styling",fontLabel:"Font family",sizeLabel:"Font size (px)",
 colorLabel:"Text color",highlightLabel:"Highlight color",spacingLabel:"Letter spacing (px)",
 wordSpacingLabel:"Word spacing (px)",weightLabel:"Font weight",alignLabel:"Alignment",
 applyStyle:"Apply to selection",clearStyle:"Clear style",selectAll:"Select all",
 selectionHelp:"On mobile, touch and hold a word or letter to select it.",
 canvasTitle:"Canvas & background",bgLabel:"Preview background",defaultColorLabel:"Default text color",
 shadowLabel:"Text shadow",previewTitle:"Live design preview",previewHint:"Your formatted text appears here.",
 animationTitle:"Text animation engine",typingLabel:"Typing speed — milliseconds per character",
 wordPauseLabel:"Pause after each word (ms)",deletingLabel:"Deleting speed — milliseconds per character",
 deletePauseLabel:"Pause before deleting (ms)",linePauseLabel:"Pause between lines (ms)",
 modeLabel:"Animation mode",exportTitle:"Export & projects",exportHint:"Projects are saved locally on this device.",
 authorLabel:"Created by",saveBtn:"Save project",playBtn:"▶ Play animation",stopBtn:"■ Stop",
 copyBtn:"Copy text",htmlBtn:"Export HTML",svgBtn:"Export SVG",pngBtn:"Export PNG",
 writeLabel:'Write each line in its own box',
 addLine:'＋ Add a new line',
 selectHint:'Select a word or letter, then apply styles only to that selection.',
 highlightLabel:'Text background (highlight)',
 applyStyle:'Apply to selected text',
 selectionHelp:'Your changes affect only the selected characters.',
 bgLabel:'Canvas background (all text)',
 transparentBgLabel:'No background — transparent canvas',
 defaultColorLabel:'Default text color (unformatted text)',
 selectGuideTitle:'Style any word or letter',
 selectGuide1:'Touch and hold a word or letter in the text above.',
 selectGuide2:'Drag the handles to select exactly what you want.',
 selectGuide3:'Choose font, size and colors below.',
 selectGuide4:'Tap “Apply to selected text”.',
 transparentHighlightLabel:'No background for selected text',
 workspaceTag:'STEP 1 · WRITE',
 selectionTag:'STEP 2 · STYLE',
 previewTag:'LIVE PREVIEW', ready:"Ready",playing:"Playing line",finished:"Animation finished",
 motionIntro:"Choose what moves, how it enters and exits, and how fast each part appears.", animateByLabel:"Animate by",entranceLabel:"Entrance effect",exitLabel:"Exit effect",unitDurationLabel:"Movement duration (ms)",unitDelayLabel:"Delay between parts (ms)",animateLine:"Whole line",animateWord:"Word by word",animateCharacter:"Character by character",effectFadeIn:"Fade in",effectRise:"Rise up",effectSlideLeft:"Slide from left",effectZoomIn:"Zoom in",effectBlurIn:"Blur in",effectPop:"Pop",effectNone:"No effect",effectFadeOut:"Fade out",effectDrop:"Drop down",effectSlideRight:"Slide right",effectZoomOut:"Zoom out",effectBlurOut:"Blur out"
},
ru: {
 workspaceTitle:"Рабочая область",writeLabel:"Добавляйте строки по порядку",addLine:"＋ Добавить строку",transparentBgLabel:"Без фона (прозрачный)",
 lineHint:"Каждое поле — отдельная строка. Нажмите Enter, чтобы добавить следующую.",
 selectHint:"Выделите слово или букву, чтобы изменить только эту часть.",
 selectionTitle:"Форматирование выделения",fontLabel:"Шрифт",sizeLabel:"Размер шрифта (px)",
 colorLabel:"Цвет текста",highlightLabel:"Цвет выделения",spacingLabel:"Интервал между буквами (px)",
 wordSpacingLabel:"Интервал между словами (px)",weightLabel:"Насыщенность",alignLabel:"Выравнивание",
 applyStyle:"Применить к выделению",clearStyle:"Сбросить стиль",selectAll:"Выделить всё",
 selectionHelp:"На телефоне нажмите и удерживайте слово или букву.",
 canvasTitle:"Холст и фон",bgLabel:"Фон предпросмотра",defaultColorLabel:"Основной цвет текста",
 shadowLabel:"Тень текста",previewTitle:"Предпросмотр",previewHint:"Здесь показан оформленный текст.",
 animationTitle:"Анимация текста",typingLabel:"Скорость печати — мс на символ",
 wordPauseLabel:"Пауза после слова (мс)",deletingLabel:"Скорость удаления — мс на символ",
 deletePauseLabel:"Пауза перед удалением (мс)",linePauseLabel:"Пауза между строками (мс)",
 modeLabel:"Режим анимации",exportTitle:"Экспорт и проекты",exportHint:"Проекты сохраняются на устройстве.",
 authorLabel:"Автор",saveBtn:"Сохранить проект",playBtn:"▶ Запустить",stopBtn:"■ Остановить",
 copyBtn:"Копировать текст",htmlBtn:"Экспорт HTML",svgBtn:"Экспорт SVG",pngBtn:"Экспорт PNG",
 writeLabel:'Введите каждую строку в отдельном поле',
 addLine:'＋ Добавить новую строку',
 highlightLabel:'Фон текста (подсветка)',
 applyStyle:'Применить к выделенному тексту',
 selectionHelp:'Изменения применяются только к выделенным символам.',
 bgLabel:'Фон холста (для всего текста)',
 transparentBgLabel:'Без фона — прозрачный холст',
 defaultColorLabel:'Основной цвет текста (без оформления)',
 selectGuideTitle:'Измените стиль любого слова или буквы',
 selectGuide1:'Нажмите и удерживайте слово или букву выше.',
 selectGuide2:'Перетащите маркеры, чтобы уточнить выделение.',
 selectGuide3:'Ниже выберите шрифт, размер и цвета.',
 selectGuide4:'Нажмите «Применить к выделенному тексту».',
 transparentHighlightLabel:'Без фона у выделенного текста',
 workspaceTag:'ШАГ 1 · ТЕКСТ',
 selectionTag:'ШАГ 2 · СТИЛЬ',
 previewTag:'ПРЕДПРОСМОТР', ready:"Готово",playing:"Воспроизводится строка",finished:"Анимация завершена",
 motionIntro:"Выберите, что анимировать, как элементы появляются и исчезают, и задайте скорость.", animateByLabel:"Анимировать по",entranceLabel:"Эффект появления",exitLabel:"Эффект исчезновения",unitDurationLabel:"Длительность движения (мс)",unitDelayLabel:"Пауза между элементами (мс)",animateLine:"Целая строка",animateWord:"По словам",animateCharacter:"По буквам",effectFadeIn:"Плавное появление",effectRise:"Снизу вверх",effectSlideLeft:"Слева",effectZoomIn:"Увеличение",effectBlurIn:"Появление с размытием",effectPop:"Пружина",effectNone:"Без эффекта",effectFadeOut:"Плавное исчезновение",effectDrop:"Падение вниз",effectSlideRight:"Вправо",effectZoomOut:"Уменьшение",effectBlurOut:"Исчезновение с размытием"
},
tg: {
 workspaceTitle:"Муҳаррири матн",writeLabel:"Сатрҳоро бо тартиб илова кун",addLine:"＋ Иловаи сатр",transparentBgLabel:"Бе фон (шаффоф)",
 lineHint:"Ҳар қуттӣ як сатри матн аст. Барои иловаи сатри навбатӣ Enter-ро пахш кун.",
 selectHint:"Калима ё ҳарфро интихоб кун, то танҳо ҳамон қисм тағйир ёбад.",
 selectionTitle:"Танзими қисми интихобшуда",fontLabel:"Навъи шрифт",sizeLabel:"Андозаи шрифт (px)",
 colorLabel:"Ранги матн",highlightLabel:"Ранги заминаи матн",spacingLabel:"Фосилаи ҳарфҳо (px)",
 wordSpacingLabel:"Фосилаи калимаҳо (px)",weightLabel:"Ғафсии шрифт",alignLabel:"Ҳамворкунӣ",
 applyStyle:"Татбиқ ба қисми интихобшуда",clearStyle:"Пок кардани услуб",selectAll:"Ҳамаро интихоб кун",
 selectionHelp:"Дар телефон калима ё ҳарфро пахш карда нигоҳ дор.",
 canvasTitle:"Саҳна ва фон",bgLabel:"Фони пешнамоиш",defaultColorLabel:"Ранги асосии матн",
 shadowLabel:"Сояи матн",previewTitle:"Пешнамоиши зинда",previewHint:"Матни ороишшуда дар ин ҷо пайдо мешавад.",
 animationTitle:"Аниматсияи матн",typingLabel:"Суръати навиштан — мс барои ҳарф",
 wordPauseLabel:"Таваққуф баъди калима (мс)",deletingLabel:"Суръати поккунӣ — мс барои ҳарф",
 deletePauseLabel:"Таваққуф пеш аз поккунӣ (мс)",linePauseLabel:"Таваққуф байни сатрҳо (мс)",
 modeLabel:"Реҷаи аниматсия",exportTitle:"Экспорт ва лоиҳаҳо",exportHint:"Лоиҳа дар ҳамин дастгоҳ сабт мешавад.",
 authorLabel:"Муаллиф",saveBtn:"Сабти лоиҳа",playBtn:"▶ Оғози аниматсия",stopBtn:"■ Қатъ кардан",
 copyBtn:"Нусхабардории матн",htmlBtn:"Экспорти HTML",svgBtn:"Экспорти SVG",pngBtn:"Экспорти PNG",
 writeLabel:'Ҳар сатрро дар майдони алоҳида навис',
 addLine:'＋ Иловаи сатри нав',
 highlightLabel:'Фони матн (ранги пасзамина)',
 applyStyle:'Татбиқ ба матни интихобшуда',
 selectionHelp:'Тағйирот танҳо ба ҳарфҳо ё калимаҳои интихобшуда татбиқ мешавад.',
 bgLabel:'Фони саҳна (барои тамоми матн)',
 transparentBgLabel:'Бе фон — саҳнаи шаффоф',
 defaultColorLabel:'Ранги асосии матн (бе услуби махсус)',
 selectGuideTitle:'Услуби ҳар калима ё ҳарфро тағйир деҳ',
 selectGuide1:'Калима ё ҳарфи лозимаро дар боло пахш карда нигоҳ дор.',
 selectGuide2:'Дастаҳои интихобро ҳаракат дода, қисми дилхоҳро интихоб кун.',
 selectGuide3:'Дар поён шрифт, андоза ва рангро интихоб кун.',
 selectGuide4:'Тугмаи «Татбиқ ба матни интихобшуда»-ро пахш кун.',
 transparentHighlightLabel:'Барои қисми интихобшуда фон набошад',
 workspaceTag:'ҚАДАМИ 1 · МАТН',
 selectionTag:'ҚАДАМИ 2 · УСЛУБ',
 previewTag:'ПЕШНАМОИШ', ready:"Тайёр",playing:"Сатри навбатӣ иҷро мешавад",finished:"Аниматсия анҷом ёфт",
 motionIntro:"Интихоб кун, ки чӣ ҳаракат кунад, чӣ гуна пайдо ва нопадид шавад ва бо кадом суръат.", animateByLabel:"Аниматсия аз рӯйи",entranceLabel:"Тарзи пайдоиш",exitLabel:"Тарзи нопадидшавӣ",unitDurationLabel:"Давомнокии ҳаракат (мс)",unitDelayLabel:"Таваққуф байни қисмҳо (мс)",animateLine:"Тамоми сатр",animateWord:"Калима ба калима",animateCharacter:"Ҳарф ба ҳарф",effectFadeIn:"Оҳиста пайдо шавад",effectRise:"Аз поён боло",effectSlideLeft:"Аз чап",effectZoomIn:"Калон шавад",effectBlurIn:"Бо хирагӣ пайдо шавад",effectPop:"Ҷаҳиш",effectNone:"Бе эффект",effectFadeOut:"Оҳиста нопадид шавад",effectDrop:"Ба поён фарояд",effectSlideRight:"Ба рост",effectZoomOut:"Хурд шавад",effectBlurOut:"Бо хирагӣ нопадид шавад"
}};
Object.assign(dict.en,{templatesLabel:"Start with a template",applyTemplate:"Use template",templatePlaceholder:"Choose a template…",templateQuote:"Quote card",templateAnnouncement:"Announcement",templateStudy:"Study card",templateCreator:"Creator title",templateMinimal:"Minimal statement",canvasPresetLabel:"Canvas format"});
Object.assign(dict.ru,{templatesLabel:"Начать с шаблона",applyTemplate:"Применить шаблон",templatePlaceholder:"Выберите шаблон…",templateQuote:"Карточка с цитатой",templateAnnouncement:"Объявление",templateStudy:"Учебная карточка",templateCreator:"Заголовок автора",templateMinimal:"Минимализм",canvasPresetLabel:"Формат холста"});
Object.assign(dict.tg,{templatesLabel:"Оғоз аз қолаб",applyTemplate:"Истифодаи қолаб",templatePlaceholder:"Қолабро интихоб кун…",templateQuote:"Корти иқтибос",templateAnnouncement:"Эълон",templateStudy:"Корти омӯзишӣ",templateCreator:"Сарлавҳаи эҷодӣ",templateMinimal:"Тарҳи минималӣ",canvasPresetLabel:"Андозаи саҳна"});
Object.assign(dict.en,{textToolsIntro:"Clean, find, replace, and organize words without leaving your studio.",searchReplaceTitle:"Find and replace",findLabel:"Find text",replaceLabel:"Replace with",findPlaceholder:"Enter a word or phrase",replacePlaceholder:"Replacement text",replaceNext:"Replace first",replaceAll:"Replace all",caseToolsTitle:"Change letter case",upperLabel:"UPPERCASE",lowerLabel:"lowercase",titleCaseLabel:"Title Case",cleanupToolsTitle:"Clean and organize lines",trimSpaces:"Normalize spaces",removeBlank:"Remove empty lines",dedupeLines:"Remove duplicates",sortLines:"Sort A–Z",readyTools:"Ready. Changes can be undone.",statsLabel:"Characters: {chars} · Words: {words} · Lines: {lines}",searchMissing:"Enter text to find.",notFound:"No match found.",replacedOne:"Replaced one match.",replacedMany:"Replaced {count} matches.",noChange:"No changes were needed.",changedText:"Text updated. Use Undo to reverse the change.",removedBlank:"Removed {count} empty lines.",removedDuplicates:"Removed {count} duplicate lines.",sortedLines:"Lines sorted A–Z.",spacesCleaned:"Extra spaces cleaned."});
Object.assign(dict.ru,{textToolsIntro:"Очищайте текст, находите и заменяйте слова, упорядочивайте строки прямо в студии.",searchReplaceTitle:"Поиск и замена",findLabel:"Найти текст",replaceLabel:"Заменить на",findPlaceholder:"Введите слово или фразу",replacePlaceholder:"Новый текст",replaceNext:"Заменить первое",replaceAll:"Заменить всё",caseToolsTitle:"Регистр букв",upperLabel:"ВЕРХНИЙ РЕГИСТР",lowerLabel:"нижний регистр",titleCaseLabel:"Каждое Слово",cleanupToolsTitle:"Очистка и порядок строк",trimSpaces:"Убрать лишние пробелы",removeBlank:"Удалить пустые строки",dedupeLines:"Удалить повторы",sortLines:"Сортировать А–Я",readyTools:"Готово. Изменения можно отменить.",statsLabel:"Символов: {chars} · Слов: {words} · Строк: {lines}",searchMissing:"Введите текст для поиска.",notFound:"Совпадений не найдено.",replacedOne:"Одно совпадение заменено.",replacedMany:"Заменено совпадений: {count}.",noChange:"Изменения не требуются.",changedText:"Текст обновлён. Нажмите «Отменить», чтобы вернуть его.",removedBlank:"Удалено пустых строк: {count}.",removedDuplicates:"Удалено повторов: {count}.",sortedLines:"Строки отсортированы А–Я.",spacesCleaned:"Лишние пробелы удалены."});
Object.assign(dict.tg,{textToolsIntro:"Матнро тоза кун, калима ёб ва иваз намо, сатрҳоро ба тартиб дарор.",searchReplaceTitle:"Ҷустуҷӯ ва ивазкунӣ",findLabel:"Матни ҷустуҷӯшаванда",replaceLabel:"Иваз кардан бо",findPlaceholder:"Калима ё ибораро навис",replacePlaceholder:"Матни нав",replaceNext:"Иваз кардани аввал",replaceAll:"Ҳамаро иваз кун",caseToolsTitle:"Тағйири ҳарфҳои калон ва хурд",upperLabel:"ҲАМА КАЛОН",lowerLabel:"ҳама хурд",titleCaseLabel:"Ҳар Калима Калон",cleanupToolsTitle:"Тозакунӣ ва тартиби сатрҳо",trimSpaces:"Фосилаҳои зиёдатиро тоза кун",removeBlank:"Сатрҳои холиро пок кун",dedupeLines:"Такрори сатрҳоро пок кун",sortLines:"Аз А то Я тартиб деҳ",readyTools:"Тайёр. Тағйиротро баргардондан мумкин аст.",statsLabel:"Аломатҳо: {chars} · Калимаҳо: {words} · Сатрҳо: {lines}",searchMissing:"Аввал матни ҷустуҷӯшавандаро навис.",notFound:"Ягон мувофиқат ёфт нашуд.",replacedOne:"Як мувофиқат иваз шуд.",replacedMany:"Миқдори ивазшуда: {count}.",noChange:"Тағйирот лозим набуд.",changedText:"Матн тағйир ёфт. Барои баргардондан Undo-ро пахш кун.",removedBlank:"Сатрҳои холии покшуда: {count}.",removedDuplicates:"Такрорҳои покшуда: {count}.",sortedLines:"Сатрҳо аз А то Я тартиб дода шуданд.",spacesCleaned:"Фосилаҳои зиёдатӣ тоза шуданд."});
Object.assign(dict.en,{replaceNextBtn:"Replace first",replaceAllBtn:"Replace all",upperBtn:"UPPERCASE",lowerBtn:"lowercase",titleCaseBtn:"Title Case",trimSpacesBtn:"Normalize spaces",removeBlankBtn:"Remove empty lines",dedupeLinesBtn:"Remove duplicates",sortLinesBtn:"Sort A–Z"});
Object.assign(dict.ru,{replaceNextBtn:"Заменить первое",replaceAllBtn:"Заменить всё",upperBtn:"ВЕРХНИЙ РЕГИСТР",lowerBtn:"нижний регистр",titleCaseBtn:"Каждое Слово",trimSpacesBtn:"Убрать лишние пробелы",removeBlankBtn:"Удалить пустые строки",dedupeLinesBtn:"Удалить повторы",sortLinesBtn:"Сортировать А–Я"});
Object.assign(dict.tg,{replaceNextBtn:"Иваз кардани аввал",replaceAllBtn:"Ҳамаро иваз кун",upperBtn:"ҲАМА КАЛОН",lowerBtn:"ҳама хурд",titleCaseBtn:"Ҳар Калима Калон",trimSpacesBtn:"Фосилаҳоро тоза кун",removeBlankBtn:"Сатрҳои холиро пок кун",dedupeLinesBtn:"Такрорҳоро пок кун",sortLinesBtn:"Аз А то Я"});
Object.assign(dict.en,{textToolsTitle:"Text tools",textToolsStatus:"Ready. Changes can be undone."});
Object.assign(dict.ru,{textToolsTitle:"Инструменты текста",textToolsStatus:"Готово. Изменения можно отменить."});
Object.assign(dict.tg,{textToolsTitle:"Асбобҳои матн",textToolsStatus:"Тайёр. Тағйиротро баргардондан мумкин аст."});
Object.assign(dict.en,{
 projectImportBtn:"Import project JSON",importConfirm:"Replace the current workspace with this project?",
 importInvalid:"Could not open this Textivo project. Check the JSON file. Your current project is unchanged.",
  "importNewer": "This project uses a newer format. Update Textivo before opening it. Your current project is unchanged.",
 importLarge:"The project file exceeds the 2 MB limit.",importDone:"Project imported."
});
Object.assign(dict.ru,{
 projectImportBtn:"Импорт проекта из JSON",importConfirm:"Заменить текущий проект выбранным?",
 importInvalid:"Не удалось открыть проект Textivo. Проверьте файл JSON. Текущий проект не изменён.",
  "importNewer": "Этот проект использует более новый формат. Обновите Textivo перед открытием. Текущий проект не изменён.",
 importLarge:"Размер файла проекта превышает 2 МБ.",importDone:"Проект импортирован."
});
Object.assign(dict.tg,{
 projectImportBtn:"Ворид кардани лоиҳа аз JSON",importConfirm:"Лоиҳаи ҷориро бо лоиҳаи интихобшуда иваз мекунед?",
 importInvalid:"Лоиҳаи Textivo кушода нашуд. Файли JSON-ро санҷед. Лоиҳаи ҷорӣ тағйир наёфт.",
  "importNewer": "Ин лоиҳа формати навтар дорад. Пеш аз кушодан Textivo-ро нав кунед. Лоиҳаи ҷорӣ бетағйир монд.",
 importLarge:"Андозаи файли лоиҳа аз 2 МБ зиёд аст.",importDone:"Лоиҳа ворид шуд."
});
// Spanish is staged until the complete studio UI and export flows are reviewed.
dict.es = {
  "workspaceTitle": "Espacio de trabajo de texto",
  "writeLabel": "Escribe cada línea en su propio campo",
  "addLine": "＋ Añadir una línea",
  "transparentBgLabel": "Sin fondo: lienzo transparente",
  "lineHint": "Cada campo contiene una línea. Pulsa Intro para añadir la siguiente.",
  "selectHint": "Selecciona una palabra o letra y aplica estilos solo a esa selección.",
  "selectionTitle": "Estilo de la selección",
  "fontLabel": "Familia tipográfica",
  "sizeLabel": "Tamaño de letra (px)",
  "colorLabel": "Color del texto",
  "highlightLabel": "Fondo del texto (resaltado)",
  "spacingLabel": "Espaciado entre letras (px)",
  "wordSpacingLabel": "Espaciado entre palabras (px)",
  "weightLabel": "Grosor de la letra",
  "alignLabel": "Alineación",
  "applyStyle": "Aplicar al texto seleccionado",
  "clearStyle": "Quitar estilo",
  "selectAll": "Seleccionar todo",
  "selectionHelp": "Los cambios solo afectan a los caracteres seleccionados.",
  "canvasTitle": "Lienzo y fondo",
  "bgLabel": "Fondo del lienzo (todo el texto)",
  "defaultColorLabel": "Color de texto predeterminado (sin formato)",
  "shadowLabel": "Sombra del texto",
  "previewTitle": "Vista previa en directo",
  "previewHint": "Aquí aparece el texto con formato.",
  "animationTitle": "Motor de animación de texto",
  "typingLabel": "Velocidad de escritura (ms por carácter)",
  "wordPauseLabel": "Pausa después de cada palabra (ms)",
  "deletingLabel": "Velocidad de borrado (ms por carácter)",
  "deletePauseLabel": "Pausa antes de borrar (ms)",
  "linePauseLabel": "Pausa entre líneas (ms)",
  "modeLabel": "Modo de animación",
  "exportTitle": "Exportación y proyectos",
  "exportHint": "Los proyectos se guardan localmente en este dispositivo.",
  "authorLabel": "Creado por",
  "saveBtn": "Guardar proyecto",
  "playBtn": "▶ Reproducir animación",
  "stopBtn": "■ Detener",
  "copyBtn": "Copiar texto",
  "htmlBtn": "Exportar HTML",
  "svgBtn": "Exportar SVG",
  "pngBtn": "Exportar PNG",
  "selectGuideTitle": "Aplica estilo a cualquier palabra o letra",
  "selectGuide1": "Mantén pulsada una palabra o letra en el texto de arriba.",
  "selectGuide2": "Arrastra los controles para seleccionar exactamente lo que quieras.",
  "selectGuide3": "Elige la fuente, el tamaño y los colores a continuación.",
  "selectGuide4": "Pulsa «Aplicar al texto seleccionado».",
  "transparentHighlightLabel": "Sin fondo para el texto seleccionado",
  "workspaceTag": "PASO 1 · ESCRIBIR",
  "selectionTag": "PASO 2 · DISEÑAR",
  "previewTag": "VISTA PREVIA EN DIRECTO",
  "ready": "Listo",
  "playing": "Reproduciendo línea",
  "finished": "Animación finalizada",
  "motionIntro": "Elige qué se mueve, cómo entra y sale y a qué velocidad aparece cada parte.",
  "animateByLabel": "Animar por",
  "entranceLabel": "Efecto de entrada",
  "exitLabel": "Efecto de salida",
  "unitDurationLabel": "Duración del movimiento (ms)",
  "unitDelayLabel": "Pausa entre partes (ms)",
  "animateLine": "Línea completa",
  "animateWord": "Palabra por palabra",
  "animateCharacter": "Carácter por carácter",
  "effectFadeIn": "Aparición gradual",
  "effectRise": "Subir desde abajo",
  "effectSlideLeft": "Deslizar desde la izquierda",
  "effectZoomIn": "Acercar",
  "effectBlurIn": "Aparecer desde el desenfoque",
  "effectPop": "Rebote",
  "effectNone": "Sin efecto",
  "effectFadeOut": "Desaparición gradual",
  "effectDrop": "Caer hacia abajo",
  "effectSlideRight": "Deslizar hacia la derecha",
  "effectZoomOut": "Alejar",
  "effectBlurOut": "Desaparecer con desenfoque",
  "templatesLabel": "Empezar con una plantilla",
  "applyTemplate": "Usar plantilla",
  "templatePlaceholder": "Elige una plantilla…",
  "templateQuote": "Tarjeta de cita",
  "templateAnnouncement": "Anuncio",
  "templateStudy": "Tarjeta de estudio",
  "templateCreator": "Título creativo",
  "templateMinimal": "Mensaje minimalista",
  "canvasPresetLabel": "Formato del lienzo",
  "textToolsIntro": "Limpia, busca, reemplaza y organiza palabras sin salir de tu estudio.",
  "searchReplaceTitle": "Buscar y reemplazar",
  "findLabel": "Buscar texto",
  "replaceLabel": "Reemplazar por",
  "findPlaceholder": "Escribe una palabra o frase",
  "replacePlaceholder": "Texto de reemplazo",
  "replaceNext": "Reemplazar primera coincidencia",
  "replaceAll": "Reemplazar todo",
  "caseToolsTitle": "Cambiar mayúsculas y minúsculas",
  "upperLabel": "MAYÚSCULAS",
  "lowerLabel": "minúsculas",
  "titleCaseLabel": "Iniciales En Mayúscula",
  "cleanupToolsTitle": "Limpiar y organizar líneas",
  "trimSpaces": "Normalizar espacios",
  "removeBlank": "Eliminar líneas vacías",
  "dedupeLines": "Eliminar duplicados",
  "sortLines": "Ordenar A–Z",
  "readyTools": "Listo. Puedes deshacer los cambios.",
  "statsLabel": "Caracteres: {chars} · Palabras: {words} · Líneas: {lines}",
  "searchMissing": "Escribe el texto que quieres buscar.",
  "notFound": "No se encontraron coincidencias.",
  "replacedOne": "Se reemplazó una coincidencia.",
  "replacedMany": "Coincidencias reemplazadas: {count}.",
  "noChange": "No fue necesario hacer cambios.",
  "changedText": "Texto actualizado. Usa Deshacer para revertir el cambio.",
  "removedBlank": "Líneas vacías eliminadas: {count}.",
  "removedDuplicates": "Líneas duplicadas eliminadas: {count}.",
  "sortedLines": "Líneas ordenadas de A a Z.",
  "spacesCleaned": "Se eliminaron los espacios sobrantes.",
  "replaceNextBtn": "Reemplazar primera coincidencia",
  "replaceAllBtn": "Reemplazar todo",
  "upperBtn": "MAYÚSCULAS",
  "lowerBtn": "minúsculas",
  "titleCaseBtn": "Iniciales En Mayúscula",
  "trimSpacesBtn": "Normalizar espacios",
  "removeBlankBtn": "Eliminar líneas vacías",
  "dedupeLinesBtn": "Eliminar duplicados",
  "sortLinesBtn": "Ordenar A–Z",
  "textToolsTitle": "Herramientas de texto",
  "textToolsStatus": "Listo. Puedes deshacer los cambios.",
  "projectImportBtn": "Importar proyecto JSON",
  "importConfirm": "¿Reemplazar el espacio de trabajo actual por este proyecto?",
  "importInvalid": "No se pudo abrir el proyecto de Textivo. Comprueba el archivo JSON. Tu proyecto actual no ha cambiado.",
  "importNewer": "Este proyecto usa un formato más reciente. Actualiza Textivo antes de abrirlo. El proyecto actual no ha cambiado.",
  "importLarge": "El archivo del proyecto supera el límite de 2 MB.",
  "importDone": "Proyecto importado."
};
Object.assign(dict.en, {
  "heroEyebrow": "PROFESSIONAL TYPOGRAPHY STUDIO",
  "heroLead": "Your text.",
  "heroTail": "Your rules.",
  "heroSub": "Design every character exactly the way you imagine it.",
  "languageLabel": "Language",
  "documentTitle": "Textivo — Typography Studio",
  "quickEditTag": "QUICK EDIT",
  "motionTag": "MOTION",
  "undoBtn": "↶ Undo",
  "redoBtn": "↷ Redo",
  "resetBtn": "Reset",
  "styleBold": "Bold",
  "styleItalic": "Italic",
  "styleUnderline": "Underline",
  "styleStrike": "Strikethrough",
  "weightRegular": "Regular",
  "weightMedium": "Medium",
  "weightSemiBold": "Semi-bold",
  "weightBold": "Bold",
  "weightBlack": "Black",
  "alignLeft": "Left",
  "alignCenter": "Center",
  "alignRight": "Right",
  "alignJustify": "Justify",
  "presetLandscape": "Landscape · 16:9",
  "presetSquare": "Square · 1:1",
  "presetStory": "Story · 9:16",
  "presetPortrait": "Portrait · 4:5",
  "shadowNone": "None",
  "shadowSoft": "Soft shadow",
  "shadowPurple": "Purple glow",
  "shadowCyan": "Neon cyan",
  "loopOnce": "Play once",
  "loopForever": "Loop forever",
  "loopType": "Typing only",
  "loopDelete": "Deleting only",
  "githubLabel": "@Khayom1 on GitHub",
  "independentLabel": "Independent project",
  "templateMissing": "Choose a template first.",
  "selectWordFirst": "Select a word or letter in the text editor first.",
  "styleFailed": "Could not apply the style to this selection.",
  "selectTextFirst": "Select text first.",
  "resetConfirm": "Reset text?",
  "saveLarge": "Project exceeds the 2 MB local-storage limit.",
  "saveDone": "Saved ✓",
  "saveRetry": "Save failed — retry",
  "saveFailed": "Could not finish saving. Keep this page open, export a project JSON backup, or retry Save. Do not assume the latest changes were saved.",
  "copied": "Copied.",
  "clipboardFailed": "Clipboard access is not available. Select and copy the text manually.",
  "svgFailed": "SVG export failed: {reason}",
  "animationEmpty": "No text to animate",
  "animationPreparing": "Preparing animation…",
  "animationFailed": "Animation error: {reason}",
  "animationLine": "Playing line {line}/{total}",
  "portableHtmlBtn": "Export animated HTML",
  "projectJsonBtn": "Export project JSON"
});
Object.assign(dict.ru, {
  "heroEyebrow": "ПРОФЕССИОНАЛЬНАЯ СТУДИЯ ТИПОГРАФИКИ",
  "heroLead": "Ваш текст.",
  "heroTail": "Ваши правила.",
  "heroSub": "Оформляйте каждый символ так, как вы его представляете.",
  "languageLabel": "Язык",
  "documentTitle": "Textivo — Студия типографики",
  "quickEditTag": "БЫСТРАЯ ПРАВКА",
  "motionTag": "АНИМАЦИЯ",
  "undoBtn": "↶ Отменить",
  "redoBtn": "↷ Повторить",
  "resetBtn": "Сбросить",
  "styleBold": "Полужирный",
  "styleItalic": "Курсив",
  "styleUnderline": "Подчёркивание",
  "styleStrike": "Зачёркивание",
  "weightRegular": "Обычный",
  "weightMedium": "Средний",
  "weightSemiBold": "Полужирный",
  "weightBold": "Жирный",
  "weightBlack": "Сверхжирный",
  "alignLeft": "Влево",
  "alignCenter": "По центру",
  "alignRight": "Вправо",
  "alignJustify": "По ширине",
  "presetLandscape": "Альбом · 16:9",
  "presetSquare": "Квадрат · 1:1",
  "presetStory": "История · 9:16",
  "presetPortrait": "Портрет · 4:5",
  "shadowNone": "Без тени",
  "shadowSoft": "Мягкая тень",
  "shadowPurple": "Фиолетовое свечение",
  "shadowCyan": "Неоновый голубой",
  "loopOnce": "Один раз",
  "loopForever": "Повторять",
  "loopType": "Только печать",
  "loopDelete": "Только удаление",
  "githubLabel": "@Khayom1 на GitHub",
  "independentLabel": "Независимый проект",
  "templateMissing": "Сначала выберите шаблон.",
  "selectWordFirst": "Сначала выделите слово или букву в редакторе.",
  "styleFailed": "Не удалось применить стиль к выделению.",
  "selectTextFirst": "Сначала выделите текст.",
  "resetConfirm": "Сбросить текст?",
  "saveLarge": "Проект превышает ограничение локального хранения в 2 МБ.",
  "saveDone": "Сохранено ✓",
  "saveRetry": "Не сохранено — повторить",
  "saveFailed": "Не удалось завершить сохранение. Не закрывайте страницу, экспортируйте резервную копию JSON или повторите сохранение. Не считайте последние изменения сохранёнными.",
  "copied": "Скопировано.",
  "clipboardFailed": "Буфер обмена недоступен. Выделите и скопируйте текст вручную.",
  "svgFailed": "Ошибка экспорта SVG: {reason}",
  "animationEmpty": "Нет текста для анимации",
  "animationPreparing": "Подготовка анимации…",
  "animationFailed": "Ошибка анимации: {reason}",
  "animationLine": "Строка {line}/{total}",
  "portableHtmlBtn": "Экспорт анимированного HTML",
  "projectJsonBtn": "Экспорт проекта JSON"
});
Object.assign(dict.tg, {
  "heroEyebrow": "СТУДИЯИ КАСБИИ ТИПОГРАФИЯ",
  "heroLead": "Матни ту.",
  "heroTail": "Қоидаҳои ту.",
  "heroSub": "Ҳар аломатро тавре ороиш деҳ, ки тасаввур мекунӣ.",
  "languageLabel": "Забон",
  "documentTitle": "Textivo — Студияи типография",
  "quickEditTag": "ТАҲРИРИ ЗУД",
  "motionTag": "ҲАРАКАТ",
  "undoBtn": "↶ Баргардон",
  "redoBtn": "↷ Такрор кун",
  "resetBtn": "Аз нав оғоз кун",
  "styleBold": "Ғафс",
  "styleItalic": "Курсив",
  "styleUnderline": "Зерхат",
  "styleStrike": "Хатзада",
  "weightRegular": "Одӣ",
  "weightMedium": "Миёна",
  "weightSemiBold": "Нимғафс",
  "weightBold": "Ғафс",
  "weightBlack": "Хеле ғафс",
  "alignLeft": "Ба чап",
  "alignCenter": "Ба марказ",
  "alignRight": "Ба рост",
  "alignJustify": "Аз ду тараф",
  "presetLandscape": "Уфуқӣ · 16:9",
  "presetSquare": "Мураббаъ · 1:1",
  "presetStory": "Ҳикоя · 9:16",
  "presetPortrait": "Амудӣ · 4:5",
  "shadowNone": "Бе соя",
  "shadowSoft": "Сояи нарм",
  "shadowPurple": "Дурахши бунафш",
  "shadowCyan": "Дурахши кабуди неонӣ",
  "loopOnce": "Як бор",
  "loopForever": "Ҳамеша такрор кун",
  "loopType": "Танҳо навиштан",
  "loopDelete": "Танҳо пок кардан",
  "githubLabel": "@Khayom1 дар GitHub",
  "independentLabel": "Лоиҳаи мустақил",
  "templateMissing": "Аввал қолабро интихоб кун.",
  "selectWordFirst": "Аввал калима ё ҳарфро дар муҳаррир интихоб кун.",
  "styleFailed": "Услуб ба қисми интихобшуда татбиқ нашуд.",
  "selectTextFirst": "Аввал матнро интихоб кун.",
  "resetConfirm": "Матнро аз нав оғоз мекунӣ?",
  "saveLarge": "Лоиҳа аз ҳадди 2 МБ-и хотираи маҳаллӣ зиёд аст.",
  "saveDone": "Сабт шуд ✓",
  "saveRetry": "Сабт нашуд — такрор кун",
  "saveFailed": "Сабт ба анҷом нарасид. Саҳифаро набандед, нусхаи эҳтиётии JSON гиред ё сабтро такрор кунед. Тағйироти охиринро сабтшуда ҳисоб накунед.",
  "copied": "Нусха гирифта шуд.",
  "clipboardFailed": "Дастрасӣ ба ҳофизаи нусхабардорӣ нест. Матнро дастӣ интихоб ва нусхабардорӣ кун.",
  "svgFailed": "Экспорти SVG ноком шуд: {reason}",
  "animationEmpty": "Матне барои аниматсия нест",
  "animationPreparing": "Аниматсия омода мешавад…",
  "animationFailed": "Хатои аниматсия: {reason}",
  "animationLine": "Сатри {line}/{total} иҷро мешавад",
  "portableHtmlBtn": "Экспорти HTML-и аниматсионӣ",
  "projectJsonBtn": "Экспорти лоиҳа ба JSON"
});
Object.assign(dict.es, {
  "heroEyebrow": "ESTUDIO PROFESIONAL DE TIPOGRAFÍA",
  "heroLead": "Tu texto.",
  "heroTail": "Tus reglas.",
  "heroSub": "Diseña cada carácter tal como lo imaginas.",
  "languageLabel": "Idioma",
  "documentTitle": "Textivo — Estudio de tipografía",
  "quickEditTag": "EDICIÓN RÁPIDA",
  "motionTag": "ANIMACIÓN",
  "undoBtn": "↶ Deshacer",
  "redoBtn": "↷ Rehacer",
  "resetBtn": "Restablecer",
  "styleBold": "Negrita",
  "styleItalic": "Cursiva",
  "styleUnderline": "Subrayado",
  "styleStrike": "Tachado",
  "weightRegular": "Normal",
  "weightMedium": "Medio",
  "weightSemiBold": "Seminegrita",
  "weightBold": "Negrita",
  "weightBlack": "Extranegra",
  "alignLeft": "Izquierda",
  "alignCenter": "Centro",
  "alignRight": "Derecha",
  "alignJustify": "Justificar",
  "presetLandscape": "Horizontal · 16:9",
  "presetSquare": "Cuadrado · 1:1",
  "presetStory": "Historia · 9:16",
  "presetPortrait": "Vertical · 4:5",
  "shadowNone": "Sin sombra",
  "shadowSoft": "Sombra suave",
  "shadowPurple": "Resplandor morado",
  "shadowCyan": "Cian neón",
  "loopOnce": "Reproducir una vez",
  "loopForever": "Repetir en bucle",
  "loopType": "Solo escritura",
  "loopDelete": "Solo borrado",
  "githubLabel": "@Khayom1 en GitHub",
  "independentLabel": "Proyecto independiente",
  "templateMissing": "Elige una plantilla primero.",
  "selectWordFirst": "Selecciona primero una palabra o letra en el editor.",
  "styleFailed": "No se pudo aplicar el estilo a esta selección.",
  "selectTextFirst": "Selecciona primero el texto.",
  "resetConfirm": "¿Restablecer el texto?",
  "saveLarge": "El proyecto supera el límite de almacenamiento local de 2 MB.",
  "saveDone": "Guardado ✓",
  "saveRetry": "Error al guardar — reintentar",
  "saveFailed": "No se pudo completar el guardado. Mantén esta página abierta, exporta una copia de seguridad JSON del proyecto o vuelve a guardar. No des por guardados los últimos cambios.",
  "copied": "Texto copiado.",
  "clipboardFailed": "No se puede acceder al portapapeles. Selecciona y copia el texto manualmente.",
  "svgFailed": "Error al exportar SVG: {reason}",
  "animationEmpty": "No hay texto para animar",
  "animationPreparing": "Preparando animación…",
  "animationFailed": "Error de animación: {reason}",
  "animationLine": "Reproduciendo línea {line}/{total}",
  "portableHtmlBtn": "Exportar HTML animado",
  "projectJsonBtn": "Exportar proyecto JSON"
});
Object.assign(dict.en,{staticExportTitle:"Textivo Export",staticExportCredit:"Created with Textivo"});
Object.assign(dict.ru,{staticExportTitle:"Экспорт Textivo",staticExportCredit:"Создано в Textivo"});
Object.assign(dict.tg,{staticExportTitle:"Экспорти Textivo",staticExportCredit:"Бо Textivo сохта шудааст"});
Object.assign(dict.es,{staticExportTitle:"Exportación de Textivo",staticExportCredit:"Creado con Textivo"});
dict.fr = {
  "workspaceTitle": "Espace de travail du texte",
  "writeLabel": "Écrivez chaque ligne dans son propre champ",
  "addLine": "＋ Ajouter une ligne",
  "transparentBgLabel": "Sans arrière-plan — zone de création transparente",
  "lineHint": "Chaque champ contient une ligne. Appuyez sur Entrée pour ajouter la suivante.",
  "selectHint": "Sélectionnez un mot ou une lettre, puis appliquez les styles à cette seule sélection.",
  "selectionTitle": "Mise en forme de la sélection",
  "fontLabel": "Police de caractères",
  "sizeLabel": "Taille de police (px)",
  "colorLabel": "Couleur du texte",
  "highlightLabel": "Fond du texte (surlignage)",
  "spacingLabel": "Espacement des lettres (px)",
  "wordSpacingLabel": "Espacement des mots (px)",
  "weightLabel": "Graisse de la police",
  "alignLabel": "Alignement",
  "applyStyle": "Appliquer au texte sélectionné",
  "clearStyle": "Effacer la mise en forme",
  "selectAll": "Tout sélectionner",
  "selectionHelp": "Les modifications ne concernent que les caractères sélectionnés.",
  "canvasTitle": "Zone de création et arrière-plan",
  "bgLabel": "Arrière-plan de la zone de création (tout le texte)",
  "defaultColorLabel": "Couleur du texte par défaut (sans mise en forme)",
  "shadowLabel": "Ombre du texte",
  "previewTitle": "Aperçu en direct",
  "previewHint": "Le texte mis en forme apparaît ici.",
  "animationTitle": "Animation du texte",
  "typingLabel": "Vitesse de saisie — millisecondes par caractère",
  "wordPauseLabel": "Pause après chaque mot (ms)",
  "deletingLabel": "Vitesse d’effacement — millisecondes par caractère",
  "deletePauseLabel": "Pause avant l’effacement (ms)",
  "linePauseLabel": "Pause entre les lignes (ms)",
  "modeLabel": "Mode d’animation",
  "exportTitle": "Exportation et projets",
  "exportHint": "Les projets sont enregistrés localement sur cet appareil.",
  "authorLabel": "Créé par",
  "saveBtn": "Enregistrer le projet",
  "playBtn": "▶ Lancer l’animation",
  "stopBtn": "■ Arrêter",
  "copyBtn": "Copier le texte",
  "htmlBtn": "Exporter en HTML",
  "svgBtn": "Exporter en SVG",
  "pngBtn": "Exporter en PNG",
  "selectGuideTitle": "Mettez en forme n’importe quel mot ou lettre",
  "selectGuide1": "Dans le texte ci-dessus, appuyez longuement sur un mot ou une lettre.",
  "selectGuide2": "Faites glisser les poignées pour ajuster la sélection.",
  "selectGuide3": "Choisissez la police, la taille et les couleurs ci-dessous.",
  "selectGuide4": "Appuyez sur « Appliquer au texte sélectionné ».",
  "transparentHighlightLabel": "Sans arrière-plan pour le texte sélectionné",
  "workspaceTag": "ÉTAPE 1 · ÉCRIRE",
  "selectionTag": "ÉTAPE 2 · METTRE EN FORME",
  "previewTag": "APERÇU EN DIRECT",
  "ready": "Prêt",
  "playing": "Lecture de la ligne",
  "finished": "Animation terminée",
  "motionIntro": "Choisissez les éléments à animer, leurs effets d’entrée et de sortie, ainsi que leur vitesse.",
  "animateByLabel": "Animer par",
  "entranceLabel": "Effet d’entrée",
  "exitLabel": "Effet de sortie",
  "unitDurationLabel": "Durée du mouvement (ms)",
  "unitDelayLabel": "Délai entre les éléments (ms)",
  "animateLine": "Ligne entière",
  "animateWord": "Mot par mot",
  "animateCharacter": "Caractère par caractère",
  "effectFadeIn": "Apparition en fondu",
  "effectRise": "Montée",
  "effectSlideLeft": "Glissement depuis la gauche",
  "effectZoomIn": "Zoom avant",
  "effectBlurIn": "Apparition avec mise au point",
  "effectPop": "Rebond",
  "effectNone": "Aucun effet",
  "effectFadeOut": "Disparition en fondu",
  "effectDrop": "Descente",
  "effectSlideRight": "Glissement vers la droite",
  "effectZoomOut": "Zoom arrière",
  "effectBlurOut": "Disparition dans le flou",
  "templatesLabel": "Commencer avec un modèle",
  "applyTemplate": "Utiliser le modèle",
  "templatePlaceholder": "Choisissez un modèle…",
  "templateQuote": "Carte de citation",
  "templateAnnouncement": "Annonce",
  "templateStudy": "Fiche d’étude",
  "templateCreator": "Titre créatif",
  "templateMinimal": "Message minimaliste",
  "canvasPresetLabel": "Format de la zone de création",
  "textToolsIntro": "Nettoyez, recherchez, remplacez et organisez le texte sans quitter votre studio.",
  "searchReplaceTitle": "Rechercher et remplacer",
  "findLabel": "Texte à rechercher",
  "replaceLabel": "Remplacer par",
  "findPlaceholder": "Saisissez un mot ou une expression",
  "replacePlaceholder": "Texte de remplacement",
  "replaceNext": "Remplacer la première occurrence",
  "replaceAll": "Tout remplacer",
  "caseToolsTitle": "Modifier la casse",
  "upperLabel": "MAJUSCULES",
  "lowerLabel": "minuscules",
  "titleCaseLabel": "Initiales En Majuscules",
  "cleanupToolsTitle": "Nettoyer et organiser les lignes",
  "trimSpaces": "Normaliser les espaces",
  "removeBlank": "Supprimer les lignes vides",
  "dedupeLines": "Supprimer les doublons",
  "sortLines": "Trier de A à Z",
  "readyTools": "Prêt. Vous pouvez annuler les modifications.",
  "statsLabel": "Caractères : {chars} · Mots : {words} · Lignes : {lines}",
  "searchMissing": "Saisissez le texte à rechercher.",
  "notFound": "Aucune correspondance trouvée.",
  "replacedOne": "Une occurrence a été remplacée.",
  "replacedMany": "Occurrences remplacées : {count}.",
  "noChange": "Aucune modification n’était nécessaire.",
  "changedText": "Texte mis à jour. Utilisez Annuler pour revenir en arrière.",
  "removedBlank": "Lignes vides supprimées : {count}.",
  "removedDuplicates": "Doublons supprimés : {count}.",
  "sortedLines": "Lignes triées de A à Z.",
  "spacesCleaned": "Espaces superflus supprimés.",
  "replaceNextBtn": "Remplacer la première occurrence",
  "replaceAllBtn": "Tout remplacer",
  "upperBtn": "MAJUSCULES",
  "lowerBtn": "minuscules",
  "titleCaseBtn": "Initiales En Majuscules",
  "trimSpacesBtn": "Normaliser les espaces",
  "removeBlankBtn": "Supprimer les lignes vides",
  "dedupeLinesBtn": "Supprimer les doublons",
  "sortLinesBtn": "Trier de A à Z",
  "textToolsTitle": "Outils de texte",
  "textToolsStatus": "Prêt. Vous pouvez annuler les modifications.",
  "projectImportBtn": "Importer un projet JSON",
  "importConfirm": "Remplacer l’espace de travail actuel par ce projet ?",
  "importInvalid": "Impossible d’ouvrir ce projet Textivo. Vérifiez le fichier JSON. Votre projet actuel reste inchangé.",
  "importNewer": "Ce projet utilise un format plus récent. Mettez Textivo à jour avant de l’ouvrir. Votre projet actuel reste inchangé.",
  "importLarge": "Le fichier de projet dépasse la limite de 2 Mo.",
  "importDone": "Projet importé.",
  "heroEyebrow": "STUDIO DE TYPOGRAPHIE PROFESSIONNEL",
  "heroLead": "Votre texte.",
  "heroTail": "Vos règles.",
  "heroSub": "Donnez à chaque caractère exactement la forme que vous imaginez.",
  "languageLabel": "Langue",
  "documentTitle": "Textivo — Studio de typographie",
  "quickEditTag": "ÉDITION RAPIDE",
  "motionTag": "ANIMATION",
  "undoBtn": "↶ Annuler",
  "redoBtn": "↷ Rétablir",
  "resetBtn": "Réinitialiser",
  "styleBold": "Gras",
  "styleItalic": "Italique",
  "styleUnderline": "Souligné",
  "styleStrike": "Barré",
  "weightRegular": "Normal",
  "weightMedium": "Moyen",
  "weightSemiBold": "Demi-gras",
  "weightBold": "Gras",
  "weightBlack": "Très gras",
  "alignLeft": "À gauche",
  "alignCenter": "Centré",
  "alignRight": "À droite",
  "alignJustify": "Justifié",
  "presetLandscape": "Paysage · 16:9",
  "presetSquare": "Carré · 1:1",
  "presetStory": "Story · 9:16",
  "presetPortrait": "Portrait · 4:5",
  "shadowNone": "Aucune",
  "shadowSoft": "Ombre douce",
  "shadowPurple": "Halo violet",
  "shadowCyan": "Cyan néon",
  "loopOnce": "Lire une fois",
  "loopForever": "Lire en boucle",
  "loopType": "Saisie uniquement",
  "loopDelete": "Effacement uniquement",
  "githubLabel": "@Khayom1 sur GitHub",
  "independentLabel": "Projet indépendant",
  "templateMissing": "Choisissez d’abord un modèle.",
  "selectWordFirst": "Sélectionnez d’abord un mot ou une lettre dans l’éditeur de texte.",
  "styleFailed": "Impossible d’appliquer le style à cette sélection.",
  "selectTextFirst": "Sélectionnez d’abord du texte.",
  "resetConfirm": "Réinitialiser le texte ?",
  "saveLarge": "Le projet dépasse la limite de stockage local de 2 Mo.",
  "saveDone": "Enregistré ✓",
  "saveRetry": "Échec de l’enregistrement — réessayer",
  "saveFailed": "Impossible de terminer l’enregistrement. Laissez cette page ouverte, exportez une sauvegarde JSON du projet ou réessayez. Ne considérez pas les dernières modifications comme enregistrées.",
  "copied": "Copié.",
  "clipboardFailed": "L’accès au presse-papiers est indisponible. Sélectionnez et copiez le texte manuellement.",
  "svgFailed": "Échec de l’exportation SVG : {reason}",
  "animationEmpty": "Aucun texte à animer",
  "animationPreparing": "Préparation de l’animation…",
  "animationFailed": "Erreur d’animation : {reason}",
  "animationLine": "Lecture de la ligne {line}/{total}",
  "portableHtmlBtn": "Exporter en HTML animé",
  "projectJsonBtn": "Exporter le projet JSON",
  "staticExportTitle": "Exportation Textivo",
  "staticExportCredit": "Créé avec Textivo"
};
dict["pt-BR"] = {
  "workspaceTitle": "Área de trabalho de texto",
  "writeLabel": "Escreva cada linha em seu próprio campo",
  "addLine": "＋ Adicionar uma linha",
  "transparentBgLabel": "Sem fundo — tela transparente",
  "lineHint": "Cada campo contém uma linha. Pressione Enter para adicionar a próxima.",
  "selectHint": "Selecione uma palavra ou letra e aplique estilos apenas à seleção.",
  "selectionTitle": "Formatação da seleção",
  "fontLabel": "Família da fonte",
  "sizeLabel": "Tamanho da fonte (px)",
  "colorLabel": "Cor do texto",
  "highlightLabel": "Fundo do texto (realce)",
  "spacingLabel": "Espaçamento entre letras (px)",
  "wordSpacingLabel": "Espaçamento entre palavras (px)",
  "weightLabel": "Peso da fonte",
  "alignLabel": "Alinhamento",
  "applyStyle": "Aplicar ao texto selecionado",
  "clearStyle": "Limpar formatação",
  "selectAll": "Selecionar tudo",
  "selectionHelp": "As alterações afetam apenas os caracteres selecionados.",
  "canvasTitle": "Tela e fundo",
  "bgLabel": "Fundo da tela (todo o texto)",
  "defaultColorLabel": "Cor padrão do texto (sem formatação)",
  "shadowLabel": "Sombra do texto",
  "previewTitle": "Prévia em tempo real",
  "previewHint": "O texto formatado aparece aqui.",
  "animationTitle": "Animação de texto",
  "typingLabel": "Velocidade de digitação — milissegundos por caractere",
  "wordPauseLabel": "Pausa após cada palavra (ms)",
  "deletingLabel": "Velocidade de exclusão — milissegundos por caractere",
  "deletePauseLabel": "Pausa antes de apagar (ms)",
  "linePauseLabel": "Pausa entre linhas (ms)",
  "modeLabel": "Modo de animação",
  "exportTitle": "Exportação e projetos",
  "exportHint": "Os projetos são salvos localmente neste dispositivo.",
  "authorLabel": "Criado por",
  "saveBtn": "Salvar projeto",
  "playBtn": "▶ Reproduzir animação",
  "stopBtn": "■ Parar",
  "copyBtn": "Copiar texto",
  "htmlBtn": "Exportar HTML",
  "svgBtn": "Exportar SVG",
  "pngBtn": "Exportar PNG",
  "selectGuideTitle": "Formate qualquer palavra ou letra",
  "selectGuide1": "Toque e segure uma palavra ou letra no texto acima.",
  "selectGuide2": "Arraste as alças para ajustar a seleção.",
  "selectGuide3": "Escolha a fonte, o tamanho e as cores abaixo.",
  "selectGuide4": "Toque em “Aplicar ao texto selecionado”.",
  "transparentHighlightLabel": "Sem fundo para o texto selecionado",
  "workspaceTag": "PASSO 1 · ESCREVER",
  "selectionTag": "PASSO 2 · FORMATAR",
  "previewTag": "PRÉVIA EM TEMPO REAL",
  "ready": "Pronto",
  "playing": "Reproduzindo linha",
  "finished": "Animação concluída",
  "motionIntro": "Escolha o que se move, como entra e sai e a velocidade de cada parte.",
  "animateByLabel": "Animar por",
  "entranceLabel": "Efeito de entrada",
  "exitLabel": "Efeito de saída",
  "unitDurationLabel": "Duração do movimento (ms)",
  "unitDelayLabel": "Intervalo entre partes (ms)",
  "animateLine": "Linha inteira",
  "animateWord": "Palavra por palavra",
  "animateCharacter": "Caractere por caractere",
  "effectFadeIn": "Aparecer gradualmente",
  "effectRise": "Subir",
  "effectSlideLeft": "Deslizar da esquerda",
  "effectZoomIn": "Ampliar",
  "effectBlurIn": "Aparecer a partir do desfoque",
  "effectPop": "Salto",
  "effectNone": "Sem efeito",
  "effectFadeOut": "Desaparecer gradualmente",
  "effectDrop": "Descer",
  "effectSlideRight": "Deslizar para a direita",
  "effectZoomOut": "Reduzir",
  "effectBlurOut": "Desaparecer com desfoque",
  "templatesLabel": "Começar com um modelo",
  "applyTemplate": "Usar modelo",
  "templatePlaceholder": "Escolha um modelo…",
  "templateQuote": "Cartão de citação",
  "templateAnnouncement": "Anúncio",
  "templateStudy": "Cartão de estudo",
  "templateCreator": "Título criativo",
  "templateMinimal": "Mensagem minimalista",
  "canvasPresetLabel": "Formato da tela",
  "textToolsIntro": "Limpe, localize, substitua e organize palavras sem sair do seu estúdio.",
  "searchReplaceTitle": "Localizar e substituir",
  "findLabel": "Localizar texto",
  "replaceLabel": "Substituir por",
  "findPlaceholder": "Digite uma palavra ou frase",
  "replacePlaceholder": "Texto de substituição",
  "replaceNext": "Substituir a primeira ocorrência",
  "replaceAll": "Substituir tudo",
  "caseToolsTitle": "Alterar maiúsculas e minúsculas",
  "upperLabel": "MAIÚSCULAS",
  "lowerLabel": "minúsculas",
  "titleCaseLabel": "Iniciais Maiúsculas",
  "cleanupToolsTitle": "Limpar e organizar linhas",
  "trimSpaces": "Normalizar espaços",
  "removeBlank": "Remover linhas vazias",
  "dedupeLines": "Remover duplicatas",
  "sortLines": "Ordenar de A a Z",
  "readyTools": "Pronto. Você pode desfazer as alterações.",
  "statsLabel": "Caracteres: {chars} · Palavras: {words} · Linhas: {lines}",
  "searchMissing": "Digite o texto que deseja localizar.",
  "notFound": "Nenhuma ocorrência encontrada.",
  "replacedOne": "Uma ocorrência foi substituída.",
  "replacedMany": "Ocorrências substituídas: {count}.",
  "noChange": "Nenhuma alteração foi necessária.",
  "changedText": "Texto atualizado. Use Desfazer para reverter a alteração.",
  "removedBlank": "Linhas vazias removidas: {count}.",
  "removedDuplicates": "Duplicatas removidas: {count}.",
  "sortedLines": "Linhas ordenadas de A a Z.",
  "spacesCleaned": "Espaços extras removidos.",
  "replaceNextBtn": "Substituir a primeira ocorrência",
  "replaceAllBtn": "Substituir tudo",
  "upperBtn": "MAIÚSCULAS",
  "lowerBtn": "minúsculas",
  "titleCaseBtn": "Iniciais Maiúsculas",
  "trimSpacesBtn": "Normalizar espaços",
  "removeBlankBtn": "Remover linhas vazias",
  "dedupeLinesBtn": "Remover duplicatas",
  "sortLinesBtn": "Ordenar de A a Z",
  "textToolsTitle": "Ferramentas de texto",
  "textToolsStatus": "Pronto. Você pode desfazer as alterações.",
  "projectImportBtn": "Importar projeto JSON",
  "importConfirm": "Substituir a área de trabalho atual por este projeto?",
  "importInvalid": "Não foi possível abrir este projeto Textivo. Verifique o arquivo JSON. Seu projeto atual permanece inalterado.",
  "importNewer": "Este projeto usa um formato mais recente. Atualize o Textivo antes de abri-lo. Seu projeto atual permanece inalterado.",
  "importLarge": "O arquivo do projeto excede o limite de 2 MB.",
  "importDone": "Projeto importado.",
  "heroEyebrow": "ESTÚDIO PROFISSIONAL DE TIPOGRAFIA",
  "heroLead": "Seu texto.",
  "heroTail": "Suas regras.",
  "heroSub": "Crie cada caractere exatamente como você imagina.",
  "languageLabel": "Idioma",
  "documentTitle": "Textivo — Estúdio de tipografia",
  "quickEditTag": "EDIÇÃO RÁPIDA",
  "motionTag": "ANIMAÇÃO",
  "undoBtn": "↶ Desfazer",
  "redoBtn": "↷ Refazer",
  "resetBtn": "Redefinir",
  "styleBold": "Negrito",
  "styleItalic": "Itálico",
  "styleUnderline": "Sublinhado",
  "styleStrike": "Tachado",
  "weightRegular": "Normal",
  "weightMedium": "Médio",
  "weightSemiBold": "Seminegrito",
  "weightBold": "Negrito",
  "weightBlack": "Extranegrito",
  "alignLeft": "Esquerda",
  "alignCenter": "Centralizado",
  "alignRight": "Direita",
  "alignJustify": "Justificado",
  "presetLandscape": "Paisagem · 16:9",
  "presetSquare": "Quadrado · 1:1",
  "presetStory": "Story · 9:16",
  "presetPortrait": "Retrato · 4:5",
  "shadowNone": "Nenhuma",
  "shadowSoft": "Sombra suave",
  "shadowPurple": "Brilho roxo",
  "shadowCyan": "Ciano neon",
  "loopOnce": "Reproduzir uma vez",
  "loopForever": "Repetir continuamente",
  "loopType": "Somente digitação",
  "loopDelete": "Somente exclusão",
  "githubLabel": "@Khayom1 no GitHub",
  "independentLabel": "Projeto independente",
  "templateMissing": "Primeiro, escolha um modelo.",
  "selectWordFirst": "Primeiro, selecione uma palavra ou letra no editor de texto.",
  "styleFailed": "Não foi possível aplicar o estilo a esta seleção.",
  "selectTextFirst": "Primeiro, selecione o texto.",
  "resetConfirm": "Redefinir o texto?",
  "saveLarge": "O projeto excede o limite de armazenamento local de 2 MB.",
  "saveDone": "Salvo ✓",
  "saveRetry": "Falha ao salvar — tentar novamente",
  "saveFailed": "Não foi possível concluir o salvamento. Mantenha esta página aberta, exporte um backup JSON do projeto ou tente salvar novamente. Não considere as últimas alterações salvas.",
  "copied": "Copiado.",
  "clipboardFailed": "A área de transferência não está disponível. Selecione e copie o texto manualmente.",
  "svgFailed": "Falha ao exportar SVG: {reason}",
  "animationEmpty": "Nenhum texto para animar",
  "animationPreparing": "Preparando animação…",
  "animationFailed": "Erro de animação: {reason}",
  "animationLine": "Reproduzindo linha {line}/{total}",
  "portableHtmlBtn": "Exportar HTML animado",
  "projectJsonBtn": "Exportar projeto JSON",
  "staticExportTitle": "Exportação do Textivo",
  "staticExportCredit": "Criado com Textivo"
};
const resolveLocale = lang => typeof lang === "string" && Object.hasOwn(dict, lang) ? lang : "en";
function t(key){return dict[resolveLocale($("language").value)][key]||dict.en[key]||key}
const formatText = (message, values = {}) => message.replace(/\{(\w+)\}/g, (match, key) => Object.hasOwn(values, key) ? String(values[key]) : match);
let animationStatusKey="ready", animationStatusValues={};
function setAnimationStatus(key, values={}){
 animationStatusKey=key; animationStatusValues=values;
 $("animationStatus").textContent=formatText(t(key), values);
}
function translate(lang){
 lang=resolveLocale(lang);
 const d=dict[lang];
 Object.entries(d).forEach(([id,value])=>{const el=$(id);if(el)el.textContent=value});
 const hero=$("heroTitle");if(hero?.firstChild)hero.firstChild.nodeValue=d.heroLead;
 document.title=d.documentTitle;
 $("language").setAttribute("aria-label",d.languageLabel);
 const styleLabels={bold:"styleBold",italic:"styleItalic",underline:"styleUnderline",strikeThrough:"styleStrike"};
 Object.entries(styleLabels).forEach(([cmd,key])=>document.querySelector(`[data-cmd="${cmd}"]`)?.setAttribute("aria-label",d[key]));
 if($("animationStatus"))$("animationStatus").textContent=formatText(d[animationStatusKey]||dict.en[animationStatusKey],animationStatusValues);
 const labels={weight:[["400","weightRegular"],["500","weightMedium"],["600","weightSemiBold"],["700","weightBold"],["900","weightBlack"]],align:[["left","alignLeft"],["center","alignCenter"],["right","alignRight"],["justify","alignJustify"]],canvasPreset:[["16:9","presetLandscape"],["1:1","presetSquare"],["9:16","presetStory"],["4:5","presetPortrait"]],shadow:[["none","shadowNone"],["0 3px 8px #000","shadowSoft"],["0 0 12px #a78bfa","shadowPurple"],["0 0 15px #00eaff","shadowCyan"]],loopMode:[["once","loopOnce"],["loop","loopForever"],["type","loopType"],["delete","loopDelete"]],animateBy:[["line","animateLine"],["word","animateWord"],["character","animateCharacter"]],entranceEffect:[["fade","effectFadeIn"],["rise","effectRise"],["slide-left","effectSlideLeft"],["zoom","effectZoomIn"],["blur","effectBlurIn"],["pop","effectPop"],["none","effectNone"]],exitEffect:[["fade","effectFadeOut"],["drop","effectDrop"],["slide-right","effectSlideRight"],["zoom","effectZoomOut"],["blur","effectBlurOut"],["none","effectNone"]]};
 Object.entries(labels).forEach(([id,items])=>items.forEach(([v,k])=>{const o=$(id).querySelector(`option[value="${v}"]`);if(o)o.textContent=d[k]||dict.en[k]}));
 const templateKeys={ "":"templatePlaceholder",quote:"templateQuote",announcement:"templateAnnouncement",study:"templateStudy",creator:"templateCreator",minimal:"templateMinimal" };
 Object.entries(templateKeys).forEach(([value,key])=>{const option=$("templateSelect")?.querySelector(`option[value="${value}"]`);if(option)option.textContent=d[key]||dict.en[key]});
 const placeholders={findText:d.findPlaceholder||dict.en.findPlaceholder,replaceText:d.replacePlaceholder||dict.en.replacePlaceholder};
 Object.entries(placeholders).forEach(([id,value])=>{const el=$(id);if(el)el.placeholder=value});
 $("saveBtn").textContent=d[saveFeedbackKey];
 document.documentElement.lang=lang;
}
$("language").addEventListener("change",e=>{translate(e.target.value);updateTextStats()});

function normalizeLines(){
 // The workspace is a stack of independent, full-width editable line cards.
 const existing=[...editor.children];
 if(!existing.length){
   const row=document.createElement("div");row.className="text-line";row.contentEditable="true";row.spellcheck=false;row.textContent="Create something amazing.";editor.appendChild(row);
 }
 [...editor.children].forEach(row=>{
   row.classList.add("text-line");
   row.setAttribute("contenteditable","true");
   row.setAttribute("spellcheck","false");
 });
}
function sanitizeEditorHTML(input){
 const parser=new DOMParser(),doc=parser.parseFromString(String(input||""),"text/html");
 const tags=new Set(["DIV","SPAN","B","STRONG","I","EM","U","S","BR"]);
 const styles=new Set(["color","background-color","font-family","font-size","font-weight","font-style","text-decoration","text-align","letter-spacing","word-spacing","text-shadow"]);
 const safe=v=>!/(url\s*\(|expression\s*\(|javascript:|@import|[<>])/i.test(v);
 function clean(node){
  if(node.nodeType===Node.TEXT_NODE)return document.createTextNode(node.nodeValue||"");
  if(node.nodeType!==Node.ELEMENT_NODE)return document.createDocumentFragment();
  if(!tags.has(node.tagName)){const f=document.createDocumentFragment();[...node.childNodes].forEach(n=>f.appendChild(clean(n)));return f}
  const out=document.createElement(node.tagName.toLowerCase());if(node.tagName==="DIV")out.className="text-line";
  if(node.hasAttribute("style")){const probe=document.createElement("span");probe.setAttribute("style",node.getAttribute("style"));for(const p of styles){const v=probe.style.getPropertyValue(p).trim();if(v&&safe(v))out.style.setProperty(p,v)}}
  [...node.childNodes].forEach(n=>out.appendChild(clean(n)));return out;
 }
 const root=document.createElement("div");[...doc.body.childNodes].forEach(n=>root.appendChild(clean(n)));return root.innerHTML;
}
normalizeLines();
let lastRememberedHTML=editor.innerHTML;
function remember(){
 const html=editor.innerHTML;if(html===lastRememberedHTML)return;
 undoStack.push(lastRememberedHTML);if(undoStack.length>80)undoStack.shift();
 lastRememberedHTML=html;redoStack=[];
}
const textTemplates={
 quote:{bg:"#171326",color:"#f5efff",align:"center",html:'<div class="text-line" style="font-size:42px;font-weight:700;color:#f5efff;text-align:center">Your words</div><div class="text-line" style="font-size:42px;font-weight:700;color:#b69aff;text-align:center">matter.</div><div class="text-line" style="font-size:16px;color:#c9bfdc;text-align:center">— Make every line count</div>'},
 announcement:{bg:"#101f2a",color:"#ffffff",align:"center",html:'<div class="text-line" style="font-size:18px;font-weight:700;color:#58d7e8;text-align:center">BIG NEWS</div><div class="text-line" style="font-size:48px;font-weight:900;color:#ffffff;text-align:center">Something</div><div class="text-line" style="font-size:48px;font-weight:900;color:#58d7e8;text-align:center">is coming.</div><div class="text-line" style="font-size:17px;color:#d0e3e8;text-align:center">Stay tuned for the reveal</div>'},
 study:{bg:"#14251f",color:"#f1fff5",align:"left",html:'<div class="text-line" style="font-size:16px;font-weight:700;color:#8be0ac">STUDY NOTE</div><div class="text-line" style="font-size:38px;font-weight:900;color:#ffffff">KEY CONCEPT</div><div class="text-line" style="font-size:20px;color:#d5f4df">Write a clear definition or explanation here.</div><div class="text-line" style="font-size:15px;color:#8be0ac">Remember · Review · Apply</div>'},
 creator:{bg:"#21152a",color:"#ffffff",align:"center",html:'<div class="text-line" style="font-size:16px;font-weight:700;color:#f3a8ff">CREATE / EXPLORE / SHARE</div><div class="text-line" style="font-size:46px;font-weight:900;color:#ffffff">MAKE IT</div><div class="text-line" style="font-size:46px;font-weight:900;color:#d6a5ff">HAPPEN.</div><div class="text-line" style="font-size:16px;color:#e5d8ed">Your next idea starts here</div>'},
 minimal:{bg:"#f2f0eb",color:"#171717",align:"left",html:'<div class="text-line" style="font-size:17px;color:#777777">A SIMPLE REMINDER</div><div class="text-line" style="font-size:52px;font-weight:900;color:#171717">Less noise.</div><div class="text-line" style="font-size:52px;font-weight:900;color:#7653d6">More meaning.</div>'}
};
$("applyTemplate").addEventListener("click",()=>{
 const template=textTemplates[$("templateSelect").value];
 if(!template){alert(t("templateMissing"));return}
 editor.innerHTML=template.html;$("canvasBg").value=template.bg;$("defaultColor").value=template.color;$("align").value=template.align;
 normalizeLines();remember();updatePreview();$("animationScreen").style.background=template.bg;
});
function hasTransparentBackground(){return $("transparentBg").checked}
function updatePreview(){
 $("previewText").innerHTML=sanitizeEditorHTML(editor.innerHTML);
 [...$("previewText").children].forEach(row=>row.removeAttribute("contenteditable"));
 $("preview").style.background=hasTransparentBackground()?"transparent":$("canvasBg").value;
 const ratio=($("canvasPreset")?.value||"16:9").split(":").map(Number);
 if(ratio.length===2&&ratio.every(Number.isFinite))$("preview").style.aspectRatio=ratio.join(" / ");
 $("previewText").style.textAlign=$("align").value;
 $("previewText").style.textShadow=$("shadow").value;
 $("previewText").style.color=$("defaultColor").value;
 $("previewText").style.fontFamily=$("font").value||"Arial";
 $("previewText").style.fontSize=(Math.max(6,Math.min(200,Number($("size").value)||32)))+"px";
 $("previewText").style.fontWeight=$("weight").value||"400";
 updateTextStats();
}
function captureSelection(){
 const selection=window.getSelection();
 if(selection && selection.rangeCount && editor.contains(selection.anchorNode))
   savedRange=selection.getRangeAt(0).cloneRange();
}
document.addEventListener("selectionchange",captureSelection);
editor.addEventListener("input",()=>{remember();updatePreview()});

const graphemeSegmenter = typeof globalThis.Intl?.Segmenter === "function"
  ? new Intl.Segmenter(undefined, {granularity: "grapheme"})
  : null;

function* graphemes(text) {
  if (graphemeSegmenter) {
    for (const {segment} of graphemeSegmenter.segment(text)) yield segment;
    return;
  }
  // Older engines: keep flag pairs, combining marks, modifiers and ZWJ chains together.
  const pattern = /\p{Regional_Indicator}{2}|.[\p{Mark}\p{Emoji_Modifier}]*(?:\u200d.[\p{Mark}\p{Emoji_Modifier}]*)*/gsu;
  for (const [unit] of text.matchAll(pattern)) yield unit;
}

// A style boundary can fall inside one grapheme. Use the style of its first
// code point and advance through the original, unnormalized UTF-16 offsets.
function* styledGraphemes(runs) {
  const text = runs.map(run => run.text).join("");
  let index = 0, offset = 0;
  for (const unit of graphemes(text)) {
    while (offset >= runs[index].text.length) {
      offset -= runs[index++].text.length;
    }
    yield {text: unit, style: runs[index].style};
    offset += unit.length;
  }
}

function updateTextStats(){
 const plain=editor.innerText||editor.textContent||"";
 let characters=0;
 for(const line of plain.split(/\r\n?|\n/)){
   for(const unit of graphemes(line)) characters++;
 }
 const words=plain.trim()?plain.trim().split(/\s+/).filter(Boolean).length:0;
 const lines=[...editor.children].length;
 const target=$("textStats");
 if(target)target.textContent=t("statsLabel").replace("{chars}",String(characters)).replace("{words}",String(words)).replace("{lines}",String(lines));
}
function setTextToolStatus(message){const target=$("textToolsStatus");if(target)target.textContent=message}
function editorTextNodes(root=editor){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];let node;
 while((node=walker.nextNode()))nodes.push(node);
 return nodes;
}
function applyTextTransform(transform,successMessage){
 let changed=false;
 editorTextNodes().forEach(node=>{const next=transform(node.nodeValue||"");if(next!==node.nodeValue){node.nodeValue=next;changed=true}});
 if(changed){remember();updatePreview();setTextToolStatus(successMessage||t("changedText"))}
 else setTextToolStatus(t("noChange"));
}
function escapeRegExp(value){
 const special=[".","*","+","?","^","$","{","}","(",")","|","[","]","\\"];
 return Array.from(value).map(character=>special.includes(character)?"\\"+character:character).join("");
}
function replaceText(all){
 const find=$("findText").value;
 if(!find){setTextToolStatus(t("searchMissing"));$("findText").focus();return}
 const replacement=$("replaceText").value;
 let count=0;
 const flags=all?"giu":"iu";
 const patternSource=escapeRegExp(find);
 for(const node of editorTextNodes()){
  if(!all&&count>0)break;
  const pattern=new RegExp(patternSource,flags);
  node.nodeValue=(node.nodeValue||"").replace(pattern,match=>{count++;return replacement});
 }
 if(count){remember();updatePreview();setTextToolStatus(all?t("replacedMany").replace("{count}",String(count)):t("replacedOne"))}
 else setTextToolStatus(t("notFound"));
}
$("replaceNextBtn").addEventListener("click",()=>replaceText(false));
$("replaceAllBtn").addEventListener("click",()=>replaceText(true));
$("upperBtn").addEventListener("click",()=>applyTextTransform(value=>value.toUpperCase()));
$("lowerBtn").addEventListener("click",()=>applyTextTransform(value=>value.toLowerCase()));
$("titleCaseBtn").addEventListener("click",()=>{
 let changed=false;
 [...editor.children].forEach(row=>{
  let start=true;
  const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
   const next=Array.from(node.nodeValue||"").map(character=>{
    if(/[\p{L}\p{N}]/u.test(character)){const result=start?character.toUpperCase():character.toLowerCase();start=false;return result}
    start=true;return character;
   }).join("");
   if(next!==node.nodeValue){node.nodeValue=next;changed=true}
  }
 });
 if(changed){remember();updatePreview();setTextToolStatus(t("changedText"))}
 else setTextToolStatus(t("noChange"));
});
$("trimSpacesBtn").addEventListener("click",()=>{
 let changed=false;
 for(const row of editor.children){
  const nodes=editorTextNodes(row), values=nodes.map(()=>"");
  let seenText=false, pending=null;
  nodes.forEach((node,index)=>{
   for(const part of (node.nodeValue||"").match(/[ \t]+|[^ \t]+/g)||[]){
    if(/^[ \t]/.test(part)){
     if(seenText){
      if(pending)pending.value=" ";
      else pending={index,value:part.length===1?part:" "};
     }
     continue;
    }
    if(pending){values[pending.index]+=pending.value;pending=null}
    values[index]+=part;seenText=true;
   }
  });
  nodes.forEach((node,index)=>{if(node.nodeValue!==values[index]){node.nodeValue=values[index];changed=true}});
 }
 if(changed){remember();updatePreview();setTextToolStatus(t("spacesCleaned"))}
 else setTextToolStatus(t("noChange"));
});
$("removeBlankBtn").addEventListener("click",()=>{
 const rows=[...editor.children],kept=rows.filter(row=>(row.textContent||"").trim());
 const removed=rows.length-kept.length;
 if(!removed){setTextToolStatus(t("noChange"));return}
 if(!kept.length){const row=document.createElement("div");row.className="text-line";row.contentEditable="true";row.spellcheck=false;row.innerHTML="<br>";kept.push(row)}
 editor.replaceChildren(...kept);normalizeLines();remember();updatePreview();setTextToolStatus(t("removedBlank").replace("{count}",String(removed)));
});
$("dedupeLinesBtn").addEventListener("click",()=>{
 const seen=new Set(),kept=[];let removed=0;
 [...editor.children].forEach(row=>{
  const key=(row.innerText||row.textContent||"").trim().replace(/\s+/g," ").toLocaleLowerCase();
  if(!key||seen.has(key)){removed++;return}
  seen.add(key);kept.push(row);
 });
 if(!removed){setTextToolStatus(t("noChange"));return}
 if(!kept.length){const row=document.createElement("div");row.className="text-line";row.contentEditable="true";row.spellcheck=false;row.innerHTML="<br>";kept.push(row)}
 editor.replaceChildren(...kept);normalizeLines();remember();updatePreview();setTextToolStatus(t("removedDuplicates").replace("{count}",String(removed)));
});
$("sortLinesBtn").addEventListener("click",()=>{
 const locale=resolveLocale($("language").value);
 const rows=[...editor.children];
 rows.sort((a,b)=>{const av=(a.innerText||a.textContent||"").trim(),bv=(b.innerText||b.textContent||"").trim();if(!av&&!bv)return 0;if(!av)return 1;if(!bv)return -1;return av.localeCompare(bv,locale,{sensitivity:"base",numeric:true})});
 editor.replaceChildren(...rows);normalizeLines();remember();updatePreview();setTextToolStatus(t("sortedLines"));
});

["canvasPreset","canvasBg","defaultColor","align","shadow","font","size","weight"].forEach(id=>{
 const control=$(id);if(!control)return;
 control.addEventListener(control.tagName==="SELECT"?"change":"input",updatePreview);
});
editor.addEventListener("paste",event=>{
 event.preventDefault();
 const text=(event.clipboardData||window.clipboardData)?.getData("text/plain")||"";
 if(!text)return;
 const selection=window.getSelection();
 if(selection&&selection.rangeCount&&editor.contains(selection.anchorNode)){
  const range=selection.getRangeAt(0);range.deleteContents();
  const node=document.createTextNode(text);range.insertNode(node);
  range.setStartAfter(node);range.collapse(true);selection.removeAllRanges();selection.addRange(range);
  savedRange=range.cloneRange();
  editor.dispatchEvent(new Event("input",{bubbles:true}));
 }else document.execCommand("insertText",false,text);
});


function restoreSelection(){
 if(!savedRange)return false;
 const selection=window.getSelection();
 try{if(!editor.contains(savedRange.commonAncestorContainer))return false;selection.removeAllRanges();selection.addRange(savedRange);return editor.contains(selection.anchorNode)}
 catch{return false}
}
function applyStyle(styles){
 if(!restoreSelection()||window.getSelection().isCollapsed){alert(t("selectWordFirst"));return}
 const selection=window.getSelection(),range=selection.getRangeAt(0),span=document.createElement("span");
 Object.assign(span.style,styles);
 try{
   span.appendChild(range.extractContents());range.insertNode(span);
   selection.removeAllRanges();const next=document.createRange();next.selectNodeContents(span);
   selection.addRange(next);savedRange=next.cloneRange();remember();updatePreview();
 }catch(error){console.error(error);alert(t("styleFailed"))}
}
document.querySelectorAll("[data-cmd]").forEach(button=>{
 button.addEventListener("mousedown",e=>e.preventDefault());
 button.addEventListener("click",()=>{
   if(!restoreSelection()){alert(t("selectTextFirst"));return}
   document.execCommand(button.dataset.cmd,false,null);remember();updatePreview();
 });
});
$("applyStyle").addEventListener("mousedown",e=>e.preventDefault());
$("applyStyle").addEventListener("click",()=>applyStyle({
 fontFamily:$("font").value,fontSize:Math.max(6,Math.min(200,Number($("size").value)||32))+"px",
 color:$("color").value,backgroundColor:$("transparentHighlight").checked?"transparent":$("highlight").value,
 letterSpacing:$("spacing").value+"px",wordSpacing:$("wordSpacing").value+"px",
 fontWeight:$("weight").value
}));
$("clearStyle").addEventListener("click",()=>{
 if(!restoreSelection()||window.getSelection().isCollapsed){alert(t("selectTextFirst"));return}
 document.execCommand("removeFormat",false,null);remember();updatePreview();
});
$("selectAll").addEventListener("click",()=>{
 const firstLine=editor.querySelector(".text-line");if(firstLine)firstLine.focus();const range=document.createRange();range.selectNodeContents(editor);
 const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);savedRange=range.cloneRange();
});

function addLine(value="", after=null){
 const row=document.createElement("div");
 row.className="text-line";row.contentEditable="true";row.spellcheck=false;
 if(value)row.textContent=value;else row.innerHTML="<br>";
 if(after && after.parentElement===editor)after.after(row);else editor.appendChild(row);
 row.focus();
 const range=document.createRange();range.selectNodeContents(row);range.collapse(false);
 const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
 savedRange=range.cloneRange();remember();updatePreview();
 row.scrollIntoView({block:"nearest",behavior:"smooth"});
}
const addLineButton=$("addLine");
if(addLineButton){
 addLineButton.addEventListener("click",event=>{
   event.preventDefault();
   event.stopPropagation();
   addLine("");
 });
}
editor.addEventListener("keydown",event=>{
 if(event.key!=="Enter"||event.shiftKey)return;
 const selection=window.getSelection();
 if(!selection.rangeCount||!editor.contains(selection.anchorNode))return;
 event.preventDefault();
 const range=selection.getRangeAt(0);
 let current=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement;
 while(current&&current.parentElement!==editor)current=current.parentElement;
 if(!current){addLine("");return}
 const next=document.createElement("div");next.className="text-line";next.contentEditable="true";next.spellcheck=false;
 try{const tail=document.createRange();tail.selectNodeContents(current);tail.setStart(range.startContainer,range.startOffset);next.appendChild(tail.extractContents())}catch{}
 current.after(next);
 const nextRange=document.createRange();nextRange.selectNodeContents(next);nextRange.collapse(true);
 selection.removeAllRanges();selection.addRange(nextRange);savedRange=nextRange.cloneRange();
 remember();updatePreview();next.focus();
});

$("undoBtn").addEventListener("click",()=>{
 if(!undoStack.length)return;redoStack.push(editor.innerHTML);editor.innerHTML=undoStack.pop();normalizeLines();lastRememberedHTML=editor.innerHTML;updatePreview();
});
$("redoBtn").addEventListener("click",()=>{
 if(!redoStack.length)return;undoStack.push(editor.innerHTML);editor.innerHTML=redoStack.pop();normalizeLines();lastRememberedHTML=editor.innerHTML;updatePreview();
});
$("resetBtn").addEventListener("click",()=>{
 if(confirm(t("resetConfirm"))){editor.innerHTML='<div class="text-line" contenteditable="true" spellcheck="false">Create something amazing.</div>';normalizeLines();undoStack=[];redoStack=[];lastRememberedHTML=editor.innerHTML;updatePreview()}
});

// Retain saved bytes when startup cannot read the newest available copy.
const recoveryMessages={
 en:["The newer saved copy could not be read. Open an older, potentially stale copy in the editor? Neither saved copy will be changed. Export Project JSON before saving.","No readable saved project was found. Saved copies have not been changed.","A saved project requires a newer Textivo version. No older copy was loaded.","Replace the existing saved copies with this workspace? Export this workspace as Project JSON first; it will not back up unreadable saved copies."],
 ru:["Не удалось прочитать более новую сохранённую копию. Открыть более старую, возможно устаревшую копию в редакторе? Сохранённые копии не изменятся. Перед сохранением экспортируйте проект JSON.","Не найден читаемый сохранённый проект. Сохранённые копии не изменены.","Сохранённому проекту требуется более новая версия Textivo. Старая копия не загружена.","Заменить сохранённые копии текущим проектом? Сначала экспортируйте текущий проект JSON; это не сохранит нечитаемые копии."],
 tg:["Нусхаи нави захирашуда хонда нашуд. Нусхаи кӯҳнатарро, ки метавонад нонав бошад, дар муҳаррир кушоем? Нусхаҳои захирашуда тағйир намеёбанд. Пеш аз захира JSON-и лоиҳаро содир кунед.","Лоиҳаи захирашудаи хондашаванда ёфт нашуд. Нусхаҳо тағйир наёфтанд.","Лоиҳаи захирашуда версияи навтари Textivo-ро талаб мекунад. Нусхаи кӯҳна бор нашуд.","Нусхаҳои захирашударо бо ин лоиҳа иваз кунем? Аввал JSON-и лоиҳаи ҷориро содир кунед; ин нусхаҳои хонданашавандаро ҳифз намекунад."],
 es:["No se pudo leer la copia guardada más reciente. ¿Abrir una copia anterior, posiblemente desactualizada, en el editor? No se modificarán las copias guardadas. Exporta el proyecto JSON antes de guardar.","No se encontró un proyecto guardado legible. Las copias guardadas no se han modificado.","Un proyecto guardado requiere una versión más reciente de Textivo. No se cargó una copia anterior.","¿Reemplazar las copias guardadas con este proyecto? Exporta primero este proyecto JSON; no hará una copia de los datos guardados ilegibles."],
 fr:["La copie enregistrée la plus récente est illisible. Ouvrir une copie antérieure, potentiellement obsolète, dans l’éditeur ? Les copies enregistrées ne seront pas modifiées. Exportez le projet JSON avant d’enregistrer.","Aucun projet enregistré lisible n’a été trouvé. Les copies enregistrées n’ont pas été modifiées.","Un projet enregistré nécessite une version plus récente de Textivo. Aucune copie antérieure n’a été chargée.","Remplacer les copies enregistrées par cet espace de travail ? Exportez d’abord ce projet JSON ; cela ne sauvegardera pas les copies illisibles."],
 "pt-BR":["Não foi possível ler a cópia salva mais recente. Abrir uma cópia anterior, possivelmente desatualizada, no editor? Nenhuma das cópias salvas será alterada. Exporte o projeto JSON antes de salvar.","Nenhum projeto salvo legível foi encontrado. As cópias salvas não foram alteradas.","Um projeto salvo requer uma versão mais recente do Textivo. Nenhuma cópia anterior foi carregada.","Substituir as cópias salvas por este projeto? Exporte primeiro este projeto JSON; isso não fará backup das cópias salvas ilegíveis."]
};
function recoveryMessage(index,lang=$("language").value){return (recoveryMessages[resolveLocale(lang)]||recoveryMessages.en)[index]}
let startupRecoveryPending=false;
let saveFeedbackKey="saveBtn", saveFeedbackTimer=null;
function refreshSaveFeedback(){ $("saveBtn").textContent=t(saveFeedbackKey); }
$("saveBtn").addEventListener("click",()=>{
 if(startupRecoveryPending&&!confirm(recoveryMessage(3)))return;
 if(saveFeedbackTimer!==null){clearTimeout(saveFeedbackTimer);saveFeedbackTimer=null}
 try{
 const ids=["font","size","color","highlight","transparentHighlight","spacing","wordSpacing","weight","align","shadow","linePause","deletePause","loopMode","animateBy","entranceEffect","exitEffect","unitDuration","unitDelay","canvasPreset"],settings={};
 ids.forEach(id=>{const el=$(id);if(el)settings[id]=el.type==="checkbox"?el.checked:el.value});
 const project={format:"textivo-project",schemaVersion:2,app:"Textivo",author:"Khayom Abdurahmonov",authorGithub:"https://github.com/Khayom1",savedAt:new Date().toISOString(),html:sanitizeEditorHTML(editor.innerHTML),lang:resolveLocale($("language").value),bg:$("canvasBg").value,transparentBg:hasTransparentBackground(),defaultColor:$("defaultColor").value,align:$("align").value,settings};
  const data=JSON.stringify(project);
  if(data.length>2000000){saveFeedbackKey="saveRetry";refreshSaveFeedback();alert(t("saveLarge")+"\n"+t("saveFailed"));return}
  localStorage.setItem("textivo-project-v13",data);localStorage.setItem("textivo-project-v9",data);startupRecoveryPending=false;
  saveFeedbackKey="saveDone";refreshSaveFeedback();
  saveFeedbackTimer=setTimeout(()=>{saveFeedbackTimer=null;saveFeedbackKey="saveBtn";refreshSaveFeedback()},1600);
 }catch{saveFeedbackKey="saveRetry";refreshSaveFeedback();alert(t("saveFailed"))}
});
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type})),a=document.createElement("a");
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
$("copyBtn").addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText(editor.innerText);alert(t("copied"))}
 catch{alert(t("clipboardFailed"))}
});
$("htmlBtn").addEventListener("click",()=>download("textivo.html",
 `<!doctype html><html lang="${resolveLocale($("language").value)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${svgEscape(t("staticExportTitle"))}</title><style>body{margin:0;padding:32px;background:${hasTransparentBackground()?"transparent":$("canvasBg").value};color:${$("defaultColor").value};font-family:Arial,sans-serif}main{${$("previewText").style.cssText}}.text-line{white-space:pre-wrap;overflow-wrap:anywhere}</style></head><body><main>${sanitizeEditorHTML(editor.innerHTML)}</main><footer>${svgEscape(t("staticExportCredit"))} · Khayom Abdurahmonov · <a href="https://github.com/Khayom1">GitHub: @Khayom1</a></footer></body></html>`,"text/html"));

/* TEXTIVO_SVG_EXPORT_V12 — native vector + SMIL animation */
function svgEscape(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"
  }[ch]));
}
function svgNum(value, fallback=0) {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}
function svgAttr(name, value) {
  return `${name}="${svgEscape(value)}"`;
}
function svgColor(value, fallback="none") {
  if (!value || value === "transparent" || value === "rgba(0, 0, 0, 0)") return fallback;
  return value;
}
function svgStyleAttributes(element, inherited) {
  const cs = getComputedStyle(element);
  const attrs = {
    "font-family": cs.fontFamily || inherited.fontFamily,
    "font-size": cs.fontSize || inherited.fontSize,
    "font-weight": cs.fontWeight || inherited.fontWeight,
    "font-style": cs.fontStyle || inherited.fontStyle,
    "text-decoration": cs.textDecorationLine && cs.textDecorationLine !== "none" ? cs.textDecorationLine : inherited.textDecoration,
    "letter-spacing": cs.letterSpacing !== "normal" ? cs.letterSpacing : inherited.letterSpacing,
    "word-spacing": cs.wordSpacing !== "normal" ? cs.wordSpacing : inherited.wordSpacing,
    "fill": svgColor(cs.color, inherited.fill),
    "stroke": cs.webkitTextStrokeColor && cs.webkitTextStrokeColor !== "rgba(0, 0, 0, 0)" ? cs.webkitTextStrokeColor : inherited.stroke,
    "stroke-width": cs.webkitTextStrokeWidth && cs.webkitTextStrokeWidth !== "0px" ? cs.webkitTextStrokeWidth : inherited.strokeWidth,
    "paint-order": "stroke fill"
  };
  if (cs.opacity && cs.opacity !== "1") attrs.opacity = cs.opacity;
  return attrs;
}
function svgAttrs(obj) {
  return Object.entries(obj).filter(([,v]) => v != null && v !== "").map(([k,v]) => svgAttr(k,v)).join(" ");
}
function svgTextNodes(row, mode, inherited) {
  const makeTspan = (text, style) => {
    const safe = svgEscape(text);
    const names={"fontFamily":"font-family","fontSize":"font-size","fontWeight":"font-weight","fontStyle":"font-style","textDecoration":"text-decoration","letterSpacing":"letter-spacing","wordSpacing":"word-spacing","strokeWidth":"stroke-width"};
    const normalized=Object.fromEntries(Object.entries(style).map(([key,value])=>[names[key]||key,value]));
    return `<tspan class="svg-unit" ${svgAttrs(normalized)}>${safe}</tspan>`;
  };
  const runs = [];
  const walk = (node, parentStyle) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue) runs.push({text: node.nodeValue, style: parentStyle});
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const style = svgStyleAttributes(node, parentStyle);
    node.childNodes.forEach(child => walk(child, style));
  };
  const rowStyle=getComputedStyle(row);
  const rowInherited={...inherited,fontFamily:rowStyle.fontFamily||inherited.fontFamily,fontSize:rowStyle.fontSize||inherited.fontSize,fontWeight:rowStyle.fontWeight||inherited.fontWeight,fontStyle:rowStyle.fontStyle||inherited.fontStyle,textDecoration:rowStyle.textDecorationLine||inherited.textDecoration,letterSpacing:rowStyle.letterSpacing||inherited.letterSpacing,wordSpacing:rowStyle.wordSpacing||inherited.wordSpacing,fill:svgColor(rowStyle.color,inherited.fill),stroke:rowStyle.webkitTextStrokeColor||inherited.stroke,strokeWidth:rowStyle.webkitTextStrokeWidth||inherited.strokeWidth};
  row.childNodes.forEach(node => walk(node, rowInherited));
  const units = mode === "character" ? styledGraphemes(runs) : runs;
  return Array.from(units, ({text, style}) => {
    if (mode !== "word") return makeTspan(text, style);
    return text.match(/\s+|[^\s]+/gu).map(part => makeTspan(part, style)).join("");
  }).join("");
}
function svgAnimationMarkup(targetId, effect, begin, duration, exit=false, repeat="1") {
  if (!effect || effect === "none" || duration <= 0) return "";
  const sec = Math.max(0.001, duration / 1000);
  const timing = `begin="${(begin/1000).toFixed(3)}s" dur="${sec.toFixed(3)}s" fill="freeze" repeatCount="${repeat}"`;
  const fade = exit ? `from="1" to="0"` : `from="0" to="1"`;
  const opacity = `<animate attributeName="opacity" ${fade} ${timing}/>`;
  const transforms = {
    rise: exit ? ["translate(0 0)","translate(0 24)"] : ["translate(0 24)","translate(0 0)"],
    "slide-left": exit ? ["translate(0 0)","translate(-32 0)"] : ["translate(-32 0)","translate(0 0)"],
    "slide-right": exit ? ["translate(0 0)","translate(32 0)"] : ["translate(32 0)","translate(0 0)"],
    drop: ["translate(0 0)","translate(0 28)"],
    zoom: exit ? ["scale(1)","scale(.65)"] : ["scale(.65)","scale(1)"],
    pop: ["scale(.65)","scale(1.08)"]
  };
  const pair = transforms[effect];
  const transform = pair ? `<animateTransform attributeName="transform" type="${effect==="zoom"||effect==="pop"?"scale":"translate"}" ${effect==="zoom"||effect==="pop"?`from="${pair[0].replace("scale(","").replace(")","")}" to="${pair[1].replace("scale(","").replace(")","")}"`:`from="${pair[0].replace("translate(","").replace(")","")}" to="${pair[1].replace("translate(","").replace(")","")}"`} ${timing}/>` : "";
  return opacity + transform;
}
function buildTextivoAnimatedSVG() {
  const rows = Array.from($("previewText").children).filter(row => (row.textContent || "").length);
  if (!rows.length) throw new Error("There is no text to export.");
  const mode = $("loopMode").value;
  const unitMode = $("animateBy").value;
  const entrance = $("entranceEffect").value;
  const exit = $("exitEffect").value;
  const duration = Math.max(0, svgNum($("unitDuration").value, 500));
  const delay = Math.max(0, svgNum($("unitDelay").value, 120));
  const linePause = Math.max(0, svgNum($("linePause").value, 500));
  const deletePause = Math.max(0, svgNum($("deletePause").value, 1500));
  const fontSize = Math.max(6, svgNum($("size").value, 32));
  const rootStyle = {
    "font-family": $("font").value || "Arial",
    "font-size": `${fontSize}px`,
    "font-weight": $("weight").value || "400",
    "text-anchor": $("align").value === "left" ? "start" : $("align").value === "right" ? "end" : "middle",
    "fill": $("defaultColor").value || "#ffffff",
    "letter-spacing": `${svgNum($("spacing").value)}px`,
    "word-spacing": `${svgNum($("wordSpacing").value)}px`
  };
  const textBlocks = [];
  const blurFilters = [];
  let timeline = 0;
  let longestLineWidth = 0;
  const measureSvg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  measureSvg.setAttribute("xmlns","http://www.w3.org/2000/svg");
  measureSvg.style.cssText = "position:fixed;left:-100000px;top:-100000px;visibility:hidden;overflow:visible";
  document.body.appendChild(measureSvg);
  try {
    rows.forEach((row, lineIndex) => {
      const inherited = {
        fontFamily: rootStyle["font-family"], fontSize: rootStyle["font-size"],
        fontWeight: rootStyle["font-weight"], fontStyle:"normal",
        textDecoration:"none", letterSpacing:rootStyle["letter-spacing"],
        wordSpacing:rootStyle["word-spacing"], fill:rootStyle.fill, stroke:"none", strokeWidth:"0"
      };
      const markup = svgTextNodes(row, unitMode, inherited);
      const y = (lineIndex + 1) * (fontSize * 1.65);
      const text = document.createElementNS("http://www.w3.org/2000/svg","text");
      text.setAttribute("x","0"); text.setAttribute("y",String(y));
      text.setAttribute("text-anchor",rootStyle["text-anchor"]);
      text.setAttribute("font-family",rootStyle["font-family"]);
      text.setAttribute("font-size",rootStyle["font-size"]);
      text.setAttribute("font-weight",rootStyle["font-weight"]);
      text.setAttribute("fill",rootStyle.fill);
      text.innerHTML = markup;
      measureSvg.appendChild(text);
      const box = text.getBBox();
      longestLineWidth = Math.max(longestLineWidth, box.width);
      const targets = unitMode === "line" ? [text] : Array.from(text.querySelectorAll("tspan.svg-unit"));
      const unitCount = targets.length;
      const lineStart = timeline;
      const enterStart = lineStart;
      const exitStart = mode === "type" ? -1 : mode === "delete" ? lineStart : lineStart + (Math.max(0,unitCount-1)*delay) + duration + deletePause;
      targets.forEach((target, unitIndex) => {
        const id = `txv-${lineIndex}-${unitIndex}`;
        target.setAttribute("id",id);
        const unitStart = enterStart + (unitMode === "line" ? 0 : unitIndex*delay);
        const outStart = exitStart + (unitMode === "line" ? 0 : unitIndex*delay);
        let animationMarkup = "";
        if (mode !== "delete" && entrance !== "none") {
          // Hide waiting characters only in SMIL players. Static viewers retain the text.
          if (unitMode === "character" && unitStart > 0 && duration > 0) {
            animationMarkup += '<set attributeName="opacity" to="0" begin="0s" dur="' + (unitStart/1000).toFixed(3) + 's"/>';
          }
          animationMarkup += svgAnimationMarkup(id, entrance, unitStart, duration, false, mode === "loop" ? "indefinite" : "1");
        }
        if (mode !== "type" && exit !== "none") {
          animationMarkup += svgAnimationMarkup(id, exit, outStart, duration, true, mode === "loop" ? "indefinite" : "1");
        }
        const blurIn = mode !== "delete" && entrance === "blur";
        const blurOut = mode !== "type" && exit === "blur";
        if (blurIn || blurOut) {
          const blurId = `txv-blur-${lineIndex}-${unitIndex}`;
          const blurDuration = Math.max(0.001, duration / 1000).toFixed(3);
          const blurAnimations = [];
          if (blurIn) blurAnimations.push(`<animate attributeName="stdDeviation" from="6" to="0" begin="${(unitStart/1000).toFixed(3)}s" dur="${blurDuration}s" fill="freeze"/>`);
          if (blurOut) blurAnimations.push(`<animate attributeName="stdDeviation" from="0" to="6" begin="${(outStart/1000).toFixed(3)}s" dur="${blurDuration}s" fill="freeze"/>`);
          blurFilters.push(`<filter id="${blurId}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceGraphic" stdDeviation="${blurIn ? 6 : 0}">${blurAnimations.join("")}</feGaussianBlur></filter>`);
          target.setAttribute("filter", `url(#${blurId})`);
        }
        if (animationMarkup) target.insertAdjacentHTML("beforeend", animationMarkup);
      });
      textBlocks.push(text);
      const enterSpan = Math.max(0,unitCount-1)*delay + duration;
      timeline += (mode === "type" ? enterSpan : enterSpan + deletePause + Math.max(0,unitCount-1)*delay + duration) + linePause;
    });
    const bbox = rows.length * fontSize * 1.65;
    const width = Math.max(240, Math.ceil(longestLineWidth + fontSize*3), 600);
    const height = Math.max(160, Math.ceil(bbox + fontSize*2));
    const xOffset = width/2;
    const alignment=$("align").value;
    textBlocks.forEach(text=>{
      text.setAttribute("x",alignment==="left"?String(-width/2+40):alignment==="right"?String(width/2-40):"0");
      text.setAttribute("text-anchor",alignment==="left"?"start":alignment==="right"?"end":"middle");
    });
    const background = $("transparentBg").checked ? "" :
      `<rect x="0" y="0" width="${width}" height="${height}" fill="${svgEscape($("canvasBg").value || "#20202b")}"/>`;
    const shadowValue = $("shadow").value || "none";
    const shadowNumbers = [...shadowValue.matchAll(/(-?\d+(?:\.\d+)?)(?:px)?/g)].slice(0,3).map(match=>Number(match[1]));
    const shadowColor = shadowValue.match(/#[0-9a-f]{3,8}/i)?.[0] || "#000000";
    const shadowFilter = shadowValue !== "none"
      ? `<filter id="textivo-shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="${Math.max(0,(shadowNumbers[2]||0)/2)}" result="blur"/><feOffset in="blur" dx="${shadowNumbers[0]||0}" dy="${shadowNumbers[1]||0}" result="offset"/><feFlood flood-color="${svgEscape(shadowColor)}" flood-opacity=".75" result="color"/><feComposite in="color" in2="offset" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : "";
    const defs = `<defs>${shadowFilter}${blurFilters.join("")}<style><![CDATA[
      text{dominant-baseline:auto}
      .svg-unit{white-space:pre}
    ]]></style></defs>`;
    const shift = `translate(${xOffset} ${fontSize})`;
    const repeat = mode === "loop" ? "indefinite" : "1";
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" version="1.1">
${defs}
${background}
<g transform="${shift}"${shadowFilter ? ` filter="url(#textivo-shadow)"` : ""}>
${textBlocks.map(text=>text.outerHTML).join("\n").replaceAll("&nbsp;", "&#160;")}
</g>
</svg>`;
    return svg;
  } finally {
    measureSvg.remove();
  }
}
function exportTextivoSVG() {
  try {
    const svg = buildTextivoAnimatedSVG();
    download("textivo-animated.svg", svg, "image/svg+xml;charset=utf-8");
  } catch (error) {
    console.error("Textivo SVG export failed:", error);
    alert(formatText(t("svgFailed"),{reason:error?.message || String(error)}));
  }
}

$("svgBtn").addEventListener("click", exportTextivoSVG); $("pngBtn").addEventListener("click",()=>{
 const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
 const dimensions={"16:9":[1600,900],"1:1":[1080,1080],"9:16":[1080,1920],"4:5":[1080,1350]};
 [canvas.width,canvas.height]=dimensions[$("canvasPreset").value]||dimensions["16:9"];
 const scale=Math.min(canvas.width/1600,canvas.height/900),rows=[...$("previewText").children].filter(row=>(row.textContent||"").trim());
 if(!hasTransparentBackground()){ctx.fillStyle=$("canvasBg").value;ctx.fillRect(0,0,canvas.width,canvas.height)}
 const baseSize=(Number($("size").value)||32)*scale;
 const lineHeight=Math.max(baseSize*1.7,(canvas.height-100*scale)/Math.max(rows.length,1));
 const firstY=(canvas.height-(rows.length-1)*lineHeight)/2;
 const alignment=$("align").value;
 function collect(node,inherited){
  if(node.nodeType===Node.TEXT_NODE){
   if(node.nodeValue){
    const cs=getComputedStyle(node.parentElement);
    inherited.push({text:node.nodeValue,style:{fontSize:cs.fontSize,fontFamily:cs.fontFamily,fontWeight:cs.fontWeight,fontStyle:cs.fontStyle,color:cs.color,backgroundColor:cs.backgroundColor,letterSpacing:cs.letterSpacing,wordSpacing:cs.wordSpacing,textDecorationLine:cs.textDecorationLine,textShadow:cs.textShadow}});
   }
   return;
  }
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  [...node.childNodes].forEach(child=>collect(child,inherited));
 }
 // Native canvas spacing preserves shaped text runs, including combining marks and emoji.
 // Older browsers may lack these properties: keep the run intact with supported spacing only.
 const supportsLetterSpacing="letterSpacing" in ctx,supportsWordSpacing="wordSpacing" in ctx;
 function setRunTypography(run,fit){
  ctx.font=run.font.replace(/([0-9.]+)px/,(_,n)=>(Number(n)*fit)+"px");
  if(supportsLetterSpacing)ctx.letterSpacing=(run.letter*scale*fit)+"px";
  if(supportsWordSpacing)ctx.wordSpacing=(run.word*scale*fit)+"px";
 }
 function measureRun(run,fit){
  setRunTypography(run,fit);
  return Math.max(0,ctx.measureText(run.text).width);
 }
 rows.forEach((row,index)=>{
  const runs=[];collect(row,runs);
  if(!runs.length)return;
  const prepared=runs.map(run=>{
   const st=run.style,px=Math.max(6,parseFloat(st.fontSize)||baseSize/scale)*scale;
   const font=[st.fontStyle&&st.fontStyle!=="normal"?st.fontStyle:"",st.fontWeight||$("weight").value,px+"px",st.fontFamily||$("font").value].filter(Boolean).join(" ");
   const letter=parseFloat(st.letterSpacing)||0,word=parseFloat(st.wordSpacing)||0;
   return {...run,font,px,letter,word};
  });
  const maxWidth=canvas.width-100*scale;
  const measureRow=fit=>prepared.reduce((sum,run)=>sum+measureRun(run,fit),0);
  const total=measureRow(1);
  let fit=Math.min(1,maxWidth/Math.max(total,1)),rowWidth=measureRow(fit);
  // Font metrics can round after scaling; remeasure the actual fitted typography.
  if(rowWidth>maxWidth){fit*=maxWidth/rowWidth;rowWidth=measureRow(fit);}
  let x=alignment==="left"||alignment==="justify"?50*scale:alignment==="right"?canvas.width-50*scale-rowWidth:(canvas.width-rowWidth)/2;
  const y=firstY+index*lineHeight;
  prepared.forEach(run=>{
   const st=run.style;
   const width=measureRun(run,fit),px=run.px*fit;
   ctx.textBaseline="middle";ctx.textAlign="left";
   if(st.backgroundColor&&st.backgroundColor!=="rgba(0, 0, 0, 0)"&&st.backgroundColor!=="transparent"){
    ctx.fillStyle=st.backgroundColor;ctx.fillRect(x,y-px*.62,width,px*1.25);
   }
   ctx.fillStyle=st.color||$("defaultColor").value;
   const shadow=st.textShadow||"none";
   const shadowColor=shadow.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}|\b[a-z]+\b/i)?.[0]||"transparent";
   const shadowMatch=shadow.match(/^\s*(-?\d+(?:\.\d+)?)(?:px)?\s+(-?\d+(?:\.\d+)?)px\s+(-?\d+(?:\.\d+)?)px/i);
   const shadowNumbers=shadowMatch?shadowMatch.slice(1).map(Number):[];
   ctx.shadowColor=shadowColor;ctx.shadowOffsetX=(shadowNumbers[0]||0)*scale*fit;ctx.shadowOffsetY=(shadowNumbers[1]||0)*scale*fit;ctx.shadowBlur=(shadowNumbers[2]||0)*scale*fit;
   ctx.fillText(run.text,x,y);
   const decoration=st.textDecorationLine||st.textDecoration||"";
   if(/underline|line-through/.test(decoration)){
    ctx.fillStyle=st.color||$("defaultColor").value;ctx.fillRect(x,y+(decoration.includes("underline")?px*.42:0),width,Math.max(1,px*.055));
    if(decoration.includes("line-through"))ctx.fillRect(x,y, width,Math.max(1,px*.055));
   }
   ctx.shadowColor="transparent";ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0;
   x+=width;
  });
 });
 const a=document.createElement("a");a.download="textivo.png";a.href=canvas.toDataURL("image/png");a.click();
});

const rangeLabels={linePause:"linePauseValue",deletePause:"deletePauseValue",unitDuration:"unitDurationValue",unitDelay:"unitDelayValue"};
Object.entries(rangeLabels).forEach(([id,label])=>{const c=$(id),o=$(label);const sync=()=>{if(o)o.textContent=c.value+" ms"};c.addEventListener("input",sync);sync()});
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function getLineElements(){return [...editor.children].filter(row=>row.innerText.trim().length>0)}
function makeCharacterSpans(line){
 const runs = [];
 const props = ["fontFamily","fontSize","fontWeight","fontStyle","textDecoration","color","backgroundColor","letterSpacing","wordSpacing","textShadow"];
 function visit(node, inherited) {
   if (node.nodeType === Node.TEXT_NODE) {
     runs.push({text: node.nodeValue, style: inherited});
     return;
   }
   if (node.nodeType !== Node.ELEMENT_NODE) return;
   const cs = getComputedStyle(node), next = {...inherited};
   for (const prop of props) {
     const value = cs[prop];
     if (value && value !== "normal" && value !== "rgba(0, 0, 0, 0)") next[prop] = value;
   }
   node.childNodes.forEach(child => visit(child, next));
 }
 visit(line, {});
 return Array.from(styledGraphemes(runs), ({text, style}) => {
   const span = document.createElement("span");
   span.textContent = text;
   Object.assign(span.style, style);
   return span;
 });
}
function splitIntoUnits(line,kind){
 if(kind==="line"){const b=document.createElement("div");b.className="motion-line";b.innerHTML=line.innerHTML;return [b]}
 const chars=makeCharacterSpans(line);
 if(kind==="character")return chars;
 const words=[];let current=null,pendingWhitespace=[];
 chars.forEach(ch=>{
  if(/^\s+$/u.test(ch.textContent)){
   if(current){words.push(current);current=null}
   pendingWhitespace.push(ch);
   return;
  }
  if(!current){
   current=document.createElement("span");
   pendingWhitespace.forEach(space=>current.appendChild(space));
   pendingWhitespace=[];
  }
  current.appendChild(ch);
 });
 if(current)words.push(current);
 if(pendingWhitespace.length&&words.length)pendingWhitespace.forEach(space=>words[words.length-1].appendChild(space));
 return words.filter(unit=>unit.textContent.length);
}
function inFrames(e){return ({fade:[{opacity:0},{opacity:1}],rise:[{opacity:0,transform:"translateY(28px)"},{opacity:1,transform:"translateY(0)"}],"slide-left":[{opacity:0,transform:"translateX(-35px)"},{opacity:1,transform:"translateX(0)"}],zoom:[{opacity:0,transform:"scale(.55)"},{opacity:1,transform:"scale(1)"}],blur:[{opacity:0,filter:"blur(10px)"},{opacity:1,filter:"blur(0)"}],pop:[{opacity:0,transform:"scale(.65)"},{opacity:1,transform:"scale(1.12)",offset:.72},{opacity:1,transform:"scale(1)"}]})[e]||[{opacity:1},{opacity:1}]}
function outFrames(e){return ({fade:[{opacity:1},{opacity:0}],drop:[{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(28px)"}],"slide-right":[{opacity:1,transform:"translateX(0)"},{opacity:0,transform:"translateX(35px)"}],zoom:[{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(.55)"}],blur:[{opacity:1,filter:"blur(0)"},{opacity:0,filter:"blur(10px)"}]})[e]||[{opacity:1},{opacity:1}]}
function animateElement(el,frames,duration){if(!duration)return Promise.resolve();if(el.animate)return el.animate(frames,{duration,easing:"cubic-bezier(.2,.75,.25,1)",fill:"both"}).finished.catch(()=>{});return sleep(duration)}
function setAnimationBaseStyle(){animationScreen.style.fontFamily=$("font").value;animationScreen.style.fontSize=(Number($("size").value)||32)+"px";animationScreen.style.fontWeight=$("weight").value;animationScreen.style.color=$("defaultColor").value;animationScreen.style.textAlign=$("align").value;animationScreen.style.textShadow=$("shadow").value;animationScreen.style.background=hasTransparentBackground()?"transparent":$("canvasBg").value}
$("stopBtn").addEventListener("click",()=>{animationToken++;setAnimationStatus("ready")});
/* TEXTIVO_MOTION_FIX_V11 */
$("playBtn").addEventListener("click", async () => {
  const status = $("animationStatus");
  const button = $("playBtn");
  const token = ++animationToken;
  try {
    const rows = [...editor.children].filter(row => (row.textContent || "").trim().length > 0);
    const mode = $("loopMode").value;
    const kind = $("animateBy").value;
    const enter = $("entranceEffect").value;
    const leave = $("exitEffect").value;
    const duration = Number($("unitDuration").value) || 0;
    const delay = Number($("unitDelay").value) || 0;
    const linePause = Number($("linePause").value) || 0;
    const deletePause = Number($("deletePause").value) || 0;

    if (!rows.length) {
      animationScreen.replaceChildren();
      setAnimationStatus("animationEmpty");
      return;
    }

    setAnimationBaseStyle();
    animationScreen.replaceChildren();
    button.disabled = true;
    setAnimationStatus("animationPreparing");
    const wait = ms => new Promise(resolve => setTimeout(resolve, Math.max(0, ms)));

    const run = async () => {
      for (let li = 0; li < rows.length; li++) {
        if (token !== animationToken) return false;
        setAnimationStatus("animationLine",{line:li+1,total:rows.length});
        const units = splitIntoUnits(rows[li], kind);
        if (mode !== "type" || li === 0) animationScreen.replaceChildren();
        else animationScreen.appendChild(document.createElement("br"));
        const shown = [];

        if (mode !== "delete") {
          for (let i = 0; i < units.length; i++) {
            if (token !== animationToken) return false;
            const unit = units[i];
            if (kind === "line") {
              unit.style.display = "block";
              unit.style.width = "100%";
              unit.style.whiteSpace = "pre-wrap";
            } else {
              unit.style.display = "inline-block";
              unit.style.whiteSpace = "pre-wrap";
            }
            animationScreen.appendChild(unit);
            shown.push(unit);
            if (enter !== "none" && duration > 0) await animateElement(unit, inFrames(enter), duration);
            if (i < units.length - 1 && delay) await wait(delay);
          }
        } else {
          units.forEach(unit => {
            if (kind !== "line") unit.style.display = "inline-block";
            animationScreen.appendChild(unit);
            shown.push(unit);
          });
        }

        if (mode === "type") {
          if (li < rows.length - 1) await wait(linePause);
          continue;
        }
        if (mode !== "delete" && deletePause) await wait(deletePause);
        for (let i = shown.length - 1; i >= 0; i--) {
          if (token !== animationToken) return false;
          const unit = shown[i];
          if (leave !== "none" && duration > 0) await animateElement(unit, outFrames(leave), duration);
          unit.remove();
          if (i > 0 && delay) await wait(delay);
        }
        if (li < rows.length - 1) await wait(linePause);
      }
      return true;
    };

    let completed;
    do {
      completed = await run();
      if (!completed || mode !== "loop") break;
    } while (token === animationToken);
    if (token === animationToken) setAnimationStatus("finished");
  } catch (error) {
    console.error("Textivo animation error:", error);
    setAnimationStatus("animationFailed",{reason:error && error.message ? error.message : String(error)});
  } finally {
    if (token === animationToken) button.disabled = false;
  }
});

$("stopBtn").addEventListener("click", () => {
  animationToken++;
  $("playBtn").disabled = false;
  setAnimationStatus("ready");
});
$("transparentBg").addEventListener("change",()=>{updatePreview();animationScreen.style.background=hasTransparentBackground()?"transparent":$("canvasBg").value});$("canvasBg").addEventListener("input",()=>{if(!hasTransparentBackground())updatePreview()});

let project=null;
try{
 let unreadable=false,future=false;
 for(const key of ["textivo-project-v13","textivo-project-v9","textivo-project-v8","textivo-project-v7","textivo-project-v5"]){
  const raw=localStorage.getItem(key);
  if(raw===null||raw===undefined)continue;
  let candidate;
  try{candidate=JSON.parse(raw)}catch{unreadable=true;continue}
  if(candidate&&typeof candidate==="object"&&Number.isInteger(candidate.schemaVersion)&&candidate.schemaVersion>2){future=true;break}
  if(!candidate||typeof candidate!=="object"||Array.isArray(candidate)||typeof candidate.html!=="string"||
     (candidate.format!==undefined&&candidate.format!=="textivo-project")||
     (candidate.schemaVersion!==undefined&&![1,2].includes(candidate.schemaVersion))||
     (candidate.settings!==undefined&&(!candidate.settings||typeof candidate.settings!=="object"||Array.isArray(candidate.settings)))){unreadable=true;continue}
  if(!unreadable||confirm(recoveryMessage(0,candidate.lang)))project=candidate;
  startupRecoveryPending=unreadable;
  break;
 }
 if(future){startupRecoveryPending=true;alert(recoveryMessage(2))}
 else if(unreadable&&!startupRecoveryPending){startupRecoveryPending=true;alert(recoveryMessage(1))}
 if(project){
  editor.innerHTML=sanitizeEditorHTML(project.html);
  $("language").value=resolveLocale(project.lang);
  $("canvasBg").value=project.bg||"#20202b";$("transparentBg").checked=!!project.transparentBg;$("defaultColor").value=project.defaultColor||"#ffffff";
  const s=project.settings||{};["font","size","color","highlight","transparentHighlight","spacing","wordSpacing","weight","align","shadow","linePause","deletePause","loopMode","animateBy","entranceEffect","exitEffect","unitDuration","unitDelay","canvasPreset"].forEach(id=>{if(s[id]!==undefined&&$(id)){if($(id).type==="checkbox")$(id).checked=!!s[id];else $(id).value=s[id]}});
 }
}catch(error){startupRecoveryPending=true;console.warn("Could not restore project",error);alert(recoveryMessage(1))}
normalizeLines();
if(project && project.settings && project.settings.transparentHighlight!==undefined)
  $("transparentHighlight").checked=!!project.settings.transparentHighlight;
translate($("language").value);
updatePreview();
undoStack=[];redoStack=[];lastRememberedHTML=editor.innerHTML;
setAnimationStatus("ready");

/* TEXTIVO_PORTABLE_EXPORT_V10 */
(function installPortableExportV10(){
  const exportPanel = $("exportTitle")?.closest(".panel");
  if (!exportPanel) return;
  const toolbar = exportPanel.querySelector(".toolbar");
  if (!toolbar) return;

  const addButton = (id, label) => {
    if ($(id)) return $(id);
    const b = document.createElement("button");
    b.id = id; b.type = "button"; b.textContent = label;
    toolbar.appendChild(b); return b;
  };
  const htmlBtn = addButton("portableHtmlBtn", t("portableHtmlBtn"));
  const jsonBtn = addButton("projectJsonBtn", t("projectJsonBtn"));
  const importBtn = addButton("projectImportBtn", t("projectImportBtn"));
  const fileInput = document.createElement("input");
  fileInput.type = "file"; fileInput.accept = ".json,application/json";
  fileInput.hidden = true; fileInput.id = "projectImportFile";
  exportPanel.appendChild(fileInput);

  const ids = [
    "font","size","color","highlight","transparentHighlight","spacing","wordSpacing",
    "weight","align","shadow","linePause","deletePause","loopMode","animateBy",
    "entranceEffect","exitEffect","unitDuration","unitDelay","canvasPreset"
  ];
  function snapshot(){
    const settings = {};
    ids.forEach(id => {
      const el = $(id);
      if (el) settings[id] = el.type === "checkbox" ? el.checked : el.value;
    });
    return {
      format: "textivo-project",
      schemaVersion: 2,
      app: "Textivo",
      author: "Khayom Abdurahmonov",
      authorGithub: "https://github.com/Khayom1",
      exportedAt: new Date().toISOString(),
      language: resolveLocale($("language")?.value),
      content: {
        html: sanitizeEditorHTML(editor.innerHTML),
        background: $("canvasBg")?.value || "#20202b",
        transparentBackground: !!$("transparentBg")?.checked,
        defaultColor: $("defaultColor")?.value || "#ffffff"
      },
      settings
    };
  }
  function safeJSON(value){
    return JSON.stringify(value, null, 2).replace(/</g, "\\u003c");
  }
  function saveFile(name, data, type){
    const blob = new Blob([data], {type});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  jsonBtn.addEventListener("click", () => {
    saveFile("textivo-project.json", safeJSON(snapshot()), "application/json");
  });

  function prepareImport(data) {
    const {content, settings} = data || {};
    if (data?.format !== "textivo-project" || typeof content?.html !== "string" ||
        !settings || typeof settings !== "object" || Array.isArray(settings)) return null;

    // An empty editable line is valid. Missing lines would trigger the sample text in normalizeLines().
    const template = document.createElement("template");
    template.innerHTML = sanitizeEditorHTML(content.html);
    const rows = template.content;
    // Applying a style to Select all wraps the exported lines in a span.
    if (!rows.childElementCount || [...rows.childNodes].some(node => {
      if (node.nodeType === Node.TEXT_NODE) return node.textContent.trim() !== "";
      return node.tagName !== "DIV" && !node.querySelector("div.text-line");
    })) return null;

    const color = value => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
    const changes = [];
    for (const id of ids) {
      const el = $(id), value = settings[id];
      if (!el || value === undefined) continue;
      if (el.type === "checkbox") {
        if (typeof value !== "boolean") return null;
        changes.push([el, "checked", value]);
        continue;
      }
      if (typeof value !== "string" && typeof value !== "number") return null;
      if (el.tagName === "SELECT" && [...el.options].some(o => o.value === String(value))) {
        changes.push([el, "value", String(value)]);
      } else if (el.type === "number" || el.type === "range") {
        const n = Number(value);
        if (!Number.isFinite(n)) return null;
        changes.push([el, "value", Math.max(Number(el.min), Math.min(Number(el.max), n))]);
      } else if (el.type === "color" && color(value)) {
        changes.push([el, "value", value]);
      }
    }
    return {
      rows, changes, language: resolveLocale(data.language),
      background: color(content.background) ? content.background : "#20202b",
      transparent: content.transparentBackground === true,
      defaultColor: color(content.defaultColor) ? content.defaultColor : "#ffffff"
    };
  }

  importBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    let next;
    try {
      if (file.size > 2000000) return alert(t("importLarge"));
      const data = JSON.parse(await file.text());
      if (data?.format === "textivo-project" && Object.hasOwn(data, "schemaVersion")) {
        const version = data.schemaVersion;
        if (!Number.isSafeInteger(version) || version < 1) return alert(t("importInvalid"));
        if (version > 2) return alert(t("importNewer"));
      }
      next = prepareImport(data);
    } catch {
      return alert(t("importInvalid"));
    } finally { fileInput.value = ""; }
    if (!next) return alert(t("importInvalid"));
    if (!confirm(t("importConfirm"))) return;
    editor.replaceChildren(next.rows);
    $("language").value = next.language;
    $("canvasBg").value = next.background;
    $("transparentBg").checked = next.transparent;
    $("defaultColor").value = next.defaultColor;
    for (const [el, property, value] of next.changes) el[property] = value;
    normalizeLines(); translate(next.language); updatePreview();
    undoStack = []; redoStack = []; lastRememberedHTML = editor.innerHTML;
    setAnimationStatus("importDone");
    alert(t("importDone"));
  });

  const portableMessages = {
    en: {title:"Textivo — Animated Export",play:"Play animation",stop:"Stop",ready:"Ready — this file works independently of Textivo.",line:"Line",finished:"Animation finished",stopped:"Stopped",empty:"No text to animate"},
    ru: {title:"Textivo — Экспорт анимации",play:"Воспроизвести анимацию",stop:"Остановить",ready:"Готово — этот файл работает независимо от Textivo.",line:"Строка",finished:"Анимация завершена",stopped:"Остановлено",empty:"Нет текста для анимации"},
    tg: {title:"Textivo — Экспорти аниматсия",play:"Аниматсияро оғоз кунед",stop:"Қатъ кунед",ready:"Омода — ин файл мустақилона аз Textivo кор мекунад.",line:"Сатр",finished:"Аниматсия анҷом ёфт",stopped:"Қатъ шуд",empty:"Матне барои аниматсия нест"},
    es: {title:"Textivo — Exportación animada",play:"Reproducir animación",stop:"Detener",ready:"Listo: este archivo funciona de forma independiente de Textivo.",line:"Línea",finished:"Animación finalizada",stopped:"Detenido",empty:"No hay texto para animar"},
    fr: {"title":"Textivo — Exportation animée","play":"Lancer l’animation","stop":"Arrêter","ready":"Prêt — ce fichier fonctionne indépendamment de Textivo.","line":"Ligne","finished":"Animation terminée","stopped":"Arrêté","empty":"Aucun texte à animer"},
    "pt-BR": {"title":"Textivo — Exportação animada","play":"Reproduzir animação","stop":"Parar","ready":"Pronto — este arquivo funciona independentemente do Textivo.","line":"Linha","finished":"Animação concluída","stopped":"Parado","empty":"Nenhum texto para animar"}
  };
  const portableText = value => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function portableRuntime(messages){
    return [
      "(function(){",
      "const data=JSON.parse(document.getElementById('textivo-data').textContent);",
      "const messages="+safeJSON(messages)+";",
      "const root=document.getElementById('stage'),play=document.getElementById('play'),stop=document.getElementById('stop'),status=document.getElementById('status');",
      "const c=data.content,s=data.settings||{}; root.innerHTML=c.html;",
      "root.style.background=c.transparentBackground?'transparent':c.background;",
      "root.style.color=c.defaultColor||'#fff';root.style.textAlign=s.align||'center';",
      "root.style.fontFamily=s.font||'Arial';root.style.fontSize=(s.size||32)+'px';root.style.fontWeight=s.weight||'400';root.style.textShadow=s.shadow||'none';",
      "const sleep=n=>new Promise(r=>setTimeout(r,n));let token=0;",
      inFrames.toString(), outFrames.toString(),
      "const graphemeSegmenter=typeof globalThis.Intl?.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;",
      graphemes.toString(), styledGraphemes.toString(), makeCharacterSpans.toString(),
      "function split(line,kind){",
      "if(kind==='line'){const x=line.cloneNode(true);x.className='unit line';return [x]}",
      "const out=makeCharacterSpans(line);out.forEach(ch=>ch.className='unit');",
      "if(kind==='character')return out;",
      " const words=[];let current=null,pending=[];\n out.forEach(ch=>{\n  if(/^\\s+$/u.test(ch.textContent)){if(current){words.push(current);current=null}pending.push(ch);return}\n  if(!current){current=document.createElement('span');current.className='unit';pending.forEach(space=>current.appendChild(space));pending=[]}\n  current.appendChild(ch)\n });\n if(current)words.push(current);\n if(pending.length&&words.length)pending.forEach(space=>words[words.length-1].appendChild(space));\n return words.filter(x=>x.textContent.length)\n}",
      "async function animate(el,fs,ms,t){if(t!==token)return;if(el.animate){try{await el.animate(fs,{duration:ms,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'}).finished}catch(e){}}else await sleep(ms)}",
      "async function run(){root.innerHTML=c.html;const t=++token,rows=[...root.children].filter(x=>x.textContent.trim());const mode=s.loopMode||'once',kind=s.animateBy||'character',enter=s.entranceEffect||'fade',leave=s.exitEffect||'fade',duration=+(s.unitDuration||500),delay=+(s.unitDelay||120),linePause=+(s.linePause||500),deletePause=+(s.deletePause||1500);",
      "if(!rows.length){status.textContent=messages.empty;return}",
      // Read computed styles while every source line is still attached.
      "const parts=rows.map(row=>split(row,kind));",
      "do{for(let li=0;li<rows.length;li++){if(t!==token)return;status.textContent=messages.line+' '+(li+1)+' / '+rows.length;const units=parts[li].map(unit=>unit.cloneNode(true));",
      "if(mode!=='type'||li===0)root.replaceChildren();else root.appendChild(document.createElement('br'));",
      "const shown=[];if(mode!=='delete'){for(let i=0;i<units.length;i++){if(t!==token)return;const u=units[i];if(kind==='line'){u.style.display='block';u.style.width='100%';u.style.whiteSpace='pre-wrap'}else{u.style.display='inline-block';u.style.whiteSpace='pre-wrap'}root.appendChild(u);shown.push(u);if(enter!=='none')await animate(u,inFrames(enter),duration,t);if(i<units.length-1)await sleep(delay)}}else units.forEach(u=>{u.style.display=kind==='line'?'block':'inline-block';root.appendChild(u);shown.push(u)});",
      "if(mode==='type'){if(li<rows.length-1)await sleep(linePause);continue}if(mode!=='delete')await sleep(deletePause);for(let i=shown.length-1;i>=0;i--){if(t!==token)return;if(leave!=='none')await animate(shown[i],outFrames(leave),duration,t);shown[i].remove();if(i)await sleep(delay)}if(li<rows.length-1)await sleep(linePause)}}while(mode==='loop'&&t===token);if(t===token)status.textContent=messages.finished}",
      "play.addEventListener('click',run);stop.addEventListener('click',()=>{token++;status.textContent=messages.stopped});",
      "})();"
    ].join("\n");
  }
  htmlBtn.addEventListener("click", () => {
    const project = snapshot();
    const language = Object.hasOwn(portableMessages, project.language) ? project.language : "en";
    const messages = portableMessages[language];
    const data = safeJSON(project);
    const css = "html,body{margin:0;min-height:100%;background:#09090f;color:#fff;font-family:Arial,sans-serif}body{padding:24px;box-sizing:border-box}.bar{display:flex;gap:10px;flex-wrap:wrap;margin:0 auto 18px;max-width:1100px}.bar button{background:#a78bfa;color:#160f22;border:0;border-radius:9px;padding:11px 16px;font-weight:700}#stage{box-sizing:border-box;max-width:1100px;min-height:260px;margin:auto;padding:30px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.35;text-align:center}#stage .text-line{display:block;white-space:pre-wrap;min-height:1em}#stage .unit{vertical-align:baseline}.status{max-width:1100px;margin:12px auto;color:#aaa;font:13px Arial}";
    const runtime = portableRuntime(messages).replace(/<\/script/gi, "<\\\\/script");
    const doc = '<!doctype html><html lang="'+language+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+portableText(messages.title)+'</title><style>'+css+'</style></head><body><div class="bar"><button id="play" aria-label="'+portableText(messages.play)+'">▶ '+portableText(messages.play)+'</button><button id="stop" aria-label="'+portableText(messages.stop)+'">■ '+portableText(messages.stop)+'</button></div><div id="stage"></div><div class="status" id="status" role="status">'+portableText(messages.ready)+'</div><script type="application/json" id="textivo-data">'+data+'</script><script>'+runtime+'</script></body></html>';
    saveFile("textivo-animated.html", doc, "text/html");
  });
})();

})();
