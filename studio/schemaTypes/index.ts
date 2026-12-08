import { maker, teamMember } from "./maker";
import { product, productVariant } from "./product";
import { shopifyTypes } from "./shopify";

export const schemaTypes = [...shopifyTypes, product, productVariant, maker, teamMember];
