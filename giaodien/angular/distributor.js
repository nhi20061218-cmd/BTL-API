app.controller('DistributorController', function($scope, $window, apiService) {
    
    // 1. KIỂM TRA QUYỀN VAI TRÒ (Distributor) - Token được tự động gắn qua $http interceptor trong global.js
    var userToken = $window.localStorage.getItem('token_nongsan'); 
    var role = $window.localStorage.getItem('vaitro_nongsan'); 

    if (!userToken) {
        alert("Không tìm thấy Token đăng nhập! Vui lòng đăng nhập lại.");
        $window.location.href = 'login.html';
        return;
    }

    // Kiểm tra quyền: Cho phép Distributor (hoặc Admin vào xem ké nếu cần)
    if (role !== 'Distributor' && role !== 'Admin') {
        alert("Bạn không có quyền truy cập trang phân hệ Nhà Phân Phối!");
        $window.location.href = 'login.html';
        return;
    }
    $scope.vaiTroHienTai = role;

    // ==========================================
    // ĐIỀU KHIỂN TAB TRONG GIAO DIỆN DISTRIBUTOR
    // ==========================================
    $scope.distributorTab = 'nhaPhanPhoi'; 

    $scope.chonTabDistributor = function(tabName) {
        $scope.distributorTab = tabName;
        
        if (tabName === 'nhaPhanPhoi') {
            $scope.layDanhSachNhaPhanPhoi();
        } else if (tabName === 'khoHang') {
            $scope.layDanhSachKhoHang();
        } else if (tabName === 'tonKho') {
            $scope.layDanhSachTonKho();
            $scope.layDanhSachKhoHang(); // Lấy kèm danh sách kho để làm bộ lọc
        } else if (tabName === 'vanChuyen') {
            $scope.layDanhSachVanChuyen();
        } else if (tabName === 'sieuThi') {
            $scope.layDanhSachSieuThi();
        }
    };

    // ==========================================
    // MODULE 1: QUẢN LÝ NHÀ PHÂN PHỐI (NhaPhanPhoi)
    // ==========================================
    $scope.danhSachNhaPhanPhoi = [];
    $scope.nppHienTai = {};

    $scope.layDanhSachNhaPhanPhoi = function() {
        apiService.getLogistics('/NhaPhanPhoi/get-all').then(function(response) {
            $scope.danhSachNhaPhanPhoi = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải danh sách nhà phân phối", error);
        });
    };

    $scope.moFormThemNPP = function() {
        $scope.nppHienTai = { maNguoiDung: '', tenCongTy: '', diaChi: '', soDienThoai: '' };
        var modal = new bootstrap.Modal(document.getElementById('modalNhaPhanPhoi'));
        modal.show();
    };

    $scope.luuNhaPhanPhoi = function() {
        if (!$scope.nppHienTai.tenCongTy || !$scope.nppHienTai.maNguoiDung) {
            alert("Vui lòng điền đủ Tên công ty và Mã người dùng quản lý!");
            return;
        }

        apiService.postLogistics('/NhaPhanPhoi/create', $scope.nppHienTai).then(function(response) {
            alert(response.data.message || "Thêm nhà phân phối thành công!");
            $scope.layDanhSachNhaPhanPhoi();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalNhaPhanPhoi'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi: " + (error.data?.message || "Không thể thêm nhà phân phối."));
        });
    };

    $scope.xoaNhaPhanPhoi = function(id) {
        if (confirm("Bạn có chắc chắn muốn xóa nhà phân phối này?")) {
            apiService.deleteLogistics('/NhaPhanPhoi/delete/' + id).then(function(response) {
                alert(response.data.message || "Đã xóa thành công!");
                $scope.layDanhSachNhaPhanPhoi();
            }).catch(function(error) {
                alert("Lỗi: Không thể xóa nhà phân phối này.");
            });
        }
    };


    // ==========================================
    // MODULE 2: QUẢN LÝ KHO HÀNG (KhoHang)
    // ==========================================
    $scope.danhSachKhoHang = [];
    $scope.khoHangHienTai = {};
    $scope.isEditKho = false;

    $scope.layDanhSachKhoHang = function() {
        apiService.getLogistics('/KhoHang/get-all').then(function(response) {
            $scope.danhSachKhoHang = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải kho hàng:", error);
        });
    };

    $scope.moFormThemKho = function() {
        $scope.isEditKho = false;
        $scope.khoHangHienTai = { maNhaPhanPhoi: '', tenKhoHang: '', diaChi: '', sucChua: 0 };
        $scope.layDanhSachNhaPhanPhoi(); // Load sẵn NPP để chọn trong select
        var modal = new bootstrap.Modal(document.getElementById('modalKhoHang'));
        modal.show();
    };

    $scope.suaKhoHang = function(kho) {
        $scope.isEditKho = true;
        $scope.khoHangHienTai = angular.copy(kho);
        $scope.layDanhSachNhaPhanPhoi();
        var modal = new bootstrap.Modal(document.getElementById('modalKhoHang'));
        modal.show();
    };

    $scope.luuKhoHang = function() {
        if (!$scope.khoHangHienTai.tenKhoHang || !$scope.khoHangHienTai.maNhaPhanPhoi) {
            alert("Vui lòng điền đủ Tên kho hàng và chọn Nhà Phân Phối!");
            return;
        }

        var request = $scope.isEditKho 
            ? apiService.putLogistics('/KhoHang/update', $scope.khoHangHienTai)
            : apiService.postLogistics('/KhoHang/create', $scope.khoHangHienTai);

        request.then(function(response) {
            alert(response.data.message || "Lưu kho hàng thành công!");
            $scope.layDanhSachKhoHang();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalKhoHang'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi lưu kho hàng: " + (error.data?.message || "Kiểm tra lại dữ liệu."));
        });
    };

    $scope.xoaKhoHang = function(id) {
        if (confirm("CẢNH BÁO: Kho đang có hàng hoặc liên kết vận chuyển có thể không xóa được. Bạn có chắc chắn muốn xóa?")) {
            apiService.deleteLogistics('/KhoHang/delete/' + id).then(function(response) {
                alert(response.data.message || "Đã xóa kho hàng thành công!");
                $scope.layDanhSachKhoHang();
            }).catch(function(error) {
                alert("Lỗi: " + (error.data?.message || "Không thể xóa kho hàng này."));
            });
        }
    };


    // ==========================================
    // MODULE 3: GIÁM SÁT TỒN KHO (TonKho)
    // ==========================================
    $scope.danhSachTonKho = [];
    $scope.maKhoLoc = '';

    $scope.layDanhSachTonKho = function() {
        var endpoint = '/TonKho/get-all';
        if ($scope.maKhoLoc) {
            endpoint += '?maKhoHang=' + encodeURIComponent($scope.maKhoLoc);
        }
        apiService.getLogistics(endpoint).then(function(response) {
            var data = response.data.data || response.data;
            $scope.danhSachTonKho = Array.isArray(data) ? data : (data ? [data] : []);
        }).catch(function(error) {
            console.error("Lỗi tải tồn kho:", error);
            $scope.danhSachTonKho = [];
        });
    };


    // ==========================================
    // MODULE 4: QUẢN LÝ VẬN CHUYỂN (VanChuyen)
    // ==========================================
    $scope.danhSachVanChuyen = [];
    $scope.vanChuyenHienTai = {};
    $scope.maLoTimKiem = '';
    $scope.vcCapNhatTrangThai = {};

    $scope.layDanhSachVanChuyen = function() {
        apiService.getLogistics('/VanChuyen/search?page=1&pageSize=100').then(function(response) {
            var responseData = response.data.data || response.data;
            $scope.danhSachVanChuyen = Array.isArray(responseData) ? responseData : (responseData.items || []);
        }).catch(function(error) {
            console.error("Lỗi tải danh sách vận chuyển:", error);
        });
    };

    $scope.timVanChuyenTheoLo = function(maLo) {
        if (!maLo) {
            $scope.layDanhSachVanChuyen();
            return;
        }
        apiService.getLogistics('/VanChuyen/get-by-lo/' + encodeURIComponent(maLo)).then(function(response) {
            var data = response.data.data || response.data;
            $scope.danhSachVanChuyen = data ? (Array.isArray(data) ? data : [data]) : [];
        }).catch(function(error) {
            alert("Không tìm thấy thông tin vận chuyển cho mã lô này.");
            $scope.danhSachVanChuyen = [];
        });
    };

    $scope.moFormTaoVanChuyen = function() {
        $scope.vanChuyenHienTai = { 
            maLoHang: '', 
            maNhaPhanPhoi: '', 
            maKhoXuat: null, 
            maKhoNhap: null, 
            maSieuThiNhan: null, 
            thongTinXe: '' 
        };
        $scope.layDanhSachNhaPhanPhoi();
        $scope.layDanhSachKhoHang();
        $scope.layDanhSachSieuThi();
        var modal = new bootstrap.Modal(document.getElementById('modalVanChuyen'));
        modal.show();
    };

    $scope.taoVanChuyen = function() {
        if (!$scope.vanChuyenHienTai.maLoHang || !$scope.vanChuyenHienTai.maNhaPhanPhoi) {
            alert("Vui lòng điền đầy đủ Mã lô hàng và chọn Nhà Phân Phối!");
            return;
        }

        // Kiểm tra logic điểm đến: Phải chọn 1 trong 2 (Kho nhập hoặc Siêu thị nhận)
        if ((!$scope.vanChuyenHienTai.maKhoNhap && !$scope.vanChuyenHienTai.maSieuThiNhan) || 
            ($scope.vanChuyenHienTai.maKhoNhap && $scope.vanChuyenHienTai.maSieuThiNhan)) {
            alert("Vui lòng chọn chính xác MỘT điểm đến: Hoặc Kho Nhập, Hoặc Siêu Thị Nhận!");
            return;
        }

        apiService.postLogistics('/VanChuyen/create', $scope.vanChuyenHienTai).then(function(response) {
            alert(response.data.message || "Khởi tạo chuyến vận chuyển thành công!");
            $scope.layDanhSachVanChuyen();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalVanChuyen'));
            if (modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi: " + (error.data?.message || "Không thể tạo chuyến vận chuyển."));
        });
    };

    $scope.moFormCapNhatTrangThaiVC = function(vc) {
        $scope.vcCapNhatTrangThai = {
            maVanChuyen: vc.maVanChuyen,
            maLoHang: vc.maLoHang,
            trangThaiHienTai: vc.trangThai,
            trangThaiMoi: vc.trangThai
        };
        var modal = new bootstrap.Modal(document.getElementById('modalCapNhatTrangThaiVC'));
        modal.show();
    };

    $scope.thucHienCapNhatTrangThai = function() {
        var id = $scope.vcCapNhatTrangThai.maVanChuyen;
        var trangThaiMoi = $scope.vcCapNhatTrangThai.trangThaiMoi;
        var endpoint = '/VanChuyen/update-status/' + id + '?trangThaiMoi=' + encodeURIComponent(trangThaiMoi);

        apiService.patchLogistics(endpoint, null).then(function(response) {
            alert(response.data.message || "Cập nhật trạng thái thành công!");
            $scope.layDanhSachVanChuyen();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalCapNhatTrangThaiVC'));
            if (modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Không thể cập nhật trạng thái: " + (error.data?.message || "Lỗi yêu cầu."));
        });
    };


    // ==========================================
    // MODULE 5: QUẢN LÝ SIÊU THỊ / ĐẠI LÝ (SieuThi)
    // ==========================================
    $scope.danhSachSieuThi = [];
    $scope.sieuThiHienTai = {};

    $scope.layDanhSachSieuThi = function() {
        apiService.getLogistics('/SieuThi/get-all').then(function(response) {
            $scope.danhSachSieuThi = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải danh sách Siêu thị:", error);
        });
    };

    $scope.moFormThemSieuThi = function() {
        $scope.sieuThiHienTai = { maNguoiDung: '', tenCuaHang: '', diaChi: '', soDienThoai: '' };
        var modal = new bootstrap.Modal(document.getElementById('modalSieuThi'));
        modal.show();
    };

    $scope.luuSieuThi = function() {
        if (!$scope.sieuThiHienTai.tenCuaHang || !$scope.sieuThiHienTai.maNguoiDung) {
            alert("Vui lòng điền đủ Tên cửa hàng và Mã người dùng quản lý!");
            return;
        }

        apiService.postLogistics('/SieuThi/create', $scope.sieuThiHienTai).then(function(response) {
            alert(response.data.message || "Thêm siêu thị mới thành công!");
            $scope.layDanhSachSieuThi();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalSieuThi'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi: " + (error.data?.message || "Không thể lưu siêu thị."));
        });
    };

    $scope.xoaSieuThi = function(id) {
        if (confirm("Bạn có chắc chắn muốn xóa siêu thị này?")) {
            apiService.deleteLogistics('/SieuThi/delete/' + id).then(function(response) {
                alert(response.data.message || "Đã xóa siêu thị thành công!");
                $scope.layDanhSachSieuThi();
            }).catch(function(error) {
                alert("Lỗi: Không thể xóa siêu thị này.");
            });
        }
    };

    // Chạy mặc định tab đầu tiên khi vừa vào trang Distributor
    $scope.chonTabDistributor('nhaPhanPhoi');
});