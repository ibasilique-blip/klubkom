/* Street order follows the story. These addresses are shared by the map,
   the house panels, the album and the cats' walking routes. */
const Streets=(()=>{
'use strict';
const names=[
 ['Булочная', 'Лавка зонтов', 'Мансарда'],
 ['Мыльная лавка', 'Дом прищепок', 'Прачечная'],
 ['Лодочная', 'Дом рыбака', 'Лавка фонарей', 'Маяк'],
 ['Дом садовника', 'Вишнёвый киоск', 'Чайный дом', 'Пасека', 'Висячий сад'],
 ['Шарманка', 'Дом скрипача', 'Дом колокольцев', 'Нотная лавка', 'Эстрада'],
 ['Лавка зерна', 'Амбар', 'Дом мельника', 'Пряничная', 'Мельница'],
 ['Киоск открыток', 'Бумажная лавка', 'Голубятня', 'Дом почтальона', 'Почтамт'],
 ['Лавка семян', 'Розовый сад', 'Дом травника', 'Лимонный двор', 'Оранжерея'],
 ['Часовая лавка', 'Дом кукушки', 'Дом маятника', 'Звонница', 'Куранты'],
 ['Лавка пряжи', 'Дом ткача', 'Дом портнихи', 'Красильня', 'Швейная'],
 ['Звёздная лавка', 'Дом картографа', 'Дом Луны', 'Планетарий', 'Обсерватория'],
 ['Кондитерская', 'Дом свечей', 'Карусель', 'Дом фейерверков', 'Шапито'],
]; 
const houses=[];
for(const [loc,row] of names.entries()){
 // Keep all twelve original landmarks. The little red cottage by
 // the beach is the first door, the others end their own street.
 const old=loc===0?0:row.length-1;
 for(const [k,name] of row.entries()){
  houses.push({id:houses.length,loc,k,name,page:Math.floor(loc/3),landmark:k===old?loc:-1})
 }
}
return {names,houses}
})();
