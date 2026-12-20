// Place les données validées dans req.data (req.query est en lecture seule avec Express 5).
export const validate = (schema, source = 'body') => (req, res, next) => {
  req.data = schema.parse(req[source] ?? {});
  next();
};
