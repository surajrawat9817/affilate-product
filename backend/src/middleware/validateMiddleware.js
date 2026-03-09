export const validate = (schema, target = "body") => (req, _res, next) => {
  const result = schema.safeParse(req[target]);

  if (!result.success) {
    next(result.error);
    return;
  }

  req[target] = result.data;
  next();
};

