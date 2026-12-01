// =====================================================================
// data.js : dữ liệu ban đầu. Muốn sửa thực đơn hay tỉ lệ đổi món thì sửa ở đây.
//
// p, f, c       : gram protein, fat, carb trên 100 g (cân sống)
// unit          : 'g', 'quả' hoặc 'hộp'
// gramsPerUnit  : 1 đơn vị nặng bao nhiêu gram (unit 'g' thì bằng 1)
//
// Lưu ý: DEFAULT_FOODS chỉ được nạp ở lần mở app đầu tiên.
//        Sau đó muốn thêm, sửa món thì làm ngay trong app (tab Ăn).
// =====================================================================

const DEFAULT_FOODS = [
    { id: 'gao',       name: 'Gạo trắng',               unit: 'g',    gramsPerUnit: 1,    p: 7.1,   f: 0.7,   c: 80.0 },
    { id: 'khoailang', name: 'Khoai lang',              unit: 'g',    gramsPerUnit: 1,    p: 1.6,   f: 0.1,   c: 20.1 },
    { id: 'ucga',      name: 'Ức gà',                   unit: 'g',    gramsPerUnit: 1,    p: 22.5,  f: 1.9,   c: 0    },
    { id: 'duiga',     name: 'Đùi gà bỏ da',            unit: 'g',    gramsPerUnit: 1,    p: 19.7,  f: 4.1,   c: 0    },
    { id: 'heonac',    name: 'Thịt heo nạc',            unit: 'g',    gramsPerUnit: 1,    p: 21.2,  f: 4.8,   c: 0    },
    { id: 'bonac',     name: 'Thịt bò nạc',             unit: 'g',    gramsPerUnit: 1,    p: 21.5,  f: 5.0,   c: 0    },
    { id: 'basa',      name: 'Cá basa phi lê',          unit: 'g',    gramsPerUnit: 1,    p: 14.0,  f: 3.0,   c: 0    },
    { id: 'rophi',     name: 'Cá rô phi phi lê',        unit: 'g',    gramsPerUnit: 1,    p: 20.1,  f: 1.7,   c: 0    },
    { id: 'tom',       name: 'Tôm bóc vỏ',              unit: 'g',    gramsPerUnit: 1,    p: 20.1,  f: 0.5,   c: 0    },
    { id: 'muc',       name: 'Mực',                     unit: 'g',    gramsPerUnit: 1,    p: 15.6,  f: 1.4,   c: 3.1  },
    { id: 'trungvit',  name: 'Trứng vịt',               unit: 'quả',  gramsPerUnit: 70,   p: 12.8,  f: 13.8,  c: 1.5  },
    { id: 'trungga',   name: 'Trứng gà',                unit: 'quả',  gramsPerUnit: 50,   p: 12.6,  f: 9.5,   c: 0.7  },
    { id: 'suachua',   name: 'Sữa chua không đường',    unit: 'hộp',  gramsPerUnit: 100,  p: 3.3,   f: 3.0,   c: 5.0  },
    { id: 'suatuoi',   name: 'Sữa tươi không đường',    unit: 'g',    gramsPerUnit: 1,    p: 3.2,   f: 3.5,   c: 4.7  },
    { id: 'chuoi',     name: 'Chuối (phần ăn được)',    unit: 'quả',  gramsPerUnit: 100,  p: 1.1,   f: 0.3,   c: 22.8 },
    { id: 'rauxanh',   name: 'Rau xanh',                unit: 'g',    gramsPerUnit: 1,    p: 2.5,   f: 0.2,   c: 3.1  },
    { id: 'dauan',     name: 'Dầu ăn',                  unit: 'g',    gramsPerUnit: 1,    p: 0,     f: 100,   c: 0    }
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
