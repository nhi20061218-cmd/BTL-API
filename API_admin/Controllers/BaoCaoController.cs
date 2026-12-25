using BLL.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace API_admin.Controllers
{
    [Authorize(Roles = "Admin")]
    [Route("api/[controller]")]
    [ApiController]
    public class BaoCaoController : ControllerBase
    {
        private readonly IBaoCaoBusiness _baoCaoBusiness;

        public BaoCaoController(IBaoCaoBusiness baoCaoBusiness)
        {
            _baoCaoBusiness = baoCaoBusiness;
        }

        [HttpGet("san-luong")]
        public IActionResult GetBaoCaoSanLuong([FromQuery] DateTime tuNgay, [FromQuery] DateTime denNgay)
        {
            try
            {
                var data = _baoCaoBusiness.GetBaoCaoSanLuong(tuNgay, denNgay);
                return Ok(data);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("tong-quan")]
        public IActionResult GetBaoCaoTongQuan()
        {
            try
            {
                var data = _baoCaoBusiness.GetBaoCaoTongQuan();
                return Ok(data);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("canh-bao")]
        public IActionResult GetCanhBaoHetHan([FromQuery] int soNgay = 7, [FromQuery] int soNgayQuaHan = 30)
        {
            try
            {
                var data = _baoCaoBusiness.GetCanhBaoHetHan(soNgay, soNgayQuaHan);
                return Ok(data);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}

