let amount = 0;

export const incrementFailures = () => {
  amount = amount + 1;
}

export const resetFailures = () => {
  amount = 0;
}

export const getFailuresCount = () => {
  return amount;
}