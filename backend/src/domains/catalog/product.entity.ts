export interface ProductProps {
  productId: string;
  name: string;
  description?: string;
  priceCents: number;
  status: 'active' | 'inactive';
  thumbnailUrl?: string;
  specifications?: Array<{ name: string; value: string }>;
  media?: string[];
  available?: boolean;
}

export interface InventorySnapshot {
  skuCode: string;
  availableQty: number;
}

export class Product {
  constructor(
    private readonly props: ProductProps,
    private readonly inventories: InventorySnapshot[] = []
  ) {}

  get id(): string {
    return this.props.productId;
  }

  isActive(): boolean {
    return this.props.status === 'active';
  }

  toSummary() {
    return {
      productId: this.props.productId,
      name: this.props.name,
      priceCents: this.props.priceCents,
      available: this.props.available ?? this.isActive(),
      thumbnailUrl: this.props.thumbnailUrl ?? this.props.media?.[0] ?? null
    };
  }

  toDetail() {
    return {
      productId: this.props.productId,
      name: this.props.name,
      description: this.props.description ?? '',
      priceCents: this.props.priceCents,
      specifications: this.props.specifications ?? [],
      media: this.props.media ?? [],
      inventory: this.inventories
    };
  }
}

