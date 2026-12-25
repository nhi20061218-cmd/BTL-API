using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Model
{
    public class BaoCaoSanLuong
    {
        public string TenTrangTrai { get; set; } = string.Empty;
        public string TenSanPham { get; set; } = string.Empty;
        public string DonViTinh { get; set; } = string.Empty;
        public int SoLo { get; set; }
        public decimal TongSanLuong { get; set; }
    }

    public class BaoCaoTongQuan
    {
        public string TrangThai { get; set; } = string.Empty;
        public int SoLo { get; set; }
        public decimal TongSoLuong { get; set; }
    }

    public class CanhBaoHetHan
    {
        public string MaLoHang { get; set; } = string.Empty;
        public string TenSanPham { get; set; } = string.Empty;
        public string TenTrangTrai { get; set; } = string.Empty;
        public decimal SoLuong { get; set; }
        public DateTime HanSuDung { get; set; }
        public string TrangThai { get; set; } = string.Empty;
        public int SoNgayConLai { get; set; }
        public string MucDo { get; set; } = string.Empty; // 'QuaHan' hoặc 'SapHetHan'
    }
}
