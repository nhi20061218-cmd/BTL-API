app.controller('AdminCtrl', function($scope, $window, apiService) {
    
    var token = $window.localStorage.getItem('token_nongsan');
    // Lấy chức danh từ két sắt ra
    var role = $window.localStorage.getItem('vaitro_nongsan'); 

    // Gán vào $scope để HTML đọc được
    $scope.vaiTroHienTai = role; 
    
    // BIẾN ĐIỀU KHIỂN TAB CỦA ADMIN
    $scope.adminTab = 'nguoiDung'; 
    
    // CHỈ CẦN 1 HÀM CHUYỂN TAB DUY NHẤT ĐƯỢC ĐỊNH NGHĨA CHUẨN Ở ĐÂY:
    $scope.chonTabAdmin = function(tabName) {
        $scope.adminTab = tabName;
        
        if (tabName === 'nguoiDung') {
            $scope.layDanhSachNguoiDung();
        } 
        else if (tabName === 'sanPham') {
            $scope.layDanhSachSanPham();
        } 
        else if (tabName === 'trangTrai') {
            $scope.layDanhSachTrangTrai();
        } 
        else if (tabName === 'loNongSan') {
            $scope.layDanhSachLoNongSan();
            $scope.layDanhSachTrangTrai(); // Mồi dữ liệu cho Dropdown
            $scope.layDanhSachSanPham();   // Mồi dữ liệu cho Dropdown
        }
        else if (tabName === 'sieuThi') {
            $scope.layDanhSachSieuThi();
            $scope.layDanhSachNguoiDung(); // Mồi dữ liệu để lọc ra chủ Retailer
        }
        else if (tabName === 'nhaPhanPhoi') {
            $scope.layDanhSachNhaPhanPhoi();
        }
        else if (tabName === 'khoHang') {
            $scope.layDanhSachKhoHang(); 
        }
       else if (tabName === 'tonKho') {
        $scope.layDanhSachTonKho();
        $scope.layDanhSachKhoHang(); // Mồi danh sách kho cho ô lọc dropdown
    
        }
        else if (tabName === 'vanChuyen') {
            $scope.layDanhSachVanChuyen();
        }
       else if (tabName === 'baoCao') {
            $scope.baoCaoTab = 'tongQuan';
            $scope.taiBaoCaoTongQuan();
        }
        else if (tabName === 'nhatKy') {
            $scope.layDanhSachNhatKy();
        }
    }; 
    
    // ... Các hàm khác của AdminCtrl nằm ở dưới này ...

   
    if (!token) {
        $window.location.href = 'login.html';
        return;
    }

    // Token được tự động gắn qua $http interceptor trong global.js

    // Gán vào $scope để file HTML có thể đọc được (dùng cho ng-if)
    $scope.vaiTroHienTai = role; 
    
    $scope.danhSachSanPham = [];

    $scope.layDuLieuSanPham = function() {
        apiService.getBatch('/SanPham/get-all')
            .then(function(response) {
                $scope.danhSachSanPham = response.data;
            })
            .catch(function(error) {
                if (error.status === 401) {
                    alert("Phiên đăng nhập đã hết hạn!");
                    $scope.dangXuat();
                }
            });
    };

    $scope.dangXuat = function() {
        // Nhớ xóa sạch cả token, role và manguoidung khi đăng xuất
        $window.localStorage.removeItem('token_nongsan');
        $window.localStorage.removeItem('vaitro_nongsan');
        $window.localStorage.removeItem('manguoidung_nongsan');
        $window.location.href = 'login.html';
    };

    // Tạm thời chỉ load dữ liệu Sản phẩm nếu là Admin
    if ($scope.vaiTroHienTai === 'Admin') {
        $scope.layDuLieuSanPham();
    }

   // ==========================================
    // MODULE: QUẢN LÝ NGƯỜI DÙNG (FULL 7 API)
    // ==========================================
    $scope.danhSachNguoiDung = [];
    $scope.nguoiDungDangSua = {}; // Chứa dữ liệu khi gọi get-by-id
    $scope.tuKhoaTimKiem = '';
    $scope.idTimKiem = '';

   
    // 1. API: GET /search (Có hỗ trợ tìm kiếm theo Tên đăng nhập / Họ tên)
    $scope.layDanhSachNguoiDung = function() {
        if ($scope.vaiTroHienTai !== 'Admin') return;
        
        var endpoint = '/NguoiDung/search?pageIndex=1&pageSize=100';
        if ($scope.tuKhoaTimKiem) {
            endpoint += '&tenDangNhap=' + encodeURIComponent($scope.tuKhoaTimKiem); // Hoặc tìm theo họ tên tùy Backend
        }

        apiService.getAdmin(endpoint).then(function(response) {
            $scope.danhSachNguoiDung = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải danh sách:", error);
        });
    };

    // 2. API: GET /get-by-id/{id} (Tìm chính xác 1 người để thao tác / sửa)
    $scope.timVaSuaNguoiDung = function(idCuaNguoiDung) {
    if (!idCuaNguoiDung) {
        alert("Vui lòng nhập ID để tìm kiếm!");
        return;
    }

    // 1. Tìm kiếm người dùng trong mảng danhSachNguoiDung
    // Lưu ý: Dùng == thay vì === để máy tính tự hiểu số 8 và chuỗi "8" là giống nhau
    var userFound = $scope.danhSachNguoiDung.find(function(user) {
        return user.maNguoiDung == idCuaNguoiDung; 
    });

    if (userFound) {
        // 2. Nếu tìm thấy: Copy dữ liệu sang biến nguoiDungDangSua để hiện lên Modal
        // Dùng angular.copy để tránh việc sửa trên Modal mà chữ ở ngoài bảng cũng chạy theo khi chưa bấm Lưu
        $scope.nguoiDungDangSua = angular.copy(userFound);

        // 3. Dùng lệnh của Bootstrap để bật Modal Sửa lên
        var myModal = new bootstrap.Modal(document.getElementById('modalSuaNguoiDung'));
        myModal.show();
    } else {
        // Nếu không tìm thấy
        alert("Không tìm thấy người dùng có ID này!");
    }
};

    // 3. API: PATCH /update (Lưu thông tin vừa sửa trong Modal)
    $scope.luuThongTinNguoiDung = function() {
        apiService.patchAdmin('/NguoiDung/update', $scope.nguoiDungDangSua).then(function(response) {
            alert(response.data.message || "Cập nhật thành công!");
            $scope.layDanhSachNguoiDung(); // Tải lại bảng
            
            // Đóng Modal
           // Tìm modal trên màn hình và cưỡng chế đóng, sau đó xóa lớp phủ nền đen (backdrop)
var modalElement = document.getElementById('modalSuaNguoiDung');
var modalInstance = bootstrap.Modal.getInstance(modalElement);
if (modalInstance) { modalInstance.hide(); }
        }).catch(function(error) {
            alert("Lỗi cập nhật: " + (error.data?.message || error.statusText));
        });
    };

    // 4. API: PATCH /set-role/{id} (Đổi vai trò - Phân quyền lại)
    $scope.thayDoiVaiTro = function(id, maVaiTroMoi) {
        var xacNhan = confirm("Bạn có chắc muốn đổi vai trò của người này?");
        if (xacNhan) {
            // Gửi maVaiTroMoi lên Body
            apiService.patchAdmin('/NguoiDung/set-role/' + id, maVaiTroMoi).then(function(response) {
                alert(response.data.message || "Phân quyền thành công!");
                $scope.layDanhSachNguoiDung();
            }).catch(function(error) {
                alert("Lỗi phân quyền: " + error.data?.message);
            });
        }
    };

    // 5. API: PATCH /set-active/{id} (Khóa / Mở khóa)
    $scope.thayDoiTrangThai = function(id, trangThaiHienTai) {
        var trangThaiMoi = !trangThaiHienTai;
        var msg = trangThaiMoi ? "MỞ KHÓA tài khoản?" : "KHÓA tài khoản?";
        if (confirm(msg)) {
            apiService.patchAdmin('/NguoiDung/set-active/' + id, trangThaiMoi).then(function(response) {
                $scope.layDanhSachNguoiDung();
            });
        }
    };

    // 6. API: PATCH /set-password/{id} (Cấp lại mật khẩu)
    $scope.datLaiMatKhau = function(id) {
        var matKhauMoi = prompt("Nhập mật khẩu mới:");
        if (matKhauMoi) {
            apiService.patchAdmin('/NguoiDung/set-password/' + id, '"' + matKhauMoi + '"').then(function(response) {
                alert(response.data.message);
            });
        }
    };

    // 7. API: DELETE /delete/{id} (Xóa vĩnh viễn)
    $scope.xoaNguoiDung = function(id) {
        if (confirm("CẢNH BÁO: Bạn có chắc chắn muốn xóa VĨNH VIỄN người dùng này?")) {
            apiService.deleteAdmin('/NguoiDung/delete/' + id).then(function(response) {
                alert(response.data.message);
                $scope.layDanhSachNguoiDung();
            }).catch(function(error) {
                alert("Không thể xóa: " + (error.data?.message || "Tài khoản đang dính líu dữ liệu hệ thống."));
            });
        }
    };


    // Sử dụng apiService.postAuth cho chức năng Đăng ký
    $scope.taiKhoanMoi = {
        tenDangNhap: '',
        matKhau: '',
        hoTen: '',
        email: '',
        maVaiTro: '' // Thêm dòng này (Mặc định chọn Farmer khi mở form)
    };

    $scope.moFormTaoMoi = function() {
        // Cập nhật hàm reset form để không quên reset maVaiTro
        $scope.taiKhoanMoi = { tenDangNhap: '', matKhau: '', hoTen: '',email: '', maVaiTro: 2 };
        var myModal = new bootstrap.Modal(document.getElementById('modalTaoTaiKhoan'));
        myModal.show();
    };

    $scope.dangKyTaiKhoan = function() {
        if (!$scope.taiKhoanMoi.tenDangNhap || !$scope.taiKhoanMoi.matKhau) {
            alert("Tên đăng nhập và Mật khẩu không được để trống!");
            return;
        }

        apiService.postAuth('/Auth/register', $scope.taiKhoanMoi).then(function(response) {
            alert(response.data.message || "Tạo tài khoản thành công!");
           // Tìm modal trên màn hình và cưỡng chế đóng, sau đó xóa lớp phủ nền đen (backdrop)
var modalElement = document.getElementById('modalTaoTaiKhoan');
var modalInstance = bootstrap.Modal.getInstance(modalElement);
if (modalInstance) { modalInstance.hide(); }      
        });
    };

    // ==========================================
    // MODULE: QUẢN LÝ DANH MỤC SẢN PHẨM
    // ==========================================
    $scope.danhSachSanPham = [];
    $scope.sanPhamHienTai = {}; // Biến dùng chung cho cả Thêm và Sửa
    $scope.isEditSanPham = false; // Cờ đánh dấu đang mở form Thêm hay Sửa
    
    // 1. Tải danh sách Sản phẩm
    $scope.layDanhSachSanPham = function() {
        if ($scope.vaiTroHienTai !== 'Admin' && $scope.vaiTroHienTai !== 'Farmer') return;
        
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
        if ($scope.vaiTroHienTai !== 'Admin') return;
        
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
        if ($scope.vaiTroHienTai !== 'Admin') return;
        
        // Đã thêm ?page=1&pageSize=100 khớp với [FromQuery] int page của Backend
        apiService.getBatch('/LoNongSan/search?page=1&pageSize=100').then(function(response) {
            $scope.danhSachLoNongSan = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải Lô Nông Sản:", error);
        });
    };
    

    // 2. Mở Form Thêm Mới
    $scope.moFormThemLoNongSan = function() {
        $scope.isEditLo = false;
        $scope.loNongSanHienTai = { 
            // Không có mã lô hàng vì Backend tự sinh bằng @seq
            maTrangTrai: '', 
            maSanPham: '',   
            ngayThuHoach: new Date(), 
            hanSuDung: new Date(),
            soLuong: 0
            // Trạng thái mặc định Backend tự gán là 'Registered'
        }; 
        var modal = new bootstrap.Modal(document.getElementById('modalLoNongSan'));
        modal.show();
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

   
    
    // Chạy 1 lần duy nhất khi Admin vừa đăng nhập hoặc F5
    if ($scope.vaiTroHienTai === 'Admin') {
        // Chỉ "mồi" dữ liệu cho Tab mặc định ban đầu để bảng không bị trống
        $scope.layDanhSachNguoiDung(); 
    }
// ==========================================
    // MODULE 5: QUẢN LÝ SIÊU THỊ (CHỈ THÊM VÀ XÓA)
    // ==========================================
    $scope.danhSachSieuThi = [];
    $scope.sieuThiHienTai = {}; 

    $scope.layDanhSachSieuThi = function() {
        if ($scope.vaiTroHienTai !== 'Admin') return;
        apiService.getLogistics('/SieuThi/get-all').then(function(response) {
            $scope.danhSachSieuThi = response.data.data || response.data;
        }).catch(function(error) {
            console.error("Lỗi tải Siêu thị:", error);
        });
    };

    $scope.moFormThemSieuThi = function() {
        $scope.sieuThiHienTai = { 
            maNguoiDung: '', 
            tenCuaHang: '', 
            diaChi: '', 
            soDienThoai: '' 
        }; 
        var modal = new bootstrap.Modal(document.getElementById('modalSieuThi'));
        modal.show();
    };
// Hàm bộ lọc tùy chỉnh: Cho phép hiển thị Admin và Retailer
    $scope.locQuyenChuSieuThi = function(u) {

        return u.maVaiTro === 4 || u.maVaiTro === 1; 
    };
    $scope.luuSieuThi = function() {
        if (!$scope.sieuThiHienTai.tenCuaHang || !$scope.sieuThiHienTai.maNguoiDung) {
            alert("Vui lòng điền đủ Tên cửa hàng và Chọn chủ quản lý!");
            return;
        }

        
        apiService.postLogistics('/SieuThi/create', $scope.sieuThiHienTai).then(function(response) {
            alert("Thêm siêu thị mới thành công!");
            $scope.layDanhSachSieuThi();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalSieuThi'));
            if(modalInstance) modalInstance.hide();
        }).catch(function(error) {
            alert("Lỗi lưu dữ liệu: " + (error.data?.message || "Kiểm tra lại kết nối."));
        });
    };

    $scope.xoaSieuThi = function(id) {
        if (confirm("Xóa siêu thị này? Lưu ý: Không thể xóa nếu đã có dữ liệu nhập hàng.")) {
            // Nhớ gọi đúng URL có {id} theo Swagger của bạn
            apiService.deleteLogistics('/SieuThi/delete/' + id).then(function(response) {
                alert("Đã xóa thành công!");
                $scope.layDanhSachSieuThi();
            }).catch(function(error) {
                alert("Lỗi: Không thể xóa siêu thị này.");
            });
        }
    };

    // ==========================================
    // MODULES: NHÀ PHÂN PHỐI, KHO HÀNG, TỒN KHO, VẬN CHUYỂN
    // ==========================================
    // ==========================================
    // MODULE: QUẢN LÝ NHÀ PHÂN PHỐI
    // ==========================================
    $scope.danhSachNhaPhanPhoi = [];
    $scope.nppHienTai = {};
    $scope.userIdTimNPP = '';

    // Hàm lọc: Chỉ chọn Admin (1) hoặc Distributor (4)
    $scope.locQuyenNhaPhanPhoi = function(u) {
        return u.maVaiTro === 1 || u.maVaiTro === 4;
    };

    $scope.layDanhSachNhaPhanPhoi = function() {
        if ($scope.vaiTroHienTai !== 'Admin') return;
        apiService.getLogistics('/NhaPhanPhoi/get-all').then(function(res) {
            $scope.danhSachNhaPhanPhoi = res.data.data || res.data;
        }).catch(err => console.error("Lỗi tải nhà phân phối:", err));
    };

    $scope.timNhaPhanPhoiTheoUser = function(maUser) {
        if (!maUser) {
            $scope.layDanhSachNhaPhanPhoi();
            return;
        }
        apiService.getLogistics('/NhaPhanPhoi/get-by-user/' + maUser).then(function(res) {
            var data = res.data.data || res.data;
            $scope.danhSachNhaPhanPhoi = data ? (Array.isArray(data) ? data : [data]) : [];
        }).catch(err => {
            console.error("Không tìm thấy NPP:", err);
            $scope.danhSachNhaPhanPhoi = [];
        });
    };

    $scope.moFormThemNPP = function() {
        $scope.nppHienTai = { maNguoiDung: '', tenCongTy: '', diaChi: '', soDienThoai: '' };
        $scope.layDanhSachNguoiDung(); // Mồi danh sách user để chọn
        var modal = new bootstrap.Modal(document.getElementById('modalNhaPhanPhoi'));
        modal.show();
    };

    $scope.luuNhaPhanPhoi = function() {
        if (!$scope.nppHienTai.tenCongTy || !$scope.nppHienTai.maNguoiDung) {
            alert("Vui lòng điền đủ Tên công ty và chọn Người quản lý!");
            return;
        }
        apiService.postLogistics('/NhaPhanPhoi/create', $scope.nppHienTai).then(function(res) {
            alert("Thêm nhà phân phối mới thành công!");
            $scope.layDanhSachNhaPhanPhoi();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalNhaPhanPhoi'));
            if(modalInstance) modalInstance.hide();
        }).catch(err => alert("Lỗi: " + (err.data?.message || "Không thể thêm nhà phân phối")));
    };

    $scope.xoaNhaPhanPhoi = function(id) {
        if (confirm("Bạn có chắc chắn muốn xóa nhà phân phối này?")) {
            apiService.deleteLogistics('/NhaPhanPhoi/delete/' + id).then(function(res) {
                alert("Đã xóa thành công!");
                $scope.layDanhSachNhaPhanPhoi();
            }).catch(err => alert("Lỗi: Không thể xóa nhà phân phối này."));
        }
    };


    // ==========================================
    // MODULE: QUẢN LÝ KHO HÀNG
    // ==========================================
    $scope.danhSachKhoHang = [];
    $scope.khoHangHienTai = {};
    $scope.isEditKho = false;

    $scope.layDanhSachKhoHang = function() {
        if ($scope.vaiTroHienTai !== 'Admin') return;
        apiService.getLogistics('/KhoHang/get-all').then(function(res) {
            $scope.danhSachKhoHang = res.data.data || res.data;
        }).catch(err => console.error("Lỗi tải kho hàng:", err));
    };

    $scope.moFormThemKho = function() {
        $scope.isEditKho = false;
        $scope.khoHangHienTai = { maNhaPhanPhoi: '', tenKhoHang: '', diaChi: '', sucChua: 0 };
        $scope.layDanhSachNhaPhanPhoi(); // Mồi danh sách NPP để chọn trong select
        var modal = new bootstrap.Modal(document.getElementById('modalKhoHang'));
        modal.show();
    };

    $scope.suaKhoHang = function(kho) {
        $scope.isEditKho = true;
        $scope.khoHangHienTai = angular.copy(kho);
        $scope.layDanhSachNhaPhanPhoi(); // Mồi danh sách NPP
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

        request.then(function(res) {
            alert("Lưu kho hàng thành công!");
            $scope.layDanhSachKhoHang();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalKhoHang'));
            if(modalInstance) modalInstance.hide();
        }).catch(err => alert("Lỗi lưu kho hàng: " + (err.data?.message || "Kiểm tra lại dữ liệu.")));
    };

    $scope.xoaKhoHang = function(id) {
        if (confirm("Xóa kho hàng này? (Kho đang chứa hàng hoặc có chuyến vận chuyển sẽ không xóa được).")) {
            apiService.deleteLogistics('/KhoHang/delete/' + id).then(function(res) {
                alert("Đã xóa kho hàng thành công!");
                $scope.layDanhSachKhoHang();
            }).catch(err => alert("Lỗi: " + (err.data?.message || "Không thể xóa kho hàng.")));
        }
    };

   // ==========================================
    // MODULE: GIÁM SÁT TỒN KHO
    // ==========================================
    $scope.danhSachTonKho = [];
    $scope.maKhoLocTonKho = '';

    // 1. API: Lấy toàn bộ tồn kho
    $scope.layDanhSachTonKho = function() {
        if ($scope.vaiTroHienTai !== 'Admin') return;
        
        apiService.getLogistics('/TonKho/get-all')
        .then(function(res) {
            $scope.danhSachTonKho = res.data.data || res.data;
        })
        .catch(err => console.error("Lỗi tải tồn kho:", err));
    };

    // 2. API: Lấy tồn kho theo mã kho cụ thể
    $scope.layTonKhoTheoKho = function(maKho) {
        if (!maKho) {
            $scope.layDanhSachTonKho();
            return;
        }
        
        apiService.getLogistics('/TonKho/get-all?maKhoHang=' + encodeURIComponent(maKho))
        .then(function(res) {
            var data = res.data.data || res.data;
            $scope.danhSachTonKho = data ? (Array.isArray(data) ? data : [data]) : [];
        })
        .catch(err => {
            console.error("Không tìm thấy tồn kho cho kho này:", err);
            $scope.danhSachTonKho = [];
        });
    };


   // ==========================================
    // MODULE: QUẢN LÝ VẬN CHUYỂN (FULL API)
    // ==========================================
    $scope.danhSachVanChuyen = [];
    $scope.vanChuyenHienTai = {};
    $scope.chiTietVC = {};
    $scope.maLoTimKiem = '';
    $scope.vcCapNhatTrangThai = {};

    // 1. API: GET /search (Lấy danh sách vận chuyển)
    $scope.layDanhSachVanChuyen = function() {
        if ($scope.vaiTroHienTai !== 'Admin') return;
        
        apiService.getLogistics('/VanChuyen/search?page=1&pageSize=100')
        .then(function(res) {
            var responseData = res.data.data || res.data;
            // Xử lý linh hoạt nếu trả về dạng phân trang hoặc mảng trực tiếp
            $scope.danhSachVanChuyen = Array.isArray(responseData) ? responseData : (responseData.items || []);
        })
        .catch(err => console.error("Lỗi tải danh sách vận chuyển:", err));
    };

   // 2. API: GET /get-by-lo/{maLoHang} (Tìm kiếm chuyến theo mã lô)
    $scope.timVanChuyenTheoLo = function(maLo) {
        // Kiểm tra nếu rỗng hoặc toàn khoảng trắng thì tải lại toàn bộ danh sách
        if (!maLo || maLo.trim() === '') {
            $scope.maLoTimKiem = ''; // Xóa sạch ô input trên giao diện
            $scope.layDanhSachVanChuyen();
            return;
        }
        
        apiService.getLogistics('/VanChuyen/get-by-lo/' + encodeURIComponent(maLo.trim()))
        .then(function(res) {
            var data = res.data.data || res.data;
            $scope.danhSachVanChuyen = data ? (Array.isArray(data) ? data : [data]) : [];
        })
        .catch(err => {
            console.warn("Không tìm thấy vận chuyển cho lô này, hiển thị lại toàn bộ danh sách.");
            
            // THAY VÌ ĐỂ TRỐNG BẢNG, NẾU KHÔNG TÌM THẤY THÌ TỰ ĐỘNG TẢI LẠI TOÀN BỘ DANH SÁCH VẬN CHUYỂN
            $scope.layDanhSachVanChuyen();
            
            // Hoặc nếu bạn muốn thông báo thì bật dòng alert này lên:
            // alert("Không tìm thấy thông tin vận chuyển cho mã lô hàng này. Đã hiển thị lại danh sách.");
        });
    };

    // 3. API: GET /get-by-id/{id} (Xem chi tiết 1 chuyến vận chuyển)
    $scope.xemChiTietVanChuyen = function(id) {
        apiService.getLogistics('/VanChuyen/get-by-id/' + id)
        .then(function(res) {
            $scope.chiTietVC = res.data.data || res.data;
            var modal = new bootstrap.Modal(document.getElementById('modalChiTietVanChuyen'));
            modal.show();
        })
        .catch(err => alert("Không thể tải chi tiết chuyến vận chuyển."));
    };

   // 4.Mở Form Tạo Chuyến Vận Chuyển và "mồi" sẵn dữ liệu cho các thẻ select
    $scope.moFormTaoVanChuyen = function() {
        $scope.vanChuyenHienTai = { 
            maLoHang: '', 
            maNhaPhanPhoi: '', 
            maKhoXuat: null, 
            maKhoNhap: null, 
            maSieuThiNhan: null, 
            thongTinXe: '' 
        };

        // Gọi đồng thời các hàm tải dữ liệu để đổ vào danh sách chọn
        $scope.layDanhSachNhaPhanPhoi();
        $scope.layDanhSachKhoHang();
        $scope.layDanhSachSieuThi();
        if (typeof $scope.layDanhSachLoNongSan === 'function') {
            $scope.layDanhSachLoNongSan();
        }

        var modal = new bootstrap.Modal(document.getElementById('modalVanChuyen'));
        modal.show();
    };
// Hàm lọc: Chỉ giữ lại các lô hàng chưa hoàn thành (chưa bị Delivered)
    $scope.locLoKhaDung = function(lo) {
        return lo.trangThai !== 'Delivered';
    };
   // 5. API: POST /create (Khởi tạo chuyến vận chuyển)
   $scope.taoVanChuyen = function() {
        if (!$scope.vanChuyenHienTai.maLoHang || !$scope.vanChuyenHienTai.maNhaPhanPhoi) {
            alert("Vui lòng điền đầy đủ Mã lô hàng và Mã nhà phân phối!");
            return;
        }

        // CHUẨN HÓA DỮ LIỆU: Đảm bảo các trường ID không bắt buộc nếu trống thì gán bằng null thuần túy
        var payload = {
            maLoHang: $scope.vanChuyenHienTai.maLoHang,
            maNhaPhanPhoi: parseInt($scope.vanChuyenHienTai.maNhaPhanPhoi),
            // Nếu maKhoXuat rỗng hoặc không chọn thì gán bằng null chuẩn kiểu số
            maKhoXuat: ($scope.vanChuyenHienTai.maKhoXuat ? parseInt($scope.vanChuyenHienTai.maKhoXuat) : null),
            maKhoNhap: ($scope.vanChuyenHienTai.maKhoNhap ? parseInt($scope.vanChuyenHienTai.maKhoNhap) : null),
            maSieuThiNhan: ($scope.vanChuyenHienTai.maSieuThiNhan ? parseInt($scope.vanChuyenHienTai.maSieuThiNhan) : null),
            thongTinXe: $scope.vanChuyenHienTai.thongTinXe
        };

        apiService.postLogistics('/VanChuyen/create', payload)
        .then(function(res) {
            alert("Khởi tạo chuyến vận chuyển thành công!");
            $scope.layDanhSachVanChuyen();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalVanChuyen'));
            if (modalInstance) modalInstance.hide();
        })
        .catch(err => {
            console.error("Lỗi tạo vận chuyển:", err);
            alert("Lỗi: " + (err.data?.message || "Không thể tạo chuyến vận chuyển."));
        });
    };
    

    // 6. Mở Modal Cập nhật Trạng Thái
    $scope.moFormCapNhatTrangThaiVC = function(vc) {
        $scope.vcCapNhatTrangThai = {
            maVanChuyen: vc.maVanChuyen,
            maLoHang: vc.maLoHang,
            trangThaiHienTai: vc.trangThai,
            trangThaiMoi: vc.trangThai // Mặc định giữ nguyên trạng thái hiện tại
        };
        var modal = new bootstrap.Modal(document.getElementById('modalCapNhatTrangThaiVC'));
        modal.show();
    };

    // 7. API: PATCH /update-status/{id} (Cập nhật tiến độ: Picked -> InTransit -> Delivered)
    $scope.thucHienCapNhatTrangThai = function() {
        var trangThaiMoi = $scope.vcCapNhatTrangThai.trangThaiMoi;
        var maVC = $scope.vcCapNhatTrangThai.maVanChuyen;

        var endpoint = '/VanChuyen/update-status/' + maVC + '?trangThaiMoi=' + encodeURIComponent(trangThaiMoi);

        apiService.patchLogistics(endpoint, null)
        .then(function(res) {
            alert("Cập nhật trạng thái vận chuyển thành công!");
            $scope.layDanhSachVanChuyen();
            var modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalCapNhatTrangThaiVC'));
            if (modalInstance) modalInstance.hide();
        })
        .catch(err => {
            console.error("Lỗi cập nhật trạng thái:", err);
            alert("Lỗi cập nhật: " + (err.data?.message || "Kiểm tra lại luồng tuần tự (Picked -> InTransit -> Delivered)."));
        });
    };
   // ==========================================
    // MODULE: BÁO CÁO & THỐNG KÊ 
    // ==========================================
    $scope.baoCaoTab = 'tongQuan';
    $scope.baoCaoTongQuan = [];
    $scope.baoCaoSanLuong = [];
    $scope.danhSachCanhBao = [];

    // Mặc định khoảng thời gian lọc sản lượng
    var today = new Date();
    $scope.denNgay = today;
    $scope.tuNgay = new Date(today.getFullYear(), today.getMonth(), 1);

    $scope.chonLoaiBaoCao = function(tab) {
        $scope.baoCaoTab = tab;
        if (tab === 'tongQuan') {
            $scope.taiBaoCaoTongQuan();
        } else if (tab === 'sanLuong') {
            $scope.taiBaoCaoSanLuong();
        } else if (tab === 'canhBao') {
            $scope.taiBaoCaoCanhBao();
        }
    };

    // 1. Lấy báo cáo tổng quan
    $scope.taiBaoCaoTongQuan = function() {
        apiService.getAdmin('/BaoCao/tong-quan')
        .then(function(res) {
            $scope.baoCaoTongQuan = res.data.data || res.data;
        })
        .catch(function(err) {
            console.error("Lỗi tải báo cáo tổng quan:", err);
        });
    };

    // 2. Lấy báo cáo sản lượng (Đúng tên tham số tuNgay và denNgay của C# Controller)
   // Lấy báo cáo sản lượng theo khoảng thời gian qua API Gateway
   $scope.taiBaoCaoSanLuong = function() {
        var tuStr = $scope.tuNgay ? $scope.tuNgay.toISOString().split('T')[0] : '';
        var denStr = $scope.denNgay ? $scope.denNgay.toISOString().split('T')[0] : '';

        // Đổi "BaoCao" thành "baocao" chữ thường cho đồng bộ với Gateway
        var endpoint = '/baocao/san-luong?tuNgay=' + tuStr + '&denNgay=' + denStr;

        apiService.getAdmin(endpoint)
        .then(function(res) {
            console.log("DỮ LIỆU TRẢ VỀ TỪ API:", res.data);
            $scope.baoCaoSanLuong = Array.isArray(res.data) ? res.data : (res.data.data || []);
        })
        .catch(function(err) {
            console.error("Lỗi tải báo cáo sản lượng:", err);
        });
    };
    // 3. Lấy danh sách cảnh báo hết hạn (Đúng tên tham số soNgay và soNgayQuaHan)
    $scope.taiBaoCaoCanhBao = function() {
        apiService.getAdmin('/BaoCao/canh-bao?soNgay=7&soNgayQuaHan=30')
        .then(function(res) {
            $scope.danhSachCanhBao = res.data.data || res.data;
        })
        .catch(function(err) {
            console.error("Lỗi tải cảnh báo:", err);
        });
    };
    // ==========================================
// MODULE: NHẬT KÝ HỆ THỐNG (API_admin)
// ==========================================
$scope.danhSachNhatKy = [];
$scope.timKiemNhatKy = { hanhDong: '', maDoiTuong: '' };

$scope.layDanhSachNhatKy = function () {
    var endpoint = '/NhatKy/search?pageIndex=1&pageSize=100';

    if ($scope.timKiemNhatKy.hanhDong && $scope.timKiemNhatKy.hanhDong.trim() !== '') {
        endpoint += '&hanhDong=' + encodeURIComponent($scope.timKiemNhatKy.hanhDong.trim());
    }

    if ($scope.timKiemNhatKy.maDoiTuong && $scope.timKiemNhatKy.maDoiTuong.trim() !== '') {
        endpoint += '&maDoiTuong=' + encodeURIComponent($scope.timKiemNhatKy.maDoiTuong.trim());
    }

    apiService.getAdmin(endpoint).then(function (res) {
        var data = res.data.data || res.data;
        $scope.danhSachNhatKy = Array.isArray(data) ? data : (data.items || []);
    }).catch(function (err) {
        console.error("Lỗi tải nhật ký:", err);
        $scope.danhSachNhatKy = [];
    });
};
$scope.thongKeQuet = [];

$scope.layThongKeQuet = function () {
    var endpoint = '/NhatKy/thong-ke-quet';

    // Nếu đang nhập mã lô ở ô lọc bên trên thì truyền thêm maLoHang
    if ($scope.timKiemNhatKy && $scope.timKiemNhatKy.maDoiTuong && $scope.timKiemNhatKy.maDoiTuong.trim() !== '') {
        endpoint += '?maLoHang=' + encodeURIComponent($scope.timKiemNhatKy.maDoiTuong.trim());
    }

    apiService.getAdmin(endpoint).then(function (res) {
        var data = res.data.data || res.data;
        $scope.thongKeQuet = Array.isArray(data) ? data : [];
    }).catch(function (err) {
        console.error("Lỗi tải thống kê quét QR:", err);
        $scope.thongKeQuet = [];
    });
};
}); // Kết thúc AdminCtrl
