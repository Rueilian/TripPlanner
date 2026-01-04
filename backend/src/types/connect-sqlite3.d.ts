declare module 'connect-sqlite3' {
  import { Store } from 'express-session';
  
  interface SQLiteStoreOptions {
    db?: string;
    dir?: string;
    [key: string]: any;
  }

  class SQLiteStore extends Store {
    constructor(options?: SQLiteStoreOptions);
  }

  export = SQLiteStore;
}
