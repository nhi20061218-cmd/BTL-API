app.controller('FarmerController', function($scope, $window, apiService) {

        // 1. KIỂM TRA ĐĂNG NHẬP VÀ VAI TRÒ
    var userToken = $window.localStorage.getItem('token_nongsan');
    var role = $window.localStorage.getItem('vaitro_nongsan');

    // Chưa đăng nhập -> về trang login
    if (!userToken) {
        alert("Bạn chưa đăng nhập!");
        $window.location.href = 'login.html';
        return; // Dừng FarmerController, không chạy tiếp xuống dưới
    }

    // Đã đăng nhập nhưng không phải Farmer -> về trang login
    if (role !== 'Farmer') {
        alert("Bạn không có quyền truy cập trang của Nông trại!");
        $window.location.href = 'login.html';
        return;
    }

    // Hợp lệ -> Token được tự động gắn qua $http interceptor trong global.js
    $scope.vaiTroHienTai = role;

    $scope.dangXuat = function() {
        $window.localStorage.removeItem('token_nongsan');
        $window.localStorage.removeItem('vaitro_nongsan');
        $window.localStorage.removeItem('manguoidung_nongsan');
        $window.location.href = 'login.html';
    };
    // ==========================================
    // ĐIỀU KHIỂN TAB TRONG GIAO DIỆN FARMER
    // ==========================================
    $scope.farmerTab = 'loNongSan'; 

    $scope.chonTabFarmer = function(tabName) {
        $scope.farmerTab = tabName;
        
        if (tabName === 'loNongSan') {
            $scope.layDanhSachLoNongSan(); 
        } else if (tabName === 'sanPham') {
            $scope.layDanhSachSanPham();
        } else if (tabName === 'trangTrai') {
            $scope.layDanhSachTrangTrai();
        }
    };

  
  // ==========================================
    // MODULE: QUẢN LÝ DANH MỤC SẢN PHẨM
    // ==========================================
    $scope.danhSachSanPham = [];
    $scope.sanPhamHienTai = {}; // Biến dùng chung cho cả Thêm và Sửa
    $scope.isEditSanPham = false; // Cờ đánh dấu đang mở form Thêm hay Sửa
    
    
    // 1. Tải danh sách Sản phẩm
    $scope.layDanhSachSanPham = function() {
        if ( $scope.vaiTroHienTai !== 'Farmer') return;
        
        apiService.getBatch('/SanPham/get-all').then(function(response) {
            $scope.danhSachSanPham = response.data;
        }).catch(function(error) {
            console.error("Lỗi tải danh sách sản phẩm", error);
        });
    };

    // 2. Mở Form Thêm Mới
    $scope.moFormThemSanPham = function() {
        $scope.isEditSanPham = false;
        $scope.sanPhamHienTai = { tenSanPham: '', donViTinh: 'Kg' };
        var modal = new bootstrap.Modal(document.getElementById('modalSanPham'));
        modal.show();
    };

    // 3. Mở Form Sửa (Đổ dữ liệu cũ lên)
    $scope.suaSanPham = function(sp) {
        $scope.isEditSanPham = true;
        $scope.sanPhamHienTai = angular.copy(sp); // Tránh binding 2 chiều làm hỏng bảng khi chưa lưu
        var modal = new bootstrap.Modal(document.getElementById('modalSanPham'));
        modal.show();
    };

    // 4. Lưu dữ liệu (Gộp chung Thêm mới POST và Sửa PUT)
    $scope.luuSanPham = function() {
        if (!$scope.sanPhamHienTai.tenSanPham || !$scope.sanPhamHienTai.donViTinh) {
            alert("Vui lòng điền đủ Tên sản phẩm và Đơn vị tính!");
            return;
        }

        var request;
        if ($scope.isEditSanPham) {
            request = apiService.putBatch('/SanPham/update', $scope.sanPhamHienTai);
        } else {
            request = apiService.postBatch('/SanPham/create', $scope.sanPhamHienTai);
        }

        request.then(function(response) {
            alert(response.data.message || "Lưu thành công!");
            $scope.layDanhSachSanPham();
            
            // Đóng modal
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalSanPham'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi: " + (error.data?.message || "Không thể lưu sản phẩm"));
        });
    };

    // 5. Xóa Sản Phẩm
    $scope.xoaSanPham = function(id) {
        if (confirm("CẢNH BÁO: Xóa sản phẩm này có thể ảnh hưởng đến các lô nông sản đang dùng nó. Bạn có chắc chắn?")) {
            apiService.deleteBatch('/SanPham/delete/' + id).then(function(response) {
                alert(response.data.message);
                $scope.layDanhSachSanPham();
            }).catch(function(error) {
                alert("Lỗi: Không thể xóa vì sản phẩm này đã được sử dụng trong hệ thống.");
            });
        }
    };

    

    // ==========================================
    // MODULE 3: QUẢN LÝ TRANG TRẠI
    // ==========================================
    $scope.danhSachTrangTrai = [];
    $scope.trangTraiHienTai = {}; 
    $scope.isEditTrangTrai = false; 

// 1. Tải danh sách
    $scope.layDanhSachTrangTrai = function() {
       
        // 1. Tải danh sách
        apiService.getBatch('/TrangTrai/search?pageIndex=1&pageSize=100').then(function(response) {
            // Đề phòng API search trả về dạng phân trang { data: [...] } giống NguoiDung
            $scope.danhSachTrangTrai = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải Trang trại:", error);
        });
    };

    // 2. Mở Form Thêm Mới
    $scope.moFormThemTrangTrai = function() {
        $scope.isEditTrangTrai = false;
        $scope.trangTraiHienTai = { 
            maChuTrangTrai: '', // Sẽ chọn từ Dropdown Nông dân
            tenTrangTrai: '', 
            diaChi: '', 
            dienTichHecta: 0 
            // NgayTao không cần gửi lên, để SQL Server tự sinh bằng GETDATE()
        }; 
        var modal = new bootstrap.Modal(document.getElementById('modalTrangTrai'));
        modal.show();
    };

    // 3. Mở Form Sửa
    $scope.suaTrangTrai = function(tt) {
        $scope.isEditTrangTrai = true;
        $scope.trangTraiHienTai = angular.copy(tt); 
        var modal = new bootstrap.Modal(document.getElementById('modalTrangTrai'));
        modal.show();
    };

    // 4. Lưu dữ liệu
    $scope.luuTrangTrai = function() {
        if (!$scope.trangTraiHienTai.tenTrangTrai || !$scope.trangTraiHienTai.maChuTrangTrai) {
            alert("Vui lòng điền đủ Tên trang trại và Chọn chủ trang trại!");
            return;
        }

        var request = $scope.isEditTrangTrai 
            ? apiService.putBatch('/TrangTrai/update', $scope.trangTraiHienTai)
            : apiService.postBatch('/TrangTrai/create', $scope.trangTraiHienTai);

        request.then(function(response) {
            alert(response.data.message || "Lưu trang trại thành công!");
            $scope.layDanhSachTrangTrai();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalTrangTrai'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi lưu dữ liệu: " + (error.data?.message || "Kiểm tra lại kết nối."));
        });
    };

    // 5. Xóa
    $scope.xoaTrangTrai = function(id) {
        if (confirm("Xóa trang trại này sẽ ảnh hưởng đến các lô nông sản thuộc về nó. Bạn chắc chứ?")) {
            apiService.deleteBatch('/TrangTrai/delete/' + id).then(function(response) {
                alert(response.data.message);
                $scope.layDanhSachTrangTrai();
            }).catch(function(error) {
                alert("Lỗi: Không thể xóa vì đã phát sinh dữ liệu liên quan.");
            });
        }
    };

    // ==========================================
    // MODULE: QUẢN LÝ LÔ NÔNG SẢN (CHUẨN THEO SP BACKEND)
    // ==========================================
    $scope.danhSachLoNongSan = [];
    $scope.loNongSanHienTai = {}; 
    $scope.isEditLo = false; 

// 1. Tải danh sách
    $scope.layDanhSachLoNongSan = function() {
       
        
        apiService.getBatch('/LoNongSan/search?page=1&pageSize=100').then(function(response) {
            $scope.danhSachLoNongSan = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải Lô Nông Sản:", error);
        });
    };
    

   // 2. Mở Form Thêm Mới (Đã cập nhật để tự động gọi dữ liệu sổ xuống)
    $scope.moFormThemLoNongSan = function() {
        $scope.isEditLo = false;
        $scope.loNongSanHienTai = { 
            maTrangTrai: '', 
            maSanPham: '',   
            ngayThuHoach: new Date(), 
            hanSuDung: new Date(),
            soLuong: 0
        }; 

        // GỌI 2 HÀM NÀY ĐỂ ĐỔ DỮ LIỆU VÀO DROPDOWN KHI MỞ MODAL
        $scope.taiSanPhamChoDropdown();
        $scope.taiTrangTraiChoDropdown();

        var modal = new bootstrap.Modal(document.getElementById('modalLoNongSan'));
        modal.show();
    };
// Biến chứa dữ liệu cho thẻ <select>
    $scope.danhSachSanPhamSelect = [];
    $scope.danhSachTrangTraiSelect = [];

    // Tải danh sách sản phẩm cho dropdown
    $scope.taiSanPhamChoDropdown = function() {
        apiService.getBatch('/SanPham/get-all').then(function(res) {
            $scope.danhSachSanPhamSelect = res.data;
        }).catch(err => console.error("Lỗi tải sản phẩm dropdown:", err));
    };

    // Tải danh sách trang trại cho dropdown
    $scope.taiTrangTraiChoDropdown = function() {
        apiService.getBatch('/TrangTrai/search?pageIndex=1&pageSize=100').then(function(res) {
            $scope.danhSachTrangTraiSelect = res.data.data || res.data;
        }).catch(err => console.error("Lỗi tải trang trại dropdown:", err));
    };
    // 3. Mở Form Sửa
    $scope.suaLoNongSan = function(lo) {
        // Chỉ cho phép sửa nếu trạng thái là Registered (theo đúng logic SP)
        if (lo.trangThai !== 'Registered') {
            alert("Lô này đã qua bước đăng ký, không thể sửa thông tin!");
            return;
        }

        $scope.isEditLo = true;
        // Bắt buộc hàm search của bạn phải trả về maLoNongSan (kiểu INT)
        $scope.loNongSanHienTai = angular.copy(lo); 
        
        // Convert chuỗi ngày tháng sang Object Date cho Input HTML5
        if ($scope.loNongSanHienTai.ngayThuHoach) $scope.loNongSanHienTai.ngayThuHoach = new Date($scope.loNongSanHienTai.ngayThuHoach);
        if ($scope.loNongSanHienTai.hanSuDung) $scope.loNongSanHienTai.hanSuDung = new Date($scope.loNongSanHienTai.hanSuDung);

        var modal = new bootstrap.Modal(document.getElementById('modalLoNongSan'));
        modal.show();
    };

    // 4. Lưu Dữ Liệu
    $scope.luuLoNongSan = function() {
        var request;
        
        if ($scope.isEditLo) {
            // THEO SP UPDATE: Chỉ gửi MaLoNongSan (INT), SoLuong và HanSuDung
            var updatePayload = {
                maLoNongSan: $scope.loNongSanHienTai.maLoNongSan, 
                soLuong: $scope.loNongSanHienTai.soLuong,
                hanSuDung: $scope.loNongSanHienTai.hanSuDung
            };
            request = apiService.putBatch('/LoNongSan/update', updatePayload);
        } else {
            // THEO SP CREATE: Gửi thông tin gốc kèm query nguoiDungId
            if (!$scope.loNongSanHienTai.maTrangTrai || !$scope.loNongSanHienTai.maSanPham) {
                alert("Vui lòng chọn đủ Trang trại và Sản phẩm!");
                return;
            }
            var nguoiDungId = apiService.getCurrentUserId();
            if (!nguoiDungId) {
                alert("Không xác định được mã người dùng. Vui lòng đăng nhập lại!");
                return;
            }
            request = apiService.postBatch('/LoNongSan/create', $scope.loNongSanHienTai, {
                params: { nguoiDungId: nguoiDungId }
            });
        }

        request.then(function(response) {
            alert($scope.isEditLo ? "Cập nhật thành công!" : "Khai báo Lô mới thành công!");
            $scope.layDanhSachLoNongSan();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalLoNongSan'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi: " + (error.data?.message || "Không thể lưu lô nông sản."));
        });
    };

    // 5. Xóa Dữ Liệu
    $scope.xoaLoNongSan = function(id_int, trangThai) {
        if (trangThai !== 'Registered') {
            alert("Chỉ có thể xóa các lô ở trạng thái Registered!");
            return;
        }

        if (confirm("Bạn có chắc chắn muốn xóa lô nông sản này?")) {
            // Truyền ID (INT) theo đúng yêu cầu của sp_lonongsan_delete
            apiService.deleteBatch('/LoNongSan/delete/' + id_int).then(function(response) {
                alert("Đã xóa thành công.");
                $scope.layDanhSachLoNongSan();
            }).catch(function(error) {
                alert("Lỗi xóa dữ liệu: " + (error.data?.message || "Không thể xóa."));
            });
        }
    };

    // 6. Quét các lô quá hạn (Dùng API gọi sp_lonongsan_mark_expired)
    $scope.quetLoQuaHan = function() {
        if (confirm("Hệ thống sẽ quét toàn bộ dữ liệu và tự động khóa (Expired) các lô đã quá Hạn sử dụng. Bắt đầu?")) {
            // Lưu ý: Đổi '/mark-expired' thành URL thực tế của API C# của bạn
            apiService.putBatch('/LoNongSan/mark-expired').then(function(response) {
                alert("Quét hoàn tất! Hệ thống đã cập nhật các lô quá hạn.");
                $scope.layDanhSachLoNongSan(); // Tải lại bảng
            }).catch(function(error) {
                alert("Lỗi hệ thống khi quét quá hạn.");
            });
        }
    };

    // 7. Chuyển trạng thái Lô (Dùng API gọi sp_lonongsan_update_status)
    $scope.loCanCapNhat = {};
    $scope.moFormTrangThai = function(lo) {
        $scope.loCanCapNhat = angular.copy(lo);
        $scope.loCanCapNhat.trangThaiMoi = lo.trangThai; // Mặc định là trạng thái hiện hành
        var modal = new bootstrap.Modal(document.getElementById('modalTrangThaiLo'));
        modal.show();
    };

$scope.luuTrangThaiLo = function() {
        var id = $scope.loCanCapNhat.maLoNongSan; 
        var trangThaiMoi = $scope.loCanCapNhat.trangThaiMoi;
        
        var endpoint = '/LoNongSan/update-status/' + id + '?trangThaiMoi=' + encodeURIComponent(trangThaiMoi);

        apiService.putBatch(endpoint, null).then(function(response) {
            alert(response.data.message || "Đổi trạng thái thành công!"); 
            $scope.layDanhSachLoNongSan();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalTrangThaiLo'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Không thể chuyển trạng thái: " + (error.data?.message || "Lỗi " + error.status));
        });
    };

   
   // Chạy 1 lần duy nhất khi Farmer vừa vào trang hoặc F5
    $scope.chonTabFarmer('loNongSan');
}); 
