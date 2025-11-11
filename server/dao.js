'use strict';
/* Data Access Object (DAO) module for accessing pages, users and blocks */

const sqlite = require('sqlite3');
const dayjs = require('dayjs');
const current_date = dayjs();

// open the database
const db = new sqlite.Database('db.sqlite', (err) => {
  if(err) throw err;
});


//get siteName, NON AUTENTICATA
exports.getSiteName = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT id, name FROM website';
    db.get(sql, [], (err, row) => {
      if (err) {
        reject(err);
        return;
      }
      const siteName = {id: row.id, name: row.name};
      resolve(siteName);
    });
  });
};

//UPDATE siteName, AUTENTICATA
exports.updateSiteName = (id, name, userId) => {
  return new Promise((resolve, reject) => {
    const sql = 'UPDATE website SET name = ?  WHERE id = ? AND EXISTS (SELECT * FROM users WHERE id=? AND admin=1)';
    db.all(sql, [name, id, userId], function (err) {
      if (err) {
        reject(err);
        return;
      }
      resolve(this.changes);
    });
  });
};

// get all pages, NON AUTENTICATA, FRONTOFFICE
exports.listPagesFront = () => {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT pages.id_page, title, users.id as authorId, name as author, data_creation, data_published FROM pages JOIN users ON pages.id_user=users.id WHERE data_published <= ? AND data_published IS NOT NULL';
      db.all(sql, [current_date.format('YYYY-MM-DD')], (err, rows) => {
        if (err) {
          reject(err);
          return;
        }
        const pages = rows.map((e) => ({ id_page: e.id_page, title: e.title, author: e.author, authorId: e.authorId, data_creation: dayjs(e.data_creation).format('YYYY-MM-DD'), data_published: e.data_published ? dayjs(e.data_published).format('YYYY-MM-DD') : '' }));
        resolve(pages);
      });
    });
  };


// get all pages, ricorca che è AUTENTICATA, BACKOFFICE
exports.listPagesBack = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT pages.id_page, title, users.id as authorId, name as author, data_creation, data_published FROM pages JOIN users ON pages.id_user=users.id';
    db.all(sql, [], (err, rows) => {
      if (err) {
        reject(err);
        return;
      }
      const pages = rows.map((e) => ({ id_page: e.id_page, title: e.title, author: e.author, authorId: e.authorId, data_creation: dayjs(e.data_creation).format('YYYY-MM-DD'), data_published: e.data_published ? dayjs(e.data_published).format('YYYY-MM-DD') : '' }));
      resolve(pages);
    });
  });
};

//get all blocks to a given page
exports.listBlocksByPage = (pageId) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT blocks.id_block, type, description, pages.id_page AS pageId FROM blocks JOIN pages ON blocks.code_page=pages.id_page WHERE blocks.code_page = ?';

    db.all(sql, [pageId], (err, rows) => {
      if (err) {
        reject(err);
        return;
      }

      const blocks = rows.map((e) => (
        {
          id_block: e.id_block,
          type: e.type,
          description: e.description,
          pageId: e.pageId
        }));

      resolve(blocks);
    });
  });
};

// add a new page
exports.createPage = (page) => {
  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO pages(title, id_user, data_creation, data_published) VALUES(?, ?, DATE(?), DATE(?))';
    db.run(sql, [page.title, page.authorId, page.data_creation, page.data_published], function (err) {
      if (err) {
        reject(err);
        return;
      }
      resolve(this.lastID);
    });
  });
};

// add a new block
exports.createBlock = (block) => {
  return new Promise((resolve, reject) => {
    const sql = 'INSERT INTO blocks(type, description, code_page) VALUES(?, ?, ?)';
    db.run(sql, [block.type, block.description, block.pageId], function (err) {
      if (err) {
        reject(err);
        return;
      }
      resolve(this.lastID);
    });
  });
};

// delete an existing page
exports.deletePage = (id, userId) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM pages WHERE id_page = ? AND (id_user = ? OR EXISTS (SELECT id FROM users WHERE id = ? AND admin = 1));';  // Double-check that the page belongs to the userId or the user is an ADMIN
    db.run(sql, [id, userId, userId], function (err) {
      if (err) {
        reject(err);
        return;
      } else
        resolve(this.changes);  // return the number of affected rows
    });
  });
}

// delete an existing block/s
exports.deleteBlocks = (pageId) => {
  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM blocks WHERE code_page = ?';
    db.run(sql, [pageId], function (err) {
      if (err) {
        reject(err);
        return;
      } else
        resolve(this.changes);  // return the number of affected rows
    });
  });
}
