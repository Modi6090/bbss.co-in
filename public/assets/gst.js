// Work with paise and basis points to avoid floating-point rounding errors.
export function calculateGst(amount, rate, inclusive) {
  const fraction = value => {
    const [whole, decimals = ''] = value.split('.');
    return BigInt(whole)*100n + BigInt(decimals.padEnd(2,'0'));
  };
  const price = fraction(amount);
  const basisPoints = fraction(rate);
  const divisor = 10000n + (inclusive ? basisPoints : 0n);
  const tax = (price*basisPoints + divisor/2n)/divisor;
  return {base:inclusive ? price-tax : price, tax, total:inclusive ? price : price+tax};
}
export function formatPaise(value) {
  return '₹' + (value/100n).toLocaleString('en-IN') + '.' + String(value%100n).padStart(2,'0');
}
