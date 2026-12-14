# Quy tắc dự án dsd-sudo.github.io

- **Xóa mục trong `models.js`**: Khi xóa bất kỳ mục tài nguyên nào khỏi `models.js`, luôn kiểm tra xem ảnh tương ứng trong `images/` có còn được mục khác hay tệp HTML nào tham chiếu không; nếu không, xóa luôn các tệp ảnh liên quan đó ngay trong cùng lần cập nhật và commit/push mà không cần hỏi lại.
