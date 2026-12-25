app.controller('HomeCtrl', function($scope, $timeout, apiService) {
    $scope.danhSachNongSan = [];
    $scope.maLoTimKiem = "";
    
    $scope.ketQuaTraCuu = null; 
    $scope.loiTraCuu = "";

    // Quản lý chuyển tab trên menu
    $scope.tabHienTai = 'trangChu';
    $scope.chuyenTab = function(tabName) {
        $scope.tabHienTai = tabName;
        if(tabName === 'sanPhamTieuBieu') {
            $scope.layDuLieu(); // Gọi API lấy danh sách nông sản tiêu biểu
        }
    };

    // 1. Hàm load danh sách sản phẩm
    $scope.layDuLieu = function() {
        apiService.getBatch('/SanPham/get-all')
            .then(function(response) {
                $scope.danhSachNongSan = response.data;
            })
            .catch(function(error) {
                console.error("Lỗi tải sản phẩm: ", error);
            });
    };

    // 1b. Hàm lấy ảnh nông sản offline khớp 10 sản phẩm hiện có
    $scope.layAnhNongSan = function(sp) {
        var anhMacDinh = './images/default.jpg';
        if (!sp) return anhMacDinh;

        // Ưu tiên ảnh nội bộ nếu API có trả về
        var anhApi = sp.hinhAnh || sp.HinhAnh || sp.anhDaiDien || sp.AnhDaiDien;
        if (anhApi && anhApi.trim() !== '' && !anhApi.trim().startsWith('http')) {
            return anhApi.trim();
        }

        // Chuẩn hóa tên nông sản (chữ thường, bỏ dấu tiếng Việt)
        var ten = (sp.tenSanPham || sp.TenSanPham || '').toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();

        if (ten.includes('vai')) return './images/vaithieu.jpg';
        if (ten.includes('chuoi')) return './images/chuoi.jpg';
        if (ten.includes('sam dat')) return './images/samdat.jpg';
        if (ten.includes('cau')) return './images/cau.jpg';
        if (ten.includes('tao')) return './images/tao.jpg';
        if (ten.includes('man')) return './images/man.png';
        if (ten.includes('coc')) return './images/coc.png';
        if (ten.includes('gao')) return './images/gaost25.jpg';
        if (ten.includes('xoai')) return './images/xoaicat.jpg';
        if (ten.includes('ca chua')) return './images/ca-chua.jpg';

        return anhMacDinh;
    };

    // 2. Hàm gọi API Tra cứu theo mã lô hàng
    $scope.traCuuNguonGoc = function() {
        $scope.ketQuaTraCuu = null;
        $scope.loiTraCuu = "";

        if (!$scope.maLoTimKiem) {
            $scope.loiTraCuu = "Vui lòng nhập mã lô hàng để tra cứu!";
            return;
        }

        var endpoint = '/LoNongSan/public/trace/' + $scope.maLoTimKiem;
        
        apiService.getBatch(endpoint)
            .then(function(response) { 
                $scope.ketQuaTraCuu = response.data.data || response.data;
                console.log("Dữ liệu tra cứu:", $scope.ketQuaTraCuu);

                // --- TẠO MÃ QR TỰ ĐỘNG ---
                $timeout(function() {
                    var qrContainer = document.getElementById("qrcode");
                    if (qrContainer) {
                        qrContainer.innerHTML = ""; 
                        
                        // Lấy domain thực tế (nếu test trên điện thoại, hãy đảm bảo truy cập bằng IP LAN thay vì 127.0.0.1)
                        var currentUrl = window.location.origin + window.location.pathname;
                        var qrLink = currentUrl + "?maLo=" + $scope.ketQuaTraCuu.maLoHang;

                        new QRCode(qrContainer, {
                            text: qrLink,
                            width: 110,
                            height: 110,
                            colorDark: "#000000",
                            colorLight: "#ffffff",
                            correctLevel: QRCode.CorrectLevel.H
                        });
                    }
                }, 100);

            })
            .catch(function(error) {
                console.error("Lỗi tra cứu: ", error);
                if(error.status === 404) {
                    $scope.loiTraCuu = "Không tìm thấy thông tin cho mã lô hàng này!";
                } else {
                    $scope.loiTraCuu = "Không thể kết nối với máy chủ tra cứu.";
                }
            });
    };

    // 3. TỰ ĐỘNG QUÉT THAM SỐ TRÊN URL KHI VỪA LOAD TRANG (ĐẶT Ở NGOÀI)
    $timeout(function() {
        var urlParams = new URLSearchParams(window.location.search);
        var maLoParam = urlParams.get('maLo');
        if (maLoParam) {
            $scope.maLoTimKiem = maLoParam;
            $scope.traCuuNguonGoc(); // Tự động gọi hàm tra cứu luôn
        }
    }, 300);

    $scope.layDuLieu();
});