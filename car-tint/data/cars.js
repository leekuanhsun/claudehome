// 車型資料（種子資料）。格式：品牌 → 車型陣列。
// body：車body型式（轎車 / SUV / 旅行車 / 跑車 / 掀背 / 皮卡 / 廂型 等）。
// 這份是起始範例，尚未涵蓋所有車型；可依 README 的格式繼續補上，或在工具內用「自訂車型」輸入。
window.CAR_CATALOG = [
  { brand: "Toyota", brandZh: "豐田", models: [
    { name: "Corolla Cross", body: "SUV" },
    { name: "Camry", body: "轎車" },
    { name: "Vios", body: "轎車" },
    { name: "Yaris", body: "掀背" },
    { name: "RAV4", body: "SUV" },
    { name: "GR86", body: "跑車" },
    { name: "Alphard", body: "廂型" }
  ]},
  { brand: "Honda", brandZh: "本田", models: [
    { name: "Civic", body: "轎車" },
    { name: "Accord", body: "轎車" },
    { name: "Fit", body: "掀背" },
    { name: "HR-V", body: "SUV" },
    { name: "CR-V", body: "SUV" },
    { name: "Odyssey", body: "廂型" }
  ]},
  { brand: "Nissan", brandZh: "日產", models: [
    { name: "Sentra", body: "轎車" },
    { name: "Kicks", body: "SUV" },
    { name: "X-Trail", body: "SUV" },
    { name: "Z", body: "跑車" }
  ]},
  { brand: "Mazda", brandZh: "馬自達", models: [
    { name: "Mazda3", body: "轎車" },
    { name: "CX-30", body: "SUV" },
    { name: "CX-5", body: "SUV" },
    { name: "MX-5", body: "跑車" }
  ]},
  { brand: "Hyundai", brandZh: "現代", models: [
    { name: "Elantra", body: "轎車" },
    { name: "Tucson", body: "SUV" },
    { name: "Santa Fe", body: "SUV" },
    { name: "Ioniq 5", body: "SUV" }
  ]},
  { brand: "Kia", brandZh: "起亞", models: [
    { name: "K5", body: "轎車" },
    { name: "Sportage", body: "SUV" },
    { name: "Sorento", body: "SUV" },
    { name: "EV6", body: "SUV" }
  ]},
  { brand: "Ford", brandZh: "福特", models: [
    { name: "Focus", body: "掀背" },
    { name: "Mustang", body: "跑車" },
    { name: "Kuga", body: "SUV" },
    { name: "Ranger", body: "皮卡" }
  ]},
  { brand: "Tesla", brandZh: "特斯拉", models: [
    { name: "Model 3", body: "轎車" },
    { name: "Model Y", body: "SUV" },
    { name: "Model S", body: "轎車" },
    { name: "Model X", body: "SUV" }
  ]},
  { brand: "BMW", brandZh: "寶馬", models: [
    { name: "3 Series", body: "轎車" },
    { name: "5 Series", body: "轎車" },
    { name: "X3", body: "SUV" },
    { name: "X5", body: "SUV" }
  ]},
  { brand: "Mercedes-Benz", brandZh: "賓士", models: [
    { name: "C-Class", body: "轎車" },
    { name: "E-Class", body: "轎車" },
    { name: "GLC", body: "SUV" },
    { name: "GLE", body: "SUV" }
  ]},
  { brand: "Audi", brandZh: "奧迪", models: [
    { name: "A4", body: "轎車" },
    { name: "A6", body: "轎車" },
    { name: "Q5", body: "SUV" }
  ]},
  { brand: "Volkswagen", brandZh: "福斯", models: [
    { name: "Golf", body: "掀背" },
    { name: "Tiguan", body: "SUV" }
  ]},
  { brand: "Lexus", brandZh: "凌志", models: [
    { name: "ES", body: "轎車" },
    { name: "NX", body: "SUV" },
    { name: "RX", body: "SUV" }
  ]},
  { brand: "Volvo", brandZh: "富豪", models: [
    { name: "XC40", body: "SUV" },
    { name: "XC60", body: "SUV" }
  ]},
  { brand: "Porsche", brandZh: "保時捷", models: [
    { name: "911", body: "跑車" },
    { name: "Macan", body: "SUV" },
    { name: "Cayenne", body: "SUV" }
  ]}
];
