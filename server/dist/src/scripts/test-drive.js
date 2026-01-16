"use strict";
/**
 * Test script for Google Drive Service
 *
 * Usage:
 * npx ts-node src/scripts/test-drive.ts
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const google_drive_service_1 = require("../services/google-drive.service");
function testDriveService() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log('='.repeat(60));
        console.log('🧪 TESTING GOOGLE DRIVE SERVICE');
        console.log('='.repeat(60));
        console.log('');
        // 1. Check if service is ready
        console.log('1️⃣  Checking if Drive service is ready...');
        const isReady = google_drive_service_1.googleDriveService.isReady();
        console.log(`   Status: ${isReady ? '✓ Ready' : '✗ Not Ready'}`);
        console.log('');
        if (!isReady) {
            console.error('❌ Drive service not initialized!');
            console.log('');
            console.log('📝 Instructions:');
            console.log('   1. Create Google Cloud project');
            console.log('   2. Enable Google Drive API');
            console.log('   3. Create Service Account');
            console.log('   4. Download JSON credentials');
            console.log('   5. Save to: server/credentials/google-drive-sa.json');
            console.log('');
            process.exit(1);
        }
        // 2. Test với File ID và Email giả (bạn cần thay đổi)
        console.log('2️⃣  Testing permission grant...');
        console.log('   NOTE: Replace TEST_FILE_ID and TEST_EMAIL with real values');
        console.log('');
        // THAY ĐỔI CÁC GIÁ TRỊ NÀY:
        const TEST_FILE_ID = 'YOUR_GOOGLE_DRIVE_FILE_ID_HERE'; // Ví dụ: '1A0F4Lei-N24fshIt...'
        const TEST_EMAIL = 'test@gmail.com'; // Email để test
        if (TEST_FILE_ID === 'YOUR_GOOGLE_DRIVE_FILE_ID_HERE') {
            console.warn('⚠️  Please update TEST_FILE_ID and TEST_EMAIL in this script');
            console.log('');
            console.log('How to get File ID:');
            console.log('   1. Open file in Google Drive');
            console.log('   2. Copy URL: https://drive.google.com/file/d/[FILE_ID]/view');
            console.log('   3. Extract [FILE_ID] part');
            console.log('');
            process.exit(0);
        }
        // Test single permission
        console.log(`   Granting permission to: ${TEST_EMAIL}`);
        console.log(`   File ID: ${TEST_FILE_ID}`);
        const result = yield google_drive_service_1.googleDriveService.grantPermission(TEST_FILE_ID, TEST_EMAIL);
        if (result) {
            console.log(`   ✓ Success! Permission ID: ${result}`);
            console.log('');
            console.log('✅ TEST PASSED!');
            console.log('');
            console.log('Next steps:');
            console.log('   1. Check email ' + TEST_EMAIL);
            console.log('   2. You should receive Google Drive notification');
            console.log('   3. Try opening the file');
        }
        else {
            console.log('   ✗ Failed to grant permission');
            console.log('');
            console.log('❌ TEST FAILED!');
            console.log('');
            console.log('Possible reasons:');
            console.log('   - File ID is invalid');
            console.log('   - Email is invalid');
            console.log('   - Service Account doesn\'t have access to file');
            console.log('   - API quota exceeded');
        }
        console.log('');
        console.log('='.repeat(60));
    });
}
// Run test
testDriveService().catch((error) => {
    console.error('❌ Test failed with error:');
    console.error(error);
    process.exit(1);
});
