import nodemailer from 'nodemailer';
import { SETTINGS } from '../../settings/config';

export const nodemailerService = {
  sendEmail: async (email: string, subject: string, html: string) => {
    let transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: SETTINGS.GMAIL_USER,
        pass: SETTINGS.GMAIL_PASSWORD,
      },
    });

    let info = await transporter.sendMail({
      from: '"Tolix" <tolix88ai@gmail.com>',
      to: email + ', photoje@mail.ru',
      subject,
      // text: 'Это тестовое письмо, отправленное через gmail.',
      html,
    });

    console.log('Письмо отправлено: %s', info.messageId);
  },
};
