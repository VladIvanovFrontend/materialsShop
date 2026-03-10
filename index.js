const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
});

const regions = ['СПБ', 'МСК', 'КРД'];

const products = [
    { name: 'Роквул Скандик 50 мм',        category: 'Утеплитель', prices: {СПБ:1075, МСК:1100, КРД:950} },
    { name: 'Кнауф ТеплоКНАУФ 50 мм',      category: 'Утеплитель', prices: {СПБ:860,  МСК:900,  КРД:1300} },
    { name: 'Газобетон СК D400 100 мм',    category: 'Газобетон',  prices: {СПБ:450,  МСК:430,  КРД:420} },
    { name: 'Газобетон ЛСР D400 100 мм',   category: 'Газобетон',  prices: {СПБ:580,  МСК:550,  КРД:580} },
    { name: 'Кирпич рядовой М150',         category: 'Кирпич',     prices: {СПБ:28,   МСК:26,   КРД:24} },
    { name: 'Клинкер Feldhaus',            category: 'Кирпич',     prices: {СПБ:85,   МСК:92,   КРД:78} },
    { name: 'Цемент М500 50 кг',           category: 'Смеси',      prices: {СПБ:520,  МСК:490,  КРД:480} },
    { name: 'Knauf Rotband 30 кг',         category: 'Смеси',      prices: {СПБ:680,  МСК:650,  КРД:620} },
];

console.log("=== Заявка на материалы ===\n");

function ask(question) {
    return new Promise(resolve => readline.question(question, resolve));
}

async function main() {
    let region = "";

    while (true) {
        region = (await ask("Регион (СПБ / МСК / КРД): ")).trim().toUpperCase();

        if (regions.includes(region)) {
            break;
        }

        console.log("Такого региона нет.");
        console.log("Пожалуйста, выберите один из: СПБ, МСК, КРД\n");
    }

    console.log(`\nТовары в ${region}:\n`);
    products.forEach((p, i) => {
        console.log(`${i+1}. ${p.name} — ${p.prices[region]} ₽`);
    });

    let num = -1;
    while (true) {
        num = Number(await ask('\nНомер товара: '));

        if (!isNaN(num) && num >= 1 || num <= products.length) {
            break;
        }

        console.log("Такого товара нет.");
        console.log("Пожалуйста, выберите один из товаров\n");
    }

    const product = products[num-1];
    const price = product.prices[region];

    console.log(`\nВы выбрали: ${product.name}`);
    console.log(`Цена: ${price} ₽`);

    let answer = (await ask('\nОформить заявку? (y/n) ')).trim().toLowerCase();

    if (answer === 'y' || answer === 'да') {
        const order = {
            region,
            product: product.name,
            price,
            date: new Date().toISOString().slice(0,10)
        };
        console.log('\nЗаявка сохранена:');
        console.log(JSON.stringify(order, null, 2));
        readline.close();
        return;
    }

    console.log('\nПодбираем лучшее предложение...');

    let cheapest = null;
    let minPrice = Infinity;

    for (const p of products) {
        if (p.category === product.category && p.prices[region] < minPrice) {
            minPrice = p.prices[region];
            cheapest = p;
        }
    }

    if (cheapest.name === product.name) {
        const newPrice = Math.round(price * 0.95);
        console.log(`Это уже самый дешёвый в категории - даём скидку 5%!`);
        console.log(`Новая цена: ${newPrice} ₽`);

        answer = (await ask('\nОформляем со скидкой? (y/n) ')).trim().toLowerCase();
        if (answer === 'y' || answer === 'да') {
            const order = {
                region,
                product: product.name,
                price: newPrice,
                discount: '5%',
                originalPrice: price,
                date: new Date().toISOString().slice(0,10)
            };
            console.log('\nЗаявка со скидкой:');
            console.log(JSON.stringify(order, null, 2));
        }
    } else {
        console.log(`Есть дешевле: ${cheapest.name} — ${minPrice} ₽`);

        answer = (await ask('\nБерём этот вариант? (y/n) ')).trim().toLowerCase();
        if (answer === 'y' || answer === 'да') {
            const order = {
                region,
                product: cheapest.name,
                price: minPrice,
                original: product.name,
                date: new Date().toISOString().slice(0,10)
            };
            console.log('\nЗаявка (альтернатива):');
            console.log(JSON.stringify(order, null, 2));
        }
    }

    console.log('\nСпасибо за обращение!');
    readline.close();
}

main();