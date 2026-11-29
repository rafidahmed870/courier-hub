import type { PathaoConfig } from "./pathao.types.js";
import type { RedxConfig } from "./redx.types.js";
import type { SteadfastConfig } from "./steadfast.types.js";
import type { CarrybeeConfig } from "./carrybee.types.js";
import type { PaperflyConfig } from "./paperfly.types.js";
import type { ECourierConfig } from "./e-courier.types.js";

export interface CourierHubConfig {
  steadfast?: SteadfastConfig;
  pathao?: PathaoConfig;
  redx?: RedxConfig;
  carrybee?: CarrybeeConfig;
  paperfly?: PaperflyConfig;
  ecourier?: ECourierConfig;
}
