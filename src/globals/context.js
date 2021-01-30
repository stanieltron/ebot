let context = {};

export const setContext = (newContext) => {
  context = newContext;
}

export const getContext = () => {
  return context;
}