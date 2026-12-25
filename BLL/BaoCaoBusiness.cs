using BLL.Interfaces;
using DAL.Interfaces;
using Model;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BLL
{
    public class BaoCaoBusiness : IBaoCaoBusiness
    {
        private readonly IBaoCaoRepository _res;

        public BaoCaoBusiness(IBaoCaoRepository res)
        {
            _res = res;
        }

        public IEnumerable<BaoCaoSanLuong> GetBaoCaoSanLuong(DateTime tuNgay, DateTime denNgay)
        {
            return _res.GetBaoCaoSanLuong(tuNgay, denNgay);
        }

        public IEnumerable<BaoCaoTongQuan> GetBaoCaoTongQuan()
        {
            return _res.GetBaoCaoTongQuan();
        }

        public IEnumerable<CanhBaoHetHan> GetCanhBaoHetHan(int soNgay, int soNgayQuaHan)
        {
            return _res.GetCanhBaoHetHan(soNgay, soNgayQuaHan);
        }
    }
}
