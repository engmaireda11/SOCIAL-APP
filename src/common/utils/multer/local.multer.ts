import multer from 'multer';
import { randomUUID } from 'crypto';
import { resolve } from 'path';
import { mkdir, readFile, unlink, writeFile } from 'fs/promises';
import { BadRequestException } from '../../exceptions/domain.exception.js';
import { fileTypeFromBuffer } from 'file-type';
import { Request } from 'express';
import { StorageApproacheEnum } from '../../enum/multer.enum.js';
import { tmpdir } from 'node:os';


export const fileValidation = {
  image: ['image/jpeg', 'image/png'],
  files: ['application/pdf', 'application/json'],
};

export const localFileUpload = ({
  maxFileSize = 5,
  stroageApproache = StorageApproacheEnum.MEMORY,
}: {
  maxFileSize?: number;
  stroageApproache?: StorageApproacheEnum;
}) => {
  const storage =stroageApproache===StorageApproacheEnum.MEMORY?multer.memoryStorage(): multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, tmpdir());
    },
    filename: function (req, file, cb) {
      cb(null, randomUUID() + file.originalname);
    },
  });


  // function fileFilter(req, file, cb) {
  //   if (validation.includes(file.mimetype)) {
  //     cb(null, true);
  //   } else {
  //     cb(new Error("Inavaild Formate", { cause: { status: 400 } }), false);
  //   }
  // }

  return multer({
    storage,

    limits: { fileSize: maxFileSize * 1024 * 1024 },
  });
};

export const processFile = async ({
  customPath = 'general',
  file,
  validation,
}: {
  customPath?: string;
  file: Express.Multer.File;
  validation: string[];
}) => {
  if(file.path){
    file.buffer=await readFile(file.path)
  }
  const result = await fileTypeFromBuffer(file.buffer);

  if (!result || !validation.includes(result.mime)) {
    await unlink(file.path)
    throw new BadRequestException('Invaild File Formate');
  } else {
    // await mkdir(resolve(`./assets/${customPath}`), { recursive: true });
    // const uniqueFilePath = `assets/${customPath}/${randomUUID()}.${result.ext}`;
    // await writeFile(resolve(`./${uniqueFilePath}`), file.buffer);
    if(file.path){
      await unlink(file.path)
    }
    //file.path = uniqueFilePath;
  }

  return file;
};
export const processFiles = async ({
  customPath = 'general',
  files,
  validation,
}: {
  customPath?: string;
  files: Express.Multer.File[];
  validation: string[];
}) => {
  const assets = [];
  for (const file of files) {
    const uploadFile = await processFile({ customPath, file, validation });
    assets.push(uploadFile);
  }
  return assets;
};
export const processFields = async ({
  customPath = 'general',
  fields,
  validation,
}: {
  customPath?: string;
  fields: Record<string, Express.Multer.File[]>;
  validation: string[];
}) => {
  const assets = [];
  for (const field of Object.keys(fields)) {
    const files = await processFiles({
      customPath,
      files: fields[field] as Express.Multer.File[],
      validation,
    });
    assets.push({ field, files });
  }
  return assets;
};

export const processMulterUpload = async ({
  req,
  customPath = 'general',
  validation = [],
  isRequired = true,
}: {
  req: Request;
  customPath?: string;
  validation: string[];
  isRequired?: boolean;
}) => {
  if (
    isRequired &&
    !req.file &&
    !(typeof req.files == 'object' && Object.keys(req.files)?.length) &&
    !(Array.isArray(req.files) && req.files?.length)
  ) {
    throw new BadRequestException('File is Required');
  }

  if (req.file) {
    await processFile({ customPath, file: req.file, validation });
  } else if (Array.isArray(req.files) && req.files?.length) {
    await processFiles({ customPath, files: req.files, validation });
  } else if (typeof req.files == 'object' && Object.keys(req.files)?.length) {
    await processFields({
      customPath,
      fields: req.files as Record<string, Express.Multer.File[]>,
      validation,
    });
  }
};

// export const processFile = ({ validation = [] }) => {
//   return async (req, res, next) => {
//     const filePath = resolve(`./${req.file.path}`);
//     const fileBuffer = await readFile(filePath);
//     const result = await fileTypeFromBuffer(fileBuffer);

//     if (!result || !validation.includes(result.mime)) {
//       await unlink(filePath)
//       next(new Error("Invaild File Formate", { cause: { status: 409 } }));
//     }

//     next();
//   };
// };
