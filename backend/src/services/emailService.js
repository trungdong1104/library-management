import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendResetPasswordEmail = async (toEmail, resetToken) => {
  const mailOptions = {
    from: `"Thư Viện 📚" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Đặt lại mật khẩu - Hệ thống Thư Viện",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #f7f3e9; border-radius: 8px;">
        <div style="background: #1b2a41; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="color: #c9952e; margin: 0; font-size: 24px;">📚 Thư Viện</h1>
        </div>

        <div style="background: #ffffff; padding: 32px; border-radius: 0 0 8px 8px; border: 1px solid #ddd3c0;">
          <h2 style="color: #1b2a41; margin-top: 0;">Đặt lại mật khẩu</h2>
          <p style="color: #6b6358; line-height: 1.6;">
            Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.
            Sử dụng mã xác nhận bên dưới để tiến hành đặt lại mật khẩu.
          </p>

          <div style="background: #f0ebe1; border: 2px dashed #c9952e; border-radius: 8px; padding: 24px; text-align: center; margin: 24px 0;">
            <p style="color: #6b6358; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; margin: 0 0 8px;">Mã xác nhận của bạn</p>
            <p style="font-family: 'Courier New', monospace; font-size: 40px; font-weight: 700; color: #1b2a41; letter-spacing: 0.2em; margin: 0;">${resetToken}</p>
            <p style="color: #b5563c; font-size: 13px; margin: 12px 0 0;">⏰ Mã có hiệu lực trong 15 phút</p>
          </div>

          <p style="color: #6b6358; font-size: 13px; line-height: 1.6;">
            Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.
            Tài khoản của bạn vẫn an toàn.
          </p>

          <hr style="border: none; border-top: 1px solid #ddd3c0; margin: 24px 0;" />
          <p style="color: #6b6358; font-size: 12px; text-align: center; margin: 0;">
            © 2024 Hệ thống Quản lý Thư Viện
          </p>
        </div>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};
