app.controller('LoginCtrl', function($scope, apiService, $window) {
    $scope.user = { tenDangNhap: '', matKhau: '' };
    $scope.thongBaoLoi = '';

    // Hàm giải mã JWT Token (cắt lấy phần Payload)
    function parseJwt(token) {
        try {
            var base64Url = token.split('.')[1];
            var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            var jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            return null;
        }
    }

    $scope.dangNhap = function() {
        $scope.thongBaoLoi = ''; 

        apiService.postAuth('/Auth/login', $scope.user)
            .then(function(response) {
                var token = response.data.token || response.data; 
                
              if (token) {
                    // 1. Giải mã token
                    var payload = parseJwt(token);
                    
                    // In ra F12 để bạn tận mắt thấy C# đang trả về cái gì
                    console.log("Dữ liệu Token:", payload); 

                    // 2. Lấy Vai trò (Hỗ trợ cả 2 chuẩn của C#)
                    var vaiTro = payload.role || payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
                    
                    // Nếu C# trả về chữ thường (ví dụ: 'admin' thay vì 'Admin'), ta viết hoa chữ cái đầu cho chắc chắn khớp với lệnh if bên dưới
                    if (vaiTro) {
                        vaiTro = vaiTro.charAt(0).toUpperCase() + vaiTro.slice(1);
                    }

                    console.log("Vai trò chốt lại là:", vaiTro);

                    // 3. Cất vào két sắt
                    $window.localStorage.setItem('token_nongsan', token);
                    $window.localStorage.setItem('vaitro_nongsan', vaiTro);
                    var maNguoiDung = response.data.maNguoiDung || payload.nameid || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
                    if (maNguoiDung) {
                        $window.localStorage.setItem('manguoidung_nongsan', maNguoiDung);
                    }
                    
                    // 4. CHIA LUỒNG CHUYỂN TRANG
                    if (vaiTro === 'Inspector') {
                        $window.location.href = 'inspector.html';
                    } else if (vaiTro === 'Admin') {
                        $window.location.href = 'admin.html';
                    } else if (vaiTro === 'Farmer') {
                        $window.location.href = 'farmer.html';
                    } 
                    else if (vaiTro === 'Distributor') { 
                        $window.location.href = 'distributor.html';
                    }
                    else {
                        alert("Đăng nhập thành công nhưng không rõ Vai trò: " + vaiTro);
                        $window.location.href = 'index.html'; 
                    }
                }
            })
            .catch(function(error) {
                if (error.status === 401 || error.status === 400 || error.status === 404) {
                    $scope.thongBaoLoi = 'Tài khoản hoặc mật khẩu không chính xác!';
                } else {
                    $scope.thongBaoLoi = 'Lỗi kết nối đến máy chủ!';
                }
            });
    };
});