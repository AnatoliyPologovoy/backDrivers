import { nodemailerService } from '../../core/application/nodemailerService';

export const sendConfirmationCodeToEmail = async (
  email: string,
  confirmationCode: string,
) => {
  try {
    const emailContent =
      '<h1>Thank for your registration</h1>\n' +
      ' <p>To finish registration please follow the link below:\n' +
      "     <a href='https://somesite.com/confirm-email?code=" +
      confirmationCode +
      "'>complete registration</a>\n" +
      ' </p>' +
      confirmationCode;

    await nodemailerService.sendEmail(
      email,
      'Confirm registration',
      emailContent,
    );
  } catch (e: unknown) {
    console.error('Send email error', e); //залогировать ошибку при отправке сообщения
  }
};

export const sendRecoveryCodeToEmail = async (
  email: string,
  recoveryCode: string,
) => {
  try {
    const emailContent =
      '<h1>Password recovery</h1>\n' +
      ' <p>To finish password recovery please follow the link below::\n' +
      "     <a href='https://somesite.com/password-recovery?recoveryCode=" +
      recoveryCode +
      "'>recovery password</a>\n" +
      ' </p>';

    await nodemailerService.sendEmail(email, 'recovery password', emailContent);
  } catch (e: unknown) {
    console.error('sendRecoveryCodeToEmail error', e); //залогировать ошибку при отправке сообщения
  }
};
