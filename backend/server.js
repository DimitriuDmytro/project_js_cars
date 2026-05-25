const express = require('express');
const cors = require('cors');
const { db, initDB } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-Memory Data for Brands and Models with full configuration data
const CAR_DATA = {
  BMW: {
    description: "Німецький преміум, який втілює задоволення від водіння та спортивний характер.",
    image: "/images/bmw.png",
    models: [
      { id: "m2", name: "BMW M2", basePrice: 68000, specs: { engine: "3.0L TwinPower Turbo I6", power: "460 к.с.", acceleration: "4.1 с", fuel: "Бензин" } },
      { id: "m3", name: "BMW M3", basePrice: 76000, specs: { engine: "3.0L TwinPower Turbo I6", power: "510 к.с.", acceleration: "3.5 с", fuel: "Бензин" } },
      { id: "m4", name: "BMW M4", basePrice: 79000, specs: { engine: "3.0L TwinPower Turbo I6", power: "510 к.с.", acceleration: "3.5 с", fuel: "Бензин" } },
      { id: "m5", name: "BMW M5", basePrice: 122000, specs: { engine: "4.4L M TwinPower Turbo V8 Hybrid", power: "727 к.с.", acceleration: "3.5 с", fuel: "Гібрид" } },
      { id: "x5", name: "BMW X5 M60i", basePrice: 90000, specs: { engine: "4.4L TwinPower Turbo V8", power: "530 к.с.", acceleration: "4.3 с", fuel: "Бензин" } },
      { id: "x6", name: "BMW X6 M Competition", basePrice: 127000, specs: { engine: "4.4L TwinPower Turbo V8", power: "625 к.с.", acceleration: "3.9 с", fuel: "Бензин" } },
      { id: "x7", name: "BMW X7 M60i", basePrice: 108000, specs: { engine: "4.4L TwinPower Turbo V8", power: "530 к.с.", acceleration: "4.7 с", fuel: "Бензин" } }
    ],
    configOptions: {
      years: [2024, 2025, 2026],
      trims: [
        { id: "base", name: "Base Performance", price: 0, desc: "Стандартна комплектація з повним M-пакетом" },
        { id: "competition", name: "Competition Package", price: 750000, desc: "Збільшена потужність, спортивна підвіска, полегшені ковані диски" },
        { id: "cs", name: "CS Track Edition", price: 1800000, desc: "Карбон-керамічні гальма, максимальне полегшення, ексклюзивний обвіс" }
      ],
      exteriorColors: [
        { id: "white", name: "Alpine White", hex: "#ffffff", price: 0 },
        { id: "black", name: "Black Sapphire Metallic", hex: "#1c1c1c", price: 45000 },
        { id: "blue", name: "Portimao Blue Metallic", hex: "#0f3b82", price: 60000 },
        { id: "red", name: "Toronto Red Metallic", hex: "#ab0f1a", price: 80000 },
        { id: "green", name: "Isle of Man Green", hex: "#004730", price: 95000 }
      ],
      interiorColors: [
        { id: "black_leather", name: "Black Vernasca Leather", hex: "#222222", price: 0 },
        { id: "cognac_leather", name: "Cognac Vernasca Leather", hex: "#8f572c", price: 38000 },
        { id: "fiona_red", name: "Fiona Red/Black Merino Leather", hex: "#7a0c16", price: 90000 },
        { id: "silverstone", name: "Silverstone Extended Merino Leather", hex: "#d1d5db", price: 75000 }
      ],
      options: [
        { id: "soft_close", name: "Автодоводчики дверей", price: 32000 },
        { id: "parktronic", name: "Паркувальний асистент Plus (360 камери)", price: 42000 },
        { id: "sunroof", name: "Панорамний скляний дах Sky Lounge", price: 78000 },
        { id: "heated_all", name: "Пакет підігріву (всі сидіння, кермо, підлокітники)", price: 28000 },
        { id: "bowers_wilkins", name: "Аудіосистема Bowers & Wilkins Diamond Surround", price: 165000 },
        { id: "driving_assistant", name: "Driving Assistant Professional (Автопілот)", price: 110000 },
        { id: "ventilated_seats", name: "Активна вентиляція та масаж передніх сидінь", price: 54000 }
      ]
    }
  },
  Mercedes: {
    description: "Втілення розкоші, максимального комфорту та передових технологій безпеки.",
    image: "/images/mercedes.png",
    models: [
      { id: "a_class", name: "Mercedes AMG A45 S", basePrice: 62000, specs: { engine: "2.0L Turbo I4", power: "421 к.с.", acceleration: "3.9 с", fuel: "Бензин" } },
      { id: "c_class", name: "Mercedes AMG C63 S E", basePrice: 86000, specs: { engine: "2.0L Turbo I4 Hybrid", power: "680 к.с.", acceleration: "3.4 с", fuel: "Гібрид" } },
      { id: "e_class", name: "Mercedes E53 Hybrid", basePrice: 95000, specs: { engine: "3.0L Turbo I6 Hybrid", power: "585 к.с.", acceleration: "3.8 с", fuel: "Гібрид" } },
      { id: "s_class", name: "Mercedes S580h", basePrice: 125000, specs: { engine: "3.0L I6 Hybrid", power: "510 к.с.", acceleration: "5.1 с", fuel: "Гібрид" } },
      { id: "amg_gt", name: "Mercedes AMG GT 63 S", basePrice: 185000, specs: { engine: "4.0L Twin-Turbo V8", power: "585 к.с.", acceleration: "3.2 с", fuel: "Бензин" } },
      { id: "g_class", name: "Mercedes AMG G63", basePrice: 190000, specs: { engine: "4.0L Twin-Turbo V8", power: "585 к.с.", acceleration: "4.5 с", fuel: "Бензин" } },
      { id: "gle", name: "Mercedes AMG GLE 63 S", basePrice: 128000, specs: { engine: "4.0L Twin-Turbo V8", power: "612 к.с.", acceleration: "3.8 с", fuel: "Бензин" } }
    ],
    configOptions: {
      years: [2024, 2025, 2026],
      trims: [
        { id: "base", name: "Premium Line", price: 0, desc: "Вишуканий салон з передовими технологіями" },
        { id: "amg_line", name: "AMG Line Night", price: 220000, desc: "Спортивний обвіс AMG, антихром, 21-дюймові диски" },
        { id: "manufaktur", name: "Manufaktur Exclusive", price: 680000, desc: "Ексклюзивне шкіряне оздоблення Nappa ручної роботи" }
      ],
      exteriorColors: [
        { id: "white", name: "Polar White", hex: "#fafafa", price: 0 },
        { id: "black", name: "Obsidian Black Metallic", hex: "#090a0a", price: 50000 },
        { id: "selenite_grey", name: "Selenite Grey Magno (Matte)", hex: "#4f5255", price: 140000 },
        { id: "hyacinth_red", name: "Manufaktur Hyacinth Red Metallic", hex: "#94121b", price: 98000 },
        { id: "sodalite_blue", name: "Sodalite Blue Metallic", hex: "#162842", price: 65000 }
      ],
      interiorColors: [
        { id: "black_nappa", name: "Black Nappa Leather", hex: "#181818", price: 0 },
        { id: "macchiato_beige", name: "Macchiato Beige / Bronze Leather", hex: "#e5dcd0", price: 42000 },
        { id: "saddle_brown", name: "Saddle Brown / Black Nappa", hex: "#6c432b", price: 68000 },
        { id: "yacht_blue", name: "Yacht Blue Nappa Leather", hex: "#1e2a38", price: 120000 }
      ],
      options: [
        { id: "soft_close", name: "Сервопривід дверей (Автодоводчики)", price: 34000 },
        { id: "parktronic", name: "Активний паркувальний асистент з камерами 360", price: 40000 },
        { id: "sunroof", name: "Панорамний зсувний дах", price: 85000 },
        { id: "heated_all", name: "Пакет Warmth Comfort (підігрів сидінь, керма, підлокітників)", price: 35000 },
        { id: "burmester", name: "Аудіосистема Burmester 4D High-End Surround", price: 195000 },
        { id: "driving_assistance", name: "Дистанційний паркувальний пакет та Автопілот Drive Pilot", price: 130000 },
        { id: "multibeam", name: "Цифрові фари Digital Light з проекцією", price: 95000 }
      ]
    }
  },
  Porsche: {
    description: "Ікона автоспорту, безкомпромісна керованість та неперевершена якість збірки.",
    image: "/images/porsche.png",
    models: [
      { id: "cayman", name: "Porsche 718 Cayman GTS", basePrice: 95000, specs: { engine: "4.0L Flat-6", power: "400 к.с.", acceleration: "4.5 с", fuel: "Бензин" } },
      { id: "911", name: "Porsche 911 Carrera GTS", basePrice: 150000, specs: { engine: "3.0L Twin-Turbo Flat-6 Hybrid", power: "541 к.с.", acceleration: "3.0 с", fuel: "Гібрид" } },
      { id: "taycan", name: "Porsche Taycan Turbo S", basePrice: 209000, specs: { engine: "Dual Electric Motor", power: "952 к.с.", acceleration: "2.4 с", fuel: "Електро" } },
      { id: "panamera", name: "Porsche Panamera Turbo E-Hybrid", basePrice: 191000, specs: { engine: "4.0L Twin-Turbo V8 Hybrid", power: "680 к.с.", acceleration: "3.2 с", fuel: "Гібрид" } },
      { id: "macan", name: "Porsche Macan Turbo Electric", basePrice: 105000, specs: { engine: "Dual Electric Motor", power: "639 к.с.", acceleration: "3.3 с", fuel: "Електро" } },
      { id: "cayenne", name: "Porsche Cayenne Turbo E-Hybrid", basePrice: 157000, specs: { engine: "4.0L Twin-Turbo V8 Hybrid", power: "739 к.с.", acceleration: "3.7 с", fuel: "Гібрид" } }
    ],
    configOptions: {
      years: [2024, 2025, 2026],
      trims: [
        { id: "base", name: "Standard", price: 0, desc: "Оригінальний досвід Porsche" },
        { id: "gts", name: "GTS Sport Design", price: 480000, desc: "Аеродинамічний обвіс SportDesign, чорні акценти, занижена підвіска" },
        { id: "turbo", name: "Turbo Aero Performance", price: 920000, desc: "Максимальна потужність, активне крило, повний карбоновий пакет" }
      ],
      exteriorColors: [
        { id: "white", name: "White", hex: "#ffffff", price: 0 },
        { id: "black", name: "Jet Black Metallic", hex: "#0d0e10", price: 54000 },
        { id: "guards_red", name: "Guards Red", hex: "#c01221", price: 68000 },
        { id: "crayon", name: "Crayon Special Color", hex: "#b9bbb6", price: 135000 },
        { id: "python_green", name: "Python Green", hex: "#0b6623", price: 135000 }
      ],
      interiorColors: [
        { id: "black_leather", name: "Black Leather Interior", hex: "#1b1c1d", price: 0 },
        { id: "bordeaux_red", name: "Bordeaux Red Leather Interior", hex: "#630012", price: 95000 },
        { id: "chalk", name: "Two-tone Black / Chalk Leather", hex: "#7a7d7e", price: 110000 },
        { id: "truffe_brown", name: "Club Leather in Truffle Brown", hex: "#523c31", price: 145000 }
      ],
      options: [
        { id: "soft_close", name: "Автодоводчики дверей", price: 30000 },
        { id: "parktronic", name: "Система допомоги при паркуванні Surround View", price: 48000 },
        { id: "sunroof", name: "Зсувний/підйомний скляний люк", price: 90000 },
        { id: "heated_all", name: "Підігрів керма та сидінь", price: 26000 },
        { id: "burmester", name: "High-End аудіосистема Burmester Surround Sound", price: 210000 },
        { id: "pdcc", name: "Система стабілізації кренів (PDCC Pro)", price: 140000 },
        { id: "rear_axle", name: "Керована задня вісь (Rear-Axle Steering)", price: 95000 }
      ]
    }
  },
  Audi: {
    description: "Vorsprung durch Technik — Лідерство через технології, преміум повний привід Quattro.",
    image: "/images/audi.png",
    models: [
      { id: "a3", name: "Audi RS3 Sedan", basePrice: 62000, specs: { engine: "2.5L Turbo I5", power: "400 к.с.", acceleration: "3.8 с", fuel: "Бензин" } },
      { id: "a4", name: "Audi S4 Sedan", basePrice: 58000, specs: { engine: "3.0L Turbo V6", power: "349 к.с.", acceleration: "4.7 с", fuel: "Бензин" } },
      { id: "a6", name: "Audi RS6 Avant GT", basePrice: 150000, specs: { engine: "4.0L Twin-Turbo V8", power: "630 к.с.", acceleration: "3.3 с", fuel: "Бензин" } },
      { id: "a8", name: "Audi S8", basePrice: 123000, specs: { engine: "4.0L Twin-Turbo V8", power: "571 к.с.", acceleration: "3.8 с", fuel: "Бензин" } },
      { id: "q5", name: "Audi SQ5 Sportback", basePrice: 68000, specs: { engine: "3.0L Turbo V6", power: "341 к.с.", acceleration: "5.1 с", fuel: "Бензин" } },
      { id: "q7", name: "Audi SQ7", basePrice: 98000, specs: { engine: "4.0L Twin-Turbo V8", power: "507 к.с.", acceleration: "4.1 с", fuel: "Бензин" } },
      { id: "q8", name: "Audi RS Q8", basePrice: 125000, specs: { engine: "4.0L Twin-Turbo V8", power: "600 к.с.", acceleration: "3.8 с", fuel: "Бензин" } }
    ],
    configOptions: {
      years: [2024, 2025, 2026],
      trims: [
        { id: "base", name: "S Line", price: 0, desc: "Класичний спортивний дизайн S Line" },
        { id: "black_edition", name: "Black Edition Plus", price: 160000, desc: "Повністю чорна глянцева решітка, темні диски, спортивні ковші" },
        { id: "rs_exclusive", name: "Vorsprung / RS Performance", price: 540000, desc: "Максимальна комплектація з лазерною оптикою та спорт-диференціалом" }
      ],
      exteriorColors: [
        { id: "white", name: "Ibis White", hex: "#fcfcfa", price: 0 },
        { id: "black", name: "Mythos Black Metallic", hex: "#0f0f10", price: 40000 },
        { id: "gray", name: "Nardo Gray", hex: "#8c9092", price: 72000 },
        { id: "blue", name: "Ascari Blue Metallic", hex: "#163a6a", price: 58000 },
        { id: "red", name: "Tango Red Metallic", hex: "#9a1822", price: 58000 }
      ],
      interiorColors: [
        { id: "black_leather", name: "Black Fine Nappa Leather", hex: "#1c1d1e", price: 0 },
        { id: "rotor_gray", name: "Rotor Gray Nappa Leather", hex: "#5d6063", price: 32000 },
        { id: "red_stitching", name: "Black Nappa with Express Red stitching", hex: "#2c2223", price: 45000 },
        { id: "cognac", name: "Cognac Brown Fine Nappa", hex: "#95623f", price: 54000 }
      ],
      options: [
        { id: "soft_close", name: "Автодоводчики дверей", price: 28000 },
        { id: "parktronic", name: "Камери 360 та автоматичний автопаркувальник", price: 38000 },
        { id: "sunroof", name: "Панорамний скляний дах", price: 70000 },
        { id: "heated_all", name: "Підігрів усіх сидінь та керма", price: 22000 },
        { id: "bang_olufsen", name: "Аудіосистема Bang & Olufsen 3D Advanced Sound", price: 140000 },
        { id: "night_vision", name: "Асистент нічного бачення (Night Vision)", price: 95000 },
        { id: "laser_lights", name: "Лазерно-матричні фари HD Matrix LED", price: 110000 }
      ]
    }
  },
  Volkswagen: {
    description: "Надійні німецькі автомобілі, перевірені часом та мільйонами водіїв.",
    image: "/images/volkswagen.png",
    models: [
      { id: "polo", name: "Volkswagen Polo GTI", basePrice: 32000, specs: { engine: "2.0L TSI I4", power: "207 к.с.", acceleration: "6.5 с", fuel: "Бензин" } },
      { id: "golf_r", name: "Volkswagen Golf 8.5 R", basePrice: 48000, specs: { engine: "2.0L TSI I4 Quattro", power: "333 к.с.", acceleration: "4.6 с", fuel: "Бензин" } },
      { id: "passat", name: "Volkswagen Passat R-Line", basePrice: 45000, specs: { engine: "2.0L TDI I4 Hybrid", power: "272 к.с.", acceleration: "7.2 с", fuel: "Гібрид" } },
      { id: "tiguan", name: "Volkswagen Tiguan R-Line", basePrice: 46000, specs: { engine: "2.0L TSI I4 4Motion", power: "265 к.с.", acceleration: "5.9 с", fuel: "Бензин" } },
      { id: "touareg", name: "Volkswagen Touareg R eHybrid", basePrice: 88000, specs: { engine: "3.0L V6 eHybrid", power: "462 к.с.", acceleration: "5.1 с", fuel: "Гібрид" } },
      { id: "id4", name: "Volkswagen ID.4 GTX Electric", basePrice: 53000, specs: { engine: "Dual Electric Motor", power: "340 к.с.", acceleration: "5.4 с", fuel: "Електро" } }
    ],
    configOptions: {
      years: [2024, 2025, 2026],
      trims: [
        { id: "base", name: "Life / Elegance", price: 0, desc: "Комфортна базова комплектація" },
        { id: "r_line", name: "R-Line Sports Pack", price: 120000, desc: "Спортивний обвіс R-Line, спортивне кермо та диски" },
        { id: "r_performance", name: "R Performance Exclusive", price: 340000, desc: "Повністю привід 4Motion з розподілом моменту, титанова вихлопна система Akrapovic" }
      ],
      exteriorColors: [
        { id: "white", name: "Pure White", hex: "#ffffff", price: 0 },
        { id: "black", name: "Deep Black Pearl Effect", hex: "#0c0d0d", price: 32000 },
        { id: "blue", name: "Lapiz Blue Metallic", hex: "#163c7b", price: 48000 },
        { id: "gray", name: "Dolphin Gray Metallic", hex: "#5a5e62", price: 32000 }
      ],
      interiorColors: [
        { id: "soul_black", name: "Soul Black Cloth", hex: "#262626", price: 0 },
        { id: "r_leather", name: "Nappa Leather 'R' Sport Seats", hex: "#1c1e21", price: 62000 },
        { id: "mistral_gray", name: "Mistral Gray Leather Seats", hex: "#bcbebd", price: 42000 }
      ],
      options: [
        { id: "soft_close", name: "Автодоводчик багажника та безключовий доступ Keyless Access", price: 18000 },
        { id: "parktronic", name: "Паркувальний автопілот Park Assist Pro з камерою 360", price: 26000 },
        { id: "sunroof", name: "Панорамний підйомний та зсувний скляний дах", price: 45000 },
        { id: "heated_all", name: "Зимовий пакет (підігрів лобового скла, керма, усіх сидінь)", price: 18000 },
        { id: "harman_kardon", name: "Аудіосистема Harman Kardon Premium Sound (480 Вт)", price: 48000 },
        { id: "travel_assist", name: "Travel Assist (напівавтономне водіння)", price: 32000 },
        { id: "iq_light", name: "Світлодіодні матричні фари IQ.Light Matrix", price: 56000 }
      ]
    }
  },
  Tesla: {
    description: "Лідер індустрії електромобілів, максимальний автопілот та неймовірна динаміка розгону.",
    image: "/images/tesla.png",
    models: [
      { id: "model_3", name: "Tesla Model 3 Performance", basePrice: 54000, specs: { engine: "Dual Electric Motor AWD", power: "510 к.с.", acceleration: "3.1 с", fuel: "Електро" } },
      { id: "model_y", name: "Tesla Model Y Performance", basePrice: 52000, specs: { engine: "Dual Electric Motor AWD", power: "460 к.с.", acceleration: "3.7 с", fuel: "Електро" } },
      { id: "model_s", name: "Tesla Model S Plaid", basePrice: 88000, specs: { engine: "Tri-Electric Motor AWD", power: "1020 к.с.", acceleration: "2.1 с", fuel: "Електро" } },
      { id: "model_x", name: "Tesla Model X Plaid", basePrice: 93000, specs: { engine: "Tri-Electric Motor AWD", power: "1020 к.с.", acceleration: "2.6 с", fuel: "Електро" } },
      { id: "cybertruck", name: "Tesla Cybertruck Cyberbeast", basePrice: 100000, specs: { engine: "Tri-Electric Motor AWD", power: "845 к.с.", acceleration: "2.7 с", fuel: "Електро" } }
    ],
    configOptions: {
      years: [2024, 2025, 2026],
      trims: [
        { id: "base", name: "Long Range AWD", price: 0, desc: "Максимальний запас ходу та комфорт" },
        { id: "performance", name: "Performance Pack", price: 240000, desc: "Спортивна підвіска, трековий режим, карбоновий спойлер" },
        { id: "plaid", name: "Plaid Tri-Motor", price: 980000, desc: "Неймовірна потужність 1020 к.с., розгін до 100 за <2.5 сек, vectoring traction control" }
      ],
      exteriorColors: [
        { id: "white", name: "Pearl White Multi-Coat", hex: "#fcfcff", price: 0 },
        { id: "black", name: "Solid Black", hex: "#0b0c10", price: 40000 },
        { id: "blue", name: "Deep Blue Metallic", hex: "#1c3c72", price: 40000 },
        { id: "red", name: "Ultra Red", hex: "#8c0a16", price: 80000 },
        { id: "quicksilver", name: "Quicksilver Metallic", hex: "#7a7d82", price: 80000 }
      ],
      interiorColors: [
        { id: "black", name: "All Black Premium Interior", hex: "#1c1c1c", price: 0 },
        { id: "white_black", name: "Black and White Ultra Premium", hex: "#ededed", price: 45000 },
        { id: "cream", name: "Cream Premium Interior", hex: "#dcd2c4", price: 45000 }
      ],
      options: [
        { id: "yoke", name: "Кермо-штурвал Yoke Steering Wheel", price: 40000 },
        { id: "enhanced_autopilot", name: "Enhanced Autopilot (Автопаркування, зміна смуги)", price: 160000 },
        { id: "fsd", name: "Full Self-Driving Capability (Повний автопілот)", price: 320000 },
        { id: "wall_connector", name: "Домашня зарядна станція Tesla Wall Connector", price: 22000 }
      ]
    }
  }
};

// API Endpoints

// 1. Get all brands and their basic metadata
app.get('/api/brands', (req, res) => {
  const brandsList = Object.keys(CAR_DATA).map(key => ({
    name: key,
    description: CAR_DATA[key].description,
    image: CAR_DATA[key].image
  }));
  res.json(brandsList);
});

// 2. Get models and configuration options for a brand
app.get('/api/models/:brand', (req, res) => {
  const brand = req.params.brand;
  if (!CAR_DATA[brand]) {
    return res.status(404).json({ error: `Brand ${brand} not found` });
  }
  res.json({
    brand: brand,
    models: CAR_DATA[brand].models,
    configOptions: CAR_DATA[brand].configOptions
  });
});

// 3. Save a configuration
app.post('/api/configurations', (req, res) => {
  const { user, brand, model, year, trim, exterior_color, interior_color, options, total_price } = req.body;

  if (!user || !user.name || !user.email || !user.phone) {
    return res.status(400).json({ error: "Missing required user fields" });
  }
  if (!brand || !model || !year || !trim || !exterior_color || !interior_color || !total_price) {
    return res.status(400).json({ error: "Missing configuration details" });
  }

  // Insert or find user
  db.run(
    `INSERT INTO users (name, email, phone) VALUES (?, ?, ?)`,
    [user.name, user.email, user.phone],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to save user: " + err.message });
      }
      const userId = this.lastID;

      // Save configuration
      const optionsStr = JSON.stringify(options || []);
      db.run(
        `INSERT INTO configurations (user_id, brand, model, year, trim, exterior_color, interior_color, options, total_price, status) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Новий запит')`,
        [userId, brand, model, year, trim, exterior_color, interior_color, optionsStr, total_price],
        function (err2) {
          if (err2) {
            return res.status(500).json({ error: "Failed to save configuration: " + err2.message });
          }
          res.status(201).json({
            id: this.lastID,
            message: "Configuration saved successfully!"
          });
        }
      );
    }
  );
});

// 4. Get all saved configurations (joined with user details)
app.get('/api/configurations', (req, res) => {
  db.all(
    `SELECT c.id, c.brand, c.model, c.year, c.trim, c.exterior_color, c.interior_color, c.options, c.total_price, c.status, c.created_at,
            u.name as user_name, u.email as user_email, u.phone as user_phone
     FROM configurations c
     JOIN users u ON c.user_id = u.id
     ORDER BY c.created_at DESC`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: "Failed to retrieve configurations: " + err.message });
      }
      const formatted = rows.map(r => ({
        ...r,
        options: JSON.parse(r.options)
      }));
      res.json(formatted);
    }
  );
});

// 5. Update configuration status (CRM Feature)
app.put('/api/configurations/:id/status', (req, res) => {
  const id = req.params.id;
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: "Missing status field" });
  }

  db.run(
    `UPDATE configurations SET status = ? WHERE id = ?`,
    [status, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to update status: " + err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Configuration not found" });
      }
      res.json({ message: "Status updated successfully!" });
    }
  );
});

// 6. Delete a configuration
app.delete('/api/configurations/:id', (req, res) => {
  const id = req.params.id;
  db.run(`DELETE FROM configurations WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: "Failed to delete configuration: " + err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: "Configuration not found" });
    }
    res.json({ message: "Configuration deleted successfully!" });
  });
});

// 7. Get Dealership Settings (Discount/Markup slider)
app.get('/api/settings', (req, res) => {
  db.get(`SELECT value FROM settings WHERE key = 'global_discount'`, [], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ global_discount: row ? parseInt(row.value) : 0 });
  });
});

// 8. Update Dealership Settings (Discount/Markup slider)
app.post('/api/settings', (req, res) => {
  const { global_discount } = req.body;
  if (global_discount === undefined) {
    return res.status(400).json({ error: "Missing global_discount field" });
  }

  db.run(
    `INSERT OR REPLACE INTO settings (key, value) VALUES ('global_discount', ?)`,
    [global_discount.toString()],
    function (err) {
      if (err) {
        return res.status(500).json({ error: "Failed to update discount setting: " + err.message });
      }
      res.json({ message: "Settings updated successfully!", global_discount });
    }
  );
});

// 9. Get Admin Dashboard Analytics Statistics
app.get('/api/admin/stats', (req, res) => {
  // Brand breakdown count
  db.all(
    `SELECT brand, COUNT(*) as count, SUM(total_price) as revenue FROM configurations GROUP BY brand`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Overall sum statistics
      db.get(
        `SELECT COUNT(*) as total_orders, SUM(total_price) as total_revenue FROM configurations`,
        [],
        (err2, summary) => {
          if (err2) {
            return res.status(500).json({ error: err2.message });
          }

          res.json({
            summary: {
              total_orders: summary.total_orders || 0,
              total_revenue: summary.total_revenue || 0
            },
            brands: rows
          });
        }
      );
    }
  );
});

// Initialize database and then start listening
initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error("Database initialization failed:", err);
  process.exit(1);
});
