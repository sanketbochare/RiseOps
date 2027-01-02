const validate = (schema, target = "body") => {
  return async (req, res, next) => {
    try {
      const parsed = await schema.parseAsync(req[target]);
      req[`validated${target.charAt(0).toUpperCase() + target.slice(1)}`] = parsed;
      next();
    } catch (error) {
      next(error);
    }
  };
};

export default validate;
