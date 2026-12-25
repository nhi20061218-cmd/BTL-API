var app = angular.module('appNongSan', []);

app.constant('GATEWAY_URL', 'https://localhost:7038');

app.config(function($httpProvider) {
    $httpProvider.interceptors.push(function($window) {
        return {
            request: function(config) {
                var token = $window.localStorage.getItem('token_nongsan');
                if (token) {
                    config.headers = config.headers || {};
                    config.headers.Authorization = 'Bearer ' + token;
                }
                return config;
            }
        };
    });
});

app.service('apiService', function($http, $window, GATEWAY_URL) {
    function parseJwt(token) {
        try {
            var base64Url = token.split('.')[1];
            var base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            var jsonPayload = decodeURIComponent($window.atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            return null;
        }
    }

    this.getCurrentUserId = function() {
        var storedId = $window.localStorage.getItem('manguoidung_nongsan');
        if (storedId) {
            var parsed = parseInt(storedId, 10);
            if (!isNaN(parsed)) return parsed;
        }

        var token = $window.localStorage.getItem('token_nongsan');
        if (!token) return null;

        var payload = parseJwt(token);
        if (!payload) return null;

        var claimId = payload.nameid || payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || payload.sub;
        var userId = parseInt(claimId, 10);
        return isNaN(userId) ? null : userId;
    };

    // Batch service (/gateway/batch)
    this.getBatch = function(endpoint, config) {
        return $http.get(GATEWAY_URL + '/gateway/batch' + endpoint, config);
    };
    this.postBatch = function(endpoint, data, config) {
        return $http.post(GATEWAY_URL + '/gateway/batch' + endpoint, data, config);
    };
    this.putBatch = function(endpoint, data, config) {
        return $http.put(GATEWAY_URL + '/gateway/batch' + endpoint, data, config);
    };
    this.deleteBatch = function(endpoint, config) {
        return $http.delete(GATEWAY_URL + '/gateway/batch' + endpoint, config);
    };

    // Logistics service (/gateway/logistics)
    this.getLogistics = function(endpoint, config) {
        return $http.get(GATEWAY_URL + '/gateway/logistics' + endpoint, config);
    };
    this.postLogistics = function(endpoint, data, config) {
        return $http.post(GATEWAY_URL + '/gateway/logistics' + endpoint, data, config);
    };
    this.putLogistics = function(endpoint, data, config) {
        return $http.put(GATEWAY_URL + '/gateway/logistics' + endpoint, data, config);
    };
    this.patchLogistics = function(endpoint, data, config) {
        return $http.patch(GATEWAY_URL + '/gateway/logistics' + endpoint, data, config);
    };
    this.deleteLogistics = function(endpoint, config) {
        return $http.delete(GATEWAY_URL + '/gateway/logistics' + endpoint, config);
    };

    // Admin service (/gateway/admin)
    this.getAdmin = function(endpoint, config) {
        return $http.get(GATEWAY_URL + '/gateway/admin' + endpoint, config);
    };
    this.postAdmin = function(endpoint, data, config) {
        return $http.post(GATEWAY_URL + '/gateway/admin' + endpoint, data, config);
    };
    this.putAdmin = function(endpoint, data, config) {
        return $http.put(GATEWAY_URL + '/gateway/admin' + endpoint, data, config);
    };
    this.patchAdmin = function(endpoint, data, config) {
        return $http.patch(GATEWAY_URL + '/gateway/admin' + endpoint, data, config);
    };
    this.deleteAdmin = function(endpoint, config) {
        return $http.delete(GATEWAY_URL + '/gateway/admin' + endpoint, config);
    };

    // Auth service (/gateway/auth)
    this.postAuth = function(endpoint, data, config) {
        return $http.post(GATEWAY_URL + '/gateway/auth' + endpoint, data, config);
    };
});
