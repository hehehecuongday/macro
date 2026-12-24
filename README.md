# Macro - app theo dõi ăn uống, steps, cardio, tập tạ, cân nặng

## Đưa lên GitHub Pages

1. Vào github.com, bấm **New repository**, đặt tên `macro`, chọn **Public**, bấm **Create**.
2. Trong repo, chọn **uploading an existing file** (hoặc **Add file > Upload files**).
3. Giải nén file zip, kéo **tất cả file bên trong** thư mục vào (để `index.html` nằm ngoài cùng), bấm **Commit changes**.
4. Vào **Settings > Pages**. Mục Source chọn **Deploy from a branch**, Branch chọn **main** và **/(root)**, bấm **Save**.
5. Đợi vài phút, link có dạng `https://<tên-tài-khoản>.github.io/macro/`.

## Cài lên iPhone

1. Mở link bằng **Safari**.
2. Bấm **Chia sẻ** > **Thêm vào Màn hình chính**.
3. Từ đó chỉ mở app bằng icon ở Màn hình chính. Dữ liệu của app này và của tab Safari là riêng nhau.

## Sửa app, cập nhật bản mới

1. Trên iPhone: **Hôm nay > Sao lưu > Xuất file** để giữ 1 bản dữ liệu.
2. Upload đè các file lên repo (**Add file > Upload files**), bấm **Commit changes**.
3. Đợi vài phút, tắt hẳn app rồi mở lại (cần có mạng).

Giữ nguyên link thì dữ liệu trên iPhone không mất. Đừng xoá icon app ở Màn hình chính.

| File | Nội dung |
|---|---|
| `data.js` | Kho món có sẵn, thực đơn hằng ngày, tỉ lệ đổi món |
| `data-train.js` | Loại cardio, danh sách bài tập có sẵn |
| `store.js` | Lưu dữ liệu, tính macro, hàm dùng chung |
| `tab-today.js` | Tab Hôm nay, mục tiêu, sao lưu |
| `plan.js` | Thẻ Movement today (mục tiêu bước, bù calo khi ăn lố, nút Paste steps) |
| `suggest.js` | Gợi ý món ở tab Hôm nay (thực đơn chuẩn, lấp phần macro còn thiếu) |
| `tab-food.js` | Tab Ăn |
| `tab-activity.js` | Tab Vận động |
| `tab-weight.js` | Tab Cân nặng |
| `tab-train.js` | Tab Tập: danh sách buổi, lịch sử, chuyển màn |
| `train-session.js` | Màn 1 buổi tập: ghi set, Hoàn thành |
| `train-edit.js` | Soạn buổi tập mẫu, danh sách bài tập |
| `train-history.js` | Lịch sử từng bài, biểu đồ cột |
| `drag.js` | Kéo thả đổi thứ tự bài tập |
| `app.js` | Khởi động, chuyển tab, chuyển ngày |
| `index.html`, `style.css` | Giao diện |
| `be-vietnam-pro-*.woff2`, `font-license.txt` | Font chữ Be Vietnam Pro (có dấu tiếng Việt) và giấy phép (SIL OFL) |
| `rajdhani-*.woff2`, `font-license-rajdhani.txt` | Font Rajdhani cho tiêu đề, số lớn, nút chính (chỉ có chữ Latin, tiếng Việt có dấu tự rơi về Be Vietnam Pro) |
| `sw.js`, `manifest.webmanifest`, icon | Cài app và chạy offline |

Lưu ý: món hay bài tập **mới** thêm vào file (id chưa từng có) sẽ tự xuất hiện trong app.
Món, bài tập đã có trong app thì sửa ngay trong app, sửa trong file không đổi.
`DAILY_MENU`, `DAILY_MENU_KHOAI`, `SUGGEST_*`, `SWAP_GROUPS` và `CARDIO_TYPES` thì sửa trong file là có tác dụng.

## Số liệu dinh dưỡng

Nguyên liệu: giá trị tham khảo trên 100 g cân sống / phần ăn được, lấy gần theo các bảng thành phần thực phẩm
phổ biến (USDA, bảng Việt Nam), chưa đối chiếu từng món.

Món Việt (tô / suất): **chỉ là ước tính**. Mỗi quán nấu một kiểu, calo có thể lệch nhiều; phần chia
protein, fat, carb là tự ước lượng. Nên sửa trong tab Ăn > Kho món cho hợp quán bạn hay ăn.

## Ghi buổi tập

- Tab Tập hiện danh sách buổi. Bấm **Tập** để mở bảng ghi, **Sửa** để sửa buổi mẫu.
- Giao diện tiếng Anh (chữ lưu trong dữ liệu cũ như loại cardio vẫn giữ nguyên). Tên món có kèm tiếng Việt trong ngoặc để tìm bằng tiếng Việt. Thanh tab dưới có icon (SVG trong `index.html`).
- Giao diện sáng, hiện đại: nền xám xanh nhạt, thẻ trắng bo góc, màu nhấn tím chàm (`--accent` đầu `style.css`), nút chính nền tím chữ trắng đậm. Số **reps** và **RIR** đổi màu khi gõ: xanh lá là đúng vùng (reps 4–10, RIR 0–2),
  xanh dương là dư sức (reps trên 8, RIR từ 3), đỏ là quá nặng (reps dưới 6).
  Đổi ngưỡng RIR ở `RIR_GOOD_MAX`, file `data-train.js`; đổi màu ở `--tone-good`, `--tone-high`, `--tone-low`, file `style.css`.
- Mục tiêu của mọi bài là **6 – 8 reps** (hiện dưới tên bài). Muốn đổi cho 1 bài thì sửa trong buổi mẫu.
- Bảng ghi: **Bài tập | Kg | Reps | RIR**, mỗi set 1 dòng. Dưới mỗi bài là 3 buổi gần nhất.
- Kg điền sẵn từ lần trước. **Chưa nhập reps thì set đó chưa được tính là đã tập.**
- Tập xong bấm **Hoàn thành**: app hỏi rồi bỏ các set còn trống, buổi chuyển vào **Lịch sử** (mở ra xem, sửa được).
- Chưa bấm Hoàn thành thì buổi vẫn được giữ, tab Tập hiện dòng **Đang tập** với nút **Tiếp tục**.
- Bấm **tên bài** để thêm / xoá set, xem biểu đồ, đánh dấu tập từng bên, đổi tên hoặc đổi bài, xoá bài.
  **Giữ ≡ rồi kéo** để đổi thứ tự.
- **Tập từng bên**: mỗi set chung 1 mức kg, ghi reps và RIR riêng cho Phải, Trái. Bài tên bắt đầu bằng "Uni"
  được đánh dấu sẵn 1 lần. Bài tính giây không có mục này.
- Sửa trong buổi đang tập không làm đổi buổi mẫu.
- **Biểu đồ**: mỗi set 1 cột (bài từng bên: 1 cột mỗi bên), cao theo kg, trên cột ghi kg, reps, RIR.
  Pull-up, dip tính kg đeo thêm; plank tính giây.
- Đổi tên ở mục **Danh sách bài tập** thì giữ lịch sử và đổi tên ở mọi nơi.
- Buổi **Upper** (23 bài, mỗi bài 1 set) được tạo sẵn 1 lần (sửa trong `UPPER_WORKOUT`, file `data-train.js`).
- Buổi **Lower** (7 bài tạm thời, sửa trong `LOWER_WORKOUT`) cũng được tạo sẵn 1 lần.
- Bản cập nhật có Upper đã xoá hết buổi mẫu cũ và lịch sử tập cũ 1 lần, các phần khác giữ nguyên.

## Đồng hồ buổi tập

- Bấm Start thì buổi tập lưu `startedAt`, bấm Finish thì lưu `endedAt`. Giờ chạy theo mốc thời gian thật nên thoát app rồi vào lại vẫn đúng. Buổi cũ (trước bản này) không có giờ nên không hiện thời lượng.
- Có buổi đang tập dở mà hơn 5 phút không chạm vào app (hằng số `IDLE_LIMIT_MS` trong `train-timer.js`) thì hiện banner nhắc và phát 2 tiếng bíp. Mở lại app sau hơn 5 phút cũng hiện banner. Chỉ nhắc, không đổi giờ.
- Giới hạn: web app không có server nên không bắn được thông báo khi app đã đóng. Banner chỉ hiện khi bạn mở app.


## Cập nhật 16/12
- Mỗi bài trong buổi tập có nút **Last time**: bấm để xem lần tập trước của bài đó (từng set: kg × reps, RIR; bài từng bên có Right/Left), kèm 2 lần gần hơn bên dưới. Bấm lại để đóng.
- Khoảng rep mục tiêu mới là **4–10** (màu reps xanh lá trong 4–10). Buổi mẫu và buổi đang tập dở còn 6–8 được đổi sang 4–10 một lần; bài bạn đã tự sửa sang số khác và các buổi đã xong giữ nguyên.
- Thêm món Hà Nội: bún thang, bún ốc, bún chả cá, bún nem rán, bún bò Nam Bộ, mì vằn thắn, phở cuốn, phở chiên phồng, phở xào bò, bánh cuốn chả, chả cá Lã Vọng, nem rán, bánh tôm Hồ Tây, bánh giò, bánh giầy giò, bánh đúc nóng, bánh khúc, cháo sườn, cơm rang dưa bò, nộm bò khô, bánh mì pate, sữa chua nếp cẩm, giò lụa, chả quế (số liệu ước lượng, sửa được trong tab Food).
- **Ảnh động tác**: bài có tên gốc trong app (hoặc tương đương rõ ràng) hiện ảnh nhỏ chuyển động (ảnh động nội suy; vài bài chuyển động lớn chỉ đổi qua lại 2 khung) cạnh dòng Target. Bấm vào để xem ảnh lớn, cơ chính và các bước. Bài đã đổi tên thì không hiện. Ảnh nằm trong thư mục `moves/`, lấy từ free-exercise-db (public domain), đã nén nhỏ. File `data-moves.js` ghép tên bài với ảnh.

## Cập nhật 22/12
- **Macro mặc định mới**: 130P / 50F / 197C ≈ 1.760 kcal (cho ngày đi khoảng 10k bước). Ai còn đúng mức cũ 130/46/168 thì app tự đổi 1 lần; ai đã tự sửa số khác thì giữ nguyên.
- **Thực đơn hằng ngày** (`DAILY_MENU`) đổi theo macro mới: gạo 160 g (sống), ức gà 300 g, rau 300 g, trứng vịt 4, chuối 2, sữa chua 2 ≈ 131P / 53F / 197C ≈ 1.790 kcal (không dùng dầu ăn). Có bản dùng khoai lang 635 g thay gạo (`DAILY_MENU_KHOAI`).
- **Gợi ý món** ở tab Hôm nay: hôm đó chưa ghi món nào thì hiện thực đơn chuẩn chỉ để xem (chọn nền gạo hoặc khoai lang, mỗi món có nút Add riêng, không có nút thêm cả ngày). Thực đơn chuẩn tự tính lại theo mục tiêu macro và những gì đã ăn: món đã ghi có dấu ✓ (giữ đúng lượng đã ăn), gạo/khoai tính lại theo carb còn lại, ức gà theo đạm còn lại, trứng/sữa chua/chuối giảm bớt hoặc bỏ nếu macro đó đã đủ. Khi đã ăn dở, thực đơn này nằm trong khung Standard menu đóng sẵn. Đã ăn dở hoặc ăn ngoài thì hiện các món lấp phần còn thiếu, ưu tiên đạm, rồi carb, rồi béo; món đạm quá béo bị ẩn khi béo gần hết. Gợi ý béo ưu tiên trứng, cá béo, thịt, không gợi ý dầu ăn. Danh sách món gợi ý sửa ở `SUGGEST_PROTEIN`, `SUGGEST_CARB`, `SUGGEST_FAT` trong `data.js`.
- **Lịch sử tập** hiện thêm số bài và số set (`52 min · 9 exercises · 11 sets`). Danh sách buổi mẫu hiện số bài và số set dự định. Chỉ đếm set đã ghi đủ số liệu; bài từng bên (uni) cũng chỉ tính 1 set cho mỗi dòng set. Dòng Lifting ở tab Hôm nay cũng đếm theo cách này.

## Giao diện kiểu Mr. Olympia (22/12)
- Nền xám than, thẻ xám đậm, màu nhấn đỏ crimson (`#d22d31`), chữ đỏ sáng `#ff6b6f` cho chữ nhỏ trên nền tối.
- Tiêu đề, số lớn, nút chính và thanh tab dưới dùng font **Rajdhani IN HOA**; nội dung vẫn là Be Vietnam Pro.
- Chỉ lấy màu và kiểu chữ. Không dùng logo, ảnh hay thương hiệu của Mr. Olympia.
- Đổi màu ở khối `:root` trong `style.css`. Icon app vẽ lại: nền tối, vòng chữ O tròn trắng, vạch đỏ, chữ MACRO (vẽ riêng, không phải logo Olympia) (iPhone phải xoá icon cũ rồi thêm lại mới đổi icon).



## Kế hoạch vận động và bù calo (plan.js, 24/12)

- Thẻ **Movement today** ở tab Today: số bước hôm nay so với mục tiêu (mục tiêu bước đặt ở tab Activity, chưa đặt thì dùng 10.000).
- Ngày nào ăn vượt mục tiêu kcal quá 300 thì phần vượt thành "nợ" của tuần (Thứ 2 đến Chủ nhật). Nợ được trả vào các ngày SAU đó, mỗi ngày tối đa 300 kcal.
- Mỗi ngày phần trả chia 50/50: ăn bớt carb (mục tiêu carb hôm đó tự giảm, thanh macro và gợi ý món dùng mục tiêu đã giảm) và đi thêm (quy ra bước hoặc phút cardio).
- Cardio và tập tạ đã ghi được trừ vào phần phải đi thêm nên mục tiêu bước tự giảm. Các ngày đã qua được coi như làm đúng kế hoạch.
- Hằng số chỉnh ở đầu `plan.js`: `PLAN_OVER_KCAL`, `PLAN_MAX_PER_DAY`, `PLAN_FOOD_SHARE`, `STEP_KCAL_PER_KG`, `LIFT_KCAL_PER_MIN`, `CARDIO_MET`. Các con số kcal là ước lượng (sai số khoảng ±30%).
- **Paste steps**: Phím tắt iPhone đọc số bước từ Health, copy vào clipboard. Mở app, bấm Paste steps. Nhắc 21h do Phím tắt hiện thông báo.
