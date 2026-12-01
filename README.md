# Macro - app theo dõi ăn uống, steps, cardio, cân nặng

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

## Sửa app

Sửa file trên máy rồi upload đè lên repo. Giữ nguyên link thì dữ liệu trên iPhone không mất.
Sau khi upload, đợi vài phút, tắt hẳn app rồi mở lại.

| File | Nội dung |
|---|---|
| `data.js` | Kho món ban đầu, thực đơn hằng ngày, tỉ lệ đổi món |
| `store.js` | Lưu dữ liệu, tính macro, hàm dùng chung |
| `tab-today.js` | Tab Hôm nay, mục tiêu, sao lưu |
| `tab-food.js` | Tab Ăn |
| `tab-activity.js` | Tab Vận động |
| `tab-weight.js` | Tab Cân nặng |
| `app.js` | Khởi động, chuyển tab, chuyển ngày |
| `index.html`, `style.css` | Giao diện |
| `sw.js`, `manifest.webmanifest`, icon | Cài app và chạy offline |

Lưu ý: kho món trong `data.js` chỉ nạp ở lần mở đầu tiên. Về sau thêm, sửa món ngay trong app.
`DAILY_MENU` và `SWAP_GROUPS` thì sửa trong file là có tác dụng.

## Số liệu dinh dưỡng

Là giá trị tham khảo trên 100 g cân sống (phần lớn theo mức của USDA), riêng cá basa và sữa chua là ước lượng.
Nên đối chiếu nhãn sản phẩm và sửa trong tab Ăn > Kho món.
