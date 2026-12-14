/* A resident's habits belong to the rescued kitten, independently of its
   colour in the matching game. Table order is the stable level index.
   Name, trait, observation, favourite spot, energy and gentleness (percent),
   beats in a phrase, signature gesture, response to a friend or a caress. */
const Soul=(()=>{
'use strict';
const cards=[
 // Сонные крыши
 ['Плюша','Любит простор','Укладывается поперёк подушки и во сне тянется щёчкой к ладони.','cheek',18,96,1,'curl','lean'],
 ['Персик','Знаток пледов','Трижды мнёт плед лапками, прежде чем выбрать местечко с краю.','chin',43,83,3,'knead','tuck'],
 ['Пуговка','Охотница за светом','Заприметит огонёк и тянется к нему одной лапкой. Вдруг поймает?','left',85,54,2,'reach','bounce'],
 ['Мята','Травница','Поднимает нос по ветру, даже когда её чешут за ушком.','right',29,76,2,'sniff','curl'],
 ['Черничка','Считает огоньки','Переводит взгляд с окошка на окошко и засыпает на втором.','head',16,78,2,'scan','yawn'],
 ['Снежок','Ночной сторож','Прислушивается к каждому шороху, пока не уснёт последний сосед.','left',21,94,1,'listen','tuck'],
 ['Лунный кот','Хранитель снов','Чуть шевельнёт хвостом и медленно прикроет глаза. Пора зажигать луну.','chin',10,99,1,'sweep','blink'],
 // Прачечная
 ['Сушка','Качается в гамаке','Раскачивается из стороны в сторону, даже когда лежит на ровном месте.','cheek',38,72,2,'rock','curl'],
 ['Пенка','Ловит пузыри','Пузырьки садятся ей на нос. Каждый раз удивляется как в первый.','nose',78,58,1,'pop','sneeze'],
 ['Вафля','Ищет мягкое','Трогает лапкой каждую складку. Самую мягкую прижимает к себе.','head',32,91,2,'pat','tuck'],
 ['Полоска','Ищейка','Оглядывается на хвост. Любит проверять, на месте ли её носочек.','right',71,62,2,'turn','sweep'],
 ['Гроза','Мечтает о море','Прячется под одеялом и покачивается, будто плывёт под парусом.','left',36,71,1,'hide','rock'],
 ['Морячок','Держит курс','Даже в корзине гребёт во сне то одной лапкой, то другой.','chin',52,69,2,'row','scan'],
 // Маяк
 ['Лучик','Тихий смельчак','Высовывает нос, оглядывается и только потом машет лапкой.','nose',46,84,1,'peek','wave'],
 ['Килька','Рыбачка','Замирает у лужицы и вдруг подскакивает за золотой рыбкой.','left',95,45,2,'bounce','reach'],
 ['Ветерок','Рулевой','Налегает на воображаемое весло и помогает себе хвостом.','cheek',83,58,3,'row','sweep'],
 ['Бусинка','Считает до трёх','Перед первым шагом кивает три раза. Так ей уже не страшно.','head',42,95,3,'nod','lean'],
 ['Штиль','Уступает местечко','Приоткроет один глаз и подвинется, чтобы рядом поместился друг.','chin',6,100,1,'blink','lean'],
 ['Искорка','Зажигает огни','Любит взмахнуть кончиком хвоста и посмотреть, что загорелось.','right',91,70,2,'sweep','pop'],
 // Сад на крыше
 ['Горошек','Неутомимый садовод','Оглядывает пустые горшочки и уже бежит за новой горошиной.','head',82,69,3,'trot','scan'],
 ['Капля','Слушает дождик','Смотрит на небо и выставляет лапки лодочкой для первых капель.','nose',34,79,2,'cup','listen'],
 ['Чижик','Любит брызги','От каждой капельки встряхивает ушами и щурится от удовольствия.','right',94,79,3,'flutter','sneeze'],
 ['Липа','Терпеливая','Умеет сидеть совсем тихо, пока росток держится за её ус.','cheek',8,93,1,'tuck','blink'],
 ['Щепка','Строит лесенки','Перебирает лапками и вытягивается вверх. Что там на верхней ступеньке?','left',81,56,4,'climb','peek'],
 ['Мак','Любит загадки','Подолгу обнюхивает семечко, словно уже знает, что из него вырастет.','nose',45,52,2,'sniff','turn'],
 ['Пчёлка','Слышит цветы','Прикладывает левое ушко к бутонам. Кажется, они что-то шепчут.','left',37,87,2,'listen','flutter'],
 ['Укроп','Ищет нужную ноту','Тихонько трогает цветки лапкой и отвечает каждому своим «динь».','right',57,74,2,'pat','sing'],
 ['Динька','Будит весь двор','Вскидывает обе лапки разом. Даже ростки знают, что пора вставать.','chin',89,60,1,'lift','sing'],
 // Музыкальный двор
 ['Нотка','Пианистка','Отстукивает три ноты лапками, а четвёртую добавляет хвостом.','head',72,67,3,'knead','sweep'],
 ['Бублик','Барабанщик','Топает обеими лапами и слушает, как отзывается пустая бочка.','left',73,41,2,'drum','listen'],
 ['Жужа','Тянет ноту','Высоко задирает нос и тянет одну очень длинную ноту.','chin',49,72,1,'sing','lift'],
 ['Филя','Играет хвостом','Хвостом проводит по блюдцам, а потом кланяется слушателям.','right',65,63,3,'sweep','bow'],
 ['Виола','Любит басы','Стоит зазвучать контрабасу, как ушки сами начинают подрагивать.','left',40,86,3,'flutter','rock'],
 ['Тиша','Мастер паузы','Поднимает лапку и ждёт, пока станет слышно море.','nose',17,79,1,'reach','listen'],
 ['Клавиша','Гостеприимная','Приминает плед рядом с собой. Там всегда найдётся место для тебя.','cheek',39,98,2,'knead','lean'],
 ['Бантик','Дирижёр','Взмахивает лапами в такт оркестру и делает важный поклон.','head',80,53,4,'conduct','bow'],
 ['Смычок','Следит за нотами','Провожает взглядом каждый летящий листок, пока тот не скроется за крышей.','right',47,57,1,'scan','turn'],
 // Мельница
 ['Крендель','Солист','Подпевает мельнице при каждом повороте крыла. Припев знает весь двор.','chin',78,73,3,'sing','rock'],
 ['Муся','Складывает корабли','Аккуратно собирает лапками уголки любого листка и любуется корабликом.','left',31,84,2,'fold','peek'],
 ['Батон','Хитрец','Убирает белые лапки под себя и делает вид, что муки в глаза не видел.','cheek',51,47,1,'tuck','turn'],
 ['Пышка','Щекотливый нос','Смешно морщит нос и щурится. Пушинку уже унесло, а щекотно до сих пор.','nose',66,74,2,'sneeze','blink'],
 ['Булочка','Греется у печки','Вытягивается под полотенцем, как тесто у тёплой печки.','head',12,93,1,'stretch','yawn'],
 ['Изюм','Ставит печати','Ставит лапку точно посередине и разглядывает отпечаток.','chin',62,61,1,'pat','peek'],
 ['Сдоба','Всех уместит','Прижимает лапки к груди, чтобы в корзине хватило места всем.','right',23,97,1,'fold','lean'],
 ['Коржик','Парусных дел мастер','Так лихо накреняется на поворотах, словно по-прежнему мчится под парусом.','left',88,55,2,'turn','row'],
 ['Пудра','Согревает лапки','Принимает чужие лапки в свои и греет, пока не станет совсем тепло.','cheek',26,99,1,'cup','tuck'],
 // Почта
 ['Марка','Ушки на макушке','Первой слышит звонок у двери и выглядывает из окошка.','right',58,83,1,'listen','peek'],
 ['Скрепка','Делится пополам','Протягивает лапку вверх. У неё всегда припасён кусочек для воробья.','head',44,97,1,'reach','cup'],
 ['Гонец','Умеет всё сразу','Одной лапой держит удочку, другой уже тянется за следующей.','left',86,80,2,'climb','cup'],
 ['Клякса','Всегда спешит','Ставит печать и тут же хватается за лоб. Опять чернила!','head',96,47,2,'pat','hide'],
 ['Пончик','Тайный пассажир','Чуть слышно хрустит в сумке. Стоит заглянуть внутрь, тут же высунет нос.','nose',59,61,1,'peek','sniff'],
 ['Сойка','Вестница','Насторожит уши и коротко мяукнет. У неё для тебя письмо.','left',70,82,2,'sing','listen'],
 ['Конвертик','Читает по следам','Поводит носом над письмом и ведёт лапкой по краю узора.','nose',35,62,1,'sniff','draw'],
 ['Шнурок','Прокладывает путь','Ныряет в сугробы и на каждом повороте оборачивается. Все успевают?','right',93,87,3,'bounce','turn'],
 ['Иней','Ищет тепло','Зябко поводит ушками и сразу прижимается щекой к тёплой руке.','cheek',20,97,2,'flutter','lean'],
 // Теплица
 ['Фикус','Укрывает сад','Заправляет края пледа под деревце и проверяет, не торчит ли лимон.','chin',30,95,2,'fold','scan'],
 ['Роса','На страже тепла','Прислушивается к сквозняку и устраивается клубочком у самой щёлки.','left',14,84,1,'listen','curl'],
 ['Мохнатик','Ловит капли','Ловко подставляет обе лапки там, где вот-вот упадёт капля.','nose',63,66,2,'cup','reach'],
 ['Корица','Любит делиться','Замечает что-нибудь хорошее и машет всем сразу двумя лапками.','right',83,95,2,'lift','wave'],
 ['Киви','Рисует острова','Водит лапкой по воздуху. Там уже есть море, пальма и маленький остров.','chin',50,75,2,'draw','rock'],
 ['Груша','Хочет повыше','Тянется к верхней полке и возвращается с носом в цветочной пыльце.','nose',77,52,3,'climb','sneeze'],
 ['Шалфей','Зовёт к чаю','То смотрит на часы, то кланяется гостям. Чайник давно вскипел.','cheek',22,94,1,'bow','turn'],
 ['Зефир','Ловит тишину','Вытягивается к форточке и поворачивает ухо к часовой башне.','right',27,77,1,'stretch','listen'],
 ['Верба','Заботливая','Укутывает лапками даже веточку. Вдруг ей тоже холодно?','head',23,100,2,'tuck','cup'],
 // Часовая башня
 ['Топот','Считает ступеньки','Отмеряет ступеньки лапками. В конце каждого пролёта тяжело вздыхает.','left',90,62,4,'trot','yawn'],
 ['Соня','Бережёт сон','Сама начинает зевать, едва укроет кого-нибудь пледом.','chin',5,96,1,'yawn','tuck'],
 ['Маятник','Держит ритм','Качается ровно в такт часам. Даже хвостик не сбивается.','right',40,58,2,'rock','sweep'],
 ['Тося','Всегда отвечает','Слышит «тик», кивает и шепчет в ответ своё тихонькое «так».','cheek',33,88,1,'nod','sing'],
 ['Пип','Маленький глашатай','Поднимает нос и робко пищит пять раз. Очень гордится пятым.','nose',54,85,5,'sing','peek'],
 ['Лада','Внимательна ко всем','Проверяет список лапкой и оглядывается, все ли сегодня отдыхали.','head',32,91,2,'draw','scan'],
 ['Кузя','Ночной бегун','Лапки так и просятся побегать. Особенно в три часа ночи.','left',98,60,4,'trot','bounce'],
 ['Минутка','Умеет отдыхать','Сладко потягивается и подмигивает. Сегодня можно никуда не спешить.','chin',13,86,1,'stretch','blink'],
 ['Флюгер','Видит всё сверху','Обводит взглядом площадь и поворачивает нос туда, куда дует ветер.','right',55,61,2,'scan','sniff'],
 // Мастерская
 ['Катушка','Тянет за ниточку','Перебирает нитку лапками, пока рядом не покажется клубок.','left',74,63,3,'row','pop'],
 ['Напёрсток','Меряет лапками','Растягивает ткань от лапки до лапки. Сюда поместится целое небо.','cheek',46,70,1,'stretch','fold'],
 ['Лоскуток','Хранит мелочи','Прижимает к себе каждый лоскуток. На одном до сих пор пахнет мельницей.','nose',24,92,2,'tuck','sniff'],
 ['Иголка','Стежок за стежком','Кивает в такт каждому стежку. Два коротких и один подлиннее.','right',69,69,3,'nod','pat'],
 ['Моток','Видит обе стороны','Склоняет голову то вправо, то влево. Теперь у фонтана восемь ног!','head',61,59,2,'rock','pop'],
 ['Кисточка','Любит детали','Ведёт лапкой по узору, останавливается и добавляет последний штрих.','left',64,73,3,'draw','pat'],
 ['Яшка','Делает волны','Приподнимает край шёлка и сам покачивается вслед за волной.','chin',67,74,2,'wave','rock'],
 ['Злата','Вышивает свет','Осторожно поднимает лапку. Ещё одна звезда нашла свой дом.','right',28,92,1,'reach','blink'],
 ['Пуфик','Сворачивает пледы','Старательно закатывает лапками плед и норовит завернуться вместе с ним.','cheek',57,85,3,'knead','curl'],
 // Обсерватория
 ['Комета','Знает, куда летит','Стремительно взлетает, а приземляется точно в нужном месте.','head',97,53,1,'bounce','pat'],
 ['Атлас','Читает карты','Проводит лапкой от маяка к Полярной звезде и обратно.','left',39,57,1,'draw','turn'],
 ['Луна','Смотрит в телескоп','Прищуривает один глаз и вдруг широко раскрывает оба. Кто там?','nose',45,77,1,'blink','pop'],
 ['Ковшик','Собирает созвездия','Выкладывает пуговицы лапкой и поднимает голову, сверяясь с небом.','right',53,60,3,'pat','scan'],
 ['Дымка','Ждёт просвета','Тихонько трогает соседа лапкой, когда между облаками видны звёзды.','cheek',11,99,1,'pat','lean'],
 ['Сатурн','Кружит по орбите','Выводит лапкой петельки, а хвостом рисует ещё одно колечко.','chin',48,72,2,'draw','sweep'],
 ['Веснушка','Считает звёзды','Внимательно кивает каждой звёздочке. Любит, когда считают вместе с ней.','head',52,88,4,'nod','cup'],
 ['Орион','Умеет ждать','Останавливает лапку на полпути и вслушивается в шаги за дверью.','left',19,85,1,'pause','listen'],
 ['Вега','Подаёт сигналы','Мигает ровно трижды, как фонарь на маяке. Моргнёшь ей в ответ?','right',67,90,3,'blink','wave'],
 // Праздник огней
 ['Огонёк','Встречает у ворот','Высоко поднимает лапку, словно зажигает очередной фонарик.','head',71,95,2,'wave','lift'],
 ['Ромашка','Танцует под звон','При каждом звоне колокольчиков вздрагивают ушки и заводится хвост.','left',65,87,3,'flutter','sweep'],
 ['Вальс','Ведёт в танце','Кружится на три счёта и кланяется тому, кто танцевал рядом.','right',72,81,3,'conduct','rock'],
 ['Вишня','Пришла с гостинцем','Бережно держит лапками тёплую булочку и предлагает её каждому гостю.','chin',44,98,1,'cup','bow'],
 ['Фонарик','Любит сюрпризы','Закрывает лапками глаза, а потом выглядывает. Уже можно смотреть?','head',48,82,2,'hide','peek'],
 ['Сверчок','Узнаёт знакомое','Приподнимается на лапках и радостно пищит, завидев знакомую крышу.','nose',84,78,3,'peek','sing'],
 ['Сахарок','Застенчивый','Выглядывает из-за пледа и прячет нос, как только на него посмотрят.','left',25,87,1,'peek','hide'],
 ['Ласка','Первой даёт лапку','Протягивает лапку тому, кто пока стесняется подойти. И ждёт.','cheek',24,100,1,'reach','lean'],
 ['Клубочек','Рядом с тобой','Сворачивается клубочком и чуть сдвигается, оставляя тебе тёплое место.','chin',15,100,1,'curl','tuck']
];
// Coordinates are relative to the centre, with one body radius as a unit.
// Left/right mean the side on the screen. Both cheeks work for a cheek rub.
const spots={
 left:[-.55,-.67,'За левым ушком'], right:[.55,-.67,'За правым ушком'],
 nose:[0,.09,'Кончик носа'], cheek:[.51,.21,'Щёчки'],
 chin:[0,.48,'Под подбородком'], head:[0,-.52,'Макушка']
};
const {sin,cos,PI,abs,min,max}=Math;
const unit=x=>max(0,min(1,+x||0)),bound=(x,r)=>max(-r,min(r,x||0));
const smooth=x=>x*x*(3-2*x);
const profiles=cards.map(([name,trait,bio,spot,power,warmth,beats,signature,response],id)=>{
 const energy=power/100,gentle=warmth/100;
 return Object.freeze({name,trait,bio,spot,energy,gentle,beats,signature,response,hint:spots[spot][2],
  side:spot==='left'?-1:spot==='right'?1:id%2?1:-1,offset:(id*.61803398875+.19)%1,
  tempo:.175+energy*.182+beats*.018, // gesture phrases per second outdoors
  breath:1.55+energy*.89,shy:signature==='hide'||response==='hide'||signature==='peek'
 })
});
const get=id=>Number.isInteger(id)&&id>=0&&id<profiles.length?profiles[id]:profiles[0];
function affinity(id,dx,dy){
 const spot=get(id).spot,[x,y]=spots[spot];
 if(!Number.isFinite(dx)||!Number.isFinite(dy))return 0;
 const d=Math.hypot((spot==='cheek'?abs(dx):dx)-x,dy-y);
 return smooth(unit(1.42-d*3.1))
}
// Each gesture is a collection of joint offsets from a neutral pose.
// u is the time within the phrase. The envelope at both ends is zero, so
// switching gestures needs no blend state, even with infrequent idle frames.
function gesture(key,u,w,p,dir,count,soft){
 if(w<.001)return;
 const phase=u*2*PI*count,wave=sin(phase),beat=.5-.5*cos(phase),up=beat*w;
 const arch=sin(u*PI)*w;
 let a=0,b=0,e=0,f=0,tilt=0,tail=0,dy=0,squash=0,look=0,y=0,face;
 switch(key){
  case 'knead':
   a=(.52+.47*wave)*w;b=w-a;tilt=.075*(a-b);squash=.032*up;face='purr';break;
  case 'tuck':
   a=b=.35*w;squash=.085*w;e=f=.47*w;tilt=.09*w;tail=.41*arch;face='purr';break;
  case 'curl':
   tilt=.235*w;tail=.67*arch;squash=.105*w;e=f=.48*w;dy=.047*w;a=.33*w;face='sleep';break;
  case 'lean':
   tilt=.202*w;b=.43*w;e=.61*w;f=.17*w;squash=.042*w;look=.58*w;face='purr';break;
  case 'reach':
   a=.83*w+.16*up;tilt=-.103*w;y=-.79*w;tail=.48*arch;dy=-.065*arch;e=-.47*w;face='wide';break;
  case 'pause':
   a=.61*w;tilt=-.079*w;look=.7*w;f=-.41*w;e=.15*w;tail=.23*arch;break;
  case 'bounce':
   dy=-.139*up;a=b=.82*up;e=f=-.62*up;squash=.073*w-.124*up;tail=.53*w*wave;face=beat>.38?'smile':null;break;
  case 'sniff':
   tilt=.092*w;squash=-.033*up;e=-.31*up;look=.53*w;dy=-.046*up;y=-.71*up;tail=.31*arch;break;
  case 'scan':
   look=wave*w;y=-.45*arch;tilt=.159*look;f=-.34*look;e=.34*look;break;
  case 'yawn':
   squash=-.074*arch;tilt=.118*arch;a=b=.39*arch;e=f=.37*arch;dy=-.05*arch;face='yawn';break;
  case 'listen':
   tilt=.2*w;e=.32*w+.38*up;f=-.47*w;look=.82*w;y=-.29*w;tail=.18*up;break;
  case 'sweep':
   tail=.82*w*wave;tilt=-tail*.18;look=-.64*w;e=.39*up;a=.35*up;break;
  case 'blink':
   tilt=.077*arch;f=.29*up;squash=.026*up;face=beat>.52?(count>1?'blink':'wink'):null;break;
  case 'rock':
   tilt=.217*w*wave;tail=-.72*w*wave;e=-.39*tilt;f=.39*tilt;dy=-.033*up;face='purr';break;
  case 'pop':
   y=-.86*w;look=.26*w;e=f=-.66*w;squash=-.068*up;dy=-.094*up;a=.52*up;b=.34*up;face='ooh';break;
  case 'sneeze':
   e=f=.72*up;tilt=.107*up;squash=.114*up;dy=.078*up;a=.72*up;face=beat>.45?'squint':'ooh';break;
  case 'pat':
   a=.87*w-.81*up;y=.78*w;squash=.062*up;tilt=.085*up;f=.44*up;break;
  case 'turn':
   tilt=.168*w;look=.95*w;y=.35*w;tail=-.56*w;e=.24*up;f=-.32*up;face='sly';break;
  case 'hide':
   squash=.095*w;dy=.062*w;tilt=-.063*w;e=f=.78*w;a=b=.9*w;face='squint';break;
  case 'row':
   a=(.53+.46*wave)*w;b=w-a;tail=-.52*w*wave;tilt=-.145*wave*w;y=.52*up;dy=-.052*up;break;
  case 'peek':
   dy=-.094*w;squash=-.057*w;look=.82*w;e=f=-.47*w;tilt=.145*w;face='wide';break;
  case 'wave':
   a=.72*w+.27*up;e=.57*up;tilt=-.103*w;tail=.63*wave*w;face='wink';break;
  case 'nod':
   squash=.068*up;y=.72*up;dy=.079*up;e=f=.31*up;tilt=.029*w;face=beat>.52?'blink':null;break;
  case 'trot':
   a=(.45+.45*wave)*w;b=.9*w-a;dy=-.083*up;tail=.74*w*wave;tilt=.083*w*wave;face='smile';break;
  case 'cup':
   a=b=.74*w;look=.17*w;y=-.65*w;tilt=-.083*w;squash=-.029*up;face='smile';break;
  case 'flutter':
   e=.72*up;f=(.4-.31*wave)*w;tilt=-.055*w;tail=.36*arch;face='squint';break;
  case 'climb':
   a=(.65+.35*wave)*w;b=(.65-.35*wave)*w;dy=-.077*arch;y=-.9*w;tilt=.089*w*wave;squash=-.059*w;break;
  case 'sing':
   a=.52*up;dy=-.071*up;squash=-.064*up;tilt=.073*w*wave;e=f=-.33*w;y=-.61*w;face=beat>.21?'ooh':'smile';break;
  case 'lift':
   a=b=.93*up;dy=-.087*up;tail=.67*up;e=f=-.49*w;face='smile';break;
  case 'drum':
   a=b=.93*w-.87*up;dy=.082*up;squash=.103*up;e=f=.35*up;face=beat>.53?'squint':null;break;
  case 'bow':
   dy=.08*arch;squash=.099*arch;tilt=.136*arch;e=f=.53*arch;y=.75*arch;tail=.43*arch;face='purr';break;
  case 'conduct':
   a=(.69+.3*wave)*w;b=(.52+.49*cos(phase))*w;tilt=.158*wave*w;tail=-.65*wave*w;dy=-.047*up;face='smile';break;
  case 'fold':
   a=.82*up;b=(.48-.42*wave)*w;squash=.061*up;y=.76*w;tilt=.09*w*wave;face='purr';break;
  case 'stretch':
   squash=-.104*arch;a=b=.65*arch;dy=-.051*arch;e=f=.57*w;tail=.46*w;face='smile';break;
  case 'draw':
   a=.73*w+.26*up;tilt=.15*wave*w;look=.76*w*wave;y=.51*w;e=.27*up;tail=.48*arch;break
 }
 p.tilt+=tilt*dir;p.tail+=tail*dir;p.dy+=dy;p.scaleX+=squash*.58;p.scaleY-=squash;
 p.earL+=dir>0?f:e;p.earR+=dir>0?e:f;
 p.pawL+=dir>0?b:a;p.pawR+=dir>0?a:b;
 p.look+=look*dir;p.lookY+=y;
 if(!soft&&face&&w>.43)p.face=face
}
function pose(id,scene,t,ctx={}){
 const s=get(id);
 t=Number.isFinite(t)?t:0;
 const p={tilt:0,tail:0,earL:0,earR:0,pawL:0,pawR:0,look:0,lookY:0,dy:0,scaleX:1,scaleY:1};
 if(ctx.reduced)return p;
 const {energy:E,gentle:G,side,offset}=s;
 // One slow, reversible gesture tied to the user's breathing pace. No idle
 // phrases, bounces or play faces can start halfway through a breath.
 if(scene==='breath'){
  const fill=smooth(unit(ctx.fill)),phase=ctx.phase|0,u=unit(ctx.progress);
  const pause=phase===1||phase===3,a=pause?0:sin(u*PI)*(phase===2?-1:1);
  const depth=fill*(.39+.22*G);
  gesture(s.signature,.19+(.21+.106*E)*fill,depth,p,side,1,true);
  p.scaleY+=.044*fill;p.scaleX+=.016*fill;p.dy-=.019*fill;
  p.tilt+=side*(.018+.019*G)*a;p.earL+=.07*G*fill;p.earR+=.07*G*fill;
  p.tail+=side*.094*a*E;
  if(pause&&ctx.pauses!==false&&G>.61)p.face='purr';
  return p
 }
 const asleep=!!ctx.sleepy,rest=scene==='rest',town=scene==='town',pet=scene==='pet',level=scene==='level';
 const mot=sin(t*s.breath+offset*2*PI);
 p.scaleY+=mot*(.012+.012*G);p.scaleX-=mot*.008;
 p.tilt=side*(.009+.025*G)*mot;
 p.tail=side*(.12+.19*E)*sin(t*(1.3+E)+offset*8);
 const clock=t*s.tempo*(rest?.57:pet?1.14:1)+offset,cycle=Math.floor(clock),u=clock-cycle;
 const cadence=.5+.5*cos(cycle*2.35+id*1.471);
 const envelope=smooth(unit((u-.04)*5))*smooth(unit((.96-u)*5));
 const primary=cycle%3!==2;
 let dir=side,key=primary?s.signature:s.response;
 let strength=(.50+.32*E+.16*cadence)*envelope,soft=false;
 // A resting kitten only leans, relaxes or flicks an ear, even with the
 // liveliest signature. Keep the sleeping facial expression untouched.
 if(asleep){
  key=G>.8?'curl':'tuck';strength*=.43;soft=true;
  const flick=.32*max(0,sin(t*(.7+E*.33)+offset*13))**22;
  p.earL+=side<0?flick:0;p.earR+=side>0?flick:0;
  p.face='sleep'
 }else if(town){
  const walk=unit(ctx.walk),interest=unit(ctx.interest);
  if(ctx.near){
   key=s.response;
   strength=(.48+.38*G)*envelope;
   if(ctx.dir)dir=Math.sign(ctx.dir)
  }
  strength*=1-.66*walk;
  if(interest){
   const greet=interest*(s.shy?.87:.49+.38*G);
   gesture(s.shy?'peek':s.response,u,greet,p,dir,1,false);
   strength*=1-interest
  }
 }else if(pet){
  const heat=unit(ctx.heat),touch=unit(ctx.attention);
  const fav=ctx.favorite==null?affinity(id,ctx.dx,ctx.dy)*touch:unit(ctx.favorite);
  const x=bound(ctx.dx,1),y=bound(ctx.dy,1);
  // Lean toward a favourite spot. Lift the opposite paw for balance and
  // let the close-up response outlast the stroke via the caller's heat.
  const comfort=unit(fav*1.26+heat*.39);
  p.tilt+=x*(.038*touch+.098*comfort);p.dy+=y*.041*comfort;
  p.earL+=max(0,-x)*comfort*.47;p.earR+=max(0,x)*comfort*.47;
  p.tail+=side*comfort*.19;
  gesture(s.response,u,comfort*(.5+.34*G),p,side,1+Math.floor(E*1.8),false);
  strength*=1-.8*comfort;
  if(comfort>.53||heat>.6)p.face='purr';
  else if(heat>.26)p.face='smile'
 }else if(level){
  const aim=bound(ctx.aim,1),success=unit(ctx.success);
  const attention=ctx.drag||ctx.jump;
  if(attention){
   strength*=.19;
   p.look+=aim*(.29+.48*E);p.lookY+=ctx.jump?-.5:.48;
   p.tilt+=aim*(.051+.047*E);
   const v=ctx.jump?.55:.33;
   p.earL-=v*(1-.46*aim);p.earR-=v*(1+.46*aim);
   const lift=ctx.jump?.42+.28*E:.16+.12*E;
   p.pawL+=lift*(.66-.34*aim);p.pawR+=lift*(.66+.34*aim)
  }
  if(success>0){
   // The player's positive feedback is immediate, even between phrases.
   gesture(s.response,.37+.23*success,success*.67,p,side,1,true);
   p.face=G>.8?'purr':'smile';p.dy-=.053*success;strength*=1-success
  }
 }else if(rest){strength*=.61;soft=true}
 gesture(key,u,strength,p,dir,s.beats,soft);
 if(!asleep&&!soft&&!p.face&&(!pet||!ctx.heat)&&u>.93&&u<.957)p.face='blink';
 return p
}
function blend(id,scene,t,ctx={},base={}){
 const out={...base,id};
 if(ctx.reduced)return out;
 const p=pose(id,scene,t,ctx),a=base.pose||base;
 // Keep the game animator's pose read-only. Portrait, town and close-up
 // callers can provide either flat options or a nested Art.cat pose.
 const b=base.pose?(out.pose={...a}):out;
 const weight=scene==='level'&&(ctx.drag||ctx.jump)?.83:1;
 b.tilt=bound((a.tilt||0)+p.tilt*weight,.38);
 b.tail=bound((a.tail||0)+p.tail,1.15);
 b.earL=bound((a.earL||0)+p.earL,.96);b.earR=bound((a.earR||0)+p.earR,.96);
 b.pawL=unit((a.pawL||0)+p.pawL);b.pawR=unit((a.pawR||0)+p.pawR);
 b.look=bound((a.look||0)+p.look,1);b.lookY=bound((a.lookY||0)+p.lookY,1);
 b.dy=bound((a.dy||0)+p.dy,.2);
 b.scaleX=(a.scaleX||1)*p.scaleX;b.scaleY=(a.scaleY||1)*p.scaleY;
 if(base.sx)out.sx=base.sx*p.scaleX;
 if(base.sy)out.sy=base.sy*p.scaleY;
 if(p.face&&!base.sleep&&!base.blink&&(!a.face||a.face==='open'||scene==='level'&&ctx.success>0&&a.face!=='blink'))b.face=p.face;
 return out
}
return Object.freeze({get,affinity,pose,blend})
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Soul;
