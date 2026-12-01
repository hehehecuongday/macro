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
    { id: 'ucga',          group: 'dam',     name: 'Ức gà',                     unit: 'g',    gramsPerUnit: 1,    p: 22.5,  f: 1.9,   c: 0    },
    { id: 'duiga',         group: 'dam',     name: 'Đùi gà bỏ da',              unit: 'g',    gramsPerUnit: 1,    p: 19.7,  f: 4.1,   c: 0    },
    { id: 'canhga',        group: 'dam',     name: 'Cánh gà (bỏ xương)',        unit: 'g',    gramsPerUnit: 1,    p: 17.5,  f: 12.9,  c: 0    },
    { id: 'vit',           group: 'dam',     name: 'Thịt vịt bỏ da',            unit: 'g',    gramsPerUnit: 1,    p: 18.3,  f: 6.0,   c: 0    },
    { id: 'heonac',        group: 'dam',     name: 'Thịt heo nạc',              unit: 'g',    gramsPerUnit: 1,    p: 21.2,  f: 4.8,   c: 0    },
    { id: 'bachi',         group: 'dam',     name: 'Thịt ba chỉ heo',           unit: 'g',    gramsPerUnit: 1,    p: 9.3,   f: 53.0,  c: 0    },
    { id: 'suonheo',       group: 'dam',     name: 'Sườn heo (bỏ xương)',       unit: 'g',    gramsPerUnit: 1,    p: 15.5,  f: 23.0,  c: 0    },
    { id: 'ganheo',        group: 'dam',     name: 'Gan heo',                   unit: 'g',    gramsPerUnit: 1,    p: 21.4,  f: 3.7,   c: 2.5  },
    { id: 'bonac',         group: 'dam',     name: 'Thịt bò nạc',               unit: 'g',    gramsPerUnit: 1,    p: 21.5,  f: 5.0,   c: 0    },
    { id: 'bapbo',         group: 'dam',     name: 'Bắp bò',                    unit: 'g',    gramsPerUnit: 1,    p: 21.0,  f: 4.0,   c: 0    },
    { id: 'bachibo',       group: 'dam',     name: 'Ba chỉ bò',                 unit: 'g',    gramsPerUnit: 1,    p: 14.0,  f: 30.0,  c: 0    },
    { id: 'basa',          group: 'dam',     name: 'Cá basa phi lê',            unit: 'g',    gramsPerUnit: 1,    p: 14.0,  f: 3.0,   c: 0    },
    { id: 'rophi',         group: 'dam',     name: 'Cá rô phi phi lê',          unit: 'g',    gramsPerUnit: 1,    p: 20.1,  f: 1.7,   c: 0    },
    { id: 'cahoi',         group: 'dam',     name: 'Cá hồi',                    unit: 'g',    gramsPerUnit: 1,    p: 20.0,  f: 13.4,  c: 0    },
    { id: 'cathu',         group: 'dam',     name: 'Cá thu',                    unit: 'g',    gramsPerUnit: 1,    p: 18.6,  f: 13.9,  c: 0    },
    { id: 'cangu',         group: 'dam',     name: 'Cá ngừ',                    unit: 'g',    gramsPerUnit: 1,    p: 24.4,  f: 0.5,   c: 0    },
    { id: 'cachep',        group: 'dam',     name: 'Cá chép',                   unit: 'g',    gramsPerUnit: 1,    p: 17.8,  f: 5.6,   c: 0    },
    { id: 'caloc',         group: 'dam',     name: 'Cá lóc (cá quả)',           unit: 'g',    gramsPerUnit: 1,    p: 18.0,  f: 2.7,   c: 0    },
    { id: 'tom',           group: 'dam',     name: 'Tôm bóc vỏ',                unit: 'g',    gramsPerUnit: 1,    p: 20.1,  f: 0.5,   c: 0    },
    { id: 'muc',           group: 'dam',     name: 'Mực',                       unit: 'g',    gramsPerUnit: 1,    p: 15.6,  f: 1.4,   c: 3.1  },
    { id: 'ngheu',         group: 'dam',     name: 'Nghêu (phần thịt)',         unit: 'g',    gramsPerUnit: 1,    p: 14.7,  f: 1.0,   c: 3.6  },
    { id: 'cua',           group: 'dam',     name: 'Thịt cua',                  unit: 'g',    gramsPerUnit: 1,    p: 18.0,  f: 1.0,   c: 0    },
    { id: 'trungvit',      group: 'dam',     name: 'Trứng vịt',                 unit: 'quả',  gramsPerUnit: 70,   p: 12.8,  f: 13.8,  c: 1.5  },
    { id: 'trungga',       group: 'dam',     name: 'Trứng gà',                  unit: 'quả',  gramsPerUnit: 50,   p: 12.6,  f: 9.5,   c: 0.7  },
    { id: 'trungcut',      group: 'dam',     name: 'Trứng cút',                 unit: 'quả',  gramsPerUnit: 10,   p: 13.0,  f: 11.1,  c: 0.4  },

    // ----- Gạo, ngũ cốc, củ -----
    { id: 'gao',           group: 'tinhbot', name: 'Gạo trắng',                 unit: 'g',    gramsPerUnit: 1,    p: 7.1,   f: 0.7,   c: 80.0 },
    { id: 'gaolut',        group: 'tinhbot', name: 'Gạo lứt',                   unit: 'g',    gramsPerUnit: 1,    p: 7.5,   f: 2.7,   c: 76.2 },
    { id: 'gaonep',        group: 'tinhbot', name: 'Gạo nếp',                   unit: 'g',    gramsPerUnit: 1,    p: 6.8,   f: 0.6,   c: 81.7 },
    { id: 'yenmach',       group: 'tinhbot', name: 'Yến mạch',                  unit: 'g',    gramsPerUnit: 1,    p: 13.2,  f: 6.5,   c: 67.7 },
    { id: 'khoailang',     group: 'tinhbot', name: 'Khoai lang',                unit: 'g',    gramsPerUnit: 1,    p: 1.6,   f: 0.1,   c: 20.1 },
    { id: 'khoaitay',      group: 'tinhbot', name: 'Khoai tây',                 unit: 'g',    gramsPerUnit: 1,    p: 2.0,   f: 0.1,   c: 17.5 },
    { id: 'khoaimon',      group: 'tinhbot', name: 'Khoai môn',                 unit: 'g',    gramsPerUnit: 1,    p: 1.5,   f: 0.2,   c: 26.5 },
    { id: 'san',           group: 'tinhbot', name: 'Sắn (khoai mì)',            unit: 'g',    gramsPerUnit: 1,    p: 1.4,   f: 0.3,   c: 38.0 },
    { id: 'ngo',           group: 'tinhbot', name: 'Ngô ngọt (hạt)',            unit: 'g',    gramsPerUnit: 1,    p: 3.3,   f: 1.4,   c: 19.0 },

    // ----- Rau củ -----
    { id: 'rauxanh',       group: 'rau',     name: 'Rau xanh',                  unit: 'g',    gramsPerUnit: 1,    p: 2.5,   f: 0.2,   c: 3.1  },
    { id: 'raumuong',      group: 'rau',     name: 'Rau muống',                 unit: 'g',    gramsPerUnit: 1,    p: 2.6,   f: 0.2,   c: 3.1  },
    { id: 'caingot',       group: 'rau',     name: 'Cải ngọt',                  unit: 'g',    gramsPerUnit: 1,    p: 1.5,   f: 0.2,   c: 2.2  },
    { id: 'caibap',        group: 'rau',     name: 'Cải bắp',                   unit: 'g',    gramsPerUnit: 1,    p: 1.3,   f: 0.1,   c: 5.8  },
    { id: 'suplo',         group: 'rau',     name: 'Súp lơ xanh',               unit: 'g',    gramsPerUnit: 1,    p: 2.8,   f: 0.4,   c: 6.6  },
    { id: 'xalach',        group: 'rau',     name: 'Xà lách',                   unit: 'g',    gramsPerUnit: 1,    p: 1.4,   f: 0.2,   c: 2.9  },
    { id: 'raungot',       group: 'rau',     name: 'Rau ngót',                  unit: 'g',    gramsPerUnit: 1,    p: 5.3,   f: 0.4,   c: 3.4  },
    { id: 'cachua',        group: 'rau',     name: 'Cà chua',                   unit: 'g',    gramsPerUnit: 1,    p: 0.9,   f: 0.2,   c: 3.9  },
    { id: 'duachuot',      group: 'rau',     name: 'Dưa chuột',                 unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.1,   c: 3.6  },
    { id: 'carot',         group: 'rau',     name: 'Cà rốt',                    unit: 'g',    gramsPerUnit: 1,    p: 0.9,   f: 0.2,   c: 9.6  },
    { id: 'bido',          group: 'rau',     name: 'Bí đỏ',                     unit: 'g',    gramsPerUnit: 1,    p: 1.0,   f: 0.1,   c: 6.5  },
    { id: 'bixanh',        group: 'rau',     name: 'Bí xanh',                   unit: 'g',    gramsPerUnit: 1,    p: 0.4,   f: 0.2,   c: 3.0  },
    { id: 'muop',          group: 'rau',     name: 'Mướp',                      unit: 'g',    gramsPerUnit: 1,    p: 1.2,   f: 0.2,   c: 4.4  },
    { id: 'dauque',        group: 'rau',     name: 'Đậu que',                   unit: 'g',    gramsPerUnit: 1,    p: 1.8,   f: 0.2,   c: 7.0  },
    { id: 'giado',         group: 'rau',     name: 'Giá đỗ',                    unit: 'g',    gramsPerUnit: 1,    p: 3.0,   f: 0.2,   c: 5.9  },
    { id: 'nam',           group: 'rau',     name: 'Nấm rơm',                   unit: 'g',    gramsPerUnit: 1,    p: 3.8,   f: 0.7,   c: 4.6  },

    // ----- Hoa quả (phần ăn được) -----
    { id: 'chuoi',         group: 'qua',     name: 'Chuối (phần ăn được)',      unit: 'quả',  gramsPerUnit: 100,  p: 1.1,   f: 0.3,   c: 22.8 },
    { id: 'tao',           group: 'qua',     name: 'Táo',                       unit: 'g',    gramsPerUnit: 1,    p: 0.3,   f: 0.2,   c: 13.8 },
    { id: 'le',            group: 'qua',     name: 'Lê',                        unit: 'g',    gramsPerUnit: 1,    p: 0.4,   f: 0.1,   c: 15.2 },
    { id: 'cam',           group: 'qua',     name: 'Cam',                       unit: 'g',    gramsPerUnit: 1,    p: 0.9,   f: 0.1,   c: 11.8 },
    { id: 'quyt',          group: 'qua',     name: 'Quýt',                      unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.3,   c: 13.3 },
    { id: 'buoi',          group: 'qua',     name: 'Bưởi',                      unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.0,   c: 9.6  },
    { id: 'oi',            group: 'qua',     name: 'Ổi',                        unit: 'g',    gramsPerUnit: 1,    p: 2.6,   f: 1.0,   c: 14.3 },
    { id: 'xoai',          group: 'qua',     name: 'Xoài',                      unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.4,   c: 15.0 },
    { id: 'duahau',        group: 'qua',     name: 'Dưa hấu',                   unit: 'g',    gramsPerUnit: 1,    p: 0.6,   f: 0.2,   c: 7.6  },
    { id: 'dudu',          group: 'qua',     name: 'Đu đủ',                     unit: 'g',    gramsPerUnit: 1,    p: 0.5,   f: 0.3,   c: 10.8 },
    { id: 'thanhlong',     group: 'qua',     name: 'Thanh long',                unit: 'g',    gramsPerUnit: 1,    p: 1.2,   f: 0.4,   c: 13.0 },
    { id: 'dua',           group: 'qua',     name: 'Dứa',                       unit: 'g',    gramsPerUnit: 1,    p: 0.5,   f: 0.1,   c: 13.1 },
    { id: 'nho',           group: 'qua',     name: 'Nho',                       unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.2,   c: 18.1 },
    { id: 'dautay',        group: 'qua',     name: 'Dâu tây',                   unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.3,   c: 7.7  },
    { id: 'kiwi',          group: 'qua',     name: 'Kiwi',                      unit: 'g',    gramsPerUnit: 1,    p: 1.1,   f: 0.5,   c: 14.7 },
    { id: 'man',           group: 'qua',     name: 'Mận',                       unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.3,   c: 11.4 },
    { id: 'vai',           group: 'qua',     name: 'Vải',                       unit: 'g',    gramsPerUnit: 1,    p: 0.8,   f: 0.4,   c: 16.5 },
    { id: 'nhan',          group: 'qua',     name: 'Nhãn',                      unit: 'g',    gramsPerUnit: 1,    p: 1.3,   f: 0.1,   c: 15.1 },
    { id: 'chomchom',      group: 'qua',     name: 'Chôm chôm',                 unit: 'g',    gramsPerUnit: 1,    p: 0.7,   f: 0.2,   c: 20.9 },
    { id: 'mit',           group: 'qua',     name: 'Mít',                       unit: 'g',    gramsPerUnit: 1,    p: 1.7,   f: 0.6,   c: 23.3 },
    { id: 'saurieng',      group: 'qua',     name: 'Sầu riêng',                 unit: 'g',    gramsPerUnit: 1,    p: 1.5,   f: 5.3,   c: 27.1 },
    { id: 'hongxiem',      group: 'qua',     name: 'Hồng xiêm',                 unit: 'g',    gramsPerUnit: 1,    p: 0.4,   f: 1.1,   c: 20.0 },
    { id: 'quabo',         group: 'qua',     name: 'Quả bơ',                    unit: 'g',    gramsPerUnit: 1,    p: 2.0,   f: 14.7,  c: 8.5  },

    // ----- Đậu, hạt (khô) -----
    { id: 'dauxanh',       group: 'hat',     name: 'Đậu xanh',                  unit: 'g',    gramsPerUnit: 1,    p: 23.9,  f: 1.2,   c: 62.6 },
    { id: 'dauden',        group: 'hat',     name: 'Đậu đen',                   unit: 'g',    gramsPerUnit: 1,    p: 21.6,  f: 1.4,   c: 62.4 },
    { id: 'daunanh',       group: 'hat',     name: 'Đậu nành',                  unit: 'g',    gramsPerUnit: 1,    p: 36.5,  f: 19.9,  c: 30.2 },
    { id: 'lac',           group: 'hat',     name: 'Lạc (đậu phộng)',           unit: 'g',    gramsPerUnit: 1,    p: 25.8,  f: 49.2,  c: 16.1 },
    { id: 'hatdieu',       group: 'hat',     name: 'Hạt điều',                  unit: 'g',    gramsPerUnit: 1,    p: 18.2,  f: 43.9,  c: 30.2 },
    { id: 'hanhnhan',      group: 'hat',     name: 'Hạnh nhân',                 unit: 'g',    gramsPerUnit: 1,    p: 21.2,  f: 49.9,  c: 21.6 },
    { id: 'vung',          group: 'hat',     name: 'Vừng (mè)',                 unit: 'g',    gramsPerUnit: 1,    p: 17.7,  f: 49.7,  c: 23.5 },

    // ----- Sữa, dầu -----
    { id: 'suachua',       group: 'suabeo',  name: 'Sữa chua không đường',      unit: 'hộp',  gramsPerUnit: 100,  p: 3.3,   f: 3.0,   c: 5.0  },
    { id: 'suatuoi',       group: 'suabeo',  name: 'Sữa tươi không đường',      unit: 'g',    gramsPerUnit: 1,    p: 3.2,   f: 3.5,   c: 4.7  },
    { id: 'dauan',         group: 'suabeo',  name: 'Dầu ăn',                    unit: 'g',    gramsPerUnit: 1,    p: 0,     f: 100,   c: 0    },

    // ----- Món Việt (1 tô / suất) -----
    { id: 'phobo',         group: 'mon',     name: 'Phở bò',                    unit: 'tô',   gramsPerUnit: 100,  p: 25,    f: 12,    c: 60   },
    { id: 'phoga',         group: 'mon',     name: 'Phở gà',                    unit: 'tô',   gramsPerUnit: 100,  p: 27,    f: 11,    c: 58   },
    { id: 'bunbo',         group: 'mon',     name: 'Bún bò Huế',                unit: 'tô',   gramsPerUnit: 100,  p: 28,    f: 18,    c: 62   },
    { id: 'buncha',        group: 'mon',     name: 'Bún chả',                   unit: 'suất', gramsPerUnit: 100,  p: 20,    f: 14,    c: 48   },
    { id: 'bunrieu',       group: 'mon',     name: 'Bún riêu',                  unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 16,    c: 65   },
    { id: 'bundau',        group: 'mon',     name: 'Bún đậu mắm tôm',           unit: 'suất', gramsPerUnit: 100,  p: 25,    f: 22,    c: 62   },
    { id: 'bunca',         group: 'mon',     name: 'Bún cá',                    unit: 'tô',   gramsPerUnit: 100,  p: 25,    f: 10,    c: 65   },
    { id: 'bunmoc',        group: 'mon',     name: 'Bún mọc',                   unit: 'tô',   gramsPerUnit: 100,  p: 23,    f: 18,    c: 65   },
    { id: 'bunthitnuong',  group: 'mon',     name: 'Bún thịt nướng',            unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 15,    c: 60   },
    { id: 'mienga',        group: 'mon',     name: 'Miến gà',                   unit: 'tô',   gramsPerUnit: 100,  p: 22,    f: 8,     c: 55   },
    { id: 'mienluon',      group: 'mon',     name: 'Miến lươn',                 unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 10,    c: 58   },
    { id: 'hutieu',        group: 'mon',     name: 'Hủ tiếu',                   unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 11,    c: 60   },
    { id: 'miquang',       group: 'mon',     name: 'Mì Quảng',                  unit: 'tô',   gramsPerUnit: 100,  p: 25,    f: 18,    c: 60   },
    { id: 'chaoga',        group: 'mon',     name: 'Cháo gà',                   unit: 'tô',   gramsPerUnit: 100,  p: 20,    f: 7,     c: 45   },
    { id: 'chaolong',      group: 'mon',     name: 'Cháo lòng',                 unit: 'tô',   gramsPerUnit: 100,  p: 22,    f: 14,    c: 50   },
    { id: 'comtam',        group: 'mon',     name: 'Cơm tấm sườn',              unit: 'suất', gramsPerUnit: 100,  p: 28,    f: 20,    c: 80   },
    { id: 'comga',         group: 'mon',     name: 'Cơm gà',                    unit: 'suất', gramsPerUnit: 100,  p: 30,    f: 15,    c: 75   },
    { id: 'comthitkho',    group: 'mon',     name: 'Cơm thịt kho',              unit: 'suất', gramsPerUnit: 100,  p: 25,    f: 25,    c: 75   },
    { id: 'xoixeo',        group: 'mon',     name: 'Xôi xéo',                   unit: 'suất', gramsPerUnit: 100,  p: 12,    f: 15,    c: 75   },
    { id: 'xoiga',         group: 'mon',     name: 'Xôi gà',                    unit: 'suất', gramsPerUnit: 100,  p: 22,    f: 15,    c: 70   },
    { id: 'banhcuon',      group: 'mon',     name: 'Bánh cuốn',                 unit: 'suất', gramsPerUnit: 100,  p: 15,    f: 10,    c: 55   },
    { id: 'banhmithit',    group: 'mon',     name: 'Bánh mì thịt',              unit: 'ổ',    gramsPerUnit: 100,  p: 18,    f: 15,    c: 50   },
    { id: 'banhmitrung',   group: 'mon',     name: 'Bánh mì trứng',             unit: 'ổ',    gramsPerUnit: 100,  p: 15,    f: 14,    c: 48   },
    { id: 'banhbao',       group: 'mon',     name: 'Bánh bao',                  unit: 'cái',  gramsPerUnit: 100,  p: 12,    f: 9,     c: 48   }
];

// Tên nhóm món, theo thứ tự hiển thị
const FOOD_GROUPS = {
    dam:      'Thịt, cá, trứng',
    tinhbot:  'Gạo, ngũ cốc, củ',
    rau:      'Rau củ',
    qua:      'Hoa quả (phần ăn được)',
    hat:      'Đậu, hạt (khô)',
    suabeo:   'Sữa, dầu',
    mon:      'Món Việt (1 tô / suất)',
    khac:     'Khác'
};

// Đơn vị tính theo cả phần: p, f, c là của 1 phần (không phải 100 g)
const PORTION_UNITS = ['tô', 'suất', 'ổ', 'cái'];

// Các món có sẵn từ bản đầu tiên (dùng khi nâng cấp dữ liệu cũ)
const V1_FOOD_IDS = [
    'gao', 'khoailang', 'ucga', 'duiga', 'heonac', 'bonac', 'basa', 'rophi', 'tom', 'muc',
    'trungvit', 'trungga', 'suachua', 'suatuoi', 'chuoi', 'rauxanh', 'dauan'
];

// Thực đơn hằng ngày (nút "Thêm thực đơn hằng ngày")
const DAILY_MENU = [
    { foodId: 'gao',      amount: 126 },
    { foodId: 'ucga',     amount: 360 },
    { foodId: 'rauxanh',  amount: 300 },
    { foodId: 'trungvit', amount: 3   },
    { foodId: 'chuoi',    amount: 2   },
    { foodId: 'suachua',  amount: 2   }
];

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
    '':     'Thực đơn / chưa chia bữa',
    sang:   'Bữa sáng',
    trua:   'Bữa trưa',
    toi:    'Bữa tối',
    phu:    'Bữa phụ'
};

const DEFAULT_SETTINGS = {
    targetP:    130,
    targetF:    46,
    targetC:    168,
    stepGoal:   0,      // 0 = chưa đặt
    weightGoal: 0       // 0 = chưa đặt
};
