// =====================================================================
// data-train.js : loại cardio và danh sách bài tập có sẵn
// =====================================================================

const CARDIO_TYPES = [
    'Chạy bộ',
    'Máy chạy bộ',
    'Đi bộ',
    'Đạp xe',
    'Xe đạp tại chỗ',
    'Máy leo cầu thang (Stairmaster)',
    'Elliptical',
    'Máy chèo thuyền',
    'Bơi',
    'Nhảy dây',
    'HIIT',
    'Đá bóng',
    'Cầu lông',
    'Bóng rổ',
    'Bóng chuyền',
    'Tennis',
    'Pickleball',
    'Leo núi',
    'Aerobic',
    'Boxing',
    'Khác'
];

const PACE_TYPES  = ['Chạy bộ', 'Máy chạy bộ', 'Đi bộ'];     // hiện phút/km
const SPEED_TYPES = ['Đạp xe', 'Xe đạp tại chỗ'];            // hiện km/h

const EXERCISE_GROUPS = {
    nguc: 'Ngực',
    lung: 'Lưng',
    vai:  'Vai',
    chan: 'Chân, mông',
    tay:  'Tay',
    bung: 'Bụng, core',
    khac: 'Khác'
};

// kind: 'weight' = ghi mức tạ và rep
//       'body'   = ghi tạ đeo thêm (0 = chỉ trọng lượng cơ thể) và rep
//       'time'   = ghi số giây
const EXERCISE_KINDS = {
    weight: 'Tạ x rep',
    body:   'Trọng lượng cơ thể',
    time:   'Tính giây'
};

// Buổi tập tạo sẵn (chỉ tạo 1 lần). Mỗi bài 1 set. [tên bài, nhóm cơ, kg ban đầu]
const STARTER_WORKOUT = {
    name: 'Anterior',
    rows: [
        ['Toosa Pullover',    'lung', 35  ],
        ['Uni Flat Press',    'nguc', 75  ],
        ['Uni Incline Press', 'nguc', 50  ],
        ['TNF Incline Press', 'nguc', 40  ],
        ['Elbow Pec Deck',    'nguc', 52.5],
        ['Uni Lateral',       'vai',  25  ],
        ['Uni Triceps PD',    'tay',  55  ],
        ['Banded JM Press',   'tay',  50  ],
        ['Leg Extension',     'chan', 250 ],
        ['Hip Adduction',     'chan', 80  ],
        ['Pendulum Squat',    'chan', 105 ]
    ]
};

// [id, nhóm, kiểu, tên]
const DEFAULT_EXERCISES = [
    ['bench',        'nguc', 'weight', 'Bench press'],
    ['inclinebench', 'nguc', 'weight', 'Incline bench press'],
    ['dbpress',      'nguc', 'weight', 'Dumbbell bench press'],
    ['inclinedb',    'nguc', 'weight', 'Incline dumbbell press'],
    ['chestmachine', 'nguc', 'weight', 'Machine chest press'],
    ['chestfly',     'nguc', 'weight', 'Chest fly'],
    ['cablecross',   'nguc', 'weight', 'Cable crossover'],
    ['dip',          'nguc', 'body',   'Dip'],
    ['pushup',       'nguc', 'body',   'Push-up (hít đất)'],

    ['deadlift',     'lung', 'weight', 'Deadlift'],
    ['bbrow',        'lung', 'weight', 'Barbell row'],
    ['dbrow',        'lung', 'weight', 'Dumbbell row'],
    ['latpull',      'lung', 'weight', 'Lat pulldown'],
    ['cablerow',     'lung', 'weight', 'Seated cable row'],
    ['pullup',       'lung', 'body',   'Pull-up (hít xà)'],
    ['chinup',       'lung', 'body',   'Chin-up'],
    ['backext',      'lung', 'body',   'Back extension'],

    ['ohp',          'vai',  'weight', 'Overhead press'],
    ['dbshoulder',   'vai',  'weight', 'Dumbbell shoulder press'],
    ['lateral',      'vai',  'weight', 'Lateral raise'],
    ['reardelt',     'vai',  'weight', 'Rear delt fly'],
    ['facepull',     'vai',  'weight', 'Face pull'],
    ['shrug',        'vai',  'weight', 'Shrug'],

    ['squat',        'chan', 'weight', 'Squat'],
    ['frontsquat',   'chan', 'weight', 'Front squat'],
    ['hacksquat',    'chan', 'weight', 'Hack squat'],
    ['legpress',     'chan', 'weight', 'Leg press'],
    ['rdl',          'chan', 'weight', 'Romanian deadlift'],
    ['splitsquat',   'chan', 'weight', 'Bulgarian split squat'],
    ['lunge',        'chan', 'weight', 'Lunge'],
    ['legext',       'chan', 'weight', 'Leg extension'],
    ['legcurl',      'chan', 'weight', 'Leg curl'],
    ['hipthrust',    'chan', 'weight', 'Hip thrust'],
    ['calfraise',    'chan', 'weight', 'Calf raise'],

    ['bbcurl',       'tay',  'weight', 'Barbell curl'],
    ['dbcurl',       'tay',  'weight', 'Dumbbell curl'],
    ['hammercurl',   'tay',  'weight', 'Hammer curl'],
    ['preacher',     'tay',  'weight', 'Preacher curl'],
    ['pushdown',     'tay',  'weight', 'Triceps pushdown'],
    ['skullcrusher', 'tay',  'weight', 'Skull crusher'],
    ['overheadext',  'tay',  'weight', 'Overhead triceps extension'],
    ['closegrip',    'tay',  'weight', 'Close-grip bench press'],

    ['plank',        'bung', 'time',   'Plank'],
    ['sideplank',    'bung', 'time',   'Side plank'],
    ['legraise',     'bung', 'body',   'Hanging leg raise'],
    ['crunch',       'bung', 'body',   'Crunch'],
    ['cablecrunch',  'bung', 'weight', 'Cable crunch'],
    ['abwheel',      'bung', 'body',   'Ab wheel rollout']
].map(function (row) {
    return { id: row[0], group: row[1], kind: row[2], name: row[3] };
});
