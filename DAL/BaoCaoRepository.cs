using DAL.Helper.Interfaces;
using DAL.Interfaces;
using Model;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DAL
{
    namespace DAL
    {
        public class BaoCaoRepository : IBaoCaoRepository
        {
            private readonly IDatabaseHelper _dbHelper;

            public BaoCaoRepository(IDatabaseHelper dbHelper)
            {
                _dbHelper = dbHelper;
            }

            public IEnumerable<BaoCaoSanLuong> GetBaoCaoSanLuong(DateTime tuNgay, DateTime denNgay)
            {
                return _dbHelper.Query<BaoCaoSanLuong>("sp_baocao_sanluong", new
                {
                    tu_ngay = tuNgay,
                    den_ngay = denNgay
                }, CommandType.StoredProcedure);
            }

            public IEnumerable<BaoCaoTongQuan> GetBaoCaoTongQuan()
            {
                return _dbHelper.Query<BaoCaoTongQuan>("sp_baocao_tong_quan", null, CommandType.StoredProcedure);
            }

            public IEnumerable<CanhBaoHetHan> GetCanhBaoHetHan(int soNgay, int soNgayQuaHan)
            {
                return _dbHelper.Query<CanhBaoHetHan>("sp_canhbao_het_han", new
                {
                    so_ngay = soNgay,
                    so_ngay_qua_han = soNgayQuaHan
                }, CommandType.StoredProcedure);
            }
        }
    }
}
