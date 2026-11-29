import {
  Pathao,
  Steadfast,
  Redx,
  Carrybee,
  Paperfly,
  ECourier,
} from "../providers/index.js";
import type { CourierHubConfig } from "../types/courier-hub.types.js";

class CourierHub {
  private steadfast?: Steadfast;
  private redx?: Redx;
  private pathao?: Pathao;
  private carrybee?: Carrybee;
  private paperfly?: Paperfly;
  private ecourier?: ECourier;

  constructor(config: CourierHubConfig = {}) {
    if (config.steadfast) {
      this.steadfast = new Steadfast(config.steadfast);
    }

    if (config.pathao) {
      this.pathao = new Pathao(config.pathao);
    }

    if (config.redx) {
      this.redx = new Redx(config.redx);
    }

    if (config.carrybee) {
      this.carrybee = new Carrybee(config.carrybee);
    }

    if (config.paperfly) {
      this.paperfly = new Paperfly(config.paperfly);
    }

    if (config.ecourier) {
      this.ecourier = new ECourier(config.ecourier);
    }
  }

  get Steadfast(): Steadfast {
    if (!this.steadfast) {
      throw new Error(
        "Steadfast provider is not configured. Pass `steadfast` in the CourierHub config.",
      );
    }

    return this.steadfast;
  }

  get Pathao(): Pathao {
    if (!this.pathao) {
      throw new Error(
        "Pathao provider is not configured. Pass `pathao` in the CourierHub config.",
      );
    }

    return this.pathao;
  }

  get Redx(): Redx {
    if (!this.redx) {
      throw new Error(
        "Redx provider is not configured. Pass `redx` in the CourierHub config.",
      );
    }

    return this.redx;
  }

  get Carrybee(): Carrybee {
    if (!this.carrybee) {
      throw new Error(
        "Carrybee provider is not configured. Pass `carrybee` in the CourierHub config.",
      );
    }

    return this.carrybee;
  }

  get Paperfly(): Paperfly {
    if (!this.paperfly) {
      throw new Error(
        "Paperfly provider is not configured. Pass `paperfly` in the CourierHub config.",
      );
    }

    return this.paperfly;
  }

  get ECourier(): ECourier {
    if (!this.ecourier) {
      throw new Error(
        "ECourier provider is not configured. Pass `ecourier` in the CourierHub config.",
      );
    }

    return this.ecourier;
  }
}

export default CourierHub;
