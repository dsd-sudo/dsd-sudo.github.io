// ============================================================================
// CẤU HÌNH TRANG WEB & DANH SÁCH TÀI NGUYÊN THƯ VIỆN
// Chỉnh sửa trực tiếp file này trên GitHub rồi bấm "Commit changes".
// ============================================================================

const SITE = {
  name: "ARCH.SKP",
  tagline: "Thư viện model SketchUp, Plugin, Lisp CAD và tài nguyên kiến trúc chọn lọc, chia sẻ miễn phí.",
  email: "lienhe@example.com",
  zalo: "0901234567",              // Chỉ cần nhập số điện thoại; để trống "" nếu không muốn hiện
  facebook: "https://facebook.com" // Phải bắt đầu bằng https://; để trống "" nếu không muốn hiện
};

// 5 chuyên mục chính hiển thị cố định trên thanh lọc Thư viện:
const CATEGORIES = [
  "Kiến trúc",
  "Nội thất",
  "Plugin SketchUp",
  "Lisp CAD",
  "Other"
];

// Danh sách mẫu (mỗi mục đều có ví dụ). Bạn hãy xóa hoặc thay bằng file thật của mình.
// - category: điền đúng 1 trong 5 mục ở CATEGORIES ("Kiến trúc", "Nội thất", "Plugin SketchUp", "Lisp CAD", "Other").
// - format: đuôi file hiển thị trên nút tải (ví dụ ".skp", ".rbz", ".lsp", ".zip"). Để trống sẽ tự đoán theo category.
// - image: đường dẫn trong thư mục images/ (nếu để trống hoặc sai tên, trang tự hiện hình kỹ thuật).
// - tags: từ khóa phụ để lọc sâu hơn trong từng chuyên mục.
// - link: link chia sẻ Google Drive (bắt đầu bằng https://). Nếu để trống, nút hiện "Chưa có link tải".
const MODELS = [

  {
    name: "Tủ Áo Kính Sọc",
    category: "Nội thất",
    format: ".skp",
    desc: "Hệ tủ áo cánh kính sọc khung vòm phối gỗ nâu và cánh phẳng trắng, tích hợp kệ hở và ngăn kéo bo góc. Phù hợp phối cảnh nội thất phòng ngủ.",
    image: "images/tu-ao-kinh-soc.jpg",
    version: "SketchUp 2021",
    size: "304 KB",
    tags: ["Tủ Áo 02"],
    link: "https://drive.google.com/file/d/10H2Oj5Oef3PChNeb7iQqf705tzQVEiaf/view?usp=drive_link"
  },
  {
    name: "Tủ Bar 01",
    category: "Nội thất",
    format: ".skp",
    desc: "Tủ bar kết hợp tủ rượu cánh kính vòm, phần dưới cánh nan sọc hiện đại kèm khoang tủ rượu vang. Phù hợp phối cảnh phòng ăn hoặc phòng khách.",
    image: "images/tu-bar-01.jpg",
    version: "SketchUp 2021",
    size: "244 KB",
    tags: ["Tủ Bar 01"],
    link: "https://drive.google.com/file/d/1WnTWUHRLz9Y5rLpBcJxbLY7703Icb6CH/view?usp=drive_link"
  },
  {
    name: "tu_ao_bo_goc_vom_600",
    category: "Nội thất",
    format: ".skp",
    desc: "Tủ áo kết hợp hốc vòm gỗ và cạnh bo góc mềm mại, hệ cánh phẳng hiện đại. Phù hợp dựng phối cảnh nội thất phòng ngủ.",
    image: "images/tu-ao-bo-goc-vom-600.jpg",
    version: "SketchUp 2021",
    size: "236 KB",
    tags: ["Tủ Áo Bo Góc Vòm"],
    link: "https://drive.google.com/file/d/1P-dwW2VWEnBa5pZPX-6XrPmW-1OppMgI/view?usp=drive_link"
  },
  {
    name: "Plugin dọn rác & giảm dung lượng file (Mẫu)",
    category: "Plugin SketchUp",
    format: ".rbz",
    desc: "Tiện ích cài trực tiếp qua Extension Manager giúp xóa cạnh thừa, mặt trùng và vật liệu không sử dụng chỉ bằng một thao tác.",
    image: "",
    version: "SketchUp 2020+",
    size: "1.2 MB",
    tags: ["Tối ưu", "Dọn file"],
    link: "https://drive.google.com"
  },
  {
    name: "Lisp cắt chân Dim & đánh số thứ tự tự động (Mẫu)",
    category: "Lisp CAD",
    format: ".lsp",
    desc: "Bộ lệnh Lisp gọn nhẹ cho AutoCAD hỗ trợ căn đều chân đường kích thước (CD) và tăng số thứ tự ký hiệu mặt bằng nhanh chóng.",
    image: "",
    version: "AutoCAD 2018+",
    size: "48 KB",
    tags: ["Dim", "Ký hiệu"],
    link: "https://drive.google.com"
  },
  {
    name: "Bộ vật liệu bê tông trần & gỗ sồi PBR (Mẫu)",
    category: "Other",
    format: ".zip",
    desc: "Tổng hợp map vật liệu độ phân giải cao kèm đầy đủ kênh Diffuse, Bump và Roughness phục vụ diễn họa kiến trúc tối giản.",
    image: "",
    version: "V-Ray / Enscape",
    size: "42 MB",
    tags: ["Vật liệu", "Texture"],
    link: ""
  }
];
