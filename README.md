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
| `tab-food.js` | Tab Ăn |
| `tab-activity.js` | Tab Vận động |
| `tab-weight.js` | Tab Cân nặng |
| `tab-train.js` | Tab Tập |
| `drag.js` | Kéo thả đổi thứ tự bài tập |
| `app.js` | Khởi động, chuyển tab, chuyển ngày |
| `index.html`, `style.css` | Giao diện |
| `be-vietnam-pro-*.woff2`, `font-license.txt` | Font chữ Be Vietnam Pro và giấy phép (SIL OFL) |
| `sw.js`, `manifest.webmanifest`, icon | Cài app và chạy offline |

Lưu ý: món hay bài tập **mới** thêm vào file (id chưa từng có) sẽ tự xuất hiện trong app.
Món, bài tập đã có trong app thì sửa ngay trong app, sửa trong file không đổi.
`DAILY_MENU`, `SWAP_GROUPS` và `CARDIO_TYPES` thì sửa trong file là có tác dụng.

## Số liệu dinh dưỡng

Nguyên liệu: giá trị tham khảo trên 100 g cân sống / phần ăn được, lấy gần theo các bảng thành phần thực phẩm
phổ biến (USDA, bảng Việt Nam), chưa đối chiếu từng món.

Món Việt (tô / suất): **chỉ là ước tính**. Mỗi quán nấu một kiểu, calo có thể lệch nhiều; phần chia
protein, fat, carb là tự ước lượng. Nên sửa trong tab Ăn > Kho món cho hợp quán bạn hay ăn.

## Ghi buổi tập

- Bảng ghi: **Bài tập | Kg | Reps | RIR**, mỗi set 1 dòng. Dưới mỗi bài là 3 buổi gần nhất.
- Kg điền sẵn từ lần trước. **Chưa nhập reps thì set đó chưa được tính là đã tập.**
- Bấm **tên bài** để thêm / xoá set, xem biểu đồ, đổi tên hoặc đổi bài, xoá bài. **Giữ ≡ rồi kéo** để đổi thứ tự.
- Sửa trong buổi đang tập không làm đổi buổi mẫu. Sửa buổi mẫu ở mục **Buổi tập của tôi**.
- Đổi tên ở mục **Danh sách bài tập** thì giữ lịch sử và đổi tên ở mọi nơi.
- Buổi **Anterior** được tạo sẵn 1 lần (sửa trong `STARTER_WORKOUT`, file `data-train.js`).
- 1RM ước tính theo công thức Epley: `kg x (1 + rep / 30)`; càng nhiều rep càng kém chính xác.
