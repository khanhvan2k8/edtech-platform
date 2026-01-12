import { sendOTP } from './email.service';

const testEmail = async () => {
    console.log('Starting email test...');
    const targetEmail = 'nonem100208@gmail.com';
    const testOtp = '123456';

    const result = await sendOTP(targetEmail, testOtp);

    if (result) {
        console.log('SUCCESS: Email sent successfully!');
    } else {
        console.log('FAILED: Email delivery failed. Check credentials and network.');
    }
};

testEmail();
