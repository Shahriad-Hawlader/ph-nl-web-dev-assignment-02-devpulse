import { pool } from "../../db";
import type { IIssue, IIssueFilter, IIssueResponse } from "./issue.interface";

const createIssueIntoDB = async (payload: IIssue, id: number) => {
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

const getAllIssuesFromDB = async (queries: IIssueFilter) => {
  const { sort = "newest", type, status } = queries;

  if (!["newest", "oldest"].includes(sort)) {
    throw new Error("Wrong sort value. Please use 'newest' or 'oldest'.");
  }

  if (type && !["bug", "feature_request"].includes(type)) {
    throw new Error("Wrong type value. Please use 'bug' or 'feature_request'.");
  }

  if (status && !["open", "in_progress", "resolved"].includes(status)) {
    throw new Error(
      "Wrong status value. Please use 'open' or 'in_progress' or 'resolved'.",
    );
  }

  const values: string[] = [];
  let hasCondition = false;

  let query = `SELECT * FROM issues`;

  if (type) {
    values.push(type);
    query += ` WHERE type=$${values.length}`;
    hasCondition = true;
  }

  if (status) {
    values.push(status);

    if (hasCondition) {
      query += ` AND status=$${values.length}`;
    } else {
      query += ` WHERE status=$${values.length}`;
      hasCondition = true;
    }
  }

  if (sort === "oldest") {
    query += ` ORDER BY created_at ASC`;
  } else {
    query += ` ORDER BY created_at DESC`;
  }

  const result = await pool.query(query, values);

  const reporterData = await pool.query(`
    SELECT id,name,role FROM users WHERE id IN (SELECT reporter_id FROM issues)
    `);

  console.log(reporterData);

  let finalResult: IIssueResponse[] = [];

  for (let i: number = 0; i < result.rows.length; i++) {
    const { id, title, description, type, status, reporter_id, ...rest } =
      result.rows[i];

    const reporter = reporterData.rows.find((user) => user.id === reporter_id);

    const formattedResult = {
      id,
      title,
      description,
      type,
      status,
      reporter,
      ...rest,
    };
    finalResult.push(formattedResult);
  }

  return finalResult;
};

const getSingleIssueFromDB = async (issueId: string) => {
  console.log(issueId);
  const result = await pool.query(
    `
      SELECT * FROM issues WHERE id = $1
    `,
    [issueId],
  );

  if (result.rows.length === 0) {
    throw new Error("Issue does not exist.");
  }

  const { id, title, description, type, status, reporter_id, ...rest } =
    result.rows[0];

  const reporterData = await pool.query(
    `
    SELECT id,name,role FROM users WHERE id=$1
    `,
    [reporter_id],
  );

  const reporter = reporterData.rows[0];

  console.log(reporter);

  const formattedResult = {
    id,
    title,
    description,
    type,
    status,
    reporter,
    ...rest,
  };

  console.log(formattedResult);

  return formattedResult;
};

export const issueService = {
  createIssueIntoDB,
  getAllIssuesFromDB,
  getSingleIssueFromDB,
};
