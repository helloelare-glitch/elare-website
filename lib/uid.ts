export function generateProductUID(
    sku: string,
    serial: number,
    year = new Date().getFullYear()
  ) {
    return `${sku}-${year}-${serial
      .toString()
      .padStart(6, "0")}`;
  }