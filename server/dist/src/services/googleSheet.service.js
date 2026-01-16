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
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleSheetService = void 0;
const googleapis_1 = require("googleapis");
// Define the scopes for the Google Sheets API
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];
class GoogleSheetService {
    constructor() {
        this.spreadsheetId = process.env.GOOGLE_SHEET_ID;
        // Only initialize if credentials exist
        if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && this.spreadsheetId) {
            try {
                const auth = new googleapis_1.google.auth.GoogleAuth({
                    credentials: {
                        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    },
                    scopes: SCOPES,
                });
                // Note: google.sheets accepts 'auth' as a property
                this.sheets = googleapis_1.google.sheets({ version: 'v4', auth });
                console.log('Google Sheets Service Initialized');
            }
            catch (error) {
                console.error('Failed to initialize Google Sheets Service:', error);
            }
        }
        else {
            console.warn('Google Sheets configuration missing (GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, or GOOGLE_PRIVATE_KEY). Sheets integration disabled.');
        }
    }
    /**
     * Appends a new user to the "Users" sheet
     */
    appendUser(user) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.sheets || !this.spreadsheetId)
                return;
            try {
                const values = [
                    [
                        user.username,
                        user.email,
                        user.name || '',
                        user.phoneNumber || '',
                        user.createdAt.toISOString()
                    ]
                ];
                yield this.sheets.spreadsheets.values.append({
                    spreadsheetId: this.spreadsheetId,
                    range: 'Users!A:E', // Expecting a sheet named "Users"
                    valueInputOption: 'USER_ENTERED',
                    requestBody: {
                        values,
                    },
                });
                console.log(`Appended user ${user.username} to Sheets.`);
            }
            catch (error) {
                console.error('Error appending user to Sheets:', error);
            }
        });
    }
    /**
     * Appends a new paid order to the "Orders" sheet
     */
    appendOrder(order) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!this.sheets || !this.spreadsheetId)
                return;
            try {
                const values = [
                    [
                        order.orderId,
                        order.username,
                        order.paymentCode,
                        order.courseIds.join(', '),
                        order.amount,
                        order.paidAt.toISOString()
                    ]
                ];
                yield this.sheets.spreadsheets.values.append({
                    spreadsheetId: this.spreadsheetId,
                    range: 'Orders!A:F', // Expecting a sheet named "Orders"
                    valueInputOption: 'USER_ENTERED',
                    requestBody: {
                        values,
                    },
                });
                console.log(`Appended order ${order.orderId} to Sheets.`);
            }
            catch (error) {
                console.error('Error appending order to Sheets:', error);
            }
        });
    }
}
exports.googleSheetService = new GoogleSheetService();
