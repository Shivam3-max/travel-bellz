import path from 'node:path';

/** Where admin.db and uploads live. Set DATA_DIR in production to a folder outside the deploy directory so redeploys keep it. */
export const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(process.cwd(), 'data');
