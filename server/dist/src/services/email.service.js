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
exports.sendCourseLinks = exports.sendOTP = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const transporter = nodemailer_1.default.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
const sendOTP = (email, otp) => __awaiter(void 0, void 0, void 0, function* () {
    const mailOptions = {
        from: `"EdTech Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Mã xác thực đăng ký tài khoản',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                <h2 style="color: #4CAF50; text-align: center;">Xác thực tài khoản</h2>
                <p>Chào bạn,</p>
                <p>Cảm ơn bạn đã đăng ký tham gia nền tảng học tập của chúng tôi. Để hoàn tất quá trình đăng ký, vui lòng sử dụng mã xác thực dưới đây:</p>
                <div style="background-color: #f9f9f9; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #333;">${otp}</span>
                </div>
                <p>Mã này có hiệu lực trong vòng <strong>10 phút</strong>. Vui lòng không chia sẻ mã này với bất kỳ ai.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 12px; color: #888; text-align: center;">Đây là email tự động, vui lòng không trả lời.</p>
            </div>
        `,
    };
    try {
        yield transporter.sendMail(mailOptions);
        console.log(`Email sent successfully to ${email}`);
        return true;
    }
    catch (error) {
        console.error('Error sending email:', error);
        return false;
    }
});
exports.sendOTP = sendOTP;
const sendCourseLinks = (email, courses) => __awaiter(void 0, void 0, void 0, function* () {
    const coursesListHtml = courses.map(course => `
        <div style="margin-bottom: 15px; padding: 10px; background-color: #f0f7ff; border-left: 4px solid #007bff; border-radius: 4px;">
            <p style="margin: 0 0 5px 0; font-weight: bold; color: #333;">${course.title}</p>
            <a href="${course.contentUrl}" style="display: inline-block; padding: 8px 16px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; font-size: 14px;">Truy cập tài liệu</a>
        </div>
    `).join('');
    const mailOptions = {
        from: `"EdTech Platform" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Kích hoạt khóa học thành công - EdTech Platform',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                <h2 style="color: #4CAF50; text-align: center;">Thanh toán thành công!</h2>
                <p>Cảm ơn bạn đã mua khóa học. Dưới đây là liên kết truy cập vào các tài liệu bạn đã đăng ký:</p>
                <div style="margin: 20px 0;">
                    ${coursesListHtml}
                </div>
                <p>Nếu bạn gặp bất kỳ vấn đề nào, vui lòng liên hệ với chúng tôi.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="font-size: 12px; color: #888; text-align: center;">Chúc bạn học tốt!</p>
            </div>
        `,
    };
    try {
        yield transporter.sendMail(mailOptions);
        console.log(`Course links email sent to ${email}`);
        return true;
    }
    catch (error) {
        console.error('Error sending course links email:', error);
        return false;
    }
});
exports.sendCourseLinks = sendCourseLinks;
