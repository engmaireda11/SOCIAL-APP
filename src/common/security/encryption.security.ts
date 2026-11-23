import crybto from 'node:crypto';
import { ENC_KEY, IV_LENGTH } from '../../config.js';

export const encryption = async (plainText: string): Promise<string> => {
  const iv = crybto.randomBytes(IV_LENGTH);
  const cipherIv = crybto.createCipheriv('aes-256-cbc', ENC_KEY, iv);
  let cipherText = cipherIv.update(plainText, 'utf-8', 'hex');
  cipherText += cipherIv.final('hex');

  console.log({ plainText, cipherText });

  return `${iv.toString('hex')}::${cipherText}`;
};

export const decryption = async (cipherText: string): Promise<string> => {
  const [hexIv, encryptedData] = cipherText.split('::') as [
    string | Buffer,
    string,
  ];
  const iv = Buffer.from(hexIv as string, 'hex');
  const decipherIv = crybto.createDecipheriv('aes-256-cbc', ENC_KEY, iv);
  let plainText = decipherIv.update(encryptedData, 'hex', 'utf-8');
  plainText += decipherIv.final('utf-8');
  console.log({ plainText });

  return plainText;
};
