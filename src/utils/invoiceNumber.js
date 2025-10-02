let seq = 1000;
export function nextInvoiceNumber(prefix='INV'){
  seq += 1;
  return `${prefix}-${new Date().getFullYear()}-${seq}`;
}
