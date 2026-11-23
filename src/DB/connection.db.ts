import mongoose from 'mongoose';
import { DB_URI } from '../config.js';

import express from 'express';

export const bootstarpDB = async (app: express.Application, port: number) => {
  try {
    await mongoose.connect(DB_URI, { serverSelectionTimeoutMS: 30000 });

    console.log('DB connected Successfully');

    app.listen(port, () => {
      console.log(`Sever is runnining`);
    });
  } catch (error) {
    console.log(error);

    console.log('Fail to connect to DB');
  }
};
