using Model;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DAL.Interfaces
{
    public interface IBaoCaoRepository
    {
        IEnumerable<BaoCaoSanLuong> GetBaoCaoSanLuong(DateTime tuNgay, DateTime denNgay);
        IEnumerable<BaoCaoTongQuan> GetBaoCaoTongQuan();
        IEnumerable<CanhBaoHetHan> GetCanhBaoHetHan(int soNgay, int soNgayQuaHan);
    }
}
