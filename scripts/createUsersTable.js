import sequelize from "../model/connect.js";

await sequelize.query(`
  CREATE TABLE IF NOT EXISTS Users (
    id         INT(11)      NOT NULL AUTO_INCREMENT  COMMENT '用户ID',
    username   VARCHAR(50)  NOT NULL                 COMMENT '用户名',
    password   VARCHAR(255) NOT NULL                 COMMENT '密码(bcrypt加密)',
    createdAt  DATETIME     NOT NULL                 COMMENT '注册时间',
    updatedAt  DATETIME     NOT NULL                 COMMENT '更新时间',
    PRIMARY KEY (id),
    UNIQUE KEY username_unique (username)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表'
`);

console.log("✅ Users 表创建成功！");

const [tables] = await sequelize.query("SHOW TABLES");
console.log("当前 todosql 数据库中的表:", tables.map(t => Object.values(t)[0]).join(", "));

process.exit(0);
