interface TransformerOptions {
  nullable?: boolean;
}

export class ColumnNumericTransformer {
  private nullable: boolean;

  constructor(options: TransformerOptions = {}) {
    this.nullable = options.nullable ?? false;
  }

  to(data: number | null): number | null {
    if (this.nullable && data === null) {
      return null;
    }
    return data as number;
  }

  from(data: string | null): number | null {
    if (this.nullable && (data === null || data === undefined || data === '')) {
      return null;
    }
    return parseFloat(data as string);
  }
}
