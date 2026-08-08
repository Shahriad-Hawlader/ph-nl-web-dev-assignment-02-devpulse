import { pool } from "../../db";

const createIssueIntoDB = async (payload: any, id: number) => {
  const { title, description, type, status } = payload;
  const reporter_id = id;
  console.log(reporter_id);

  const user = await pool.query(
    `
    SELECT * FROM users WHERE id=$1
    `,
    [reporter_id],
  );

  if (user.rows.length === 0) {
    throw new Error("User does not exist.");
  }

  const result = await pool.query(
    `
    INSERT INTO issues(title, description, type, status, reporter_id) VALUES($1,$2,$3,COALESCE($4,'open'),$5)
    RETURNING *
    `,
    [title, description, type, status, reporter_id],
  );

  return result;
};

export const issueService = {
  createIssueIntoDB,
};
