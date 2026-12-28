# My 2027 · Vision Board

Web app tĩnh để lập kế hoạch năm 2027: Vision Board, mục tiêu, hành động, thói quen, cảm xúc và bảng tiến độ. Giao diện tiếng Việt, phong cách scrapbook biển xanh, đổi được 4 theme **Blue / Green / Pink / Yellow**.

App không dùng thư viện ngoài, không cần cài đặt và không cần máy chủ riêng. Chỉ gồm `index.html`, `styles.css` và `app.js`, phù hợp để đưa lên GitHub Pages.

## Tính năng

- **Home:** My 2027, theme/slogan, collage Vision Board, Today's Focus, tiến độ tuần, Pomodoro 25/5 phút, mood palette.
- **Vision:** sửa theme, slogan, Daily Reminder, thư gửi chính mình, Quarterly Focus Q1–Q4, chấm điểm 10 mảng cuộc sống, thêm ảnh bằng link hoặc tải ảnh từ máy.
- **Goals:** thêm/sửa/xoá mục tiêu, lọc theo mảng, hạn, ưu tiên, tiến độ và cột mốc.
- **Action:** quản lý công việc, tìm kiếm, lọc theo trạng thái/mảng/thời gian, đếm việc quá hạn và đến hạn hôm nay.
- **Habits:** bảng tick thói quen Thứ 2–Chủ nhật, phần trăm tuần, chuỗi ngày và tổng lượt.
- **Dashboard:** Wheel of Life, chấm điểm theo tháng, biểu đồ công việc/mục tiêu và danh sách thành tựu.
- **Cài đặt:** đổi theme, xuất/nhập dữ liệu JSON, đặt lại dữ liệu mẫu.

## Chạy thử trên máy

Cách đơn giản nhất: mở trực tiếp file `index.html` bằng trình duyệt.

Hoặc chạy một máy chủ tĩnh nhỏ trong thư mục dự án:

```bash
python3 -m http.server 8000
```

Sau đó mở `http://localhost:8000`.

## Đưa lên GitHub Pages

1. Tạo một repository mới trên GitHub, ví dụ `my-2027`.
2. Đưa toàn bộ file trong thư mục này lên nhánh `main` của repo. File `index.html` phải nằm ở thư mục gốc của repo.
3. Vào repo trên GitHub → **Settings** → **Pages**.
4. Ở mục **Build and deployment**, chọn **Deploy from a branch**.
5. Chọn nhánh `main`, thư mục `/ (root)`, rồi bấm **Save**.
6. Chờ GitHub xử lý xong, trang sẽ có địa chỉ dạng:

   ```text
   https://<username>.github.io/my-2027/
   ```

File `.nojekyll` đã có sẵn để GitHub Pages phục vụ file tĩnh trực tiếp.

> Lưu ý: với tài khoản GitHub miễn phí, GitHub Pages thường yêu cầu repository public. Code và bất kỳ ảnh/nội dung nào đưa vào repo public đều có thể bị người khác xem.

## Dữ liệu và sao lưu

App lưu dữ liệu trong `localStorage` của trình duyệt, với khoá `vision-board-2027:v1`.

Điều này có nghĩa là:

- Dữ liệu **không tự đồng bộ** giữa điện thoại và máy tính, hoặc giữa các trình duyệt khác nhau.
- Xoá dữ liệu trình duyệt có thể làm mất dữ liệu.
- Ảnh tải lên được thu nhỏ rồi lưu trong trình duyệt; ảnh quá nhiều/lớn có thể làm đầy bộ nhớ trình duyệt.

Hãy dùng **Cài đặt → Xuất JSON** để sao lưu định kỳ. Khi đổi máy/trình duyệt, mở app rồi dùng **Cài đặt → Nhập JSON** để khôi phục.

## Riêng tư

- Dữ liệu bạn nhập/tick trong app không được gửi lên máy chủ nào.
- Đừng đưa ảnh cá nhân, mục tiêu riêng tư hoặc file sao lưu JSON vào repository public.
- Nếu muốn cá nhân hoá, hãy mở trang web đã xuất bản rồi thêm ảnh/mục tiêu trực tiếp trong app; dữ liệu đó chỉ nằm trong trình duyệt của bạn.
- Link ảnh từ bên ngoài sẽ được trình duyệt tải từ nguồn đó; chỉ dùng link bạn tin tưởng.

## Cấu trúc thư mục

```text
.
├── index.html   # Khung giao diện
├── styles.css   # Giao diện, theme, responsive
├── app.js       # Dữ liệu mẫu, logic app, localStorage
├── README.md
└── .nojekyll
```
