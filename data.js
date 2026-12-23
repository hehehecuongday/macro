// =====================================================================
// data.js : dữ liệu ban đầu. Muốn sửa thực đơn hay tỉ lệ đổi món thì sửa ở đây.
//
// p, f, c       : gram protein, fat, carb trên 100 g (cân sống).
//                 Riêng đơn vị 'tô', 'suất', 'ổ', 'cái' thì là của 1 phần.
// unit          : 'g', 'quả', 'hộp', 'tô', 'suất', 'ổ' hoặc 'cái'
// gramsPerUnit  : 1 đơn vị nặng bao nhiêu gram (unit 'g' thì bằng 1,
//                 đơn vị tính theo phần thì để 100)
//
// Món mới thêm vào DEFAULT_FOODS (id chưa từng có) sẽ tự xuất hiện trong app.
// Món đã có trong app thì sửa ngay trong app (tab Ăn), sửa ở đây không đổi.
// =====================================================================

const DEFAULT_FOODS = [
    // ----- Thịt, cá, trứng -----
    { id: 'ucga',          group: 'dam',     name: 'Chicken breast (Ức gà)',                unit: 'g',    gramsPerUnit: 1,    p: 22.5,  f: 1.9,   c: 0    },
    { id: 'duiga',         group: 'dam',     name: 'Chicken thigh, skinless (Đùi gà bỏ da)',unit: 'g',    gramsPerUnit: 1,    p: 19.7,  f: 4.1,   c: 0    },
    { id: 'canhga',        group: 'dam',     name: 'Chicken wing, boneless (Cánh gà)',      unit: 'g',    gramsPerUnit: 1,    p: 17.5,  f: 12.9,  c: 0    },
    { id: 'vit',           group: 'dam',     name: 'Duck, skinless (Thịt vịt)',             unit: 'g',    gramsPerUnit: 1,    p: 18.3,  f: 6.0,   c: 0    },
    { id: 'heonac',        group: 'dam',     name: 'Lean pork (Thịt heo nạc)',              unit: 'g',    gramsPerUnit: 1,    p: 21.2,  f: 4.8,   c: 0    },
    { id: 'bachi',         group: 'dam',     name: 'Pork belly (Ba chỉ heo)',               unit: 'g',    gramsPerUnit: 1,    p: 9.3,   f: 53.0,  c: 0    },
    { id: 'suonheo',       group: 'dam',     name: 'Pork ribs, boneless (Sườn heo)',        unit: 'g',    gramsPerUnit: 1,    p: 15.5,  f: 23.0,  c: 0    },
    { id: 'ganheo',        group: 'dam',     name: 'Pork liver (Gan heo)',                  unit: 'g',    gramsPerUnit: 1,    p: 21.4,  f: 3.7,   c: 2.5  },
    { id: 'bonac',         group: 'dam',     name: 'Lean beef (Thịt bò nạc)',               unit: 'g',    gramsPerUnit: 1,    p: 21.5,  f: 5.0,   c: 0    },
    { id: 'bapbo',         group: 'dam',     name: 'Beef shank (Bắp bò)',                   unit: 'g',    gramsPerUnit: 1,    p: 21.0,  f: 4.0,   c: 0    },
    { id: 'bachibo',       group: 'dam',     name: 'Beef belly (Ba chỉ bò)',                unit: 'g',    gramsPerUnit: 1,    p: 14.0,  f: 30.0,  c: 0    },
    { id: 'basa',          group: 'dam',     name: 'Basa fillet (Cá basa)',                 unit: 'g',    gramsPerUnit: 1,    p: 14.0,  f: 3.0,   c: 0    },
    { id: 'rophi',         group: 'dam',     name: 'Tilapia fillet (Cá rô phi)',            unit: 'g',    gramsPerUnit: 1,    p: 20.1,  f: 1.7,   c: 0    },
    { id: 'cahoi',         group: 'dam',     name: 'Salmon (Cá hồi)',                       unit: 'g',    gramsPerUnit: 1,    p: 20.0,  f: 13.4,  c: 0    },
    { id: 'cathu',         group: 'dam',     name: 'Mackerel (Cá thu)',                     unit: 'g',    gramsPerUnit: 1,    p: 18.6,  f: 13.9,  c: 0    },
    { id: 'cangu',         group: 'dam',     name: 'Tuna (Cá ngừ)',                         unit: 'g',    gramsPerUnit: 1,    p: 24.4,  f: 0.5,   c: 0    },
    { id: 'cachep',        group: 'dam',     name: 'Carp (Cá chép)',                        unit: 'g',    gramsPerUnit: 1,    p: 17.8,  f: 5.6,   c: 0    },
    { id: 'caloc',         group: 'dam',     name: 'Snakehead fish (Cá lóc)',               unit: 'g',    gramsPerUnit: 1,    p: 18.0,  f: 2.7,   c: 0    },
    { id: 'tom',           group: 'dam',     name: 'Shrimp, peeled (Tôm)',                  unit: 'g',    gramsPerUnit: 1,    p: 20.1,  f: 0.5,   c: 0    },
    { id: 'muc',           group: 'dam',     name: 'Squid (Mực)',                           unit: 'g',    gramsPerUnit: 1,    p: 15.6,  f: 1.4,   c: 3.1  },
    { id: 'ngheu',         group: 'dam',     name: 'Clam meat (Nghêu)',                     unit: 'g',    gramsPerUnit: 1,    p: 14.7,  f: 1.0,   c: 3.6  },
    { id: 'cua',           group: 'dam',     name: 'Crab meat (Thịt cua)',                  unit: 'g',    gramsPerUnit: 1,    p: 18.0,  f: 1.0,   c: 0    },
    { id: 'trungvit',      group: 'dam',     name: 'Duck egg (Trứng vịt)',                  unit: 'quả',  gramsPerUnit: 70,   p: 12.8,  f: 13.8,  c: 1.5  },
    { id: 'trungga',       group: 'dam',     name: 'Chicken egg (Trứng gà)',                unit: 'quả',  gramsPerUnit: 50,   p: 12.6,  f: 9.5,   c: 0.7  },
    { id: 'trungcut',      group: 'dam',     name: 'Quail egg (Trứng cút)',                 unit: 'quả',  gramsPerUnit: 10,   p: 13.0,  f: 11.1,  c: 0.4  },

    // ----- Gạo, ngũ cốc, củ -----
    { id: 'gao',           group: 'tinhbot', name: 'White rice (Gạo trắng)',                unit: 'g',    gramsPerUnit: 1,    p: 7.1,   f: 0.7,   c: 80.0 },
    { id: 'gaolut',        group: 'tinhbot', name: 'Brown rice (Gạo lứt)',                  unit: 'g',    gramsPerUnit: 1,    p: 7.5,   f: 2.7,   c: 76.2 },
    { id: 'gaonep',        group: 'tinhbot', name: 'Sticky rice (Gạo nếp)',                 unit: 'g',    gramsPerUnit: 1,    p: 6.8,   f: 0.6,   c: 81.7 },
    { id: 'yenmach',       group: 'tinhbot', name: 'Oats (Yến mạch)',                       unit: 'g',    gramsPerUnit: 1,    p: 13.2,  f: 6.5,   c: 67.7 },
    { id: 'khoailang',     group: 'tinhbot', name: 'Sweet potato (Khoai lang)',             unit: 'g',    gramsPerUnit: 1,    p: 1.6,   f: 0.1,   c: 20.1 },
    { id: 'khoaitay',      group: 'tinhbot', name: 'Potato (Khoai tây)',                    unit: 'g',    gramsPerUnit: 1,    p: 2.0,   f: 0.1,   c: 17.5 },
    { id: 'khoaimon',      group: 'tinhbot', name: 'Taro (Khoai môn)',                      unit: 'g',    gramsPerUnit: 1,    p: 1.5,   f: 0.2,   c: 26.5 },
    { id: 'san',           group: 'tinhbot', name: 'Cassava (Sắn, khoai mì)',               unit: 'g',    gramsPerUnit: 1,    p: 1.4,   f: 0.3,   c: 38.0 },
    { id: 'ngo',           group: 'tinhbot', name: 'Sweet corn kernels (Ngô ngọt)',         unit: 'g',    gramsPerUnit: 1,    p: 3.3,   f: 1.4,   c: 19.0 },

    // ----- Rau củ -----
    { id: 'rauxanh',       group: 'rau',     name: 'Leafy greens (Rau xanh)',               unit: 'g',    gramsPerUnit: 1,    p: 2.5,   f: 0.2,   c: 3.1  },
    { id: 'raumuong',      group: 'rau',     name: 'Water spinach (Rau muống)',             unit: 'g',    gramsPerUnit: 1,    p: 2.6,   f: 0.2,   c: 3.1  },
    { id: 'caingot',       group: 'rau',     name: 'Choy sum (Cải ngọt)',                   unit: 'g',    gramsPerUnit: 1,    p: 1.5,   f: 0.2,   c: 2.2  },
    { id: 'caibap',        group: 'rau',     name: 'Cabbage (Cải bắp)',                     unit: 'g',    gramsPerUnit: 1,    p: 1.3,   f: 0.1,   c: 5.8  },
    { id: 'suplo',         group: 'rau',     name: 'Broccoli (Súp lơ xanh)',                unit: 'g',    gramsPerUnit: 1,    p: 2.8,   f: 0.4,   c: 6.6  },
    { id: 'xalach',        group: 'rau',     name: 'Lettuce (Xà lách)',                     unit: 'g',    gramsPerUnit: 1,    p: 1.4,   f: 0.2,   c: 2.9  },
    { id: 'raungot',       group: 'rau',     name: 'Sweet leaf (Rau ngót)',                 unit: 'g',    gramsPerUnit: 1,    p: 5.3,   f: 0.4,   c: 3.4  },
    { id: 'cachua',        group: 'rau',     name: 'Tomato (Cà chua)',                      unit: 'g',    gramsPerUnit: 1,    p: 0.9,   f: 0.2,   c: 3.9  },
    { id: 'duachuot',      group: 'rau',     name: 'Cucumber (Dưa chuột)',                  unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.1,   c: 3.6  },
    { id: 'carot',         group: 'rau',     name: 'Carrot (Cà rốt)',                       unit: 'g',    gramsPerUnit: 1,    p: 0.9,   f: 0.2,   c: 9.6  },
    { id: 'bido',          group: 'rau',     name: 'Pumpkin (Bí đỏ)',                       unit: 'g',    gramsPerUnit: 1,    p: 1.0,   f: 0.1,   c: 6.5  },
    { id: 'bixanh',        group: 'rau',     name: 'Winter melon (Bí xanh)',                unit: 'g',    gramsPerUnit: 1,    p: 0.4,   f: 0.2,   c: 3.0  },
    { id: 'muop',          group: 'rau',     name: 'Loofah (Mướp)',                         unit: 'g',    gramsPerUnit: 1,    p: 1.2,   f: 0.2,   c: 4.4  },
    { id: 'dauque',        group: 'rau',     name: 'Green beans (Đậu que)',                 unit: 'g',    gramsPerUnit: 1,    p: 1.8,   f: 0.2,   c: 7.0  },
    { id: 'giado',         group: 'rau',     name: 'Bean sprouts (Giá đỗ)',                 unit: 'g',    gramsPerUnit: 1,    p: 3.0,   f: 0.2,   c: 5.9  },
    { id: 'nam',           group: 'rau',     name: 'Straw mushroom (Nấm rơm)',              unit: 'g',    gramsPerUnit: 1,    p: 3.8,   f: 0.7,   c: 4.6  },

    // ----- Hoa quả (phần ăn được) -----
    { id: 'chuoi',         group: 'qua',     name: 'Banana, edible part (Chuối)',           unit: 'quả',  gramsPerUnit: 100,  p: 1.1,   f: 0.3,   c: 22.8 },
    { id: 'tao',           group: 'qua',     name: 'Apple (Táo)',                           unit: 'g',    gramsPerUnit: 1,    p: 0.3,   f: 0.2,   c: 13.8 },
    { id: 'le',            group: 'qua',     name: 'Pear (Lê)',                             unit: 'g',    gramsPerUnit: 1,    p: 0.4,   f: 0.1,   c: 15.2 },
    { id: 'cam',           group: 'qua',     name: 'Orange (Cam)',                          unit: 'g',    gramsPerUnit: 1,    p: 0.9,   f: 0.1,   c: 11.8 },
    { id: 'quyt',          group: 'qua',     name: 'Mandarin (Quýt)',                       unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.3,   c: 13.3 },
    { id: 'buoi',          group: 'qua',     name: 'Pomelo (Bưởi)',                         unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.0,   c: 9.6  },
    { id: 'oi',            group: 'qua',     name: 'Guava (Ổi)',                            unit: 'g',    gramsPerUnit: 1,    p: 2.6,   f: 1.0,   c: 14.3 },
    { id: 'xoai',          group: 'qua',     name: 'Mango (Xoài)',                          unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.4,   c: 15.0 },
    { id: 'duahau',        group: 'qua',     name: 'Watermelon (Dưa hấu)',                  unit: 'g',    gramsPerUnit: 1,    p: 0.6,   f: 0.2,   c: 7.6  },
    { id: 'dudu',          group: 'qua',     name: 'Papaya (Đu đủ)',                        unit: 'g',    gramsPerUnit: 1,    p: 0.5,   f: 0.3,   c: 10.8 },
    { id: 'thanhlong',     group: 'qua',     name: 'Dragon fruit (Thanh long)',             unit: 'g',    gramsPerUnit: 1,    p: 1.2,   f: 0.4,   c: 13.0 },
    { id: 'dua',           group: 'qua',     name: 'Pineapple (Dứa)',                       unit: 'g',    gramsPerUnit: 1,    p: 0.5,   f: 0.1,   c: 13.1 },
    { id: 'nho',           group: 'qua',     name: 'Grapes (Nho)',                          unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.2,   c: 18.1 },
    { id: 'dautay',        group: 'qua',     name: 'Strawberry (Dâu tây)',                  unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.3,   c: 7.7  },
    { id: 'kiwi',          group: 'qua',     name: 'Kiwi',                                  unit: 'g',    gramsPerUnit: 1,    p: 1.1,   f: 0.5,   c: 14.7 },
    { id: 'man',           group: 'qua',     name: 'Plum (Mận)',                            unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.3,   c: 11.4 },
    { id: 'vai',           group: 'qua',     name: 'Lychee (Vải)',                          unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.4,   c: 16.5 },
    { id: 'nhan',          group: 'qua',     name: 'Longan (Nhãn)',                         unit: 'g',    gramsPerUnit: 1,    p: 1.3,   f: 0.1,   c: 15.1 },
    { id: 'chomchom',      group: 'qua',     name: 'Rambutan (Chôm chôm)',                  unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.2,   c: 20.9 },
    { id: 'mit',           group: 'qua',     name: 'Jackfruit (Mít)',                       unit: 'g',    gramsPerUnit: 1,    p: 1.7,   f: 0.6,   c: 23.3 },
    { id: 'saurieng',      group: 'qua',     name: 'Durian (Sầu riêng)',                    unit: 'g',    gramsPerUnit: 1,    p: 1.5,   f: 5.3,   c: 27.1 },
    { id: 'hongxiem',      group: 'qua',     name: 'Sapodilla (Hồng xiêm)',                 unit: 'g',    gramsPerUnit: 1,    p: 0.4,   f: 1.1,   c: 20.0 },
    { id: 'quabo',         group: 'qua',     name: 'Avocado (Bơ)',                          unit: 'g',    gramsPerUnit: 1,    p: 2.0,   f: 14.7,  c: 8.5  },

    // ----- Đậu, hạt (khô) -----
    { id: 'dauxanh',       group: 'hat',     name: 'Mung beans (Đậu xanh)',                 unit: 'g',    gramsPerUnit: 1,    p: 23.9,  f: 1.2,   c: 62.6 },
    { id: 'dauden',        group: 'hat',     name: 'Black beans (Đậu đen)',                 unit: 'g',    gramsPerUnit: 1,    p: 21.6,  f: 1.4,   c: 62.4 },
    { id: 'daunanh',       group: 'hat',     name: 'Soybeans (Đậu nành)',                   unit: 'g',    gramsPerUnit: 1,    p: 36.5,  f: 19.9,  c: 30.2 },
    { id: 'lac',           group: 'hat',     name: 'Peanuts (Lạc, đậu phộng)',              unit: 'g',    gramsPerUnit: 1,    p: 25.8,  f: 49.2,  c: 16.1 },
    { id: 'hatdieu',       group: 'hat',     name: 'Cashews (Hạt điều)',                    unit: 'g',    gramsPerUnit: 1,    p: 18.2,  f: 43.9,  c: 30.2 },
    { id: 'hanhnhan',      group: 'hat',     name: 'Almonds (Hạnh nhân)',                   unit: 'g',    gramsPerUnit: 1,    p: 21.2,  f: 49.9,  c: 21.6 },
    { id: 'vung',          group: 'hat',     name: 'Sesame seeds (Vừng, mè)',               unit: 'g',    gramsPerUnit: 1,    p: 17.7,  f: 49.7,  c: 23.5 },

    // ----- Sữa, dầu -----
    { id: 'suachua',       group: 'suabeo',  name: 'Plain yogurt, unsweetened (Sữa chua không đường)',unit: 'hộp',  gramsPerUnit: 100,  p: 3.3,   f: 3.0,   c: 5.0  },
    { id: 'suatuoi',       group: 'suabeo',  name: 'Milk, unsweetened (Sữa tươi không đường)',unit: 'g',    gramsPerUnit: 1,    p: 3.2,   f: 3.5,   c: 4.7  },
    { id: 'dauan',         group: 'suabeo',  name: 'Cooking oil (Dầu ăn)',                  unit: 'g',    gramsPerUnit: 1,    p: 0,     f: 100,   c: 0    },

    // ----- Món Việt (1 tô / suất) -----
    { id: 'phobo',         group: 'mon',     name: 'Beef pho (Phở bò)',                     unit: 'tô',   gramsPerUnit: 100,  p: 25,    f: 12,    c: 60   },
    { id: 'phoga',         group: 'mon',     name: 'Chicken pho (Phở gà)',                  unit: 'tô',   gramsPerUnit: 100,  p: 27,    f: 11,    c: 58   },
    { id: 'bunbo',         group: 'mon',     name: 'Bun bo Hue (Bún bò Huế)',               unit: 'tô',   gramsPerUnit: 100,  p: 28,    f: 18,    c: 62   },
    { id: 'buncha',        group: 'mon',     name: 'Bun cha (Bún chả)',                     unit: 'suất', gramsPerUnit: 100,  p: 20,    f: 14,    c: 48   },
    { id: 'bunrieu',       group: 'mon',     name: 'Crab noodle soup (Bún riêu)',           unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 16,    c: 65   },
    { id: 'bundau',        group: 'mon',     name: 'Bun dau mam tom (Bún đậu mắm tôm)',     unit: 'suất', gramsPerUnit: 100,  p: 25,    f: 22,    c: 62   },
    { id: 'bunca',         group: 'mon',     name: 'Fish noodle soup (Bún cá)',             unit: 'tô',   gramsPerUnit: 100,  p: 25,    f: 10,    c: 65   },
    { id: 'bunmoc',        group: 'mon',     name: 'Pork ball noodle soup (Bún mọc)',       unit: 'tô',   gramsPerUnit: 100,  p: 23,    f: 18,    c: 65   },
    { id: 'bunthitnuong',  group: 'mon',     name: 'Grilled pork noodles (Bún thịt nướng)', unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 15,    c: 60   },
    { id: 'mienga',        group: 'mon',     name: 'Chicken glass noodles (Miến gà)',       unit: 'tô',   gramsPerUnit: 100,  p: 22,    f: 8,     c: 55   },
    { id: 'mienluon',      group: 'mon',     name: 'Eel glass noodles (Miến lươn)',         unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 10,    c: 58   },
    { id: 'hutieu',        group: 'mon',     name: 'Hu tieu noodle soup (Hủ tiếu)',         unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 11,    c: 60   },
    { id: 'miquang',       group: 'mon',     name: 'Mi Quang (Mì Quảng)',                   unit: 'tô',   gramsPerUnit: 100,  p: 25,    f: 18,    c: 60   },
    { id: 'chaoga',        group: 'mon',     name: 'Chicken congee (Cháo gà)',              unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 7,     c: 45   },
    { id: 'chaolong',      group: 'mon',     name: 'Offal congee (Cháo lòng)',              unit: 'tô',   gramsPerUnit: 100,  p: 22,    f: 14,    c: 50   },
    { id: 'comtam',        group: 'mon',     name: 'Broken rice with pork chop (Cơm tấm sườn)',unit: 'suất', gramsPerUnit: 100,  p: 28,    f: 20,    c: 80   },
    { id: 'comga',         group: 'mon',     name: 'Chicken rice (Cơm gà)',                 unit: 'suất', gramsPerUnit: 100,  p: 30,    f: 15,    c: 75   },
    { id: 'comthitkho',    group: 'mon',     name: 'Rice with braised pork (Cơm thịt kho)', unit: 'suất', gramsPerUnit: 100,  p: 25,    f: 25,    c: 75   },
    { id: 'xoixeo',        group: 'mon',     name: 'Xoi xeo (Xôi xéo)',                     unit: 'suất', gramsPerUnit: 100,  p: 12,    f: 15,    c: 75   },
    { id: 'xoiga',         group: 'mon',     name: 'Chicken sticky rice (Xôi gà)',          unit: 'suất', gramsPerUnit: 100,  p: 22,    f: 15,    c: 70   },
    { id: 'banhcuon',      group: 'mon',     name: 'Banh cuon (Bánh cuốn)',                 unit: 'suất', gramsPerUnit: 100,  p: 15,    f: 10,    c: 55   },
    { id: 'banhmithit',    group: 'mon',     name: 'Banh mi with meat (Bánh mì thịt)',      unit: 'ổ',    gramsPerUnit: 100,  p: 18,    f: 15,    c: 50   },
    { id: 'banhmitrung',   group: 'mon',     name: 'Banh mi with egg (Bánh mì trứng)',      unit: 'ổ',    gramsPerUnit: 100,  p: 15,    f: 14,    c: 48   },
    { id: 'banhbao',       group: 'mon',     name: 'Steamed bun (Bánh bao)',                unit: 'cái',  gramsPerUnit: 100,  p: 12,    f: 9,     c: 48   },

    // ----- Món đặc trưng Hà Nội (1 tô / suất / cái, số liệu ước lượng) -----
    { id: 'bunthang', group: 'mon', name: 'Bun thang (Bún thang)', unit: 'tô', gramsPerUnit: 100, p: 22, f: 9, c: 55 },
    { id: 'bunoc', group: 'mon', name: 'Snail noodle soup (Bún ốc)', unit: 'tô', gramsPerUnit: 100, p: 18, f: 12, c: 55 },
    { id: 'bunchacahn', group: 'mon', name: 'Fish cake noodles (Bún chả cá)', unit: 'tô', gramsPerUnit: 100, p: 22, f: 10, c: 60 },
    { id: 'bunnemran', group: 'mon', name: 'Bun nem ran (Bún nem rán)', unit: 'suất', gramsPerUnit: 100, p: 18, f: 18, c: 65 },
    { id: 'bunbonambo', group: 'mon', name: 'Bun bo Nam Bo (Bún bò Nam Bộ)', unit: 'tô', gramsPerUnit: 100, p: 25, f: 18, c: 60 },
    { id: 'miwanthan', group: 'mon', name: 'Wonton noodle soup (Mì vằn thắn)', unit: 'tô', gramsPerUnit: 100, p: 22, f: 12, c: 62 },
    { id: 'phocuon', group: 'mon', name: 'Pho cuon (Phở cuốn)', unit: 'suất', gramsPerUnit: 100, p: 14, f: 8, c: 50 },
    { id: 'phochienphong', group: 'mon', name: 'Fried puffy pho (Phở chiên phồng)', unit: 'suất', gramsPerUnit: 100, p: 18, f: 22, c: 60 },
    { id: 'phoxao', group: 'mon', name: 'Stir-fried pho (Phở xào bò)', unit: 'suất', gramsPerUnit: 100, p: 24, f: 20, c: 70 },
    { id: 'banhcuoncha', group: 'mon', name: 'Banh cuon with pork roll (Bánh cuốn chả)', unit: 'suất', gramsPerUnit: 100, p: 20, f: 14, c: 55 },
    { id: 'chacalavong', group: 'mon', name: 'Cha ca La Vong (Chả cá Lã Vọng)', unit: 'suất', gramsPerUnit: 100, p: 30, f: 30, c: 40 },
    { id: 'nemran', group: 'mon', name: 'Fried spring roll (Nem rán)', unit: 'cái', gramsPerUnit: 100, p: 3.5, f: 7, c: 8 },
    { id: 'banhtom', group: 'mon', name: 'Banh tom Ho Tay (Bánh tôm Hồ Tây)', unit: 'cái', gramsPerUnit: 100, p: 4, f: 10, c: 12 },
    { id: 'banhgio', group: 'mon', name: 'Banh gio (Bánh giò)', unit: 'cái', gramsPerUnit: 100, p: 8, f: 9, c: 35 },
    { id: 'banhday', group: 'mon', name: 'Banh day with pork roll (Bánh giầy giò)', unit: 'suất', gramsPerUnit: 100, p: 14, f: 12, c: 55 },
    { id: 'banhduc', group: 'mon', name: 'Hot banh duc (Bánh đúc nóng)', unit: 'suất', gramsPerUnit: 100, p: 8, f: 8, c: 45 },
    { id: 'banhkhuc', group: 'mon', name: 'Banh khuc (Bánh khúc)', unit: 'cái', gramsPerUnit: 100, p: 6, f: 7, c: 32 },
    { id: 'chaosuon', group: 'mon', name: 'Pork rib congee (Cháo sườn)', unit: 'tô', gramsPerUnit: 100, p: 18, f: 9, c: 50 },
    { id: 'comrangduabo', group: 'mon', name: 'Beef fried rice with pickles (Cơm rang dưa bò)', unit: 'suất', gramsPerUnit: 100, p: 28, f: 22, c: 78 },
    { id: 'nombokho', group: 'mon', name: 'Dried beef papaya salad (Nộm bò khô)', unit: 'suất', gramsPerUnit: 100, p: 14, f: 9, c: 28 },
    { id: 'banhmipate', group: 'mon', name: 'Banh mi with pate (Bánh mì pate)', unit: 'ổ', gramsPerUnit: 100, p: 12, f: 16, c: 48 },
    { id: 'suachuanepcam', group: 'mon', name: 'Black sticky rice yogurt (Sữa chua nếp cẩm)', unit: 'hộp', gramsPerUnit: 100, p: 5, f: 4, c: 38 },
    { id: 'giolua', group: 'dam', name: 'Vietnamese pork roll (Giò lụa)', unit: 'g', gramsPerUnit: 1, p: 17, f: 12, c: 1 },
    { id: 'chaque', group: 'dam', name: 'Cinnamon pork roll (Chả quế)', unit: 'g', gramsPerUnit: 1, p: 16, f: 14, c: 3 }
];

// Tên nhóm món, theo thứ tự hiển thị
const FOOD_GROUPS = {
    dam:      'Meat, fish, eggs',
    tinhbot:  'Rice, grains, tubers',
    rau:      'Vegetables',
    qua:      'Fruit (edible part)',
    hat:      'Beans, nuts (dry)',
    suabeo:   'Dairy, oil',
    mon:      'Vietnamese dishes (1 bowl / serving)',
    khac:     'Other'
};

// Đơn vị tính theo cả phần: p, f, c là của 1 phần (không phải 100 g)
const PORTION_UNITS = ['tô', 'suất', 'ổ', 'cái'];

// Các món có sẵn từ bản đầu tiên (dùng khi nâng cấp dữ liệu cũ)
const V1_FOOD_IDS = [
    'gao', 'khoailang', 'ucga', 'duiga', 'heonac', 'bonac', 'basa', 'rophi', 'tom', 'muc',
    'trungvit', 'trungga', 'suachua', 'suatuoi', 'chuoi', 'rauxanh', 'dauan'
];

// Thực đơn hằng ngày (nút "Thêm thực đơn hằng ngày"), khoảng 131P / 53F / 197C ≈ 1.790 kcal, không dùng dầu ăn.
// Gạo tính theo gram GẠO SỐNG.
const DAILY_MENU = [
    { foodId: 'gao',      amount: 160 },
    { foodId: 'ucga',     amount: 300 },
    { foodId: 'rauxanh',  amount: 300 },
    { foodId: 'trungvit', amount: 4   },
    { foodId: 'chuoi',    amount: 2   },
    { foodId: 'suachua',  amount: 2   }
];

// Cùng thực đơn đó nhưng thay gạo bằng khoai lang (160 g gạo = 635 g khoai, đúng tỉ lệ nhóm đổi món bên dưới)
const DAILY_MENU_KHOAI = [
    { foodId: 'khoailang', amount: 635 },
    { foodId: 'ucga',      amount: 300 },
    { foodId: 'rauxanh',   amount: 300 },
    { foodId: 'trungvit',  amount: 4   },
    { foodId: 'chuoi',     amount: 2   },
    { foodId: 'suachua',   amount: 2   }
];

// Món gợi ý khi đã ăn dở (tab Hôm nay). Thứ tự = thứ tự ưu tiên hiển thị.
// Mỗi nhóm chỉ dùng để lấp phần còn thiếu của 1 macro: đạm, rồi carb, rồi béo.
const SUGGEST_PROTEIN = ['ucga', 'cangu', 'tom', 'rophi', 'muc', 'bonac', 'heonac', 'trungga', 'trungvit', 'suachua'];
const SUGGEST_CARB    = ['khoailang', 'gao', 'chuoi', 'yenmach', 'khoaitay'];
// Béo: ưu tiên thức ăn thật (trứng, cá béo, thịt), không gợi ý dầu ăn
const SUGGEST_FAT     = ['trungvit', 'trungga', 'cahoi', 'cathu', 'canhga', 'suonheo', 'vit'];
const SUGGEST_VEG     = 'rauxanh';

// Các nhóm đổi món. Số là lượng gram tương đương nhau trong cùng nhóm.
// Ví dụ: 126 g gạo = 500 g khoai lang.
const SWAP_GROUPS = [
    {
        gao:       126,
        khoailang: 500
    },
    {
        ucga:   360,
        basa:   435,
        rophi:  435,
        tom:    425,
        muc:    425,
        duiga:  335,
        heonac: 335,
        bonac:  335
    }
];

// Đổi sang các món này thì bớt 1 quả trứng trong ngày
const EGG_FOOD_ID      = 'trungvit';
const EGG_REDUCE_FOODS = ['duiga', 'heonac', 'bonac'];

const MEAL_NAMES = {
    '':     'Menu / no meal',
    sang:   'Breakfast',
    trua:   'Lunch',
    toi:    'Dinner',
    phu:    'Snack'
};

const DEFAULT_SETTINGS = {
    targetP:    130,
    targetF:    50,
    targetC:    197,    // ≈ 1.760 kcal
    stepGoal:   0,      // 0 = chưa đặt
    weightGoal: 0       // 0 = chưa đặt
};

// Macro mặc định của bản cũ (≈ 1.610 kcal). Ai còn đúng 3 số này thì tự đổi sang mức mới, ai đã tự sửa thì giữ nguyên.
const OLD_TARGETS = { targetP: 130, targetF: 46, targetC: 168 };

// Tên tiếng Việt cũ của các món có sẵn: dùng để đổi sang tên tiếng Anh cho dữ liệu cũ (chỉ đổi khi chưa tự sửa tên)
const OLD_FOOD_NAMES = {
    ucga         : 'Ức gà',
    duiga        : 'Đùi gà bỏ da',
    canhga       : 'Cánh gà (bỏ xương)',
    vit          : 'Thịt vịt bỏ da',
    heonac       : 'Thịt heo nạc',
    bachi        : 'Thịt ba chỉ heo',
    suonheo      : 'Sườn heo (bỏ xương)',
    ganheo       : 'Gan heo',
    bonac        : 'Thịt bò nạc',
    bapbo        : 'Bắp bò',
    bachibo      : 'Ba chỉ bò',
    basa         : 'Cá basa phi lê',
    rophi        : 'Cá rô phi phi lê',
    cahoi        : 'Cá hồi',
    cathu        : 'Cá thu',
    cangu        : 'Cá ngừ',
    cachep       : 'Cá chép',
    caloc        : 'Cá lóc (cá quả)',
    tom          : 'Tôm bóc vỏ',
    muc          : 'Mực',
    ngheu        : 'Nghêu (phần thịt)',
    cua          : 'Thịt cua',
    trungvit     : 'Trứng vịt',
    trungga      : 'Trứng gà',
    trungcut     : 'Trứng cút',
    gao          : 'Gạo trắng',
    gaolut       : 'Gạo lứt',
    gaonep       : 'Gạo nếp',
    yenmach      : 'Yến mạch',
    khoailang    : 'Khoai lang',
    khoaitay     : 'Khoai tây',
    khoaimon     : 'Khoai môn',
    san          : 'Sắn (khoai mì)',
    ngo          : 'Ngô ngọt (hạt)',
    rauxanh      : 'Rau xanh',
    raumuong     : 'Rau muống',
    caingot      : 'Cải ngọt',
    caibap       : 'Cải bắp',
    suplo        : 'Súp lơ xanh',
    xalach       : 'Xà lách',
    raungot      : 'Rau ngót',
    cachua       : 'Cà chua',
    duachuot     : 'Dưa chuột',
    carot        : 'Cà rốt',
    bido         : 'Bí đỏ',
    bixanh       : 'Bí xanh',
    muop         : 'Mướp',
    dauque       : 'Đậu que',
    giado        : 'Giá đỗ',
    nam          : 'Nấm rơm',
    chuoi        : 'Chuối (phần ăn được)',
    tao          : 'Táo',
    le           : 'Lê',
    cam          : 'Cam',
    quyt         : 'Quýt',
    buoi         : 'Bưởi',
    oi           : 'Ổi',
    xoai         : 'Xoài',
    duahau       : 'Dưa hấu',
    dudu         : 'Đu đủ',
    thanhlong    : 'Thanh long',
    dua          : 'Dứa',
    nho          : 'Nho',
    dautay       : 'Dâu tây',
    kiwi         : 'Kiwi',
    man          : 'Mận',
    vai          : 'Vải',
    nhan         : 'Nhãn',
    chomchom     : 'Chôm chôm',
    mit          : 'Mít',
    saurieng     : 'Sầu riêng',
    hongxiem     : 'Hồng xiêm',
    quabo        : 'Quả bơ',
    dauxanh      : 'Đậu xanh',
    dauden       : 'Đậu đen',
    daunanh      : 'Đậu nành',
    lac          : 'Lạc (đậu phộng)',
    hatdieu      : 'Hạt điều',
    hanhnhan     : 'Hạnh nhân',
    vung         : 'Vừng (mè)',
    suachua      : 'Sữa chua không đường',
    suatuoi      : 'Sữa tươi không đường',
    dauan        : 'Dầu ăn',
    phobo        : 'Phở bò',
    phoga        : 'Phở gà',
    bunbo        : 'Bún bò Huế',
    buncha       : 'Bún chả',
    bunrieu      : 'Bún riêu',
    bundau       : 'Bún đậu mắm tôm',
    bunca        : 'Bún cá',
    bunmoc       : 'Bún mọc',
    bunthitnuong : 'Bún thịt nướng',
    mienga       : 'Miến gà',
    mienluon     : 'Miến lươn',
    hutieu       : 'Hủ tiếu',
    miquang      : 'Mì Quảng',
    chaoga       : 'Cháo gà',
    chaolong     : 'Cháo lòng',
    comtam       : 'Cơm tấm sườn',
    comga        : 'Cơm gà',
    comthitkho   : 'Cơm thịt kho',
    xoixeo       : 'Xôi xéo',
    xoiga        : 'Xôi gà',
    banhcuon     : 'Bánh cuốn',
    banhmithit   : 'Bánh mì thịt',
    banhmitrung  : 'Bánh mì trứng',
    banhbao      : 'Bánh bao'
};

// Tên hiển thị của đơn vị (giá trị lưu trong dữ liệu vẫn là tiếng Việt)
const UNIT_LABELS = {
    'quả':  'pc',
    'hộp':  'cup',
    'tô':   'bowl',
    'suất': 'serving',
    'ổ':    'loaf',
    'cái':  'pc'
};
