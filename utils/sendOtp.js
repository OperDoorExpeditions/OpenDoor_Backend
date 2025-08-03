const twilio = require("twilio");
const Otp = require("../modal/Otp");

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

const generateOTP = () => Math.floor(100000 + Math.random() * 900000); // 6-digit OTP

exports.sendOTP = async (phone) => {
  const otpCode = generateOTP();
  await Otp.findOneAndUpdate({ phone }, { otp: otpCode }, { upsert: true });

  await client.messages.create({
    body: `Your OTP code is ${otpCode}`,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone,
  });

  return otpCode; // Optional: Remove this in production
};
