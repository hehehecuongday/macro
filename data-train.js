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
    nguc: 'Chest',
    lung: 'Back',
    vai:  'Shoulders',
    chan: 'Legs, glutes',
    tay:  'Arms',
    bung: 'Abs, core',
    khac: 'Other'
};

// kind: 'weight' = ghi mức tạ và rep
//       'body'   = ghi tạ đeo thêm (0 = chỉ trọng lượng cơ thể) và rep
//       'time'   = ghi số giây
const EXERCISE_KINDS = {
    weight: 'Weight x reps',
    body:   'Bodyweight',
    time:   'Timed (seconds)'
};

// Mọi bài đều tập trong khoảng 4 - 10 reps (bài tính giây thì không có mục tiêu rep)
const DEFAULT_REP_MIN = 4;
const DEFAULT_REP_MAX = 10;

function defaultReps(kind) {
    if (kind === 'time') {
        return { repMin: null, repMax: null };
    }
    return { repMin: DEFAULT_REP_MIN, repMax: DEFAULT_REP_MAX };
}

// Màu của RIR: từ 0 đến RIR_GOOD_MAX là đúng vùng (xanh lá), cao hơn là còn dư sức (xanh dương)
const RIR_GOOD_MAX = 2;

// Buổi tập tạo sẵn (chỉ tạo 1 lần). Mỗi bài 1 set, chưa có kg. [tên bài, nhóm cơ]
// Tên bắt đầu bằng "Uni" thì được đánh dấu "Tập từng bên" (phải / trái).
const UPPER_WORKOUT = {
    name: 'Upper',
    rows: [
        ['Lying DB Pullover (costal + proximal longhead)',        'nguc'],
        ['Flat Chest Press (starnal + costal)',                   'nguc'],
        ['Incline Chest Press (clavicular)',                      'nguc'],
        ['Elbow Pec Deck (starnal + costal)',                     'nguc'],
        ['Upper Chest Fly (clavicular)',                          'nguc'],
        ['Frontal Keenan Flap (lower lats bias isolation)',       'lung'],
        ['Cable Pullover (upper lats bias isolation)',            'lung'],
        ['Uni Cable Front Raise (A1 + A2)',                       'vai' ],
        ['Uni Cable Behind Lateral (M1 + A3)',                    'vai' ],
        ['Uni Cable Y Raise (P1 + P2 + lower traps)',             'vai' ],
        ['Wide Grip Lat PD (lower lats bias)',                    'lung'],
        ['Close Grip Lat PD (upper lats bias vertical pull)',     'lung'],
        ['Sagittal Row (upper lats bias horizontal pull)',        'lung'],
        ['Kelso Shrug (mid traps + rhomboids)',                   'lung'],
        ['Uni DB Recline Curl (biceps, lengthened)',              'tay' ],
        ['Ez Bar Preacher Curl (biceps, brachialis bias)',        'tay' ],
        ['TNF Reverse Curl (brachialis, brachioradialis bias)',   'tay' ],
        ['Reverse Pec Deck (P3 + rear delt)',                     'vai' ],
        ['Uni Triceps PD (distal long head bias)',                'tay' ],
        ['Uni Ovh Triceps Ext (lengthened long head bias)',       'tay' ],
        ['Uni Supination (biceps + supinator)',                   'tay' ],
        ['Banded Smith JM Press (lateral + medial head)',         'tay' ],
        ['Uni Smith Vertical Shrug (levator scapula)',            'vai' ]
    ]
};

// Buổi Lower, tạm thời (chỉ tạo 1 lần). Tên bài giữ nguyên như trong ảnh. [tên bài, nhóm cơ]
const LOWER_WORKOUT = {
    name: 'Lower',
    rows: [
        ['Leaning back leg extension (Rec fem bias)',                    'chan'],
        ['Leaning forward leg extension (Vasti bias)',                   'chan'],
        ['Squat pattern (Vasti bias)',                                   'chan'],
        ['Hip flexion (Proximal rec fem bias)',                          'chan'],
        ['Seated leg curl, toes in (IR) (ST + SM bias)',                 'chan'],
        ['45 hip extension (ST, SM + BF long, BF long bias)',            'chan'],
        ['Lying leg curl, toes out (ER) (BF bias)',                      'chan']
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
