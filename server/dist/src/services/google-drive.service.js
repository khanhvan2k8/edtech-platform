"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleDriveService = exports.GoogleDriveService = void 0;
const googleapis_1 = require("googleapis");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
/**
 * Google Drive Service - Tự động cấp quyền truy cập file cho khách hàng
 *
 * Chức năng:
 * - Kết nối Google Drive API qua Service Account
 * - Cấp quyền 'reader' cho Gmail khách hàng
 * - Xử lý lỗi và retry mechanism
 * - Log tất cả hoạt động
 */
class GoogleDriveService {
    constructor() {
        this.isInitialized = false;
        try {
            this.initialize();
        }
        catch (error) {
            console.error('[Google Drive] Initialization failed:', error);
            this.isInitialized = false;
        }
    }
    /**
     * Khởi tạo kết nối Google Drive API
     */
    initialize() {
        // Thử nhiều đường dẫn credentials
        const possiblePaths = [
            path_1.default.join(__dirname, '../../credentials/google-drive-sa.json'),
            process.env.GOOGLE_DRIVE_CREDENTIALS_PATH,
            '/etc/secrets/google-drive-sa.json'
        ].filter(Boolean);
        let credentialsPath = null;
        for (const p of possiblePaths) {
            if (fs_1.default.existsSync(p)) {
                credentialsPath = p;
                break;
            }
        }
        if (!credentialsPath) {
            console.warn('[Google Drive] Credentials not found. Drive features disabled.');
            console.warn('[Google Drive] Expected paths:', possiblePaths);
            this.isInitialized = false;
            return;
        }
        console.log(`[Google Drive] Loading credentials from: ${credentialsPath}`);
        const credentials = JSON.parse(fs_1.default.readFileSync(credentialsPath, 'utf8'));
        const auth = new googleapis_1.google.auth.GoogleAuth({
            credentials,
            scopes: ['https://www.googleapis.com/auth/drive'],
        });
        this.drive = googleapis_1.google.drive({ version: 'v3', auth });
        this.isInitialized = true;
        console.log('[Google Drive] Service initialized successfully ✓');
    }
    /**
     * Cấp quyền xem file cho một Gmail
     * @param fileId - Google Drive File ID
     * @param userEmail - Gmail của khách hàng
     * @returns Permission ID nếu thành công, null nếu thất bại
     */
    grantPermission(fileId, userEmail) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b;
            if (!this.isInitialized) {
                console.warn('[Google Drive] Service not initialized. Skipping permission grant.');
                return null;
            }
            try {
                console.log(`[Google Drive] Granting permission: ${fileId} → ${userEmail}`);
                const response = yield this.drive.permissions.create({
                    fileId: fileId,
                    requestBody: {
                        type: 'user',
                        role: 'reader', // Chỉ cho phép XEM/TẢI, không cho chỉnh sửa
                        emailAddress: userEmail,
                    },
                    fields: 'id',
                    sendNotificationEmail: true, // Gửi email thông báo từ Google
                    emailMessage: `🎓 Bạn đã được cấp quyền truy cập khóa học!
                
Chúc mừng! Bạn có thể truy cập tài liệu khóa học ngay bây giờ.

Hướng dẫn:
1. Mở Gmail của bạn
2. Tìm email từ Google Drive
3. Click vào link "Mở trên Drive"
4. Bắt đầu học ngay!

Chúc bạn học tốt! 📚✨`,
                });
                const permissionId = response.data.id || null;
                console.log(`[Google Drive] ✓ Permission granted: ${permissionId}`);
                return permissionId;
            }
            catch (error) {
                console.error(`[Google Drive] ✗ Error granting permission to ${userEmail}:`, error.message);
                // Nếu user đã có quyền rồi → Coi như thành công
                if (((_a = error.message) === null || _a === void 0 ? void 0 : _a.includes('already exists')) || error.code === 409) {
                    console.log(`[Google Drive] User already has permission (OK)`);
                    return 'existing';
                }
                // Nếu file không tồn tại
                if (error.code === 404) {
                    console.error(`[Google Drive] File not found: ${fileId}`);
                }
                // Nếu email không hợp lệ
                if (((_b = error.message) === null || _b === void 0 ? void 0 : _b.includes('invalid')) || error.code === 400) {
                    console.error(`[Google Drive] Invalid email: ${userEmail}`);
                }
                return null;
            }
        });
    }
    /**
     * Cấp quyền cho nhiều file cùng lúc với retry
     * @param fileIds - Danh sách Google Drive File IDs
     * @param userEmail - Gmail của khách hàng
     * @param maxRetries - Số lần retry nếu thất bại
     * @returns Kết quả từng file
     */
    grantMultiplePermissions(fileIds_1, userEmail_1) {
        return __awaiter(this, arguments, void 0, function* (fileIds, userEmail, maxRetries = 2) {
            if (!this.isInitialized) {
                console.warn('[Google Drive] Service not initialized. Cannot grant permissions.');
                return fileIds.map(fileId => ({
                    fileId,
                    permissionId: null,
                    success: false,
                    error: 'Service not initialized'
                }));
            }
            const results = [];
            for (const fileId of fileIds) {
                let permissionId = null;
                let success = false;
                let lastError = '';
                // Retry mechanism
                for (let attempt = 0; attempt <= maxRetries; attempt++) {
                    if (attempt > 0) {
                        console.log(`[Google Drive] Retry ${attempt}/${maxRetries} for ${fileId}`);
                        yield this.sleep(1000 * attempt); // Exponential backoff
                    }
                    permissionId = yield this.grantPermission(fileId, userEmail);
                    if (permissionId) {
                        success = true;
                        break;
                    }
                    else {
                        lastError = `Failed after ${attempt + 1} attempts`;
                    }
                }
                results.push({
                    fileId,
                    permissionId,
                    success,
                    error: success ? undefined : lastError
                });
            }
            const successCount = results.filter(r => r.success).length;
            console.log(`[Google Drive] Batch result: ${successCount}/${fileIds.length} successful`);
            return results;
        });
    }
    /**
     * Thu hồi quyền truy cập (nếu cần)
     * @param fileId - Google Drive File ID
     * @param permissionId - Permission ID cần thu hồi
     */
    revokePermission(fileId, permissionId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                console.warn('[Google Drive] Service not initialized.');
                return false;
            }
            try {
                yield this.drive.permissions.delete({
                    fileId,
                    permissionId,
                });
                console.log(`[Google Drive] ✓ Permission revoked: ${permissionId}`);
                return true;
            }
            catch (error) {
                console.error(`[Google Drive] ✗ Error revoking permission:`, error.message);
                return false;
            }
        });
    }
    /**
     * Lấy thông tin file từ Drive
     * @param fileId - Google Drive File ID
     */
    getFileInfo(fileId) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.isInitialized) {
                return null;
            }
            try {
                const response = yield this.drive.files.get({
                    fileId,
                    fields: 'id, name, size, mimeType, webViewLink, webContentLink'
                });
                return response.data;
            }
            catch (error) {
                console.error(`[Google Drive] Error getting file info:`, error.message);
                return null;
            }
        });
    }
    /**
     * Kiểm tra xem service có sẵn sàng không
     */
    isReady() {
        return this.isInitialized;
    }
    /**
     * Helper: Sleep function
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
exports.GoogleDriveService = GoogleDriveService;
// Export singleton instance
exports.googleDriveService = new GoogleDriveService();
