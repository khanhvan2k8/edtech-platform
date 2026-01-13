import { google } from 'googleapis';
import path from 'path';

// Define the scopes for the Google Sheets API
const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

// Interfaces for data types
interface UserData {
    username: string;
    email: string;
    name: string | null;
    phoneNumber: string | null;
    createdAt: Date;
}

interface OrderData {
    orderId: string;
    username: string; // or email
    courseIds: string[];
    amount: number;
    paymentCode: string;
    paidAt: Date;
}

class GoogleSheetService {
    private sheets: any;
    private spreadsheetId: string | undefined;

    constructor() {
        this.spreadsheetId = process.env.GOOGLE_SHEET_ID;

        // Only initialize if credentials exist
        if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && this.spreadsheetId) {
            try {
                const auth = new google.auth.GoogleAuth({
                    credentials: {
                        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
                        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
                    },
                    scopes: SCOPES,
                });
                // Note: google.sheets accepts 'auth' as a property
                this.sheets = google.sheets({ version: 'v4', auth });
                console.log('Google Sheets Service Initialized');
            } catch (error) {
                console.error('Failed to initialize Google Sheets Service:', error);
            }
        } else {
            console.warn('Google Sheets configuration missing (GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, or GOOGLE_PRIVATE_KEY). Sheets integration disabled.');
        }
    }

    /**
     * Appends a new user to the "Users" sheet
     */
    async appendUser(user: UserData) {
        if (!this.sheets || !this.spreadsheetId) return;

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

            await this.sheets.spreadsheets.values.append({
                spreadsheetId: this.spreadsheetId,
                range: 'Users!A:E', // Expecting a sheet named "Users"
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values,
                },
            });
            console.log(`Appended user ${user.username} to Sheets.`);
        } catch (error) {
            console.error('Error appending user to Sheets:', error);
        }
    }

    /**
     * Appends a new paid order to the "Orders" sheet
     */
    async appendOrder(order: OrderData) {
        if (!this.sheets || !this.spreadsheetId) return;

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

            await this.sheets.spreadsheets.values.append({
                spreadsheetId: this.spreadsheetId,
                range: 'Orders!A:F', // Expecting a sheet named "Orders"
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values,
                },
            });
            console.log(`Appended order ${order.orderId} to Sheets.`);
        } catch (error) {
            console.error('Error appending order to Sheets:', error);
        }
    }
}

export const googleSheetService = new GoogleSheetService();
