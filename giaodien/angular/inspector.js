app.controller('InspectorController', function($scope, $window, apiService) {
    
    // ==========================================================
    // 1. KIỂM TRA ĐĂNG NHẬP VÀ VAI TRÒ (Token tự động gắn qua global.js)
    // ==========================================================
    var userToken = $window.localStorage.getItem('token_nongsan');
    var role = $window.localStorage.getItem('vaitro_nongsan');

    if (!userToken) {
        alert("Không tìm thấy Token đăng nhập! Vui lòng đăng nhập lại.");
        $window.location.href = 'login.html';
        return;
    }

    if (role !== 'Inspector' && role !== 'Admin') {
        alert("Bạn không có quyền truy cập trang Kiểm định!");
        $window.location.href = 'login.html';
        return;
    }
    $scope.vaiTroHienTai = role;

    $scope.danhSachChoKiemDinh = [];
    $scope.phieuKiemDinh = {};

    $scope.layDanhSachChoKiemDinh = function() {
        apiService.getBatch('/LoNongSan/search?page=1&pageSize=100').then(function(response) {
            var tatCaLo = response.data.data || response.data;
            
            $scope.danhSachChoKiemDinh = tatCaLo.filter(function(lo) {
                var status = lo.trangThai || lo.TrangThai; 
                return status === 'Registered';
            });
            
        }).catch(function(error) {
            console.error("LỖI GỌI API:", error);
            if (error.status === 401) {
                alert("Lỗi 401: Phiên đăng nhập hết hạn hoặc Token không hợp lệ. Vui lòng đăng nhập lại!");
            }
        });
    };

    $scope.moFormKiemDinh = function(lo) {
        var nguoiKiemDinhId = apiService.getCurrentUserId();
        if (!nguoiKiemDinhId) {
            alert("Không xác định được mã người kiểm định. Vui lòng đăng nhập lại!");
            $window.location.href = 'login.html';
            return;
        }
        $scope.phieuKiemDinh = {
            maLoNongSan: lo.maLoNongSan || lo.MaLoNongSan,
            maNguoiKiemDinh: nguoiKiemDinhId, 
            ketQua: 'Pass',
            ghiChu: ''
        };
        var modal = new bootstrap.Modal(document.getElementById('modalKiemDinh'));
        modal.show();
    };

    $scope.layDanhSachChoKiemDinh();
    // HÀM XỬ LÝ KHI BẤM NÚT "KÝ SỐ & HOÀN TẤT"
    $scope.thucHienKiemDinh = function() {
        console.log("Đang gửi dữ liệu kiểm định...", $scope.phieuKiemDinh);
        
        

        // BƯỚC 1: TẠO BIÊN BẢN (POST /create)
        apiService.postBatch('/KiemDinh/create', $scope.phieuKiemDinh).then(function(resCreate) {
            var maKiemDinhVuaTao = resCreate.data.maKiemDinh || resCreate.data.MaKiemDinh; // Tùy C# trả về chữ hoa/thường
            console.log("1. Đã tạo biên bản số:", maKiemDinhVuaTao);

            // BƯỚC 2: LẤY HASH (GET /get-data-to-sign)
            return apiService.getBatch('/KiemDinh/get-data-to-sign/' + maKiemDinhVuaTao).then(function(resHash) {
                console.log("2. Đã lấy được Hash để ký:", resHash.data);

                // BƯỚC 3 & 4: KÝ SỐ GIẢ LẬP VÀ LƯU (Sẽ thay bằng code RSA thật sau)
                var fakeSignature = "DUMMY_SIGNATURE_" + Date.now();
                var signRequest = {
                    maKiemDinh: maKiemDinhVuaTao,
                    chuKySo: fakeSignature,
                    khoaCongKhai: "DUMMY_PUBLIC_KEY"
                };
                
                return apiService.postBatch('/KiemDinh/save-signature', signRequest);
            });

        }).then(function(resFinal) {
            // THÀNH CÔNG TRỌN VẸN CHUỖI API
            alert("Đã hoàn tất kiểm định và Ký số thành công!");
            
            // Đóng cửa sổ Modal
            var myModalEl = document.getElementById('modalKiemDinh');
            var modalInstance = bootstrap.Modal.getInstance(myModalEl);
            if(modalInstance) modalInstance.hide();
            
            // Tải lại danh sách (Lô vừa duyệt sẽ biến mất)
            $scope.layDanhSachChoKiemDinh(); 
            
        }).catch(function(error) {
            console.error("LỖI KHI KIỂM ĐỊNH:", error);
            alert("Lỗi: " + (error.data?.message || "Không thể hoàn tất kiểm định, vui lòng xem F12"));
        });
    };
});